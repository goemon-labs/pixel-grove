window.pixelBatch("2941-8bit",[
function(){
const microscopeslide_8bit = (() => {
  // プレパラート　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    S: "#7c9cc4", A: "#c2dcf4", a: "#e8f4ff", W: "#ffffff",
    c: "#5e86be", n: "#183e94", B: "#2a72da", b: "#62b2f8", e: "#b0e2ff"
  };

  function px(x, y, k) {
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

    const sheen = -3 + (t / N) * 28;
    const wx = Math.round(Math.sin(ph) * 0.7);
    const wy = Math.round(Math.cos(ph * 2) * 0.5);

    // 細長い透明ガラス板（青灰リム陰つき）と左の曇りラベル部
    rect(2, 7, 18, 8, "A");
    rect(2, 7, 18, 1, "S");
    rect(2, 14, 18, 1, "c");
    rect(2, 15, 18, 1, "S");
    rect(2, 8, 3, 6, "a");
    px(2, 8, "W"); px(3, 8, "W"); px(4, 8, "W");
    for (let y = 7; y <= 14; y++) px(5, y, "S");

    // 中央の青い細胞標本（わずかに揺れる）
    const sx = 12 + wx, sy = 10 + wy;
    rect(sx - 2, sy, 5, 2, "B");
    rect(sx - 1, sy - 1, 3, 4, "B");
    px(sx - 2, sy, "e"); px(sx + 2, sy + 1, "b");
    px(sx - 1, sy, "n"); px(sx, sy, "n"); px(sx + 1, sy + 1, "n");

    // 四角いカバーガラス枠
    for (let x = 8; x <= 16; x++) { px(x, 7, "W"); px(x, 14, "c"); }
    for (let y = 7; y <= 14; y++) { px(8, y, "W"); px(16, y, "c"); }

    // 斜めに横切る白い反射光
    for (let y = 8; y <= 13; y++) {
      for (let x = 3; x <= 19; x++) {
        const diag = (x - sheen) + (y - 10.5) * 0.85;
        if (Math.abs(diag) < 0.85) {
          // 標本核の上は残しつつガラス上をきらめかせる
          if (x >= sx - 1 && x <= sx + 1 && y >= sy && y <= sy + 1) continue;
          px(x, y, "W");
        }
      }
    }

    return cv;
  };
})();
return microscopeslide_8bit;
},
function(){
const barmagnet_8bit = (() => {
  // 棒磁石　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    r: "#881622", R: "#d62a30", P: "#fc726c",
    b: "#123e98", B: "#2472e0", s: "#68bafc",
    c: "#229ae4", e: "#92e8ff", W: "#ffffff"
  };

  function px(x, y, k) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flow = t / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5;

    // 周囲を取り巻く水色の点線磁力線（左赤→右青へ流れる光の粒）
    const arc = (ry, dir, dots) => {
      for (let k = 0; k < dots; k++) {
        const u = ((k / dots) + flow) % 1;
        const ang = Math.PI * (1 - u);
        const x = Math.round(cx + Math.cos(ang) * 8.5);
        const y = Math.round(cy + dir * (2.6 + Math.sin(ang) * ry));
        const mid = Math.abs(u - 0.5) < 0.16;
        px(x, y, mid ? "W" : (k % 2 === 0 ? "e" : "c"));
      }
    };
    arc(6.0, -1, 7);
    arc(3.5, -1, 5);
    arc(6.0, 1, 7);
    arc(3.5, 1, 5);

    // 左が赤・右が青の棒磁石本体（文字なし・立体天面つき）
    rect(4, 8, 7, 1, "P");
    rect(11, 8, 7, 1, "s");
    rect(4, 9, 7, 3, "R");
    rect(11, 9, 7, 3, "B");
    rect(4, 12, 7, 1, "r");
    rect(11, 12, 7, 1, "b");
    // 左端面
    rect(3, 9, 1, 3, "r");
    // 中央境界ライン
    px(10, 8, "r"); px(11, 8, "b");
    // 右端ハイライト
    px(17, 9, "s");

    return cv;
  };
})();
return barmagnet_8bit;
},
function(){
const newtoncradle_8bit = (() => {
  // ニュートンのゆりかご　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#2a2e42", M: "#62708e", S: "#a4b6d4", A: "#d8e4f6",
    W: "#ffffff", c: "#7aceff"
  };

  function px(x, y, k) {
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

    // f0でも左端の球が跳ね上がった見せ場フレームにする
    const s = Math.sin(ph - 1.1);
    const lAng = s < 0 ? s * 0.48 : 0;
    const rAng = s > 0 ? s * 0.48 : 0;
    const barY = 5, len = 8;

    // 銀のフレームと暗い台座（横幅広くして5球がくっきり並ぶ）
    rect(3, 18, 18, 2, "D");
    rect(3, 18, 18, 1, "M");
    rect(3, 5, 1, 13, "S"); px(3, 5, "W");
    rect(20, 5, 1, 13, "M");
    rect(3, 4, 18, 1, "W");
    rect(3, 5, 18, 1, "S");

    // 5つの丸い金属球（中央3球が接して並ぶ）と細い吊り糸
    const restX = [6, 9, 12, 15, 18];
    const angs = [lAng, 0, 0, 0, rAng];

    for (let k = 0; k < 5; k++) {
      const ax = restX[k];
      const bx = Math.round(ax + Math.sin(angs[k]) * len);
      const by = Math.round(barY + Math.cos(angs[k]) * len);
      line(ax, barY + 1, bx, by, "M");
    }

    for (let k = 0; k < 5; k++) {
      const ax = restX[k];
      const bx = Math.round(ax + Math.sin(angs[k]) * len);
      const by = Math.round(barY + Math.cos(angs[k]) * len);
      px(bx - 1, by, "S"); px(bx, by, "W"); px(bx + 1, by, "M");
      px(bx - 1, by + 1, "A"); px(bx, by + 1, "S"); px(bx + 1, by + 1, "D");
      px(bx - 1, by + 2, "M"); px(bx, by + 2, "D"); px(bx + 1, by + 2, "D");
    }

    // 衝突時の小さな閃光
    if (Math.abs(s) < 0.16) {
      const ix = s <= 0 ? 7 : 16;
      px(ix, 12, "c"); px(ix, 16, "W");
    }

    return cv;
  };
})();
return newtoncradle_8bit;
},
function(){
const electroscope_8bit = (() => {
  // 箔検電器　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    D: "#303446", M: "#7a8aa8", S: "#9cb4d6", A: "#d8eafc", W: "#ffffff",
    g: "#ba8616", G: "#f8cc34", Y: "#fff498",
    c: "#2aa8f6", e: "#b0f2ff"
  };

  function px(x, y, k) {
    if (x < 2 || y < 1 || x >= S - 2 || y >= S - 2) return;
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

    // f0でも金箔がハの字に開き青い火花が灯る見せ場フレームにする
    const charge = Math.max(0, Math.sin(ph + 1.1));
    const spread = Math.round(charge * 3.0);

    // 暗い台座リング
    rect(7, 17, 8, 2, "D");
    rect(8, 17, 6, 1, "M");

    // 透明な丸底ガラス瓶（青灰リム陰つき）
    const cx = 10.5, cy = 12.5;
    for (let j = 7; j <= 17; j++) {
      for (let i = 5; i <= 16; i++) {
        const nx = (i - cx) / 5.4;
        const ny = (j - cy) / 4.8;
        const nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        if (nd > 0.72) px(i, j, nx + ny < -0.2 ? "W" : "S");
        else px(i, j, "A");
      }
    }

    // 瓶首とゴム栓
    rect(8, 6, 6, 3, "S");
    rect(9, 6, 4, 3, "D");
    px(9, 6, "M"); px(10, 6, "M");

    // 中の金属棒
    for (let y = 5; y <= 11; y++) px(10, y, "W");
    for (let y = 5; y <= 11; y++) px(11, y, "M");

    // 二枚の金箔（ハの字に開いて閉じる）
    line(10, 11, 10 - spread, 15, "Y");
    line(11, 11, 11 + spread, 15, "G");
    px(10 - spread, 15, "g");
    px(11 + spread, 15, "g");

    // ガラス左上の反射光
    px(7, 10, "W"); px(6, 11, "W");

    // 上部の金属円板
    rect(7, 4, 8, 1, "W");
    rect(6, 5, 10, 1, "S");
    rect(7, 5, 8, 1, "M");

    // 青い火花（帯電時に円板上に点灯）
    if (charge > 0.25) {
      px(13, 2, "e"); px(14, 2, "W"); px(15, 2, "c");
      px(14, 1, "c"); px(14, 3, "c");
    }

    return cv;
  };
})();
return electroscope_8bit;
},
function(){
const geigercounter_8bit = (() => {
  // 放射線測定器　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    y: "#b07a10", Y: "#eeba24", g: "#ffe45c",
    W: "#fffcf4", S: "#c2cee0",
    D: "#262a38", M: "#58607a",
    R: "#d62630", P: "#ff766c"
  };

  function px(x, y, k) {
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

    const twitch = Math.sin(ph * 5) * 0.55 + Math.sin(ph * 11) * 0.25 + 0.1;
    const blink = t % 6 < 3;

    // 黄色い本体と棒状探知器をつなぐ黒いコード
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const cx = Math.round(13 + u * 5);
      const cy = Math.round(15 + Math.sin(u * Math.PI * 1.4) * 3);
      px(cx, cy, "D");
    }

    // 右の黒い棒状探知器（プローブ）
    rect(17, 4, 2, 11, "D");
    rect(17, 4, 1, 10, "M");
    rect(16, 6, 4, 1, "M");
    rect(16, 9, 4, 1, "M");

    // 上部ハンドル
    rect(5, 4, 7, 1, "M");
    rect(5, 5, 1, 2, "D");
    rect(11, 5, 1, 2, "D");

    // 黄色い角丸本体（文字・数字なし）
    rect(3, 6, 11, 1, "g");
    rect(2, 7, 13, 10, "Y");
    rect(3, 17, 11, 1, "y");
    rect(14, 7, 1, 10, "y");

    // 白い扇形メーター画面と揺れる赤い針
    rect(4, 8, 9, 5, "W");
    rect(4, 8, 9, 1, "S");
    px(5, 9, "D"); px(7, 9, "D"); px(9, 9, "D"); px(11, 9, "R");
    const nAng = -Math.PI / 2 + twitch * 0.85;
    const nx = Math.round(8 + Math.cos(nAng) * 3.5);
    const ny = Math.round(12 + Math.sin(nAng) * 3.2);
    line(8, 12, nx, ny, "R");
    px(8, 12, "D");

    // 点滅する赤い灯とダイヤル・スピーカー溝
    px(5, 15, blink ? "P" : "R");
    px(11, 14, "M"); px(11, 15, "D"); px(12, 15, "D");
    px(8, 14, "y"); px(8, 15, "y");

    return cv;
  };
})();
return geigercounter_8bit;
},
function(){
const centrifuge_8bit = (() => {
  // 遠心分離機　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    S: "#94aecf", A: "#d6e4f6", W: "#fcfdff",
    b: "#1860a8", B: "#30a4e8", c: "#7ed6fc",
    D: "#303e58", G: "#30d872", g: "#baffce"
  };

  function px(x, y, k) {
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
    const spin = ph * 6;
    const ledOn = t % 8 < 4;
    ctx.clearRect(0, 0, S, S);

    // 白と水色の低い丸型卓上本体（明るい背景向けの青灰陰つき）
    rect(3, 11, 16, 4, "A");
    rect(3, 11, 4, 4, "W");
    rect(16, 11, 3, 4, "S");
    rect(3, 14, 16, 2, "B");
    rect(4, 16, 14, 1, "b");
    rect(5, 17, 12, 1, "S");
    // 前面操作部と緑の点滅ランプ
    rect(8, 14, 6, 2, "D");
    px(9, 15, ledOn ? "g" : "G");
    px(11, 15, "B");
    px(13, 15, "S");

    // 上部透明ぶたの縁と中の青い回転チャンバー
    const cx = 10.5, cy = 9.5;
    for (let j = 5; j <= 13; j++) {
      for (let i = 3; i <= 18; i++) {
        const nx = (i - cx) / 7.6;
        const ny = (j - cy) / 4.0;
        const nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        if (nd > 0.72) px(i, j, nx + ny < -0.15 ? "W" : "S");
        else if (ny > 0.25 && nd > 0.45) px(i, j, "D");
        else px(i, j, "b");
      }
    }

    // 素早く回転する青い回転台と小さな管
    for (let j = 7; j <= 11; j++) {
      for (let i = 5; i <= 16; i++) {
        const nx = (i - cx) / 5.4;
        const ny = (j - cy) / 2.6;
        const nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        const ang = Math.atan2(ny, nx) - spin;
        px(i, j, nd < 0.14 ? "W" : Math.cos(ang * 3) > 0.3 ? "c" : "B");
      }
    }
    for (let k = 0; k < 6; k++) {
      const ang = k * Math.PI / 3 + spin;
      const tx = Math.round(cx + Math.cos(ang) * 4.0);
      const ty = Math.round(cy + Math.sin(ang) * 1.8);
      px(tx, ty, "W");
    }

    // 上ぶたガラス反射
    px(6, 7, "W"); px(7, 6, "W"); px(8, 6, "c");

    return cv;
  };
})();
return centrifuge_8bit;
},
function(){
const benzenemodel_8bit = (() => {
  // 分子構造模型　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    d: "#20222e", D: "#3e4456", M: "#7a869e",
    S: "#8ea4c6", A: "#d8e4f4", W: "#ffffff"
  };

  function px(x, y, k) {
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5;
    const yaw = Math.sin(ph) * 0.62;
    const tilt = 0.2;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    const project = (x, y, z) => {
      const rx = x * cyaw + z * syaw;
      const rz = -x * syaw + z * cyaw;
      const ry = y * ct - rz * st;
      const pz = y * st + rz * ct;
      return { x: Math.round(cx + rx), y: Math.round(cy + ry), z: pz };
    };

    const carbons = [], hydrogens = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6;
      carbons.push({ ...project(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 0), kind: "C" });
      hydrogens.push({ ...project(Math.cos(a) * 7.8, Math.sin(a) * 7.8, 0), kind: "H" });
    }

    const items = [];
    for (let k = 0; k < 6; k++) {
      const a = carbons[k], b = carbons[(k + 1) % 6], h = hydrogens[k];
      items.push({ type: "bond", p1: a, p2: b, z: (a.z + b.z) * 0.5 - 0.5 });
      items.push({ type: "bond", p1: a, p2: h, z: (a.z + h.z) * 0.5 - 0.5 });
      items.push({ type: "atom", p: a, z: a.z });
      items.push({ type: "atom", p: h, z: h.z });
    }
    items.sort((u, v) => u.z - v.z);

    const gloss = Math.sin(ph) > 0;
    for (const it of items) {
      if (it.type === "bond") {
        line(it.p1.x, it.p1.y, it.p2.x, it.p2.y, "S");
      } else {
        const p = it.p;
        if (p.kind === "C") {
          px(p.x, p.y - 1, "D");
          px(p.x - 1, p.y, gloss ? "M" : "D");
          px(p.x, p.y, "D");
          px(p.x + 1, p.y, "d");
          px(p.x, p.y + 1, "d");
          px(p.x - (gloss ? 0 : 1), p.y - 1, "M");
        } else {
          px(p.x, p.y, gloss ? "W" : "A");
          px(p.x + 1, p.y, "S");
          px(p.x, p.y + 1, "S");
          px(p.x + 1, p.y + 1, "S");
        }
      }
    }

    return cv;
  };
})();
return benzenemodel_8bit;
},
function(){
const plantcell_8bit = (() => {
  // 植物細胞　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    d: "#20562e", G: "#368a42", g: "#68bc5c",
    m: "#b0e498", M: "#e0f6ce",
    c: "#2488c6", C: "#76d4f6", W: "#cef6ff",
    n: "#183a94", B: "#3872e2", b: "#88bafc"
  };

  function px(x, y, k) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy) / 0.92;
    return Math.max(ay * 0.866 + ax * 0.5, ay);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 10.5, cy = 10.5;

    // 緑の厚い六角形の細胞壁と淡い緑の細胞質（x=2..19 占有82%）
    for (let j = 2; j <= 19; j++) {
      for (let i = 2; i <= 19; i++) {
        const dx = i - cx, dy = j - cy;
        const hd = hexDist(dx, dy);
        if (hd > 7.8) continue;
        if (hd > 6.1) px(i, j, dy < -2 ? "g" : dy > 3 ? "d" : "G");
        else px(i, j, dx + dy < -2 ? "M" : "m");
      }
    }

    // 大きな水色の液胞
    for (let j = 8; j <= 14; j++) {
      for (let i = 10; i <= 15; i++) {
        const nx = (i - 12.2) / 2.8;
        const ny = (j - 11) / 2.6;
        const nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        if (nd > 0.68) px(i, j, "c");
        else if (nx < -0.2 && ny < -0.2) px(i, j, "W");
        else px(i, j, "C");
      }
    }

    // 青い丸核（濃青の核小体つき）
    for (let j = 8; j <= 11; j++) {
      for (let i = 6; i <= 9; i++) {
        const nx = (i - 7.5) / 1.8;
        const ny = (j - 9.5) / 1.8;
        if (nx * nx + ny * ny > 1.0) continue;
        if (i === 6 && j === 8) px(i, j, "b");
        else if (i === 8 && j === 10) px(i, j, "n");
        else px(i, j, "B");
      }
    }

    // 壁の内側をゆっくり一方向に巡る緑の葉緑体（5個）
    for (let k = 0; k < 5; k++) {
      const ang = k * Math.PI * 2 / 5 + ph;
      const ox = Math.round(cx + Math.cos(ang) * 4.8);
      const oy = Math.round(cy + Math.sin(ang) * 4.2);
      px(ox, oy, "g");
      px(ox + 1, oy, "G");
      px(ox, oy + 1, "d");
    }

    return cv;
  };
})();
return plantcell_8bit;
},
function(){
const whitecell_8bit = (() => {
  // 白血球　12fps・48コマ
  const S = 22, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    s: "#9a8bc2", A: "#d8cef2", a: "#f2eeff", W: "#ffffff",
    p: "#441a76", P: "#7630b6", L: "#b062ea"
  };

  function px(x, y, k) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 9.5, cy = 10.5;
    // f0でも右へ短い仮足を伸ばした見せ場フレームにする
    const pod = Math.max(0, Math.sin(ph + 1.1)) * 3.0;

    // ぷにぷに波打つ淡い白紫の丸い細胞（青紫リム陰つき）
    for (let j = 2; j <= 19; j++) {
      for (let i = 2; i <= 19; i++) {
        const dx = i - cx, dy = j - cy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const wobble = Math.sin(ang * 5 + ph * 2) * 0.36 + Math.cos(ang * 3 - ph) * 0.28;
        const bulge = Math.pow(Math.max(0, Math.cos(ang)), 4) * pod;
        const target = 6.4 + wobble + bulge;
        if (r > target) continue;
        const u = r / target;
        if (u > 0.78) px(i, j, "s");
        else if (Math.hypot(dx + 2.0, dy + 2.0) < 2.2) px(i, j, "W");
        else if (dx + dy > 2.6) px(i, j, "A");
        else px(i, j, "a");
      }
    }

    // 中の濃い紫の多葉核（3つの丸い葉＋架橋）
    const off = Math.round(pod * 0.28);
    px(8 + off, 9, "p"); px(9 + off, 9, "p"); px(8 + off, 11, "p");
    px(6 + off, 8, "L"); px(7 + off, 8, "P"); px(6 + off, 9, "P"); px(7 + off, 9, "p");
    px(10 + off, 8, "L"); px(11 + off, 8, "P"); px(10 + off, 9, "p"); px(11 + off, 9, "p");
    px(8 + off, 12, "L"); px(9 + off, 12, "P"); px(8 + off, 13, "P"); px(9 + off, 13, "p");

    return cv;
  };
})();
return whitecell_8bit;
},
function(){
const neuron_8bit = (() => {
  // 神経細胞　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = {
    n: "#163686", B: "#2666d0", b: "#5ea8f8",
    s: "#2aa4d4", c: "#76def8", e: "#cef8ff",
    Y: "#faca30", W: "#fffcce"
  };

  function px(x, y, k) {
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
    const pulseX = 6 + (t / N) * 16;
    ctx.clearRect(0, 0, S, S);

    const sx = 6, sy = 11;

    // 細長い軸索と右端の分岐終末
    line(sx + 2, sy, 19, sy, "B");
    line(19, sy, 21, sy - 3, "b");
    line(19, sy, 21, sy, "B");
    line(19, sy, 21, sy + 3, "n");
    px(21, sy - 3, "b"); px(21, sy, "b"); px(21, sy + 3, "B");

    // 3つの水色の髄鞘（信号通過時に黄色・白に光る）
    for (const mx of [11, 14, 17]) {
      const lit = Math.abs(mx - pulseX) < 1.8;
      px(mx, sy - 1, lit ? "Y" : "e");
      px(mx + 1, sy - 1, lit ? "Y" : "c");
      px(mx, sy, lit ? "W" : "c");
      px(mx + 1, sy, lit ? "W" : "c");
      px(mx, sy + 1, lit ? "Y" : "s");
      px(mx + 1, sy + 1, lit ? "Y" : "s");
    }

    // 左の星形の青い細胞体と樹状突起
    const rays = [
      [-4, -5], [-4, 0], [-4, 5], [-1, -5], [-1, 5], [2, -4], [2, 4]
    ];
    for (const [rx, ry] of rays) line(sx, sy, sx + rx, sy + ry, ry < 0 ? "b" : "B");
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) === 2 && Math.abs(j) === 2) continue;
        px(sx + i, sy + j, i + j < -1 ? "b" : i + j > 1 ? "n" : "B");
      }
    }

    // 細胞体核（信号発生時に輝く）
    const birth = pulseX < 9;
    px(sx, sy, birth ? "W" : "e");
    px(sx - 1, sy, birth ? "Y" : "c");

    // 軸索を右端まで駆け抜ける黄色い電気信号の光
    if (pulseX <= 21) {
      const ip = Math.round(pulseX);
      px(ip, sy, "W");
      px(ip - 1, sy, "Y");
      if (ip + 1 <= 21) px(ip + 1, sy, "Y");
    }

    return cv;
  };
})();
return neuron_8bit;
}
]);
