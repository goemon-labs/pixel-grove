window.pixelBatch("3461-8bit",[
function(){
const neon_rain_canopy_8bit = (() => {
  // サイバー発光シェルター 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", d: "#24283a", m: "#4c5470", s: "#8692b0", l: "#cad6ec",
    B: "#142c58", b: "#24609a", c: "#4eb0e4", a: "#a2e8ff", w: "#ffffff",
    V: "#6822a8", v: "#a84ef4"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const flowX = 2 + (t % 20);

    // 背面ガラススクリーン
    rect(5, 8, 14, 9, "B");
    for (let y = 8; y <= 16; y++) {
      for (let x = 5; x <= 18; x++) {
        if ((x + y) % 3 === 0) px(x, y, "b");
      }
    }

    // ガラス面を滑る雨粒の光
    const drops = [[7, 0], [11, 5], [15, 10], [9, 13], [16, 2]];
    for (const [dx, off] of drops) {
      const ry = 8 + ((Math.floor(t / 2) + off) % 8);
      px(dx, ry, "a");
      if (ry + 1 <= 16) px(dx, ry + 1, "c");
      if (ry - 1 >= 8 && (t % 4 < 2)) px(dx, ry - 1, "w");
    }

    // 支柱と脚
    rect(4, 9, 2, 10, "m"); rect(4, 9, 1, 10, "s");
    rect(18, 9, 2, 10, "d"); rect(18, 9, 1, 10, "m");
    rect(3, 19, 4, 1, "d");
    rect(17, 19, 4, 1, "d");

    // 金属ベンチ
    rect(7, 15, 10, 2, "l");
    rect(7, 16, 10, 1, "s");
    rect(8, 17, 1, 2, "d");
    rect(15, 17, 1, 2, "d");

    // 曲線ガラス屋根
    for (let x = 2; x <= 21; x++) {
      const u = (x - 11.5) / 9.5;
      const topY = Math.round(4 + u * u * 3.2);
      px(x, topY, "b");
      px(x, topY + 1, "c");
      px(x, topY + 2, "B");
      // ネオン管リム（水色と紫＋左から右へ流れる光）
      const near = Math.abs(x - flowX) <= 1 || Math.abs(x - ((flowX + 8) % 20 + 2)) <= 1;
      const baseCol = (x < 12) ? "c" : "v";
      const edgeCol = near ? "w" : (x < 12 ? "a" : "V");
      px(x, topY, edgeCol);
      px(x, topY + 2, baseCol);
    }

    return canvas;
  };
})();
return neon_rain_canopy_8bit;
},
function(){
const maglev_rail_pylon_8bit = (() => {
  // 磁気浮上ガイド支柱 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161426", d: "#545c72", m: "#8892aa", s: "#bac4d8", l: "#e2e8f4", w: "#f6f8ff",
    B: "#1c5498", b: "#30b0f6", a: "#84e8ff", c: "#eafcff",
    Y: "#8a5a14", y: "#ffba3e"
  };

  const pylon = [
    "....llllm.mssssd....",
    ".....llllmssssd.....",
    "......lllssssd......",
    ".......llsmmd.......",
    ".......llsmmd.......",
    ".......llsmmd.......",
    ".......llsmmd.......",
    ".......llsmmd.......",
    "......mllsssmd......",
    ".....dddddddddd....."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const pulseRow = 7 - (Math.floor(t / 2) % 4); // 手前(7)→奥(4)
    const blink = (t % 16) < 8;

    // Y字の白いコンクリート支柱と台座
    paint(pylon, 1, 9);

    // 上部の磁気コイル軌道デッキ（台形）
    for (let y = 4; y <= 8; y++) {
      const inset = 8 - y;
      const x0 = 2 + Math.floor(inset * 0.5);
      const x1 = 19 - Math.floor(inset * 0.5);
      for (let x = x0; x <= x1; x++) {
        if (y === 8) px(x, y, "d");
        else if (x === x0 || x === x1) px(x, y, "s");
        else if (Math.abs(x - 10.5) <= 2.5) {
          // 中央磁気コイル軌道（手前から奥へパルス）
          if (y === pulseRow) px(x, y, "c");
          else if (Math.abs(y - pulseRow) === 1) px(x, y, "a");
          else px(x, y, "b");
        } else if (Math.abs(x - 10.5) <= 4.5 && y === 7 - (pulseRow % 2)) {
          px(x, y, "a");
        } else {
          px(x, y, y < 6 ? "w" : "l");
        }
      }
    }

    // 軌道サイドランプ
    px(2, 8, blink ? "y" : "Y");
    px(19, 8, blink ? "y" : "Y");
    px(10, 8, blink ? "a" : "B");
    px(11, 8, blink ? "a" : "B");

    return canvas;
  };
})();
return maglev_rail_pylon_8bit;
},
function(){
const cybernetic_arm_8bit = (() => {
  // サイバー義手 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141022", d: "#1c2030", m: "#363c54", s: "#687490", l: "#a4b2ce", h: "#dee8f8",
    B: "#1a68a2", c: "#30c2f4", a: "#88f2ff", w: "#e8fcff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const grip = 0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2); // 0=open, 1=closed
    const pulse = Math.sin((t / 48) * Math.PI * 6) > 0.2;
    const glow = pulse ? "a" : "c";

    // 左端ソケットカラー
    rect(2, 9, 2, 6, "m");
    rect(2, 9, 2, 2, "l");
    rect(2, 13, 2, 2, "d");

    // 内部の水色人工筋繊維
    rect(4, 10, 9, 4, "B");
    rect(4, 11, 9, 2, glow);
    if (pulse) { px(6, 11, "w"); px(9, 12, "w"); }

    // 分割された黒銀の前腕装甲プレート
    rect(4, 8, 4, 2, "l"); rect(4, 8, 4, 1, "h");
    rect(9, 8, 4, 2, "s"); rect(9, 8, 3, 1, "l");
    rect(4, 14, 4, 2, "d"); rect(9, 14, 4, 2, "m");
    // 隙間アクセント
    px(8, 9, glow); px(8, 14, glow);

    // 手首ジョイント
    rect(13, 9, 2, 6, "d");
    px(13, 11, "w"); px(14, 12, glow);

    // 手のひら甲プレート
    rect(15, 9, 3, 6, "s");
    rect(15, 9, 3, 2, "l");
    rect(15, 13, 3, 2, "m");
    px(16, 11, glow);

    // 5本の金属指（滑らかに握って開く）
    const curl = Math.round(grip * 2);
    // 親指（下側）
    if (curl === 0) {
      px(16, 15, "l"); px(17, 16, "s"); px(18, 16, "m");
    } else if (curl === 1) {
      px(17, 15, "l"); px(18, 15, "s"); px(19, 14, "m");
    } else {
      px(17, 15, "s"); px(18, 14, "d");
    }
    // 4本指（上→下）
    const fRows = [8, 10, 12, 14];
    for (let i = 0; i < 4; i++) {
      const fy = fRows[i];
      const len = i === 1 ? 4 : i === 3 ? 2 : 3;
      if (curl === 0) {
        for (let k = 0; k < len; k++) {
          px(18 + k, fy, k === 0 ? "l" : k === 1 ? "s" : "m");
        }
        if (i < 3) px(18 + len - 1, fy, "h");
      } else if (curl === 1) {
        px(18, fy, "l");
        px(19, fy, "s");
        px(20, Math.min(15, fy + 1), "d");
      } else {
        px(18, fy, "s");
        px(19, Math.min(15, fy + 1), "d");
      }
    }

    return canvas;
  };
})();
return cybernetic_arm_8bit;
},
function(){
const holo_wrist_band_8bit = (() => {
  // ホログラム腕時計 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141224", d: "#222636", m: "#40465e", s: "#6c7690", l: "#a4aec8",
    B: "#123860", b: "#165890", c: "#2cb6ee", a: "#7cecff", w: "#e4fcff",
    G: "#1c6b36", g: "#44ec76"
  };

  const band = [
    "..smmmmmmmmmms..",
    ".dmmddddddddmmd.",
    ".dmddddddddddmd.",
    "dmmddddddddddmmd",
    "dmmllllllllllmmd",
    "dmmsmmmmmmsmmmmd",
    "dmmddddddddddmmd",
    ".dddddddddddddd."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const greenOn = (t % 16) < 8;

    // 金属リストバンド本体
    paint(band, 3, 12);
    for (let x = 7; x <= 14; x++) px(x, 12, (x % 2 === 0) ? "a" : "c");
    // 側面グリーンLED
    px(16, 15, greenOn ? "g" : "G");
    px(16, 16, greenOn ? "w" : "G");

    // 立体ホログラム画面フレーム（深い青背景）
    for (let y = 3; y <= 11; y++) {
      for (let x = 4; x <= 17; x++) {
        if (y === 3 || y === 10) px(x, y, "c");
        else if (x === 4 || x === 17) px(x, y, "b");
        else if (y === 11 && x >= 7 && x <= 14) px(x, y, "b");
        else if (y === 11) continue;
        else px(x, y, y === 6 ? "b" : "B");
      }
    }

    // ゆらゆら揺れる立体ホログラム波形
    for (let x = 5; x <= 16; x++) {
      const u = (x - 5) / 11;
      const wy = Math.round(6.6 - Math.sin(u * Math.PI * 2.2 + ph * 2) * 2.1 - Math.cos(u * Math.PI * 3.1 - ph) * 0.5);
      const cy = Math.max(4, Math.min(9, wy));
      px(x, cy, "w");
      for (let yy = cy + 1; yy <= 9; yy++) {
        px(x, yy, yy === cy + 1 ? "a" : "c");
      }
    }
    px(4, 3, "a"); px(17, 3, "a");

    return canvas;
  };
})();
return holo_wrist_band_8bit;
},
function(){
const gravity_boots_8bit = (() => {
  // 反重力ブーツ 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141226", d: "#2c3a60", m: "#3674cc", s: "#6c86b8", l: "#dae2f2", w: "#f6f8ff",
    B: "#123862", b: "#26a8ea", c: "#68b2f4", a: "#94f4ff", q: "#ffffff"
  };

  const boot = [
    ".mssssm...",
    ".swwwms...",
    ".smwwlms..",
    ".swwwlm...",
    ".swwwlm...",
    ".swwwws...",
    ".smmmms...",
    ".swwwwsm..",
    ".swwwwwwwm",
    "dmmwwwwwwm",
    "dmmmmmmmm.",
    ".mbbmbbm.."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const hover = Math.round(Math.sin((t / 48) * Math.PI * 4) * 1.0);
    const pulse = (t % 24) < 12;

    const by = 4 + hover;
    paint(boot, 6, by);
    // 足首の青いライン
    px(8, by + 6, "c"); px(9, by + 6, "a"); px(10, by + 6, "c"); px(11, by + 6, "a");
    // 靴底スラスター明滅
    px(8, by + 11, pulse ? "a" : "c");
    px(11, by + 11, pulse ? "q" : "a");
    px(13, by + 11, pulse ? "c" : "B");

    // 浮遊する反重力光輪（床なし）
    const ry = 18;
    const ringOuter = pulse ? "b" : "B";
    const ringInner = pulse ? "a" : "c";
    const halfW = pulse ? 6 : 5;
    for (let x = 11 - halfW; x <= 11 + halfW; x++) {
      if (Math.abs(x - 11) >= halfW - 1) px(x, ry, ringOuter);
      else if ((x + t) % 2 === 0) px(x, ry + 1, "b");
    }
    for (let x = 8; x <= 14; x++) px(x, ry - 1, (x >= 10 && x <= 12) ? "q" : ringInner);
    px(7, ry, "c"); px(15, ry, "c");

    // 小さな浮遊スパーク
    const spY = 16 - (Math.floor(t / 3) % 2);
    px(5, spY, pulse ? "b" : "c");
    px(17, spY - 1, pulse ? "c" : "b");

    return canvas;
  };
})();
return gravity_boots_8bit;
},
function(){
const exo_harness_frame_8bit = (() => {
  // 外骨格アシストフレーム 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161222", d: "#282c3a", m: "#52586c", s: "#8890a6",
    Y: "#9c6616", y: "#e0a222", l: "#fcd84a", w: "#fff4a8",
    B: "#1a4e90", c: "#30b0f4", a: "#94f4ff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const piston = (t % 24) < 12 ? 0 : 1;
    const charge = Math.floor(t / 6) % 5; // 0..4 bars

    // 肩アーチ（油圧伸縮）
    const sy = 4 + piston;
    rect(4, sy, 4, 2, "l"); rect(4, sy + 1, 4, 1, "y");
    rect(14, sy, 4, 2, "l"); rect(14, sy + 1, 4, 1, "y");
    // 外骨格サイド腕アーム
    rect(3, sy + 2, 2, 5, "y"); px(3, sy + 2, "w");
    rect(17, sy + 2, 2, 5, "Y"); px(17, sy + 2, "y");
    // 油圧シリンダー支柱
    rect(6, sy + 2, 2, 4, "s"); px(6, sy + 3, "d");
    rect(14, sy + 2, 2, 4, "s"); px(14, sy + 3, "d");

    // 背中の中央バッテリーパック
    rect(8, 5, 6, 9, "d");
    rect(9, 4, 4, 1, "s");
    rect(9, 6, 4, 7, "B");
    // 充電バー（下から上へ点灯）
    for (let i = 0; i < 4; i++) {
      const by = 11 - i * 2;
      const lit = i < charge;
      px(10, by, lit ? (i === 3 ? "w" : "a") : "d");
      px(11, by, lit ? "c" : "d");
    }

    // 腰ベルトフレーム（中空・人物なし）
    rect(5, 14, 12, 3, "y");
    rect(6, 15, 10, 1, "d");
    rect(9, 14, 4, 3, "m");
    px(10, 15, charge > 0 ? "a" : "c"); px(11, 15, charge > 0 ? "a" : "c");
    rect(5, 16, 12, 1, "Y");
    // 骨盤サイドリンク
    px(7, 13, "s"); px(14, 13, "s");
    px(6, 12, "m"); px(15, 12, "m");
    // 腰の下タブ
    rect(4, 15, 1, 2, "Y"); rect(17, 15, 1, 2, "Y");
    px(5, 17, "d"); px(16, 17, "d");

    return canvas;
  };
})();
return exo_harness_frame_8bit;
},
function(){
const plasma_cutter_tool_8bit = (() => {
  // プラズマカッター銃 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161222", d: "#222432", m: "#42485c", s: "#7c869e",
    Y: "#9e6414", y: "#e4a622", l: "#fedc4c", w: "#fff6b8",
    B: "#103460", b: "#1c629e", c: "#34caf8", a: "#94f4ff", q: "#ffffff"
  };

  const gun = [
    ".wllllllllld...",
    "lyyyyyyyyyymd..",
    "lYYdYdYYddmmmd.",
    "lyyyyyyyyymcmm.",
    "lYYYYYYYYYmmm..",
    "..lYmd.dd......",
    "..lyY..md......",
    "..lyY..d.......",
    "..lYY..........",
    "...d..........."
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    // f=0でエネルギー刃が見えるようにシフト
    const u = ((t + 16) % 48) / 48;
    let bladeLen = 0;
    if (u < 0.25) bladeLen = Math.round((u / 0.25) * 6);
    else if (u < 0.65) bladeLen = 5 + ((t & 1) ? 1 : 0);
    else if (u < 0.85) bladeLen = Math.round((1 - (u - 0.65) / 0.2) * 5);

    // 本体（右向き・黄色と黒の工業デザイン）
    paint(gun, 2, 8);
    // 3本爪の照射口
    px(15, 8, "s"); px(16, 8, "l");
    px(15, 10, "s"); px(16, 10, "c");
    px(15, 12, "m"); px(16, 12, "s");

    // 三本爪の間から伸びる水色の横長エネルギー刃
    if (bladeLen > 0) {
      const maxX = Math.min(22, 15 + bladeLen);
      for (let x = 16; x <= maxX; x++) {
        const tip = (x === maxX);
        px(x, 10, tip ? "a" : "q");
        if (!tip) {
          px(x, 9, ((x + t) & 1) ? "a" : "c");
          px(x, 11, ((x + t) & 1) ? "c" : "b");
        }
      }
      // 震える火花
      if ((t % 4) < 2 && maxX < 22) px(maxX, 9, "q");
      if ((t % 6) === 0 && maxX < 22) px(maxX - 1, 12, "a");
    } else {
      // 収まった時の予熱光
      px(15, 10, "a");
    }

    return canvas;
  };
})();
return plasma_cutter_tool_8bit;
},
function(){
const neural_headgear_8bit = (() => {
  // 神経接続ヘッドギア 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141226", d: "#2c3246", m: "#687490", s: "#a4b2ce", l: "#dee8f8",
    B: "#123660", b: "#1a629e", c: "#30c2f4", a: "#88f2ff", w: "#eafeff",
    t: "#56a4d8"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.7);
    const leftBright = (t % 24) < 12;

    // 銀の流線型アーチバンド（頭や顔なし）
    const cx = 10.5, cy = 11 + sway;
    for (let a = Math.PI * 1.02; a <= Math.PI * 1.98; a += 0.08) {
      const x = Math.round(cx + Math.cos(a) * 7.2);
      const y = Math.round(cy + Math.sin(a) * 6.8);
      px(x, y, Math.sin(a) < -0.7 ? "l" : "s");
      px(x, y + 1, "d");
      if (Math.sin(a) < -0.5) px(x, y - 1, "s");
    }
    px(10, 3 + sway, "l"); px(11, 3 + sway, "w");

    // 内側のリアアーチ（立体感）
    for (let x = 6; x <= 15; x++) {
      const u = (x - 10.5) / 5.5;
      const ry = Math.round(9 + sway + u * u * 1.4);
      if (x > 5 && x < 16) px(x, ry, "m");
    }

    // 左右側頭部センサーハウジング（交互に脈動・82%占有）
    const drawPod = (ox, bright) => {
      px(ox, 10 + sway, "s"); px(ox + 1, 10 + sway, bright ? "a" : "l");
      px(ox, 11 + sway, "m"); px(ox + 1, 11 + sway, bright ? "w" : "c"); px(ox + 2, 11 + sway, "m");
      px(ox, 12 + sway, "m"); px(ox + 1, 12 + sway, bright ? "a" : "b"); px(ox + 2, 12 + sway, "d");
      px(ox, 13 + sway, "d"); px(ox + 1, 13 + sway, bright ? "c" : "B");
    };
    drawPod(2, leftBright);
    drawPod(17, !leftBright);
    // 交互の脈動スパーク（横にはみ出さず上部へ）
    if (leftBright) px(2, 9 + sway, "a");
    else px(19, 9 + sway, "a");

    // 細い透明マイクアーム
    const mic = [[4, 14], [5, 15], [6, 16], [7, 16], [8, 17], [9, 17], [10, 17]];
    for (const [mx, my] of mic) {
      px(mx, my + sway, "t");
    }
    px(10, 17 + sway, "c");
    px(11, 17 + sway, leftBright ? "w" : "a");

    return canvas;
  };
})();
return neural_headgear_8bit;
},
function(){
const thruster_wing_pack_8bit = (() => {
  // 光翼スラスターパック 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141226", d: "#1c2c56", m: "#304886", s: "#94a2c0", l: "#d8e0f2", w: "#f6f8ff",
    B: "#103466", b: "#1a6ca8", c: "#30c6f8", a: "#88f4ff", q: "#eafeff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const flap = Math.sin((t / 48) * Math.PI * 4);
    const spread = Math.round(flap * 1.1); // -1..1
    const bright = flap > 0.2;

    // 左右に広がる水色エネルギー翼
    const edgeCol = bright ? "q" : "a";
    const midCol = bright ? "a" : "c";
    const baseCol = bright ? "c" : "b";

    for (const s of [-1, 1]) {
      const cx = s < 0 ? 10 : 11;
      // 上の主翼
      const reach = 7 + spread;
      for (let dx = 1; dx <= reach; dx++) {
        const yTop = Math.round(9 - dx * 0.65 - (spread > 0 ? 1 : 0));
        const yBot = Math.round(11 - dx * 0.15);
        for (let y = yTop; y <= yBot; y++) {
          const x = cx + s * dx;
          if (x < 2 || x > 19 || y < 2 || y > 19) continue;
          const col = (y === yTop || dx === reach) ? edgeCol : (y === yBot ? baseCol : midCol);
          px(x, y, col);
        }
      }
      // 下の小翼
      const lReach = 5 + (spread > 0 ? 1 : 0);
      for (let dx = 1; dx <= lReach; dx++) {
        const yTop = Math.round(12 + dx * 0.15);
        const yBot = Math.round(14 + dx * 0.45);
        for (let y = yTop; y <= yBot; y++) {
          const x = cx + s * dx;
          if (x < 2 || x > 19 || y < 2 || y > 19) continue;
          px(x, y, y === yTop ? edgeCol : (dx === lReach ? baseCol : midCol));
        }
      }
    }

    // 中央バックパック本体（白＆紺）
    rect(8, 7, 6, 8, "d");
    rect(9, 6, 4, 1, "m");
    rect(8, 7, 2, 7, "l"); rect(12, 7, 2, 7, "l");
    px(8, 7, "w"); px(13, 7, "w");
    rect(9, 8, 4, 6, "m");
    // 下部ノズル
    rect(8, 15, 2, 2, "s"); rect(12, 15, 2, 2, "s");
    px(8, 17, bright ? "a" : "c"); px(13, 17, bright ? "a" : "c");

    // 中央コア（青白く輝く）
    rect(10, 9, 2, 3, bright ? "q" : "a");
    px(10, 10, "w"); px(11, 10, "w");
    px(10, 13, "c"); px(11, 13, "c");

    return canvas;
  };
})();
return thruster_wing_pack_8bit;
},
function(){
const cryo_blaster_8bit = (() => {
  // 冷凍ブラスター 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#141426", d: "#2c3a54", m: "#7c8eac", s: "#bccae2", l: "#eaf2fc", w: "#ffffff",
    B: "#1c4470", b: "#2468a8", c: "#40aeee", a: "#94e8ff", q: "#e0f8ff"
  };

  const gun = [
    "...bbbbbb.......",
    "..bqaacaaab.....",
    "..lwwwwwwwwm.a..",
    ".lssssssssslcaq.",
    ".lssmmmmmsslcaw.",
    ".bmmmmmmmmmbcaq.",
    "..ddddd.dd...a..",
    "..ddmd..d.......",
    "..ddm...........",
    "..dm............"
  ];

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;

    // 本体（右向き・白と水色）
    paint(gun, 2, 7);

    // 冷却タンク内の泡（動き）
    const bubX = 5 + (Math.floor(t / 4) % 6);
    px(bubX, 8, "w");
    px(11 - (Math.floor(t / 6) % 5), 8, "q");

    // 銃口から吹き出す冷気光と雪結晶
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      if (u > 0.8) continue;
      const sx = Math.round(17 + u * 5);
      const drift = i === 0 ? -1 : i === 1 ? 1 : i === 2 ? -2 : 0;
      const sy = Math.round(10 + drift * u + Math.sin(u * Math.PI * 2) * 0.6);
      if (sx <= 22 && sy >= 5 && sy <= 15) {
        px(sx, sy, u < 0.35 ? "w" : u < 0.6 ? "q" : "a");
      }
    }
    // 銃口ノズルの脈動
    if ((t % 12) < 6) px(17, 10, "w");

    return canvas;
  };
})();
return cryo_blaster_8bit;
}
]);
