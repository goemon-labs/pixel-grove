window.pixelBatch("2921-8bit",[
function(){
const doubledecker_8bit = (() => {
  // 二階建てバス　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    r: "#861622", R: "#ce242c", O: "#f44844", P: "#ff9484", A: "#f6f0e0",
    d: "#263452", c: "#52a2e0", e: "#baeaFF",
    T: "#262a36", M: "#a4b2c8", Y: "#fff08e"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bounce = Math.sin(ph * 4) > 0.35 ? -1 : 0;
    const spin = Math.floor((t / 6) % 2);
    const by = 4 + bounce;

    // 真っ赤な二階建てバス本体（右向き・文字なし）
    rect(3, by, 16, 1, "P");
    rect(2, by + 1, 18, 1, "O");
    rect(2, by + 2, 18, 11, "R");
    rect(2, by + 12, 18, 1, "r");
    // クリーム色の帯
    rect(2, by + 6, 18, 1, "A");

    // 二階の並ぶ青窓
    for (const wx of [3, 6, 9, 12, 15]) {
      const w = wx === 15 ? 4 : 2;
      rect(wx, by + 2, w, 3, "c");
      px(wx, by + 2, "e");
      rect(wx, by + 4, w, 1, "d");
    }

    // 一階後ろの乗り口と銀のポール（左側）
    rect(3, by + 8, 3, 5, "d");
    for (let j = 0; j < 5; j++) px(4, by + 8 + j, "M");

    // 一階の窓と前面運転席窓
    for (const wx of [7, 10, 13]) {
      rect(wx, by + 8, 2, 3, "c");
      px(wx, by + 8, "e");
      rect(wx, by + 10, 2, 1, "d");
    }
    rect(16, by + 8, 3, 3, "c");
    px(17, by + 8, "e");
    rect(16, by + 10, 3, 1, "d");

    // 前照灯と銀バンパー
    px(19, by + 11, "Y"); px(20, by + 11, "M");
    rect(17, by + 12, 4, 1, "M");

    // 回転する前後の黒タイヤ
    const tire = (cx) => {
      rect(cx - 1, 16, 3, 3, "T");
      px(cx - 2, 17, "T"); px(cx + 2, 17, "T");
      px(cx, 17, spin === 0 ? "A" : "M");
      px(cx + (spin === 0 ? 1 : -1), 16, "M");
      px(cx + (spin === 0 ? -1 : 1), 18, "M");
    };
    tire(6);
    tire(15);

    return cv;
  };
})();
return doubledecker_8bit;
},
function(){
const limousine_8bit = (() => {
  // リムジン　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    d: "#1c1e2c", D: "#2e3448", B: "#4e5872",
    M: "#7e8caa", S: "#c0cee8", W: "#f4f8ff",
    T: "#20222e", Y: "#fff098", R: "#dc3a3e"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    const cy = 12;
    const spin = Math.floor((t / 6) % 2);
    const shineX = 24 - (t * 0.72) % 28;

    // つやのある黒い極端に長いリムジン（右向き x=2..21）
    rect(4, cy - 3, 12, 1, "D"); // 長い屋根
    rect(3, cy - 2, 14, 2, "B"); // 暗い側窓
    // ピラー
    for (const px0 of [3, 7, 11, 14, 16]) {
      px(px0, cy - 2, "d"); px(px0, cy - 1, "d");
    }
    rect(2, cy, 20, 4, "D");
    rect(2, cy + 1, 20, 1, "S"); // 銀のモール
    rect(2, cy + 2, 20, 1, "M");
    rect(2, cy + 3, 20, 1, "d");

    // 屋根・側面を後ろへ流れる白い光沢帯
    for (let y = cy - 3; y <= cy + 2; y++) {
      for (let x = 2; x <= 21; x++) {
        if (y <= cy - 1 && (x < 4 || x > 16)) continue;
        const dist = Math.abs((x + (y - cy) * 0.8) - shineX);
        if (dist < 0.9) px(x, y, "W");
        else if (dist < 1.6 && y === cy - 3) px(x, y, "S");
      }
    }

    // テールランプ・ヘッドライト・銀バンパー
    px(2, cy + 1, "R"); px(2, cy + 2, "R");
    px(21, cy + 1, "Y"); px(21, cy + 2, "W");
    px(2, cy + 3, "S"); px(3, cy + 3, "S");
    px(20, cy + 3, "S"); px(21, cy + 3, "S");

    // 遠く離れた銀ホイールの車輪（滑らかに回転）
    const wheel = (cx) => {
      rect(cx - 1, cy + 2, 3, 3, "T");
      px(cx - 1, cy + 3, "T"); px(cx + 1, cy + 3, "T");
      px(cx, cy + 3, spin === 0 ? "W" : "S");
      px(cx + (spin === 0 ? 1 : 0), cy + 3, spin === 0 ? "S" : "W");
      px(cx, cy + 2 + (spin === 0 ? 1 : 0), "S");
      px(cx, cy + 4 - (spin === 0 ? 1 : 0), "M");
    };
    wheel(5);
    wheel(18);

    return cv;
  };
})();
return limousine_8bit;
},
function(){
const sidecar_8bit = (() => {
  // サイドカー付きバイク　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    d: "#163626", G: "#245638", g: "#448656", L: "#8abc8a",
    H: "#764424", J: "#ac6c3e",
    T: "#2a2e38", M: "#8894a8", S: "#d6e2f2",
    c: "#7acef6", Y: "#ffe876"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bob = Math.sin(ph * 4) > 0.4 ? -1 : 0;
    const spin = Math.floor((t / 6) % 2);
    const glow = Math.sin(ph * 2) > -0.2;

    const wheel = (cx, cy) => {
      rect(cx - 1, cy - 2, 3, 5, "T");
      rect(cx - 2, cy - 1, 5, 3, "T");
      px(cx, cy, "M");
      px(cx + (spin === 0 ? 1 : -1), cy - 1, "S");
      px(cx + (spin === 0 ? -1 : 1), cy + 1, "S");
    };

    // 奥のクラシックバイク前後輪
    wheel(5, 14);
    wheel(17, 14);

    // バイクのフレーム・エンジン・マフラー
    rect(7, 11 + bob, 6, 3, "M");
    rect(8, 12 + bob, 4, 2, "d");
    rect(5, 13 + bob, 8, 1, "S");
    line(14, 7 + bob, 17, 13 + bob, "S");
    line(12, 6 + bob, 14, 8 + bob, "M"); // ハンドル

    // 深緑の燃料タンクと茶色の革サドル
    rect(10, 8 + bob, 5, 2, "G");
    rect(11, 8 + bob, 3, 1, "L");
    rect(5, 9 + bob, 4, 1, "J");
    rect(5, 10 + bob, 4, 1, "H");

    // 前の丸ライト（ほのかに光る）
    rect(16, 8 + bob, 2, 2, glow ? "Y" : "S");
    px(17, 8 + bob, "S");
    if (glow) { px(19, 8 + bob, "Y"); px(19, 9 + bob, "Y"); }

    // 手前側の小舟型サイドカー（深緑＋風防＋茶シート）
    rect(4, 12 + bob, 12, 3, "G");
    rect(4, 11 + bob, 6, 1, "g");
    rect(10, 12 + bob, 6, 1, "g");
    rect(6, 13 + bob, 8, 1, "L");
    px(16, 13 + bob, "G"); px(16, 14 + bob, "d");
    rect(4, 14 + bob, 12, 1, "d");
    // サイドカー座席と小さな風防
    rect(6, 10 + bob, 3, 2, "J");
    rect(6, 11 + bob, 3, 1, "H");
    px(10, 10 + bob, "S"); px(11, 10 + bob, "c"); px(11, 11 + bob, "c"); px(12, 11 + bob, "c");

    // 手前のサイドカー車輪
    wheel(10, 16);

    return cv;
  };
})();
return sidecar_8bit;
},
function(){
const cruiseship_8bit = (() => {
  // 豪華客船　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    n: "#163a80", B: "#2666bc", b: "#5ea8ec",
    S: "#b6c8e0", A: "#e8f0fa", W: "#ffffff",
    r: "#921e2a", R: "#de363a", D: "#343e56", Y: "#ffe476"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bob = Math.round(Math.sin(ph) * 0.6);
    const sy = 15 + bob;

    // 淡い白煙がゆったり上る（青灰陰つき）
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const p = u / 0.85;
      const cx = 8 - Math.round(p * 4);
      const cy = sy - 8 - Math.round(p * 4);
      if (cy >= 2) {
        px(cx, cy, "W"); px(cx + 1, cy, "A");
        px(cx, cy + 1, "S");
        if (p > 0.3) px(cx + 1, cy - 1, "W");
      }
    }

    // 赤い大きな煙突
    rect(8, sy - 8, 4, 1, "D");
    rect(8, sy - 7, 4, 3, "R");
    rect(8, sy - 6, 4, 1, "W");
    px(11, sy - 5, "r");

    // 白い多層の客室デッキ（3段・青灰陰）
    const winRow = (x0, x1, y, seed) => {
      for (let x = x0; x <= x1; x += 2) {
        const b = Math.sin(ph * 2 + x * 0.8 + seed);
        px(x, y, b > 0.35 ? "Y" : b > -0.2 ? "b" : "D");
      }
    };
    rect(5, sy - 5, 10, 2, "A"); rect(5, sy - 5, 10, 1, "W");
    winRow(6, 13, sy - 4, 0.2);

    rect(4, sy - 3, 13, 2, "A"); rect(4, sy - 3, 13, 1, "W");
    winRow(5, 15, sy - 2, 1.4);
    px(15, sy - 2, "b"); px(16, sy - 2, "D"); // 操舵橋

    rect(3, sy - 1, 16, 2, "A"); rect(3, sy, 16, 1, "S");
    winRow(4, 17, sy - 1, 2.7);

    // 青い船底（右向き尖った船首）
    rect(2, sy + 1, 19, 1, "b");
    rect(2, sy + 2, 18, 1, "B");
    rect(3, sy + 3, 16, 1, "B");
    rect(4, sy + 4, 14, 1, "n");
    px(21, sy + 1, "B"); px(20, sy + 2, "n");
    // 船体の丸窓
    for (const x of [5, 8, 11, 14, 17]) {
      px(x, sy + 2, Math.sin(ph * 2 + x * 0.5) > 0 ? "Y" : "W");
    }

    return cv;
  };
})();
return cruiseship_8bit;
},
function(){
const icebreaker_8bit = (() => {
  // 砕氷船　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    r: "#7e1a24", R: "#ce2c30", O: "#f85c52",
    S: "#b0c2da", A: "#eaf2fa", W: "#ffffff",
    D: "#2a344a", c: "#58a6e4", Y: "#ffd452"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const heave = Math.sin(ph);
    const bowLift = heave > 0.35 ? -1 : heave < -0.35 ? 1 : 0;
    const sternLift = -bowLift;
    const sy = 12;

    // 煙突から上がる白煙ひとつ
    const u = t / N;
    if (u < 0.85) {
      const p = u / 0.85;
      const sx = 9 - Math.round(p * 3);
      const py = sy - 6 - Math.round(p * 4);
      if (py >= 2) {
        px(sx, py, "W");
        px(sx + 1, py, "A");
        px(sx, py + 1, "S");
      }
    }

    // 後部の赤いクレーン
    rect(4, sy - 2 + sternLift, 2, 3, "R");
    px(3, sy - 3 + sternLift, "O"); px(2, sy - 4 + sternLift, "r");

    // 煙突とマスト
    rect(9, sy - 5, 2, 3, "R");
    rect(9, sy - 5, 2, 1, "D");
    px(13, sy - 6, "D"); px(13, sy - 7, t % 12 < 6 ? "Y" : "O");

    // 白い上部構造と操舵橋
    rect(10, sy - 4, 5, 3, "A");
    rect(10, sy - 4, 5, 1, "W");
    rect(11, sy - 3, 4, 1, "c");
    rect(8, sy - 2, 7, 3, "A");
    rect(8, sy - 1, 7, 1, "S");
    px(9, sy - 1, "c"); px(11, sy - 1, "c"); px(13, sy - 1, "c");

    // 丸みのある分厚い赤い船首と船体（ぐっと持ち上がって沈む）
    rect(3, sy + sternLift, 6, 3, "R");
    rect(3, sy + sternLift, 6, 1, "O");
    rect(9, sy, 6, 3, "R");
    rect(15, sy + bowLift, 4, 3, "R");
    rect(15, sy + bowLift, 4, 1, "O");
    px(19, sy + bowLift, "O"); px(19, sy + 1 + bowLift, "R");
    px(18, sy + 2 + bowLift, "r");
    // 暗い喫水線と下部船底
    rect(4, sy + 3 + sternLift, 5, 1, "r");
    rect(9, sy + 3, 6, 1, "r");
    rect(15, sy + 3 + bowLift, 3, 1, "r");
    rect(4, sy + 4, 13, 1, "D");

    return cv;
  };
})();
return icebreaker_8bit;
},
function(){
const venetiangondola_8bit = (() => {
  // ゴンドラ舟　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#222634", B: "#444c62",
    M: "#8894ae", S: "#cedaec", W: "#ffffff",
    r: "#881826", R: "#d6303a", P: "#f8726e", G: "#e8ba38"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const bob = Math.round(Math.cos(ph) * 1.1);
    const tilt = Math.sin(ph) > 0.45 ? 1 : Math.sin(ph) < -0.45 ? -1 : 0;
    const glint = Math.sin(ph * 4) > 0.25;
    const cy = 12 + bob;

    // 中央の赤い座席と金肘掛け
    px(8, cy - 3, "P"); px(9, cy - 3, "R"); px(10, cy - 3, "R");
    px(8, cy - 2, "R"); px(9, cy - 2, "R"); px(10, cy - 2, "R"); px(11, cy - 2, "R");
    px(12, cy - 2, "G");
    px(8, cy - 1, "r"); px(9, cy - 1, "R"); px(10, cy - 1, "R"); px(11, cy - 1, "R"); px(12, cy - 1, "r");
    px(8, cy, "G"); px(12, cy, "G");

    // 細長い黒塗りのゴンドラ船体（右上がり両端反り）
    const curve = (i) => {
      const u = (i / 15) * 2 - 1;
      return Math.round(u * u * 3);
    };
    for (let i = 0; i <= 15; i++) {
      const x = 2 + i;
      const tipShift = i < 5 ? -tilt : i > 10 ? tilt : 0;
      const y = cy + 2 - curve(i) + (i < 4 || i > 11 ? tipShift : 0);
      px(x, y, "B");
      px(x, y + 1, (i >= 4 && i <= 11) ? "G" : "D");
      px(x, y + 2, "D");
    }

    // 先端の銀のフェッロ飾り（きらめく）
    const fx = 18;
    const fy = cy - 1 + tilt;
    px(fx, fy, "S");
    px(fx, fy - 1, "S");
    px(fx, fy - 2, "M");
    px(fx, fy - 3, "S");
    px(fx, fy - 4, "S");
    px(fx + 1, fy - 1, "W");
    px(fx + 1, fy - 3, "S");
    px(fx + 1, fy - 4, glint ? "W" : "S");
    if (glint) {
      px(fx + 2, fy - 4, "W");
      px(fx + 1, fy - 5, "W");
    }

    return cv;
  };
})();
return venetiangondola_8bit;
},
function(){
const funicular_8bit = (() => {
  // 登山ケーブルカー　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    b: "#124294", B: "#2276d4", c: "#62b2f4",
    S: "#bccce6", A: "#eaf2fa", W: "#ffffff",
    D: "#30384e", M: "#7a86a0", Y: "#ffe870"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const climb = Math.round(Math.sin(ph) * 0.8);
    const ox = climb, oy = -climb;
    const spin = Math.floor((t / 6) % 2);
    const lamp = Math.sin(ph * 4) > -0.2;

    // 斜めの下部シャーシ枠と2つの回転車輪（線路なし）
    line(4 + ox, 16 + oy, 15 + ox, 10 + oy, "D");
    line(4 + ox, 15 + oy, 15 + ox, 9 + oy, "M");
    const wheel = (cx, cy) => {
      rect(cx, cy, 2, 2, "M");
      px(cx + spin, cy, "S");
      px(cx + (1 - spin), cy + 1, "D");
    };
    wheel(5 + ox, 16 + oy);
    wheel(13 + ox, 11 + oy);

    // 隙間なく連結した階段状3区画（青白・右上がり）
    const blocks = [[3 + ox, 9 + oy], [7 + ox, 7 + oy], [11 + ox, 5 + oy]];
    for (const [bx, by] of blocks) {
      rect(bx, by, 6, 1, "W");
      rect(bx, by + 1, 6, 3, "A");
      rect(bx, by + 4, 6, 2, "B");
      rect(bx, by + 6, 6, 1, "b");
      // 広いパノラマ窓
      rect(bx + 1, by + 1, 4, 2, "c");
      px(bx + 1, by + 1, "W");
      px(bx + 4, by + 2, "B");
    }

    // 先頭（右上）の丸灯
    const lx = 17 + ox, ly = 9 + oy;
    px(lx, ly, lamp ? "W" : "Y");
    if (lamp) {
      px(lx + 1, ly, "Y");
      px(lx + 1, ly - 1, "Y");
    }

    return cv;
  };
})();
return funicular_8bit;
},
function(){
const snowcat_8bit = (() => {
  // 雪上車　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    h: "#983614", O: "#e0601a", o: "#fc9836", P: "#ffe09c",
    T: "#222630", t: "#444c5e", M: "#7a869c", S: "#bac8de",
    c: "#4cb2ec", Y: "#ffde44", W: "#ffffe4"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const rumble = t % 12 < 6 ? 0 : -1;
    const by = 6 + rumble;
    const flash = 0.5 + 0.5 * Math.sin(ph * 4);
    const lugOff = Math.floor(t * 0.4) % 3;

    // 後ろの荷台（左）
    rect(4, by + 2, 4, 2, "M");
    rect(4, by + 2, 4, 1, "S");
    rect(3, by + 4, 7, 3, "h");
    rect(3, by + 4, 7, 1, "M");
    px(5, by + 5, "t"); px(7, by + 5, "t");

    // 屋根の黄色い警告灯（くるりと明滅）
    rect(12, by - 1, 2, 2, flash > 0.6 ? "W" : flash > 0.3 ? "Y" : "o");
    if (flash > 0.55) {
      px(10, by - 1, "Y"); px(15, by - 1, "Y");
      px(12, by - 2, flash > 0.8 ? "W" : "Y");
    }

    // 橙色の角張った運転室（右向き）
    rect(10, by + 1, 6, 1, "P");
    rect(10, by + 2, 7, 2, "o");
    rect(10, by + 4, 8, 3, "O");
    rect(10, by + 6, 8, 1, "h");
    px(17, by + 3, "o");
    // 運転室の窓
    rect(11, by + 2, 3, 2, "c");
    px(11, by + 2, "S");
    rect(15, by + 2, 2, 2, "c");
    px(15, by + 2, "W");

    // 大きな黒い履帯（4つの転輪つき・力強く回転）
    rect(3, 13, 16, 5, "T");
    rect(2, 14, 18, 3, "T");
    // トレッド模様移動
    for (let x = 3; x <= 18; x++) {
      if ((x + lugOff) % 3 === 0) px(x, 13, "t");
      if ((x - lugOff + 18) % 3 === 0) px(x, 17, "t");
    }
    // 転輪
    for (const wx of [5, 9, 13, 16]) {
      rect(wx, 14, 2, 3, "M");
      px(wx + (lugOff % 2), 15, "S");
      px(wx, 15, "O");
    }

    return cv;
  };
})();
return snowcat_8bit;
},
function(){
const paraglider_8bit = (() => {
  // パラグライダー　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    R: "#e8383e", O: "#f88626", Y: "#fcd438", G: "#44c662",
    c: "#30b8f0", B: "#3a62e0", V: "#984ade", W: "#ffffff",
    D: "#343c56", M: "#7682a2"
  };
  const stripes = ["R", "O", "Y", "G", "c", "B", "V"];

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const swell = Math.sin(ph * 2) > 0 ? 1 : 0;
    const swing = Math.round(Math.sin(ph) * 2.2);
    const sx = 10 + swing;
    const sy = 17 - (Math.abs(swing) >= 2 ? 1 : 0);

    // 細い吊りひも
    for (const wx of [3, 6, 9, 12, 15, 18]) {
      const u = (wx - 10.5) / 8;
      const wy = Math.round(6 + u * u * 3);
      line(wx, wy, sx, sy - 1, "D");
    }

    // 虹色の大きな半月状の翼（風をはらんでふくらむ）
    for (let i = 0; i < 18; i++) {
      const x = 2 + i;
      const u = (i - 8.5) / 8.5;
      const arch = u * u * 3.8;
      const top = Math.round(3 + arch - (1 - u * u) * swell);
      const bot = Math.round(7 + arch + (1 - u * u) * swell * 0.4);
      const sCol = stripes[Math.min(6, Math.floor((i / 18) * 7))];
      for (let y = top; y <= bot; y++) {
        px(x, y, y === top && i % 3 !== 0 ? "W" : sCol);
      }
    }

    // 下の小さな吊り座（振り子揺れ・人なし）
    px(sx - 1, sy - 1, "M"); px(sx, sy - 1, "M");
    px(sx - 2, sy, "M"); px(sx - 1, sy, "D"); px(sx, sy, "D"); px(sx + 1, sy, "D");
    px(sx - 1, sy + 1, "D"); px(sx, sy + 1, "D");

    return cv;
  };
})();
return paraglider_8bit;
},
function(){
const balancewheel_8bit = (() => {
  // 立ち乗り二輪車　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    T: "#222634", t: "#444c62",
    M: "#7686a2", S: "#bacae4", W: "#f4f8ff",
    G: "#30d692", c: "#44a2f0"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const lean = Math.round((0.5 - 0.5 * Math.cos(ph)) * 1.8);
    const spin = Math.floor((t / 6) % 2);

    const wheel = (cx, cy, r) => {
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j);
          if (d > r + 0.25) continue;
          if (d >= r - 0.9) px(cx + i, cy + j, ((Math.abs(i) + Math.abs(j) + spin) % 2 === 0) ? "t" : "T");
          else if (d >= r - 1.5) px(cx + i, cy + j, "c");
          else if (d < 0.7) px(cx + i, cy + j, "M");
          else px(cx + i, cy + j, ((i + j + spin) % 2 === 0) ? "W" : "S");
        }
      }
    };

    // 奥の大きな黒タイヤ
    wheel(14, 14, 3);

    // 間の黒い踏み台
    rect(7, 13, 8, 2, "T");
    rect(8, 13, 6, 1, "t");

    // 長い銀のハンドル棒（わずかに前傾して直立へ戻る）
    const bx = 11, by = 13;
    const tx = bx + lean, ty = 3;
    line(bx, by, tx, ty, "S");
    line(bx - 1, by - 1, tx - 1, ty, "W");
    // 緑LED電源ランプ
    px(bx, by - 2, t % 12 < 6 ? "G" : "c");
    // 上部のT字ハンドル
    rect(tx - 3, ty, 6, 1, "S");
    px(tx - 3, ty, "T"); px(tx - 2, ty, "T");
    px(tx + 2, ty, "T"); px(tx + 3, ty, "T");

    // 手前の大きな黒タイヤ
    wheel(7, 15, 3);

    return cv;
  };
})();
return balancewheel_8bit;
}
]);
