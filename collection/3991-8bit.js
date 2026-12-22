window.pixelBatch("3991-8bit",[
function(){
const pour_over_dripper_8bit = (() => {
  // コーヒードリッパー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e8f4", g: "#acb8d4",
    f: "#ba8652", d: "#8e5e34", l: "#e0b27a",
    k: "#2a140e", c: "#522a18"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sp = t % 18;
    const cx = 10;

    // 下の透明ガラスサーバー
    for (let y = 11; y <= 19; y++) {
      let hw = 3;
      if (y === 11) hw = 3;
      else if (y <= 15) hw = 3 + (y - 12);
      else if (y <= 18) hw = 5;
      else hw = 4;
      for (let dx = -hw; dx <= hw; dx++) {
        let col = "s";
        if (y >= 15) col = y === 19 ? "g" : (dx <= -hw + 1 ? "c" : "k");
        else col = dx <= -hw + 1 ? "w" : dx >= hw - 1 ? "g" : "s";
        px(cx + dx, y, col);
      }
    }
    // サーバー右取っ手
    px(15, 13, "s"); px(16, 13, "s"); px(17, 14, "g");
    px(17, 15, "g"); px(17, 16, "g"); px(16, 17, "g"); px(15, 17, "g");
    // ガラスハイライト
    for (let y = 13; y <= 17; y++) px(cx - 4, y, "w");

    // 液面の波紋
    if (sp >= 11) {
      const r = Math.min(3, Math.round(((sp - 11) / 6) * 3));
      px(cx - r, 15, "c"); px(cx + r, 15, "c");
      if (r >= 1) px(cx, 15, "c");
    }

    // 落ちる黒いコーヒーの滴
    if (sp < 12) {
      const dy = 11 + Math.round((sp / 11) * 4);
      if (dy <= 15) {
        px(cx, dy, "k");
        if (dy > 11) px(cx, dy - 1, "c");
      }
    }

    // 茶色い紙フィルター
    for (let y = 2; y <= 5; y++) {
      const hw = 4;
      for (let dx = -hw; dx <= hw; dx++) {
        px(cx + dx, y, y === 2 && Math.abs(dx) <= 3 ? "k" : dx < -1 ? "l" : dx > 2 ? "d" : "f");
      }
    }
    px(cx - 1, 2, "c"); px(cx, 2, "c");

    // 白い円錐ドリッパー
    for (let y = 5; y <= 10; y++) {
      const hw = Math.round(5 - (y - 5) * 0.65);
      for (let dx = -hw; dx <= hw; dx++) {
        const rim = dx === -hw || dx === hw;
        px(cx + dx, y, dx > 1 || y === 10 ? "g" : rim ? "s" : (dx === 0 && y % 2 === 0) ? "s" : "w");
      }
    }
    // 鍔と小耳取っ手
    for (let dx = -5; dx <= 5; dx++) px(cx + dx, 10, dx < 1 ? "w" : "g");
    px(14, 6, "w"); px(15, 6, "s"); px(15, 7, "g"); px(15, 8, "g"); px(14, 8, "g");
    return canvas;
  };
})();
return pour_over_dripper_8bit;
},
function(){
const french_press_8bit = (() => {
  // フレンチプレス 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#2e3038", d: "#525662",
    S: "#8a98ae", s: "#c2cee0", w: "#f4f8ff",
    g: "#d6e8f6", c: "#4c2616", m: "#7a4222", r: "#a86230"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const press = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 2);
    const cx = 9, xL = 5, xR = 13;

    // プランジャー棒と上の丸つまみ（ゆっくり上下）
    const ky = 2 + press;
    px(cx - 1, ky, "w"); px(cx, ky, "s"); px(cx + 1, ky, "S");
    px(cx, ky + 1, "s");
    for (let y = ky + 2; y <= 6; y++) px(cx, y, "w");

    // 銀の蓋
    for (let dx = -3; dx <= 3; dx++) px(cx + dx, 6, dx < 0 ? "w" : dx > 1 ? "S" : "s");
    for (let x = xL - 1; x <= xR + 1; x++) px(x, 7, x < 8 ? "w" : x > 11 ? "S" : "s");
    // 左の注ぎ口
    px(xL - 2, 7, "w"); px(xL - 1, 8, "s");

    // 透明ガラス筒と深い茶色のコーヒー + 中のプランジャー板
    const meshY = 11 + press;
    for (let y = 8; y <= 17; y++) {
      for (let x = xL; x <= xR; x++) {
        const surfY = 10 + (Math.sin(ph + x * 0.8) > 0.5 ? 1 : 0);
        let col = "g";
        if (y < surfY) col = x > 11 ? "S" : x < 7 ? "w" : "g";
        else {
          col = y === surfY ? "r" : x < 8 ? "m" : "c";
          if (x === cx && y < meshY) col = "w";
          if (y === meshY) col = x % 2 === 0 ? "w" : "S";
        }
        px(x, y, col);
      }
    }

    // 銀の枠と底台座
    for (let y = 8; y <= 17; y++) {
      px(xL - 1, y, "w"); px(xR + 1, y, "S");
    }
    for (let x = xL - 1; x <= xR + 1; x++) {
      px(x, 17, x < 8 ? "w" : x > 11 ? "S" : "s");
      px(x, 18, x < 8 ? "s" : "S");
    }
    // ガラス光沢
    for (let y = 9; y <= 15; y++) px(xL + 1, y, y % 2 === 0 ? "w" : "g");

    // 右の黒い持ち手
    px(xR + 2, 9, "d"); px(xR + 3, 9, "k"); px(xR + 4, 10, "k");
    px(xR + 4, 11, "k"); px(xR + 4, 12, "k"); px(xR + 4, 13, "k");
    px(xR + 4, 14, "k"); px(xR + 3, 15, "k"); px(xR + 2, 15, "k");
    return canvas;
  };
})();
return french_press_8bit;
},
function(){
const moka_pot_8bit = (() => {
  // マキネッタ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#2e3038", d: "#525662",
    a: "#768498", b: "#a8b6ca", c: "#d8e4f2", w: "#ffffff",
    y: "#ceb066"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function facet(dx, hw, gf) {
    const u = dx / Math.max(1, hw);
    if (u < -0.34) return gf === 0 ? "w" : "c";
    if (u < 0.34) return gf === 1 ? "c" : "b";
    return gf === 2 ? "b" : "a";
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const gf = Math.floor((t / N) * 4) % 4;
    const cx = 10;

    // 頂上の黒いつまみ
    px(cx - 1, 3, "d"); px(cx, 3, "k"); px(cx + 1, 3, "k");
    px(cx, 4, "k");

    // 蓋と上部八角ボディ
    for (let y = 5; y <= 6; y++) {
      const hw = y === 5 ? 2 : 4;
      for (let dx = -hw; dx <= hw; dx++) px(cx + dx, y, y === 5 ? "w" : facet(dx, hw, gf));
    }
    for (let dx = -5; dx <= 5; dx++) px(cx + dx, 7, "k");
    for (let y = 8; y <= 12; y++) {
      const hw = y <= 9 ? 5 : y <= 11 ? 4 : 3;
      for (let dx = -hw; dx <= hw; dx++) px(cx + dx, y, facet(dx, hw, gf));
    }
    // 左の注ぎ口
    px(cx - 6, 7, "w"); px(cx - 6, 8, "c"); px(cx - 5, 9, "c");
    // くびれ
    for (let dx = -3; dx <= 3; dx++) px(cx + dx, 13, "k");
    // 下部八角ボイラー
    for (let y = 14; y <= 19; y++) {
      const hw = y <= 15 ? 3 : y <= 17 ? 4 : 5;
      for (let dx = -hw; dx <= hw; dx++) px(cx + dx, y, y === 19 ? "a" : facet(dx, hw, gf));
    }
    px(cx, 16, "y"); // 安全弁

    // 右の黒い丸持ち手
    px(15, 8, "d"); px(16, 8, "k"); px(17, 9, "k"); px(17, 10, "k");
    px(17, 11, "k"); px(17, 12, "k"); px(16, 13, "k"); px(15, 14, "k");

    // 蓋の隙間から立ち上る細い白い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 5 : 14;
      for (let j = 0; j < 4; j++) {
        const p = ((t / N) + i * 0.5 + j * 0.22) % 1;
        const y = 6 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.7);
        px(x, y, j >= 3 ? "c" : "w");
      }
    }
    return canvas;
  };
})();
return moka_pot_8bit;
},
function(){
const milk_frother_8bit = (() => {
  // ミルクフォーマー 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#2e3038", d: "#4c505c", l: "#727888",
    a: "#8e9cb2", s: "#c6d2e4", w: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const vib = (t & 1) === 0 ? 0 : 1;
    const cx = 11, cy = 10, ang = Math.PI * 0.75;
    const cs = Math.cos(ang), sn = Math.sin(ang);

    function dpx(u, v, c) {
      px(Math.round(cx + u * cs - v * sn), Math.round(cy + u * sn + v * cs), c);
    }

    // 長い銀の軸
    for (let u = -1; u <= 6; u += 0.5) {
      dpx(u, -0.5, "w");
      dpx(u, 0.5, "a");
    }
    // 右上のくすみ黒い持ち手
    for (let u = -9; u <= -1; u += 0.5) {
      const hw = u <= -8 ? 1.0 : 1.7;
      for (let v = -hw; v <= hw; v += 0.5) {
        dpx(u, v, v < -0.5 ? "l" : v > 0.7 ? "k" : "d");
      }
    }
    dpx(-1, -1, "w"); dpx(-1, 0, "s"); dpx(-1, 1, "a");
    dpx(-5, -0.5, "w"); dpx(-4, -0.5, "s");

    // 先端の丸いコイルリング（4段階の素早い回転・振動）
    const phase = t % 4;
    const wx = 5 + (phase === 1 ? 1 : 0), wy = 16;
    if (phase === 0 || phase === 2) {
      px(wx - 2, wy - 1, phase === 0 ? "w" : "a"); px(wx - 1, wy - 2, "w");
      px(wx, wy - 2, phase === 0 ? "s" : "w"); px(wx + 1, wy - 1, "a");
      px(wx + 2, wy, phase === 0 ? "a" : "w"); px(wx + 1, wy + 1, "s");
      px(wx, wy + 2, "w"); px(wx - 1, wy + 2, "s");
      px(wx - 2, wy + 1, "a"); px(wx - 2, wy, "s");
    } else {
      px(wx - 1, wy - 2, "s"); px(wx, wy - 2, "w"); px(wx + 1, wy - 1, phase === 1 ? "w" : "s");
      px(wx + 1, wy, "s"); px(wx + 1, wy + 1, "a"); px(wx, wy + 2, phase === 1 ? "s" : "w");
      px(wx - 1, wy + 1, "w"); px(wx - 1, wy, "a");
    }

    // 白い回転光沢のきらめき
    if (phase === 0) { px(2, 15, "w"); px(8, 17, "w"); px(5, 19, "s"); }
    else if (phase === 1) { px(2, 17, "w"); px(8, 14, "w"); px(5, 13, "s"); }
    else if (phase === 2) { px(2, 16, "s"); px(8, 16, "w"); px(4, 19, "w"); }
    else { px(3, 14, "w"); px(8, 18, "s"); px(6, 13, "w"); }
    return canvas;
  };
})();
return milk_frother_8bit;
},
function(){
const tumbler_cup_8bit = (() => {
  // 断熱タンブラー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#5e7a66", m: "#86a48e", l: "#aecab6", g: "#d6e8da",
    k: "#363e44", c: "#5c6670",
    a: "#a4b2c2", s: "#e0eaf6", w: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.08;
    const sheenU = -0.9 + (t / N) * 1.8;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const pivX = 10, pivY = 18;

    function rpx(lx, ly, c) {
      px(Math.round(pivX + lx * cs - ly * sn), Math.round(pivY + lx * sn + ly * cs), c);
    }

    // 斜めに伸びる細い銀のストロー
    for (let k = 0; k <= 5; k += 0.5) {
      rpx(1 + k * 0.55, -13 - k * 0.65, "s");
      rpx(1.8 + k * 0.55, -13 - k * 0.65, "a");
    }

    // マットなくすみセージグリーンの本体
    for (let ly = -11; ly <= 0; ly++) {
      const v = (ly + 11) / 11;
      const hw = Math.round(4 - v * 1.0);
      for (let lx = -hw; lx <= hw; lx++) {
        const u = lx / Math.max(1, hw);
        let c = "m";
        if (u > 0.45 || ly === 0) c = "d";
        else if (u < -0.35) c = "l";
        if (Math.abs(u - sheenU) < 0.25 && ly < 0) c = "g";
        rpx(lx, ly, c);
      }
    }
    // 下の金属縁
    for (let lx = -3; lx <= 3; lx++) rpx(lx, 0, lx < 0 ? "s" : "a");

    // 濃いチャコールの上蓋
    for (let ly = -13; ly <= -12; ly++) {
      const hw = ly === -13 ? 3 : 4;
      for (let lx = -hw; lx <= hw; lx++) rpx(lx, ly, ly === -13 || lx < -1 ? "c" : "k");
    }
    return canvas;
  };
})();
return tumbler_cup_8bit;
},
function(){
const tea_infuser_8bit = (() => {
  // ティーインフューザー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#3e4a5c", d: "#707e94", m: "#a8b6cc", l: "#dee8f6", w: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.24;
    const pivX = 10, pivY = 3;

    // 先端の小さな葉型チャーム
    px(pivX - 2, pivY, "l"); px(pivX - 1, pivY, "w"); px(pivX, pivY, "m");
    px(pivX + 1, pivY, "m"); px(pivX + 2, pivY, "d");
    px(pivX - 1, pivY - 1, "l"); px(pivX, pivY - 1, "l");
    px(pivX, pivY + 1, "d"); px(pivX + 1, pivY + 1, "d");

    // 細い銀の鎖
    const len = 11;
    for (let k = 2; k <= len - 4; k++) {
      const cx = Math.round(pivX + Math.sin(ang) * k);
      const cy = Math.round(pivY + Math.cos(ang) * k);
      px(cx, cy, k % 2 === 0 ? "l" : "d");
    }

    // 丸い網目の銀の球形茶こし
    const bx = Math.round(pivX + Math.sin(ang) * len);
    const by = Math.round(pivY + Math.cos(ang) * len);
    const r = 4.3;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        let col = "m";
        if (dy === 0) col = dx < -1 ? "l" : dx > 1 ? "d" : "m";
        else if ((dx & 1) === 0 && (dy & 1) === 0) col = dx < -1 && dy < -1 ? "m" : "k";
        else if (dx < -1 && dy < -1) col = "l";
        else if (dx > 1 || dy > 1) col = "d";
        if (d > 0.85) col = dx < 0 && dy < 0 ? "l" : "d";
        px(bx + dx, by + dy, col);
      }
    }
    // 金具の蝶番とつや
    px(bx + 5, by, "d");
    px(bx - 2, by - 2, "w");
    if (Math.abs(Math.sin(ph)) > 0.65) {
      px(bx - 2, by - 3, "w");
      px(bx - 3, by - 2, "w");
    }
    return canvas;
  };
})();
return tea_infuser_8bit;
},
function(){
const foam_soap_pump_8bit = (() => {
  // 泡ソープディスペンサー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", m: "#e8e8ee", s: "#c2c6d4", d: "#98a0b2",
    f: "#d6e0f0", a: "#bac6da", k: "#7a869c"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    let press = 0, foam = 0;
    if (t < 10) {
      press = t >= 5 ? 2 : t >= 2 ? 1 : 0;
      foam = Math.max(0, (t - 4) / 6);
    } else if (t < 30) {
      press = 2;
      foam = 1 + 0.2 * Math.sin(((t - 10) / 20) * Math.PI * 2);
    } else if (t < 40) {
      const k = (t - 30) / 10;
      press = Math.round(2 * (1 - k));
      foam = Math.max(0, 1 - k * 1.15);
    }

    const cx = 12;
    // くすみ白い丸みのある陶器風ボトル
    for (let y = 9; y <= 19; y++) {
      const hw = (y === 9 || y === 19) ? 3 : 4;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = "m";
        if (dx <= -hw + 1) c = "w";
        else if (dx >= hw || y === 19) c = "d";
        else if (dx >= hw - 1 || y === 18) c = "s";
        px(cx + dx, y, c);
      }
    }
    // 銀の首カラー
    for (let dx = -2; dx <= 2; dx++) px(cx + dx, 8, dx < 0 ? "w" : dx > 0 ? "k" : "a");

    // 上のポンプ頭（押し下げ）
    const hy = 3 + press;
    for (let y = hy + 2; y <= 7; y++) {
      px(cx - 1, y, "w"); px(cx, y, "a"); px(cx + 1, y, "k");
    }
    for (let dx = -4; dx <= 3; dx++) {
      px(cx + dx, hy, dx > 1 ? "s" : "w");
      px(cx + dx, hy + 1, dx > 1 ? "d" : "m");
    }
    // 左向きの注ぎ口
    px(cx - 5, hy + 1, "w"); px(cx - 6, hy + 1, "m"); px(cx - 6, hy + 2, "s");

    // 注ぎ口からぷくっと出るもこもこ泡
    if (foam > 0.15) {
      const fx = cx - 7, fy = hy + 4;
      px(fx, fy, "w");
      if (foam > 0.45) {
        px(fx - 1, fy, "w"); px(fx + 1, fy, "f"); px(fx, fy - 1, "w"); px(fx, fy + 1, "f");
      }
      if (foam > 0.85) {
        px(fx - 2, fy, "w"); px(fx - 1, fy + 1, "f"); px(fx + 1, fy + 1, "a");
        px(fx - 1, fy + 3, "w");
      }
    }
    return canvas;
  };
})();
return foam_soap_pump_8bit;
},
function(){
const bath_bomb_8bit = (() => {
  // バスボム 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#fcbace", P: "#e286a8", h: "#ffe0ea",
    b: "#9ad4f6", B: "#6ca6da", c: "#ceeeff",
    l: "#e0c6f6", w: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const jit = t % 6 === 1 || t % 6 === 4 ? 1 : t % 6 === 2 ? -1 : 0;
    const cx = 10 + (jit > 0 ? 1 : 0), cy = 11, r = 6.2;

    // 桃色と水色のマーブル模様の丸いバスボム
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        const u = dx / r, v = dy / r;
        const swirl = Math.sin(u * 3.5 + v * 2.5 + Math.sin(v * 3.0 - u * 1.4) * 1.2);
        const shade = (dx * 0.45 + dy * 0.55) / r + (d > 0.8 ? 0.35 : 0);
        let col = "l";
        if (swirl > 0.3) col = shade > 0.35 ? "P" : shade < -0.35 ? "h" : "p";
        else if (swirl < -0.3) col = shade > 0.35 ? "B" : shade < -0.35 ? "c" : "b";
        else col = shade > 0.4 ? "P" : shade < -0.35 ? "w" : "l";
        if (dy === 0) col = swirl > 0 ? "P" : "B";
        px(cx + dx, cy + dy, col);
      }
    }
    px(cx - 3, cy - 3, "w"); px(cx - 2, cy - 3, "h");

    // 周囲へふわりと浮かぶパステル色のシュワシュワ泡
    const bubs = [
      [3, 9, "p", 0], [18, 9, "b", 8], [5, 5, "w", 16], [16, 5, "h", 24],
      [9, 4, "c", 32], [13, 5, "l", 40], [3, 14, "c", 20], [18, 14, "h", 28],
      [7, 17, "b", 12], [14, 17, "p", 36]
    ];
    for (const [bx, by, col, off] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const py = Math.round(by - prog * 3);
      if (py >= 2 && py <= 19) px(bx, py, prog < 0.3 ? "w" : col);
    }
    return canvas;
  };
})();
return bath_bomb_8bit;
},
function(){
const eco_shopping_bag_8bit = (() => {
  // 折りたたみエコバッグ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#52603a", k: "#667648", m: "#7e9058", l: "#a4b678", h: "#c2d498"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breeze = Math.sin(ph) * 0.9;
    const cx = 10;

    // 後ろの持ち手輪
    for (let y = 3; y <= 7; y++) {
      const hw = y === 3 ? 3 : y === 4 ? 4 : 5;
      if (y === 3) {
        for (let dx = -hw; dx <= hw; dx++) px(cx + dx, y, "k");
      } else {
        px(cx - hw, y, "k"); px(cx + hw, y, "k");
      }
    }

    // 柔らかい布袋本体（風にそよぐ揺れとしわ）
    for (let y = 7; y <= 18; y++) {
      const v = (y - 7) / 11;
      const sway = Math.round(breeze * v * v);
      const hw = (y === 18) ? 5 : 6;
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / hw;
        const fold = Math.sin(u * 4.2 + v * 2.0 - Math.sin(ph) * 0.9);
        let col = "m";
        if (fold > 0.4 && u < 0.35) col = "l";
        else if (fold < -0.4 || u > 0.65 || y === 18) col = "d";
        if (fold > 0.78 && u < 0 && y < 16) col = "h";
        if (y === 7) col = "d";
        else if (y === 8) col = "l";
        px(cx + dx + sway, y, col);
      }
    }

    // 右下の小さな収納ポケット
    const ps = Math.round(breeze * 0.6);
    for (let y = 13; y <= 16; y++) {
      for (let x = cx + 1 + ps; x <= cx + 4 + ps; x++) {
        const border = y === 13 || y === 16 || x === cx + 1 + ps || x === cx + 4 + ps;
        px(x, y, border ? "d" : y === 14 ? "l" : "m");
      }
    }
    px(cx + 2 + ps, 14, "h");

    // 前の持ち手2本
    for (let y = 3; y <= 9; y++) {
      if (y === 3) {
        for (let dx = -2; dx <= 2; dx++) px(cx + dx, y, "l");
      } else {
        px(cx - 3 - (y > 4 ? 1 : 0), y, y >= 7 ? "l" : "m");
        px(cx + 3 + (y > 4 ? 1 : 0), y, y >= 7 ? "d" : "m");
      }
    }
    return canvas;
  };
})();
return eco_shopping_bag_8bit;
},
function(){
const lunch_bento_box_8bit = (() => {
  // 二段ランチボックス 12fps・48コマ（記念の #4000）
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e4f0", g: "#b0b8ce",
    d: "#9c622e", m: "#ce924e", l: "#eec076", i: "#4c301e",
    N: "#182656", n: "#2a4286", b: "#5276c4"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    let lift = 0;
    if (t >= 8 && t < 16) lift = t >= 12 ? 2 : 1;
    else if (t >= 16 && t < 28) lift = 2;
    else if (t >= 28 && t < 36) lift = t < 32 ? 1 : 0;
    const sheenX = 4 + Math.round((t / N) * 14);
    const cx = 10, rx = 7;

    // 下段の白い楕円容器
    for (let y = 13; y <= 17; y++) {
      const hw = y === 17 ? 5 : y === 16 ? 6 : rx;
      for (let dx = -hw; dx <= hw; dx++) {
        let col = dx < -2 ? "w" : dx > 3 || y >= 16 ? "g" : "s";
        if (Math.abs(cx + dx - sheenX) <= 0 && dx < 2 && y < 16) col = "w";
        px(cx + dx, y, col);
      }
    }
    // 段の境目
    for (let dx = -rx; dx <= rx; dx++) px(cx + dx, 12, "g");

    // 上段の白い楕円容器
    for (let y = 8; y <= 11; y++) {
      for (let dx = -rx; dx <= rx; dx++) {
        let col = dx < -2 ? "w" : dx > 3 ? "g" : "s";
        if (Math.abs(cx + dx - sheenX) <= 0 && dx < 2) col = "w";
        px(cx + dx, y, col);
      }
    }
    // 蓋が浮いた時にのぞく内縁
    if (lift > 0) {
      for (let dx = -rx + 1; dx <= rx - 1; dx++) px(cx + dx, 8, "i");
    }

    // 中央の濃紺ゴムバンド
    for (let y = 8; y <= 17; y++) {
      const bw = y === 17 ? 1 : 2;
      for (let dx = -bw; dx <= bw; dx++) {
        let col = dx < 0 ? "b" : dx > 0 ? "N" : "n";
        if (y === 12) col = "N";
        px(cx + dx, y, col);
      }
    }

    // 明るい木目の楕円蓋（わずかに浮いて閉じる）
    const ly = 6 - lift;
    for (let y = ly - 2; y <= ly + 2; y++) {
      const hw = (y === ly - 2 || y === ly + 2) ? 5 : rx;
      for (let dx = -hw; dx <= hw; dx++) {
        let col = "m";
        if (y === ly - 1 || (y === ly && dx < -1)) col = "l";
        if (y === ly + 2 || dx > 4 || (y === ly + 1 && (dx & 3) === 0)) col = "d";
        if (Math.abs(cx + dx - sheenX) <= 1 && y === ly - 1) col = "w";
        px(cx + dx, y, col);
      }
    }

    // 蓋が閉じている時は濃紺バンドが上まで掛かる
    if (lift <= 0) {
      for (let y = ly - 2; y <= 7; y++) {
        for (let dx = -2; dx <= 2; dx++) px(cx + dx, y, dx < 0 ? "b" : dx > 0 ? "N" : "n");
      }
    }
    return canvas;
  };
})();
return lunch_bento_box_8bit;
}
]);
