window.pixelBatch("2871-8bit",[
function(){
const kotatsu_8bit = (() => {
  // こたつ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#683618", m: "#a4602a", b: "#d89448", l: "#f4c276",
    k: "#441420", R: "#6a121e", r: "#ba2430", p: "#ee4c48", g: "#f2d080",
    o: "#d64e12", a: "#ff9a2a", y: "#ffe276"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.55 + 0.45 * Math.sin(ph);
    const sway = Math.sin(ph);

    // 1. 裾の下からこぼれる暖かな橙色の明かり
    const gw = glow > 0.65 ? 7 : (glow > 0.35 ? 6 : 5);
    for (let x = 10 - gw; x <= 11 + gw; x++) {
      const dist = Math.abs(x - 10.5) / gw;
      dot(x, 16, dist < 0.35 ? "y" : (dist < 0.72 ? "a" : "o"));
      if (dist < 0.8) dot(x, 17, dist < 0.3 ? (glow > 0.6 ? "y" : "a") : "o");
    }
    if (glow > 0.6) {
      for (let x = 8; x <= 13; x++) dot(x, 18, Math.abs(x - 10.5) < 1.5 ? "a" : "o");
    }

    // 2. 赤い格子柄の分厚い掛け布団（裾が少し波打つ）
    for (let y = 9; y <= 15; y++) {
      const v = (y - 9) / 6;
      const hw = 6.2 + v * 2.6;
      for (let x = Math.round(10.5 - hw); x <= Math.round(10.5 + hw); x++) {
        const nx = (x - 10.5) / hw;
        const wave = Math.sin(nx * 6 + sway * 1.1);
        if (y === 15 && wave < -0.25) continue;
        // 格子柄
        const sx = (x - 2) % 3 === 0;
        const sy = (y - 9) % 3 === 0;
        let k = "r";
        if (sx && sy) k = "k";
        else if (sx || sy) k = (x < 11 && y < 13) ? "r" : "R";
        if ((x - 3) % 3 === 0 && (y - 10) % 3 === 0) k = "g";
        else if (nx > 0.65) k = "R";
        else if (nx < -0.55 && !sx && !sy) k = "p";
        // 裾の照り返し
        if (y >= 14 && Math.abs(nx) < 0.72 && glow > 0.48) k = y === 15 ? "a" : "o";
        dot(x, y, k);
      }
    }

    // 3. 木目の四角い天板（3/4台形）
    for (let y = 4; y <= 8; y++) {
      const u = (y - 4) / 4;
      const xL = Math.round(5 - u * 2.5);
      const xR = Math.round(16 + u * 2.5);
      for (let x = xL; x <= xR; x++) {
        let k = "b";
        if (y === 4 || x === xL) k = "l";
        else if (y === 8 || x === xR) k = "d";
        else if (y === 6 && x > xL + 1 && x < xR - 1) k = "m";
        else if (y === 5 && x < 12) k = "l";
        dot(x, y, k);
      }
    }
    // 天板の前縁厚み
    for (let x = 2; x <= 19; x++) {
      dot(x, 9, x > 14 ? "d" : "m");
    }

    return canvas;
  };
})();
return kotatsu_8bit;
},
function(){
const standmirror_8bit = (() => {
  // 姿見ミラー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#62381c", m: "#9e602e", h: "#d8964e", l: "#f4c880",
    s: "#729ec6", c: "#a6d0ee", i: "#ceecfc", w: "#ffffff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const band = -5 + ((t + 6) % N) / N * 26;

    // 1. 後ろの支え脚（右下へ斜め）
    for (let j = 0; j < 11; j++) {
      const x = 13 + Math.round(j * 0.38);
      dot(x, 8 + j, "d");
      if (j < 10) dot(x - 1, 8 + j, "m");
    }
    // 支え金具バー
    dot(12, 14, "d"); dot(13, 14, "d"); dot(14, 14, "d");

    // 2. 細い木枠の縦長全身鏡（少し後ろへ傾く）
    for (let j = 0; j <= 17; j++) {
      const y = 2 + j;
      const sx = j < 6 ? 1 : (j < 12 ? 0 : -1);
      const xL = 6 + sx;
      const xR = 13 + sx;

      // 右の木枠厚み
      dot(xR + 1, y, "d");

      for (let x = xL; x <= xR; x++) {
        if ((j === 0 || j === 17) && (x === xL || x === xR)) continue;
        const isFrame = x === xL || x === xR || j === 0 || j === 17;
        if (isFrame) {
          let k = "m";
          if (j === 0 || x === xL) k = j === 0 ? "l" : "h";
          else if (j === 17 || x === xR) k = "d";
          dot(x, y, k);
        } else {
          // 淡い水色の鏡面
          let k = (x < xL + 3 && j < 12) ? "i" : (j > 13 ? "s" : "c");
          if (x === xL + 1 || j === 1) k = "s";
          // 上から下へ滑る白い斜めの光の帯
          const diag = j + (x - xL) * 0.9 - band;
          if (Math.abs(diag) < 1.3) k = "w";
          else if (Math.abs(diag - 2.4) < 0.7) k = "i";
          dot(x, y, k);
        }
      }
    }

    return canvas;
  };
})();
return standmirror_8bit;
},
function(){
const nightstand_8bit = (() => {
  // ナイトテーブル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#5c3218", m: "#945628", h: "#c68040", l: "#eab26c",
    k: "#301c14", g: "#f0c65c", b: "#ba862a"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, k) {
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const open = Math.round((0.5 - 0.5 * Math.cos(ph - 0.85)) * 2.1);

    // 1. 木製の短い脚（奥・手前）
    dot(7, 17, "d"); dot(16, 16, "d");
    rect(5, 16, 2, 4, "m"); dot(5, 16, "h"); dot(6, 19, "d");
    rect(13, 16, 2, 4, "m"); dot(13, 16, "h"); dot(14, 19, "d");

    // 2. 右の側面（3/4視点）
    for (let y = 6; y <= 15; y++) {
      dot(15, y - 1, "m");
      dot(16, y - 1, "m");
      dot(17, y - 2, "d");
      dot(18, y - 2, "d");
    }

    // 3. 本体前面ボックス
    rect(5, 6, 10, 10, "m");
    for (let y = 6; y <= 15; y++) { dot(5, y, "h"); dot(14, y, "d"); }
    for (let x = 5; x <= 14; x++) dot(x, 15, "d");

    // 4. 下の棚の窪み
    rect(6, 12, 8, 3, "k");
    for (let x = 6; x <= 13; x++) {
      dot(x, 14, "m");
      dot(x, 11, "l");
    }

    // 5. 張り出した木製天板
    for (let d = 0; d < 4; d++) {
      for (let x = 4 + d; x <= 15 + d; x++) dot(x, 6 - d, d === 0 || d === 3 ? "l" : "h");
    }
    for (let x = 4; x <= 15; x++) {
      dot(x, 6, "h");
      dot(x, 7, "d");
    }
    dot(16, 5, "d"); dot(17, 4, "d"); dot(18, 3, "d");

    // 6. 上段の引き出し窪み（奥の暗がり）
    rect(6, 8, 8, 3, "k");

    // 7. 少し開いて閉じる上の引き出し＋丸いつまみ
    const dx = 6 - open;
    const dy = 8 + Math.min(1, open);
    if (open > 0) {
      // 引き出し側板と中の暗がり
      for (let j = 0; j < 3; j++) {
        dot(dx + 8, dy + j, j === 0 ? "l" : "h");
        if (open > 1) dot(dx + 9, dy + j - 1, j === 0 ? "h" : "d");
      }
      for (let i = 0; i < 8; i++) dot(dx + i + 1, dy - 1, i === 0 || i === 7 ? "l" : "k");
    }
    rect(dx, dy, 8, 3, "h");
    for (let i = 0; i < 8; i++) { dot(dx + i, dy, "l"); dot(dx + i, dy + 2, "d"); }
    dot(dx + 7, dy + 1, "d");
    // 丸い真鍮つまみ
    dot(dx + 3, dy + 1, "g");
    dot(dx + 4, dy + 1, "b");

    return canvas;
  };
})();
return nightstand_8bit;
},
function(){
const tvstand_8bit = (() => {
  // テレビ台　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#583018", m: "#905426", h: "#c28040", l: "#e8b26c", k: "#261c1c",
    a: "#567c9e", c: "#92c2e4", i: "#ceecfc", w: "#ffffff", s: "#b0c0d6"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, k) {
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheen = -5 + ((t + 10) % N) / N * 16;
    const open = (0.5 - 0.5 * Math.cos(ph - 0.9)) > 0.5 ? 1 : 0;

    // 1. 四本の短い木製脚
    const legs = [3, 7, 15, 19];
    for (const lx of legs) {
      dot(lx, 15, "m"); dot(lx, 16, "d"); dot(lx, 17, "d");
    }

    // 2. 天板と右側面（3/4視点）
    for (let d = 0; d < 2; d++) {
      for (let x = 2 + d; x <= 20 + d; x++) dot(x, 8 - d, d === 0 ? "l" : "h");
    }
    for (let y = 8; y <= 14; y++) {
      dot(21, y - 1, "m");
      dot(22, y - 1, "d");
    }

    // 3. 横長の低い木製ボード本体
    rect(2, 8, 19, 7, "m");
    for (let x = 2; x <= 20; x++) { dot(x, 8, "l"); dot(x, 14, "d"); }
    for (let y = 8; y <= 14; y++) { dot(2, y, "h"); dot(20, y, "d"); }

    // 4. 左の引き出し（固定）
    rect(3, 9, 5, 5, "h");
    for (let x = 3; x <= 7; x++) { dot(x, 9, "l"); dot(x, 13, "d"); }
    dot(5, 11, "s"); dot(6, 11, "s");

    // 5. 中央のガラス扉（中の棚＋白い反射光）
    for (let y = 9; y <= 13; y++) {
      for (let x = 9; x <= 13; x++) {
        let k = y === 11 ? "a" : (y === 12 ? "i" : "c");
        if (x === 9 || y === 9) k = "a";
        const diag = (x - 9) * 0.8 + (y - 9) * 0.7 - sheen;
        if (Math.abs(diag) < 1.1) k = "w";
        dot(x, y, k);
      }
    }
    dot(13, 11, "w");

    // 6. 右の引き出し（わずかに手前へ動く）
    rect(15, 9, 5, 5, "k");
    const rx = 15 - open;
    const ry = 9 + open;
    rect(rx, ry, 5, 5, "h");
    for (let x = rx; x < rx + 5; x++) { dot(x, ry, "l"); dot(x, ry + 4, "d"); }
    if (open) {
      for (let y = ry; y < ry + 5; y++) dot(rx + 5, y, "m");
    }
    dot(rx + 2, ry + 2, "s"); dot(rx + 3, ry + 2, "s");

    return canvas;
  };
})();
return tvstand_8bit;
},
function(){
const barstool_8bit = (() => {
  // カウンターチェア　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#44526c", m: "#8094b2", l: "#c2d4ec", w: "#ffffff",
    R: "#7e1024", r: "#ce2230", p: "#fc5656", q: "#ffa8a2"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const rot = (0.5 - 0.5 * Math.cos(ph)) * Math.PI;
    const glintY = 17 - Math.floor(((t % N) / N) * 12);

    // 1. 銀の丸い土台（y=17..19）
    for (let x = 6; x <= 15; x++) {
      dot(x, 18, x < 9 ? "l" : (x > 13 ? "d" : "m"));
      if (x >= 7 && x <= 14) dot(x, 17, x < 10 ? "w" : (x > 12 ? "d" : "m"));
      if (x >= 7 && x <= 14) dot(x, 19, "d");
    }

    // 2. 奥の足置きリング
    for (let x = 7; x <= 14; x++) dot(x, 12, "d");

    // 3. 銀の一本脚（白い光が走る）
    for (let y = 7; y <= 17; y++) {
      dot(10, y, Math.abs(y - glintY) <= 1 ? "w" : "l");
      dot(11, y, y === glintY ? "l" : "m");
    }
    // 座面下のジョイント
    dot(9, 7, "d"); dot(12, 7, "d");

    // 4. 手前の足置きリングと支え棒
    for (let x = 7; x <= 14; x++) dot(x, 13, x < 10 ? "m" : "d");
    dot(6, 13, "l"); dot(15, 13, "d");
    for (let x = 7; x <= 14; x++) dot(x, 14, x < 10 ? "l" : (x > 12 ? "d" : "m"));
    dot(8, 14, "w");

    // 5. 赤い丸座面（ゆっくり半回転）
    const cx = 10.5, cy = 4.0, rx = 5.5, ry = 2.0;
    // 座面の側面厚み
    for (let x = 5; x <= 16; x++) {
      const nx = (x - cx) / rx;
      const ang = Math.acos(Math.max(-1, Math.min(1, nx)));
      const rib = Math.abs(Math.sin((ang + rot) * 3.0)) < 0.25;
      dot(x, 5, nx < -0.4 ? "p" : (rib || nx > 0.55 ? "R" : "r"));
      if (x >= 6 && x <= 15) dot(x, 6, nx > 0.3 ? "R" : (rib ? "R" : "r"));
      if (Math.abs(Math.cos(ang + rot)) > 0.92 && x > 5 && x < 16) dot(x, 5, "w");
    }
    // 上面の丸い赤クッション
    for (let y = 2; y <= 5; y++) {
      for (let x = 5; x <= 16; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1.0) continue;
        let k = (nx < -0.15 && ny < 0.2) ? "p" : ((nx > 0.5 || ny > 0.45) ? "R" : "r");
        // 回転するクロス縫い目
        const ca = Math.cos(rot), sa = Math.sin(rot);
        const rrx = nx * ca + ny * sa;
        const rry = -nx * sa + ny * ca;
        if (Math.abs(rrx) < 0.12 || Math.abs(rry) < 0.22) k = "R";
        if (nx < -0.2 && ny < -0.25) k = "q";
        dot(x, y, k);
      }
    }

    return canvas;
  };
})();
return barstool_8bit;
},
function(){
const displaycase_8bit = (() => {
  // コレクションケース　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#30364a", m: "#58627e", l: "#8a98b6",
    a: "#6286ae", b: "#92c0e4", c: "#c0e2f8", i: "#e0f4ff", w: "#ffffff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = -10 + ((t + 12) % N) / N * 28;

    // 1. ガラス側面（右）と背面
    for (let y = 3; y <= 17; y++) {
      for (let x = 5; x <= 14; x++) dot(x, y, "c");
      dot(15, y - 1, "b");
      dot(16, y - 1, "b");
      dot(17, y - 1, "a");
    }
    // 奥の縦支柱
    for (let y = 3; y <= 16; y++) dot(8, y, "b");

    // 2. 三段のガラス棚板
    for (const sy of [7, 11, 15]) {
      for (let x = 6; x <= 13; x++) {
        dot(x, sy, "i");
        dot(x, sy + 1, "a");
      }
      dot(15, sy - 1, "i"); dot(16, sy - 1, "a");
    }

    // 3. 前面ガラスを斜めに横切る白い反射光
    for (let y = 4; y <= 17; y++) {
      for (let x = 6; x <= 13; x++) {
        const diag = (x - 5) * 0.78 + (y - 3) * 0.56 - sheen;
        if (Math.abs(diag) < 1.15) dot(x, y, "w");
        else if (Math.abs(diag - 2.2) < 0.65) dot(x, y, "i");
      }
    }

    // 4. 細いフレームと扉の取っ手
    for (let y = 3; y <= 17; y++) {
      dot(5, y, "l"); dot(14, y, "a"); dot(17, y - 1, "k");
    }
    dot(13, 10, "k"); dot(13, 11, "l");

    // 5. 上の天板キャップと下の台座・小さな脚
    for (let x = 5; x <= 14; x++) {
      dot(x, 2, "l"); dot(x, 3, "m");
      dot(x, 17, "m"); dot(x, 18, "k");
    }
    dot(15, 2, "m"); dot(16, 2, "m"); dot(17, 2, "k");
    dot(15, 17, "m"); dot(16, 17, "k");
    dot(6, 19, "k"); dot(13, 19, "k");

    return canvas;
  };
})();
return displaycase_8bit;
},
function(){
const pegboard_8bit = (() => {
  // 有孔ボード　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#7a4a22", m: "#ba7e44", b: "#e2ae6c", l: "#f8d498", h: "#3e2a1c",
    s: "#4c5c76", c: "#94a8c6", i: "#d6e4f6", w: "#ffffff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function hook(x, y, sway, glint) {
    dot(x, y, "i");
    dot(x, y + 1, glint ? "w" : "c");
    dot(x + sway, y + 2, "c");
    dot(x + sway, y + 3, "s");
    dot(x + sway + 1, y + 3, glint ? "w" : "i");
    dot(x + sway + 1, y + 2, "c");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swL = Math.round(Math.sin(ph) * 0.7);
    const swR = Math.round(Math.sin(ph - 1.1) * 0.7);
    const gL = Math.sin(ph + 0.5) > 0.55;
    const gR = Math.sin(ph - 1.6) > 0.55;

    // 1. 右と下の木板厚み
    for (let y = 3; y <= 19; y++) dot(19, y, "d");
    for (let x = 3; x <= 19; x++) dot(x, 19, "d");

    // 2. 明るい木板（x=2..18, y=2..18）
    for (let y = 2; y <= 18; y++) {
      for (let x = 2; x <= 18; x++) {
        if ((x === 2 || x === 18) && (y === 2 || y === 18)) continue;
        let k = "b";
        if (x === 2 || y === 2) k = "l";
        else if (x === 18 || y === 18) k = "m";
        else if ((x - 2) % 4 === 1) k = "m";
        dot(x, y, k);
      }
    }

    // 3. 等間隔の丸穴
    for (let py = 4; py <= 16; py += 3) {
      for (let px = 4; px <= 16; px += 3) {
        dot(px, py, "h");
      }
    }

    // 4. 軽く揺れる銀のフック2つ
    hook(7, 7, swL, gL);
    hook(13, 7, swR, gR);

    // 5. 下中央の小さなミニ棚
    dot(6, 15, "c"); dot(6, 16, "s");
    dot(14, 15, "c"); dot(14, 16, "s");
    for (let x = 5; x <= 15; x++) {
      dot(x, 13, "l");
      dot(x, 14, "m");
    }
    for (let x = 6; x <= 15; x++) dot(x, 15, "d");
    dot(6, 15, "i"); dot(14, 15, "c");

    return canvas;
  };
})();
return pegboard_8bit;
},
function(){
const shoerack_8bit = (() => {
  // 靴箱　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#683a1a", m: "#a46630", h: "#d89852", l: "#f4ca86", k: "#301e16",
    s: "#62728a", w: "#bacae0"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, k) {
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const open = (0.5 - 0.5 * Math.cos(ph - 1.35)); // 0..1

    // 1. 台座（巾木）
    rect(3, 17, 14, 2, "d");
    dot(17, 16, "d"); dot(18, 16, "d");

    // 2. 天板と右側面（3/4視点）
    for (let d = 0; d < 3; d++) {
      for (let x = 2 + d; x <= 17 + d; x++) dot(x, 6 - d, d === 0 || d === 2 ? "l" : "h");
    }
    for (let y = 6; y <= 16; y++) {
      dot(18, y - 1, "m");
      dot(19, y - 2, "d");
    }

    // 3. 本体フレーム前面
    rect(2, 6, 16, 11, "m");
    for (let x = 2; x <= 17; x++) { dot(x, 6, "l"); dot(x, 16, "d"); }
    for (let y = 6; y <= 16; y++) { dot(2, y, "h"); dot(17, y, "d"); }

    // 4. 左の開き扉（固定）
    rect(3, 7, 6, 9, "h");
    for (let x = 3; x <= 8; x++) { dot(x, 7, "l"); dot(x, 15, "d"); }
    for (let y = 7; y <= 15; y++) { dot(3, y, "l"); dot(8, y, "d"); }
    // 銀の取っ手
    dot(7, 11, "w"); dot(7, 12, "s");

    // 5. 右の内側棚板がのぞく収納部
    rect(10, 7, 6, 9, "k");
    for (let x = 10; x <= 15; x++) {
      dot(x, 10, "m");
      dot(x, 13, "m");
    }

    // 6. 右の木扉が手前へ少し開いて閉じる
    const swing = open > 0.65 ? 2 : (open > 0.25 ? 1 : 0);
    const doorW = 6 - swing;
    const dx0 = 16 - doorW;
    for (let i = 0; i < doorW; i++) {
      const yShift = (swing > 0 && i === 0) ? 1 : 0;
      for (let j = 0; j < 9; j++) {
        let k = "h";
        if (j === 0 || i === 0) k = "l";
        else if (j === 8 || i === doorW - 1) k = "d";
        dot(dx0 + i, 7 + j + yShift, k);
      }
    }
    // 取っ手
    if (doorW >= 3) {
      dot(dx0 + 1, 11 + (swing > 0 ? 1 : 0), "w");
      dot(dx0 + 1, 12 + (swing > 0 ? 1 : 0), "s");
    }

    return canvas;
  };
})();
return shoerack_8bit;
},
function(){
const clothesrack_8bit = (() => {
  // ハンガーラック　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#262a38", f: "#444c62", l: "#727e98",
    d: "#7a421e", m: "#bc763a", h: "#eaae66",
    s: "#9caeca", w: "#e8f2ff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function hanger(cx, sw) {
    // 銀のフック
    dot(cx, 3, "w");
    dot(cx, 4, "s");
    dot(cx, 5, "s");
    // 三角の空き木製ハンガー（下だけ小さく揺れる）
    dot(cx, 6, "h");
    dot(cx - 1 + sw, 7, "h"); dot(cx + 1 + sw, 7, "m");
    dot(cx - 2 + sw, 8, "h"); dot(cx + 2 + sw, 8, "d");
    for (let x = cx - 2 + sw; x <= cx + 2 + sw; x++) dot(x, 9, "m");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swL = Math.round(Math.sin(ph) * 0.75);
    const swR = Math.round(Math.sin(ph - 0.85) * 0.75);

    // 1. 奥の鉄パイプ支柱
    for (let y = 4; y <= 16; y++) {
      dot(6, y, "k");
      dot(16, y, "k");
    }

    // 2. 下の網棚
    for (let x = 3; x <= 18; x++) {
      dot(x, 16, x % 2 === 0 ? "f" : "k");
      dot(x, 17, "k");
    }
    for (let x = 5; x <= 17; x += 3) dot(x, 15, "f");

    // 3. 上の横棒に掛かる二つの空きハンガー（左右へ揺れる）
    hanger(8, swL);
    hanger(14, swR);

    // 4. 手前の鉄パイプ枠＋横棒
    for (let y = 3; y <= 17; y++) {
      dot(3, y, y < 6 ? "l" : "f");
      dot(18, y, "k");
    }
    for (let x = 2; x <= 19; x++) {
      dot(x, 3, x < 10 ? "l" : "f");
      dot(x, 4, "k");
    }
    // サイド奥行きバー
    dot(4, 3, "l"); dot(5, 3, "f"); dot(17, 3, "f");

    // 5. 四つのキャスター車輪
    const wheels = [[3, 19], [6, 18], [16, 18], [18, 19]];
    for (const [wx, wy] of wheels) {
      dot(wx, wy, "k");
      dot(wx, wy - 1, "f");
      if (wx === 3 || wx === 18) dot(wx + (wx === 3 ? 1 : -1), wy, "s");
    }

    return canvas;
  };
})();
return clothesrack_8bit;
},
function(){
const stoolottoman_8bit = (() => {
  // オットマン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#103826", d: "#1c5c3e", m: "#308658", l: "#52ae76", h: "#88d69e",
    b: "#583016", w: "#925628", p: "#cc8842"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const breath = 0.5 - 0.5 * Math.cos(ph);
    const sink = breath > 0.52 ? 1 : 0;
    const gleam = breath > 0.25 && breath < 0.78;

    // 1. 四本の短い木脚
    dot(6, 15, "b"); dot(6, 16, "b");
    dot(15, 15, "b"); dot(15, 16, "b");
    dot(4, 15, "w"); dot(4, 16, "w"); dot(4, 17, "b");
    dot(3, 17, "p"); dot(3, 18, "b");
    dot(17, 15, "w"); dot(17, 16, "b"); dot(18, 17, "b"); dot(18, 18, "b");

    // 2. 深緑の布張り側面（y=10..14）
    for (let y = 10 + sink; y <= 14; y++) {
      const lx = (y >= 11 && y <= 13 && sink) ? 2 : 3;
      const rx = (y >= 11 && y <= 13 && sink) ? 19 : 18;
      for (let x = lx; x <= rx; x++) {
        let k = "d";
        if (y === 14) k = "b";
        else if (x < 8 && y < 13) k = "m";
        else if (x > 14 || y === 13) k = "k";
        dot(x, y, k);
      }
    }

    // 3. 四角い丸みの天面クッション（ボタン留め＋中央が沈む）
    for (let y = 6 + sink; y <= 11 + sink; y++) {
      for (let x = 3; x <= 18; x++) {
        if ((x === 3 || x === 18) && (y === 6 + sink || y === 11 + sink)) continue;
        let k = "m";
        if (y === 6 + sink && x < 14) k = "h";
        else if (x < 8 && y < 10 + sink) k = "l";
        else if (x > 14 || y === 11 + sink) k = "d";
        // 放射状のタフティングしわ
        const dx = Math.abs(x - 10.5);
        const dy = Math.abs(y - (8.5 + sink));
        if (Math.abs(dx - dy * 1.8) < 0.7 && dx > 1.5 && dx < 6) k = "d";
        if (gleam && (x + y) % 4 === 0 && k === "m") k = "l";
        dot(x, y, k);
      }
    }

    // 4. 中央のボタン留め（沈んで戻る）
    dot(10, 8 + sink, "k");
    dot(11, 8 + sink, "k");
    dot(10, 9 + sink, "d");
    dot(11, 9 + sink, "k");

    return canvas;
  };
})();
return stoolottoman_8bit;
}
]);
