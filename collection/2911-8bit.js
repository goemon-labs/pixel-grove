window.pixelBatch("2911-8bit",[
function(){
const waterskis_8bit = (() => {
  // 水上スキー　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    b: "#1256ae", B: "#2898f0", c: "#7ed6ff",
    y: "#c28610", Y: "#f8cc30", g: "#fff298",
    W: "#ffffff", D: "#2c3042", M: "#606c84",
    r: "#d6c6a8", s: "#928062"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k, k2) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, step = 0;
    for (;;) {
      px(x0, y0, k2 && step % 2 === 0 ? k2 : k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
      step++;
    }
  }
  function drawSki(ox, oy, mainC, darkC, hiC) {
    for (let i = 0; i <= 9; i++) {
      px(ox + i, oy, i < 7 ? hiC : "W");
      px(ox + i, oy + 1, mainC);
      px(ox + i, oy + 2, darkC);
    }
    px(ox + 1, oy, "W"); px(ox + 2, oy, "W");
    // 先端の上反り
    px(ox + 10, oy, mainC); px(ox + 10, oy - 1, hiC);
    px(ox + 11, oy - 1, mainC); px(ox + 11, oy - 2, "W");
    px(ox + 12, oy - 2, hiC);
    // 足を入れる黒いビンディング
    px(ox + 3, oy - 2, "M"); px(ox + 4, oy - 2, "M"); px(ox + 5, oy - 2, "D");
    px(ox + 2, oy - 1, "D"); px(ox + 3, oy - 1, "D"); px(ox + 4, oy - 1, "D"); px(ox + 5, oy - 1, "D");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const b1 = Math.round(Math.sin(ph) * 0.7);
    const b2 = Math.round(Math.sin(ph + Math.PI) * 0.7);
    const sway = Math.round(Math.sin(ph * 2) * 0.6);

    // ぴんと張って揺れる引き綱とT字ハンドル
    const hx = 17, hy = 5 + sway;
    line(11, 10 + Math.round((b1 + b2) * 0.3), hx, hy, "r", "s");
    px(hx + 1, hy - 1, "r"); px(hx + 1, hy + 1, "s");
    px(hx + 2, hy - 2, "M"); px(hx + 2, hy - 1, "D"); px(hx + 2, hy, "D"); px(hx + 2, hy + 1, "D");

    // 黄色いスキー板（奥）と青いスキー板（手前）
    drawSki(2, 9 + b1, "Y", "y", "g");
    drawSki(5, 16 + b2, "B", "b", "c");

    return cv;
  };
})();
return waterskis_8bit;
},
function(){
const hydrofoil_8bit = (() => {
  // 水中翼船　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#2e3e62", M: "#627ca8", S: "#b6ceec", A: "#eaf2fc", W: "#ffffff",
    b: "#1458b2", B: "#2898f0", c: "#76d6ff", e: "#c2f4ff"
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

    const lift = Math.round(Math.sin(ph) * 1.1);
    const cy = 10 - lift;

    // 後部から後ろへ飛ぶ白い水しぶき
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      const sx = 6 - Math.round(u * 4);
      const sy = cy + 6 - Math.round(Math.sin(u * Math.PI) * (1.8 + (k % 2)));
      if (sx >= 1) {
        px(sx, sy, u < 0.5 ? "W" : "e");
        if (k === 0 && u < 0.6 && sx + 1 <= 20) px(sx + 1, sy, "c");
      }
    }

    // 後ろの水中翼と支柱
    px(7, cy + 3, "M"); px(7, cy + 4, "D"); px(6, cy + 5, "D");
    rect(4, cy + 6, 4, 1, "B");
    rect(4, cy + 7, 3, 1, "b");

    // 前のV字支柱とメイン水中翼
    px(13, cy + 3, "D"); px(14, cy + 4, "D");
    px(15, cy + 3, "S"); px(14, cy + 5, "D");
    rect(11, cy + 6, 6, 1, "c");
    rect(11, cy + 7, 5, 1, "b");

    // レーダーフィン
    px(9, cy - 4, "B"); px(10, cy - 4, "B"); px(10, cy - 3, "D"); px(9, cy - 3, "D");

    // 流線型の白い船室と青窓
    rect(7, cy - 2, 8, 1, "W");
    rect(6, cy - 1, 10, 1, "c");
    px(9, cy - 1, "D"); px(12, cy - 1, "D");
    px(16, cy - 1, "b"); px(17, cy, "b");

    // 白と青の流線型船体（右向き）
    rect(4, cy, 14, 1, "W");
    rect(4, cy + 1, 16, 1, "A");
    px(19, cy, "A"); px(20, cy + 1, "W");
    rect(5, cy + 2, 14, 1, "B");
    px(19, cy + 2, "b");
    rect(6, cy + 3, 11, 1, "S");
    px(17, cy + 3, "b");

    return cv;
  };
})();
return hydrofoil_8bit;
},
function(){
const maglevtrain_8bit = (() => {
  // 未来リニア　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#222e4e", M: "#6278a0", S: "#b0c6e4", A: "#e4eefa", W: "#ffffff",
    b: "#1258b2", B: "#229af4", c: "#7ee4ff", e: "#d6faff"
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

    const floatY = Math.round(Math.sin(ph) * 0.9);
    const cy = 12 + floatY;
    const p1 = 22 - (t * 0.9) % 22;
    const p2 = 22 - ((t + 24) * 0.9) % 22;

    // 車体下のわずかな浮遊光点（軌道なし）
    for (let x = 2; x <= 20; x += 3) {
      const dm = Math.min(Math.abs(x - p1), Math.abs(x - p2));
      if (dm < 2) px(x, cy + 4, "e");
      else if (dm < 4) px(x, cy + 4, "c");
      else if (x % 6 === 2) px(x, cy + 4, "B");
    }

    // 長い流線型の白い先頭車（右向き x=2..21）
    // 上面シルエット
    for (let x = 2; x <= 10; x++) px(x, cy - 3, "W");
    px(11, cy - 3, "A"); px(12, cy - 2, "W"); px(13, cy - 2, "W"); px(14, cy - 1, "W");
    px(15, cy - 1, "W"); px(16, cy, "W"); px(17, cy, "W"); px(18, cy + 1, "W"); px(19, cy + 1, "W");

    // 胴体白部と窓・運転席キャノピー
    for (let x = 2; x <= 11; x++) px(x, cy - 2, "A");
    for (let x = 2; x <= 13; x++) px(x, cy - 1, "A");
    for (let x = 2; x <= 15; x++) px(x, cy, "A");
    for (let x = 2; x <= 20; x++) px(x, cy + 1, "S");
    // 客室窓と流線型運転席窓
    px(3, cy - 2, "D"); px(4, cy - 2, "c");
    px(6, cy - 2, "D"); px(7, cy - 2, "c");
    px(9, cy - 2, "D"); px(10, cy - 2, "c");
    px(11, cy - 1, "c"); px(12, cy - 1, "D"); px(13, cy - 1, "D"); px(14, cy, "D"); px(15, cy, "c");
    // 青い上部アクセントライン
    for (let x = 2; x <= 12; x++) px(x, cy, "B");
    px(20, cy + 1, "W"); px(21, cy + 2, "W"); // 先頭スリット灯

    // 後方へ流れる青い発光帯
    for (let x = 2; x <= 20; x++) {
      const dm = Math.min(Math.abs(x - p1), Math.abs(x - p2));
      px(x, cy + 2, dm < 1.5 ? "e" : dm < 3.2 ? "c" : "B");
      px(x, cy + 3, dm < 2.2 ? "B" : "M");
    }
    px(21, cy + 2, "c");
    px(3, cy - 1, "S");

    return cv;
  };
})();
return maglevtrain_8bit;
},
function(){
const armoredcar_8bit = (() => {
  // 装甲車　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    d: "#202e24", G: "#364e34", g: "#54724a", L: "#7e9e6c", W: "#bacea8",
    T: "#22262e", t: "#424854", M: "#76808c", S: "#b0bcc8", c: "#62c6e8"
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

    const rumble = (t % 12 < 6) ? 0 : -1;
    const cy = 9 + rumble;
    const spin = Math.floor((t / 6) % 2);

    // 奥側タイヤ3つ（計6輪）
    for (const wx of [5, 11, 16]) {
      rect(wx, 14, 3, 3, "T");
      px(wx + 1, 14, "t");
    }

    // 屋根アンテナとハッチ
    px(4, cy - 3, "G"); px(4, cy - 2, "G"); px(4, cy - 1, "g");
    rect(7, cy - 3, 4, 1, "W");
    rect(6, cy - 2, 6, 2, "L");
    rect(7, cy - 1, 4, 1, "G");

    // 暗緑色の斜め装甲車体（右向き）
    rect(3, cy, 11, 1, "L");
    rect(2, cy + 1, 14, 2, "g");
    px(15, cy + 1, "L"); px(16, cy + 2, "L"); px(17, cy + 3, "g"); px(18, cy + 4, "g");
    rect(2, cy + 3, 17, 2, "g");
    rect(2, cy + 5, 17, 2, "G");
    rect(3, cy + 6, 15, 1, "d");
    // 装甲スリット窓とパネル継ぎ目・ヘッドライト
    px(13, cy + 1, "c"); px(14, cy + 1, "c");
    px(9, cy + 2, "d"); px(10, cy + 2, "d");
    px(7, cy + 1, "d"); px(7, cy + 2, "d"); px(7, cy + 3, "d");
    px(18, cy + 4, "W"); px(19, cy + 4, "W");

    // 手前側の大径黒タイヤ3つ（力強く回転）
    const tire = (cx, ty) => {
      rect(cx - 1, ty - 2, 3, 5, "T");
      rect(cx - 2, ty - 1, 5, 3, "T");
      // トレッドの回転ハイライト
      if (spin === 0) {
        px(cx - 1, ty - 2, "t"); px(cx + 1, ty + 2, "t");
        px(cx + 2, ty - 1, "t"); px(cx - 2, ty + 1, "t");
        px(cx, ty - 1, "S"); px(cx, ty, "M");
      } else {
        px(cx + 1, ty - 2, "t"); px(cx - 1, ty + 2, "t");
        px(cx - 2, ty - 1, "t"); px(cx + 2, ty + 1, "t");
        px(cx + 1, ty, "S"); px(cx, ty, "M");
      }
      px(cx, ty, "d");
    };
    tire(4, 16);
    tire(10, 16);
    tire(16, 16);

    return cv;
  };
})();
return armoredcar_8bit;
},
function(){
const royalcarriage_8bit = (() => {
  // 馬車　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    n: "#162e72", B: "#2656b2", b: "#5898e8",
    g: "#b07a16", G: "#eebc30", Y: "#ffee8a",
    H: "#62381e", J: "#9a602e", W: "#fff6d6", c: "#76c6f2"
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

    const swing = Math.round(Math.sin(ph) * 0.85);
    const spin = Math.floor((t / 6) % 2);

    const wheel = (cx, cy, r, dark) => {
      const rim = dark ? "H" : "J";
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j);
          if (d >= r - 0.8 && d <= r + 0.35) px(cx + i, cy + j, j < 0 ? rim : "H");
        }
      }
      // 回転スポーク
      if (spin === 0) {
        for (let k = -r + 1; k < r; k++) { px(cx + k, cy, rim); px(cx, cy + k, rim); }
      } else {
        for (let k = -r + 1; k < r; k++) {
          if (Math.abs(k) < r) { px(cx + k, cy + k, rim); px(cx + k, cy - k, rim); }
        }
      }
      px(cx, cy, "G");
    };

    // 奥の2輪（4輪であることを表現）
    wheel(7, 15, 2, true);
    wheel(17, 15, 2, true);

    // 曲線シャシーと御者台（右前方）
    rect(4, 14, 13, 1, "g");
    rect(5, 13, 11, 1, "G");
    px(16, 13, "g"); px(17, 12, "g"); px(17, 11, "G");
    px(17, 10, "H"); px(18, 10, "H");
    px(18, 14, "J"); px(19, 14, "J"); px(20, 14, "J");

    // 吊り下げられた青い丸客室（金飾り付き・前後に揺れる）
    const cx = 10 + swing;
    // 屋根の金王冠
    px(cx - 1, 3, "G"); px(cx, 2, "Y"); px(cx + 1, 3, "G");
    rect(cx - 2, 4, 5, 1, "G");
    // 客室本体
    rect(cx - 3, 5, 7, 1, "b");
    rect(cx - 4, 6, 9, 2, "B");
    rect(cx - 4, 8, 9, 1, "G"); // 金帯
    rect(cx - 4, 9, 9, 2, "B");
    rect(cx - 3, 11, 7, 1, "n");
    rect(cx - 2, 12, 5, 1, "g");
    // 左右の金縁・窓・灯り
    px(cx - 4, 6, "G"); px(cx + 4, 6, "G");
    px(cx - 4, 10, "g"); px(cx + 4, 10, "g");
    rect(cx - 1, 6, 3, 3, "c");
    px(cx - 1, 6, "W"); px(cx, 6, "W");
    px(cx, 10, "G"); px(cx, 11, "G");
    px(cx + 5, 8, "Y"); // ランタン

    // 手前の木製スポーク大車輪2つ
    wheel(5, 15, 3, false);
    wheel(15, 16, 3, false);

    return cv;
  };
})();
return royalcarriage_8bit;
},
function(){
const flyingcarpet_8bit = (() => {
  // 空飛ぶじゅうたん　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    m: "#62142a", M: "#9a1e36", R: "#ce3448",
    g: "#ba7e16", G: "#f4c634", Y: "#fff08e",
    b: "#264886", W: "#eedcb8"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 滑らかな横波（隙間なし・右向きにわずかに右上がり）
    const w = 15; // x = 3..17
    const h = 7;  // 厚み7px
    const wave = (u) => Math.sin(u * Math.PI * 2.0 + ph * 2) * 1.8;
    const slope = (u) => Math.cos(u * Math.PI * 2.0 + ph * 2);

    const colTop = (iu) => {
      const u = iu / (w - 1);
      return Math.round(7.8 - u * 1.4 + wave(u));
    };

    const tassel = (x, y, delay, dir) => {
      const sw = Math.round(Math.sin(ph * 2 - delay) * 0.9);
      px(x + dir, y + 1, "Y");
      px(x + dir + sw, y + 2, "G");
    };

    // 奥の房飾り
    tassel(3, colTop(0), 1.0, -1);
    tassel(17, colTop(w - 1), 0.3, 1);

    // 隙間なく埋まる波打つえんじ地＋金幾何学模様のじゅうたん
    for (let iu = 0; iu < w; iu++) {
      const x = 3 + iu;
      const y0 = colTop(iu);
      const u = iu / (w - 1);
      const lit = slope(u) > 0;
      for (let iv = 0; iv < h; iv++) {
        const y = y0 + iv;
        const v = iv / (h - 1);
        const edge = iu === 0 || iu === w - 1 || iv === 0 || iv === h - 1;
        const inner = !edge && (iu === 1 || iu === w - 2 || iv === 1 || iv === h - 2);
        const d = Math.abs(u - 0.5) * 2 + Math.abs(v - 0.5) * 2;
        let col = lit ? "R" : "M";
        if (edge) col = (iu + iv) % 2 === 0 ? "G" : "g";
        else if (inner) col = "W";
        else if (d < 0.28) col = "Y";
        else if (d < 0.5) col = "b";
        else if (d < 0.7) col = "G";
        px(x, y, col);
      }
      // 裏面の厚み陰
      px(x, y0 + h, "m");
    }

    // 手前の房飾り（遅れて揺れる）
    tassel(3, colTop(0) + h - 1, 1.3, -1);
    tassel(17, colTop(w - 1) + h - 1, 0.6, 1);

    return cv;
  };
})();
return flyingcarpet_8bit;
},
function(){
const magicbroom_8bit = (() => {
  // 魔法のほうき　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    h: "#442416", H: "#764224", J: "#a86c3e",
    b: "#9a6c22", B: "#d4a23e", G: "#f8d46a",
    r: "#921828", R: "#e03038", P: "#ff8676",
    Y: "#ffe85c", W: "#ffffda"
  };

  function px(x, y, k) {
    if (!k || k === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function line(x0, y0, x1, y1, k, hi) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, k);
      if (hi) px(x0, y0 - 1, hi);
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

    const bob = Math.round(Math.sin(ph) * 1.3);
    const sweep = Math.round(Math.sin(ph * 2) * 0.6);
    const tail = Math.sin(ph * 2 - 0.6) > 0 ? 0 : 1;
    const cy = 11 + bob;

    // 穂の先からこぼれて消える二つの金色の星粒
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const sx = 4 - Math.round(u * 2) + k;
      const sy = cy + 3 + k * 2 + Math.round(u * 3);
      if (sy <= 19) {
        px(sx, sy, "W");
        if (u < 0.45) {
          px(sx - 1, sy, "Y"); px(sx + 1, sy, "Y");
          px(sx, sy - 1, "Y"); px(sx, sy + 1, "Y");
        }
      }
    }

    // 左の束ねた金色の穂
    const bristle = [
      "..BBGG",
      ".GGGBB",
      "BBBBbb",
      "bBBGGb",
      ".bbBBb",
      "..bbb."
    ];
    for (let j = 0; j < bristle.length; j++) {
      for (let i = 0; i < bristle[j].length; i++) {
        const ch = bristle[j][i];
        if (ch !== ".") px(2 + i, cy + j - 1 + (i < 2 ? sweep : 0), ch);
      }
    }

    // 右上へ長く伸びる濃い茶色の木の柄
    line(8, cy + 2, 19, cy - 3, "H", "J");
    line(8, cy + 3, 19, cy - 2, "h");
    px(19, cy - 3, "J"); px(20, cy - 4, "H");

    // 穂の付け根に結ばれた赤いリボン
    px(7, cy - 1, "R"); px(9, cy - 1, "P");
    px(8, cy, "P"); px(8, cy + 1, "R"); px(8, cy + 2, "R"); px(8, cy + 3, "r");
    px(7, cy + 4, "r"); px(6, cy + 5 + tail, "r");
    px(8, cy + 4, "R"); px(7, cy + 5 + (1 - tail), "R");

    return cv;
  };
})();
return magicbroom_8bit;
},
function(){
const escapepod_8bit = (() => {
  // 脱出ポッド　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#343e58", M: "#7686a8", S: "#bacae4", A: "#eaf0fa", W: "#ffffff",
    h: "#a43a16", O: "#ec6c20", o: "#ffa838", Y: "#ffea76",
    b: "#1860ae", c: "#58cafc"
  };

  const pod = [
    "....oO........",
    "...OAAWWAA....",
    "..OAAWWAAWWO..",
    ".DOOOWWAAWWO..",
    "DDhOOWAcMAWWo.",
    ".DOOOAAbcSAAO.",
    "DDhOOWASSSAWO.",
    ".DOOAAASSSMO..",
    "...hAMMMMMh...",
    "....Oh........"
  ];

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

    const bob = Math.round(Math.sin(ph) * 1.1);
    const breath = 0.5 + 0.5 * Math.sin(ph * 4);
    const fl = breath > 0.55 ? 2 : 1;
    const oy = 6 + bob;

    // 息づく橙色の短い逆噴射炎（左端ノズルから）
    const flame = (ny, big) => {
      px(5, ny, "W");
      px(4, ny, "Y");
      px(3, ny, big ? "o" : "O");
      if (big && fl >= 2) {
        px(2, ny, "O");
        px(4, ny - 1, "O"); px(4, ny + 1, "O");
      } else {
        px(4, ny + (ny < oy + 5 ? -1 : 1), "O");
      }
    };
    flame(oy + 3, breath > 0.35);
    flame(oy + 6, true);

    // 白と橙の丸いカプセル本体・丸窓・安定翼
    for (let j = 0; j < pod.length; j++) {
      for (let i = 0; i < pod[j].length; i++) {
        px(6 + i, oy + j, pod[j][i]);
      }
    }

    return cv;
  };
})();
return escapepod_8bit;
},
function(){
const hovercar_8bit = (() => {
  // 空飛ぶ車　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#344262", M: "#7486a8", S: "#b6c6e0", A: "#e8f0fa", W: "#ffffff",
    b: "#1460b2", B: "#28a8f4", c: "#8eecff", Y: "#ffea80"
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

    const bob = Math.round(Math.sin(ph) * 1.1);
    const seq = Math.floor(t / 12);
    const hlOn = Math.sin(ph * 4) > 0;
    const cy = 10 + bob;

    const ring = (cx, ry, idx) => {
      const hot = seq === idx;
      rect(cx - 1, ry, 3, 1, "D");
      px(cx - 1, ry + 1, hot ? "c" : "B");
      px(cx, ry + 1, hot ? "W" : "c");
      px(cx + 1, ry + 1, hot ? "c" : "B");
      if (hot) {
        px(cx - 1, ry + 2, "c");
        px(cx + 1, ry + 2, "c");
      }
    };

    // 奥の2つの浮遊リング（計4つ）
    ring(8, cy + 3, 0);
    ring(16, cy + 3, 2);

    // 丸いガラスドームキャノピー
    rect(7, cy - 4, 6, 1, "W");
    rect(6, cy - 3, 8, 2, "B");
    rect(7, cy - 3, 4, 1, "c");
    px(8, cy - 3, "W");
    rect(6, cy - 1, 9, 1, "b");

    // 銀と水色の丸い未来型車体（右向き）
    rect(4, cy - 1, 13, 1, "W");
    rect(3, cy, 15, 2, "A");
    px(17, cy, "W");
    // 水色のサイドライン
    rect(4, cy + 1, 13, 1, "B");
    px(5, cy + 1, "c"); px(10, cy + 1, "c");
    rect(3, cy + 2, 14, 1, "M");
    rect(5, cy + 3, 11, 1, "S");

    // 前照灯の光
    px(18, cy + 1, hlOn ? "W" : "Y");
    px(19, cy + 1, hlOn ? "Y" : "W");
    if (hlOn) { px(20, cy, "Y"); px(20, cy + 2, "Y"); }

    // 手前の2つの浮遊リング
    ring(6, cy + 4, 1);
    ring(14, cy + 4, 3);

    return cv;
  };
})();
return hovercar_8bit;
},
function(){
const walkermech_8bit = (() => {
  // 多脚歩行メカ　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#303648", M: "#5e6880", S: "#9aa8c2",
    y: "#c28010", Y: "#f2be26", g: "#ffea6c", W: "#fffce0",
    b: "#1860a8", c: "#4cc4fa"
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

    const bob = Math.round(Math.sin(ph * 2) * 0.7);
    const cy = 9 + bob;
    const s1 = Math.sin(ph) > 0.3 ? 1 : Math.sin(ph) < -0.3 ? -1 : 0;
    const l1 = Math.cos(ph) > 0.25 ? 1 : 0;
    const s2 = -s1;
    const l2 = Math.cos(ph + Math.PI) > 0.25 ? 1 : 0;

    const leg = (hx, hy, kx, ky, fx, fy, far) => {
      line(hx, hy, kx, ky, far ? "D" : "S");
      line(kx, ky, fx, fy, far ? "D" : "M");
      px(kx, ky, far ? "y" : "Y");
      px(fx, fy, "D"); px(fx + (fx < 10 ? -1 : 1), fy, "D");
    };

    // 奥の2本の関節脚
    leg(8, cy + 2, 5 + s2, cy + 4, 6 + s2, 16 - l2, true);
    leg(13, cy + 2, 16 + s1, cy + 4, 15 + s1, 16 - l1, true);

    // 下部ハブリング
    rect(7, cy + 2, 7, 2, "M");
    rect(7, cy + 3, 7, 1, "D");

    // アンテナ
    px(8, cy - 5, "M"); px(8, cy - 6, t % 12 < 6 ? "g" : "Y");

    // 黄色い丸いコックピット（右向き）
    rect(8, cy - 4, 5, 1, "g");
    rect(7, cy - 3, 7, 1, "Y");
    px(8, cy - 3, "W"); px(9, cy - 3, "W");
    rect(6, cy - 2, 9, 4, "Y");
    rect(7, cy + 2, 7, 1, "y");
    // 警告しま模様
    px(7, cy + 1, "D"); px(9, cy + 1, "D"); px(11, cy + 1, "D"); px(13, cy + 1, "D");
    // 青い丸いガラス窓（右向き）
    rect(11, cy - 2, 3, 3, "b");
    px(11, cy - 2, "W"); px(12, cy - 2, "c"); px(12, cy - 1, "c"); px(13, cy - 1, "c");

    // 手前の2本の関節脚（交互に踏み出す）
    leg(8, cy + 3, 3 + s1, cy + 2, 4 + s1, 18 - l1, false);
    leg(13, cy + 3, 18 + s2, cy + 2, 17 + s2, 18 - l2, false);

    return cv;
  };
})();
return walkermech_8bit;
}
]);
