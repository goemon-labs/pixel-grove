window.pixelBatch("3491-8bit",[
function(){
const optical_fiber_coil_8bit = (() => {
  // 光ファイバーコイル 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#122244", d: "#183e76", m: "#30364c", s: "#68728c",
    b: "#1c5894", c: "#30a8e4", a: "#76e0fc", q: "#d0f6ff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const cx = 10.5, cy = 10.5;

    // 左上の短いリード端
    px(4, 4, "c"); px(5, 4, "a"); px(5, 5, "c"); px(6, 6, "b");
    if ((t % 12) < 4) px(3, 4, "q");

    // 右下に伸びて光を漏らす先端テール
    px(15, 14, "c"); px(16, 15, "a"); px(17, 16, "a"); px(18, 16, "q");
    px(16, 16, "b"); px(17, 17, "b");
    // 先端のきらめき
    const spark = (t % 12);
    px(18, 16, spark < 5 ? "w" : "q");
    if (spark < 4) {
      px(19, 16, "a"); px(18, 15, "a"); px(18, 17, "c");
    }

    // 丸く巻かれた光ファイバー束
    for (let y = 4; y <= 17; y++) {
      for (let x = 4; x <= 17; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < 3.2 || r > 6.6) continue;
        // 巻き線溝の陰影
        if (r < 3.8 || r > 6.0) px(x, y, "d");
        else if (r > 4.6 && r < 5.3) px(x, y, "b");
        else px(x, y, y < cy ? "a" : "c");
      }
    }

    // 結束バンド（上下2箇所）
    px(10, 4, "s"); px(11, 4, "m"); px(10, 5, "s"); px(11, 5, "m");
    px(10, 16, "s"); px(11, 16, "m"); px(10, 17, "s"); px(11, 17, "m");

    // 巻き線に沿って周回する白い光点（2つ）
    for (let i = 0; i < 2; i++) {
      const a = ph * 2 + i * Math.PI;
      const lx = Math.round(cx + Math.cos(a) * 4.9);
      const ly = Math.round(cy + Math.sin(a) * 4.9);
      px(lx, ly, "w");
      const tx = Math.round(cx + Math.cos(a - 0.35) * 4.9);
      const ty = Math.round(cy + Math.sin(a - 0.35) * 4.9);
      px(tx, ty, "q");
    }

    return canvas;
  };
})();
return optical_fiber_coil_8bit;
},
function(){
const antimatter_capsule_8bit = (() => {
  // 反物質格納カプセル 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161222", d: "#242634", m: "#4e5268",
    G: "#a47a1c", g: "#eab838", y: "#ffe87e",
    a: "#a8e6fc", c: "#9ef4ff",
    V: "#26103a", v: "#7c2ac2", p: "#da80ff", w: "#ffffff"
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
    const ph = (t / 48) * Math.PI * 2;
    const jx = (t % 6 === 0) ? ((t & 1) ? 1 : -1) : 0;
    const jy = Math.round(Math.sin(ph * 3) * 0.6);
    const pulse = (t % 12) < 6;

    // 透明シリンダー内部（台座なし）
    rect(7, 5, 8, 12, "d");
    for (let y = 5; y <= 16; y++) {
      px(7, y, "a");
      px(14, y, "m");
      if ((y & 1) === 0) px(8, y, "a");
    }

    // 上下の青い磁場コーン
    for (let x = 8; x <= 13; x++) {
      px(x, 5, pulse ? "c" : "a");
      px(x, 16, pulse ? "c" : "a");
    }
    rect(9, 6, 4, 1, pulse ? "w" : "c");
    rect(9, 15, 4, 1, pulse ? "w" : "c");

    // 保護フレーム柱（細め）
    rect(6, 5, 1, 12, "m");
    rect(15, 5, 1, 12, "d");

    // 上下の黒金磁場リング
    rect(5, 2, 12, 3, "d");
    rect(5, 3, 12, 1, "g"); px(6, 3, "y"); px(15, 3, "G");
    rect(6, 2, 10, 1, "m");
    rect(5, 17, 12, 3, "d");
    rect(5, 18, 12, 1, "g"); px(6, 18, "y"); px(15, 18, "G");
    rect(6, 19, 10, 1, "k");

    // 中央で浮遊・振動する紫黒の反物質球
    const ox = 10 + jx, oy = 10 + jy;
    rect(ox - 1, oy - 1, 4, 4, "v");
    rect(ox, oy, 2, 2, "V");
    px(ox, oy - 1, pulse ? "p" : "v");
    px(ox + 1, oy + 2, pulse ? "p" : "v");
    px(ox - 1, oy + 1, "p");
    px(ox + 2, oy, pulse ? "w" : "p");
    // 周囲の小さな電気スパーク
    const sa = ph * 2;
    const sx = Math.round(10.5 + Math.cos(sa) * 2.8);
    const sy = Math.round(10.5 + Math.sin(sa) * 2.2);
    if (sx >= 7 && sx <= 14 && sy >= 6 && sy <= 15) px(sx, sy, "w");

    return canvas;
  };
})();
return antimatter_capsule_8bit;
},
function(){
const lunar_ore_sample_8bit = (() => {
  // 月面鉱石サンプル 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161426", d: "#303648", m: "#68728c", s: "#acb8d4", h: "#e0eaf8",
    rD: "#4e525c", rM: "#7c808a", rL: "#acb0ba",
    g: "#94d4f0", b: "#247cc2", c: "#40d4ff", w: "#e8fcff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.08 - 0.14;
    const bright = Math.sin(ph * 2) > 0;
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const cx = 10.5, cy = 10.5;

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cos + dy * sin;
        const ly = -dx * sin + dy * cos;
        if (Math.abs(lx) > 4.9 || Math.abs(ly) > 8.1) continue;

        // 上下の強化金属キャップ
        if (Math.abs(ly) >= 5.9) {
          px(x, y, Math.abs(ly) > 7.1 ? "d" : (lx < -1.5 ? "h" : lx > 2.2 ? "d" : "s"));
          continue;
        }
        // 外側ガラス枠
        if (Math.abs(lx) >= 4.0) {
          px(x, y, lx < 0 ? "m" : "d");
          continue;
        }
        // 中の月面岩片
        const rockDist = Math.hypot(lx / 3.0, ly / 3.8);
        if (rockDist <= 1.0) {
          // くっきりした斜め鉱脈
          const vein = Math.abs(lx * 0.85 + ly * 0.45) < 0.65;
          if (vein) {
            px(x, y, bright ? (Math.abs(ly) < 1.0 ? "w" : "c") : "b");
          } else {
            px(x, y, (lx + ly < -0.8) ? "rL" : (lx + ly > 1.2 ? "rD" : "rM"));
          }
        } else {
          px(x, y, (lx < -2.3 && Math.abs(ly) < 4.5) ? "h" : "g");
        }
      }
    }

    return canvas;
  };
})();
return lunar_ore_sample_8bit;
},
function(){
const nano_alloy_ingot_8bit = (() => {
  // ナノ合金インゴット 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161426", d: "#444a62", m: "#727c98", s: "#a2aeca", l: "#d0daee",
    B: "#1e7cb8", c: "#30baf2", a: "#94f4ff", p: "#e6b8ff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sheen = -1 + (t / 48) * 24;

    for (let y = 5; y <= 16; y++) {
      for (let x = 2; x <= 19; x++) {
        // 上面
        if (y >= 5 && y <= 11) {
          const left = 6 - Math.floor((y - 5) * 0.55);
          const right = 14 + Math.floor((y - 5) * 0.65);
          if (x >= left && x <= right) {
            const hex = ((x + (y & 1)) % 3 === 0) && (y >= 6 && y <= 10);
            const near = Math.abs(x - sheen);
            if (y === 5 || x === left || x === right) px(x, y, near < 1.2 ? "w" : "m");
            else if (y === 11) px(x, y, near < 1.5 ? "w" : "l");
            else if (near < 0.8) px(x, y, "p");
            else if (hex) px(x, y, ((x + Math.floor(t / 4)) % 6 === 0) ? "a" : (x % 2 === 0 ? "c" : "B"));
            else px(x, y, (x + y < 17) ? "l" : "s");
            continue;
          }
        }
        // 前面台形
        if (y >= 11 && y <= 16 && x >= 2 && x <= 14) {
          if (y === 16 && x === 2) continue;
          const near = Math.abs(x - sheen);
          if (y === 11 && near < 1.5) px(x, y, "w");
          else if (y >= 15) px(x, y, "d");
          else px(x, y, x > 10 ? "d" : "m");
          continue;
        }
        // 右側面
        if (y >= 11 && y <= 16) {
          const rEdge = 19 - Math.floor((y - 11) * 0.25);
          if (x >= 15 && x <= rEdge) {
            px(x, y, y > 14 ? "k" : "d");
          }
        }
      }
    }
    const sx = Math.round(sheen);
    if (sx >= 6 && sx <= 14) px(sx, 5, "w");

    return canvas;
  };
})();
return nano_alloy_ingot_8bit;
},
function(){
const cyber_courier_8bit = (() => {
  // 電脳メッセンジャー 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161020", d: "#24283a", m: "#404660", s: "#687292",
    f: "#e4b08e",
    p: "#ec38a2", q: "#ff9cde",
    B: "#123460", c: "#30c4f8", a: "#94f4ff", w: "#ffffff"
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
    const step = Math.round(Math.sin((t / 48) * Math.PI * 8) * 1.4); // -1..1 足踏み
    const bob = Math.abs(step) > 0 ? 1 : 0;
    const caseOn = (t % 16) < 8;

    // 背中の青い発光宅配ケース（左側）
    rect(3, 8 - bob, 5, 7, "d");
    rect(4, 9 - bob, 3, 5, caseOn ? "c" : "B");
    px(4, 9 - bob, caseOn ? "w" : "c");
    px(5, 11 - bob, caseOn ? "a" : "c");
    px(6, 11 - bob, caseOn ? "a" : "c");

    // 脚とブーツ（前傾姿勢で足踏み）
    const bLegX = 8 - step;
    const fLegX = 12 + step;
    rect(bLegX, 15, 2, 4, "d");
    rect(bLegX, 18, 3, 2, "k"); px(bLegX + 2, 18, "p");
    rect(fLegX, 15, 2, 4, "m");
    rect(fLegX, 18, 3, 2, "k"); px(fLegX + 2, 18, "p");

    // 暗いフード付きジャケット胴体（やや右へ前傾）
    rect(8, 9 - bob, 6, 6, "m");
    rect(9, 9 - bob, 4, 6, "s");
    rect(8, 13 - bob, 6, 2, "d");
    // 振り腕
    const armX = 13 + (step > 0 ? 1 : 0);
    rect(armX, 11 - bob, 3, 2, "d");
    px(armX + 2, 12 - bob, "f");

    // フード頭部
    rect(9, 3 - bob, 6, 6, "m");
    rect(10, 2 - bob, 4, 1, "s");
    rect(8, 4 - bob, 1, 4, "d");
    // 顔と桃色に光るバイザー
    rect(11, 5 - bob, 4, 3, "f");
    rect(12, 5 - bob, 4, 2, "p");
    px(13, 5 - bob, "q"); px(14, 5 - bob, "w");
    px(15, 6 - bob, "p");

    return canvas;
  };
})();
return cyber_courier_8bit;
},
function(){
const mecha_engineer_8bit = (() => {
  // 宇宙船メカ整備士 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a121c", d: "#363c52", m: "#7c86a2", l: "#c4d0e8",
    h: "#5c3420", f: "#f4c6a2",
    O: "#9e4014", o: "#ea7220", y: "#ffac4e",
    p: "#885430", b: "#a87a4a",
    c: "#30c4f8", a: "#9ef4ff", w: "#ffffff"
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
    const swing = (t % 24) < 12 ? 0 : 1;
    const bob = swing;

    // 脚と頑丈な作業ブーツ
    rect(7, 15, 3, 5, "d"); rect(6, 18, 4, 2, "p");
    rect(11, 15, 3, 5, "d"); rect(11, 18, 4, 2, "p");

    // 橙色のつなぎ胴体
    rect(6, 9 - bob, 9, 6, "o");
    rect(6, 9 - bob, 2, 6, "y");
    rect(13, 9 - bob, 2, 6, "O");
    // ストラップと工具ベルト
    rect(8, 9 - bob, 1, 5, "p");
    rect(12, 9 - bob, 1, 5, "p");
    rect(6, 13 - bob, 9, 1, "p");
    px(10, 13 - bob, "l");
    // 腰の揺れる工具袋（左側）
    rect(4 - (swing ? 0 : 1), 13 - bob, 2, 3, "b");
    px(4 - (swing ? 0 : 1), 13 - bob, "p");

    // 頭部（茶髪・額の青い溶接ゴーグル）
    rect(7, 3 - bob, 7, 6, "f");
    rect(6, 2 - bob, 9, 3, "h");
    rect(6, 4 - bob, 1, 3, "h"); rect(14, 4 - bob, 1, 3, "h");
    // ゴーグル
    rect(7, 4 - bob, 3, 2, "d"); px(8, 4 - bob, "c");
    rect(11, 4 - bob, 3, 2, "d"); px(12, 4 - bob, "c");
    px(10, 4 - bob, "m");
    // 目
    px(9, 7 - bob, "k"); px(12, 7 - bob, "k");

    // 右手のプラズマレンチ（軽く振る＋青い火花）
    const armY = 10 - bob - swing;
    rect(15, armY, 2, 2, "o");
    px(16, armY - 1, "f");
    // レンチ柄と先端ヘッド
    rect(17, armY - 4, 1, 5, "m");
    px(16, armY - 5, "l"); px(18, armY - 5, "l");
    px(17, armY - 5, "c");
    px(17, armY - 4, "a");

    // 青い火花
    const sp = t % 12;
    if (sp < 6) {
      px(18, Math.max(2, armY - 6), sp < 3 ? "w" : "a");
      px(19, Math.max(2, armY - 4), "c");
      if (sp < 3) px(15, Math.max(2, armY - 6), "a");
    }

    return canvas;
  };
})();
return mecha_engineer_8bit;
},
function(){
const orbital_navigator_8bit = (() => {
  // 軌道スター航海士 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161226", n: "#1e2c58", m: "#344a8a", l: "#e4eaf8", w: "#ffffff",
    d: "#404460", f: "#f4c8a4", y: "#f0c240",
    B: "#123862", c: "#30c4f8", a: "#9ef4ff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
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
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph * 2) * 1.0);
    const bob = (t % 24) < 12 ? 0 : 1;

    // 揺れる紺色のマント（後ろ・左側）
    for (let y = 9 - bob; y <= 17; y++) {
      const spread = Math.floor((y - 9) * 0.45);
      const xL = Math.max(2, 5 - spread + sway);
      for (let x = xL; x <= 7; x++) {
        px(x, y, y === 17 ? "y" : (x === xL ? "m" : "n"));
      }
    }

    // 脚と白いブーツ
    rect(7, 15, 2, 4, "n"); rect(6, 18, 3, 2, "l");
    rect(10, 15, 2, 4, "m"); rect(10, 18, 3, 2, "l");

    // 紺と白の宇宙艦隊制服＋金肩章
    rect(6, 9 - bob, 7, 6, "n");
    rect(7, 9 - bob, 5, 5, "l");
    rect(6, 9 - bob, 2, 1, "y");
    rect(11, 9 - bob, 2, 1, "y");
    px(9, 11 - bob, "y");
    rect(6, 13 - bob, 7, 1, "n");

    // 頭部（黒紺の髪と落ち着いた顔）
    rect(6, 3 - bob, 7, 6, "f");
    rect(6, 2 - bob, 7, 3, "n");
    rect(5, 3 - bob, 1, 3, "n");
    px(8, 6 - bob, "k"); px(11, 6 - bob, "k");
    // 制帽アクセント
    rect(6, 2 - bob, 7, 1, "m"); px(9, 2 - bob, "y");

    // 右手（ホロ星図を操作）
    rect(13, 11 - bob, 2, 2, "l");
    px(14, 10 - bob, "f");

    // 空中に浮かぶ水色のホロ星図（くるりと回転）
    const hx = 17, hy = 8;
    const rot = Math.floor(t / 6) % 4;
    for (let y = hy - 2; y <= hy + 2; y++) {
      for (let x = hx - 2; x <= hx + 2; x++) {
        const d = Math.hypot(x - hx, y - hy);
        if (d <= 2.3 && d >= 1.5) px(x, y, "c");
        else if (d < 1.5) px(x, y, (rot % 2 === 0 && y === hy) ? "w" : "B");
      }
    }
    // 回転する星図ライン点
    const ox = Math.round(hx + Math.cos(ph * 4) * 1.4);
    const oy = Math.round(hy + Math.sin(ph * 4) * 1.4);
    px(ox, oy, "w");
    px(hx, hy, "a");

    return canvas;
  };
})();
return orbital_navigator_8bit;
},
function(){
const astro_botanist_8bit = (() => {
  // 宇宙植物学者 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161a26", h: "#86583a", f: "#f4c6a6",
    s: "#648a74", l: "#b8dac2", w: "#eaf4f8",
    B: "#428cb4", c: "#72c0e2", q: "#ffffff",
    G: "#184e38", g: "#248640", a: "#4ad662", b: "#b8fcb6"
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
    const bob = (t % 24) < 12 ? 0 : 1;
    const sway = (t % 16) < 8 ? 0 : 1;
    const lampOn = (t % 16) < 8;

    // 脚と白い軽量ブーツ（縁に青緑コントラスト）
    rect(7, 15, 3, 4, "s"); rect(6, 18, 4, 2, "l"); px(6, 19, "s"); px(9, 19, "s");
    rect(12, 15, 3, 4, "s"); rect(12, 18, 4, 2, "l"); px(12, 19, "s"); px(15, 19, "s");

    // 白と薄緑の軽量環境服胴体
    rect(6, 9 - bob, 10, 6, "w");
    rect(6, 9 - bob, 2, 6, "l");
    rect(14, 9 - bob, 2, 6, "s");
    rect(6, 9 - bob, 10, 1, "s");
    rect(6, 13 - bob, 10, 1, "s");

    // 丸い透明ガラスヘルメット（内側に優しい顔）
    rect(7, 2 - bob, 8, 7, "c");
    rect(7, 2 - bob, 8, 1, "B");
    rect(7, 3 - bob, 1, 5, "B");
    rect(14, 3 - bob, 1, 5, "B");
    rect(8, 3 - bob, 6, 5, "f");
    rect(8, 3 - bob, 6, 2, "h");
    px(9, 6 - bob, "k"); px(12, 6 - bob, "k");
    px(8, 3 - bob, "q");
    // 横の小さな緑ランプ（点滅）
    px(15, 5 - bob, lampOn ? "a" : "G");
    if (lampOn) px(16, 5 - bob, "b");

    // 両手で抱える透明ドームと光る双葉
    rect(6, 11 - bob, 2, 2, "l");
    rect(14, 11 - bob, 2, 2, "l");
    rect(8, 10 - bob, 6, 5, "c");
    rect(9, 10 - bob, 4, 4, "q");
    rect(8, 14 - bob, 6, 1, "s");
    // 双葉（優しく揺れる）
    px(10 + sway, 13 - bob, "g");
    px(10, 12 - bob, "a"); px(11, 12 - bob, "a");
    px(9 + sway, 11 - bob, "b"); px(12 - (1 - sway), 11 - bob, "b");

    return canvas;
  };
})();
return astro_botanist_8bit;
},
function(){
const cyborg_scout_8bit = (() => {
  // 義眼のサイボーグ偵察員 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#14121c", d: "#242632", m: "#2c2c3a", s: "#444858", l: "#6c7288",
    f: "#eac2a6",
    S: "#7c869e", H: "#b8c2da",
    r: "#ec2a3a", q: "#ff949a", w: "#ffffff"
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
    const lock = ((t + 16) % 24) >= 14 && ((t + 16) % 24) <= 21;
    const handOpen = (t % 24) < 12;
    const bob = (t % 24) >= 12 ? 1 : 0;

    // 脚と重いブーツ
    rect(7, 15, 3, 5, "m"); rect(6, 18, 4, 2, "k");
    rect(12, 15, 3, 5, "d"); rect(12, 18, 4, 2, "k");

    // 濃い灰色のトレンチコート
    rect(6, 9 - bob, 10, 7, "s");
    rect(5, 13 - bob, 12, 3, "m");
    rect(6, 9 - bob, 2, 6, "l");
    rect(10, 9 - bob, 1, 7, "d"); // 合わせ目

    // 高いコート襟
    rect(7, 8 - bob, 8, 2, "s");
    px(10, 9 - bob, "d"); px(11, 9 - bob, "d");

    // 頭部（黒髪・冷静な顔・赤く光る光学義眼）
    rect(7, 3 - bob, 8, 5, "f");
    rect(6, 2 - bob, 10, 3, "k");
    rect(6, 4 - bob, 1, 3, "k"); rect(15, 4 - bob, 1, 3, "k");
    // 左通常の目
    px(9, 6 - bob, "k");
    // 右の赤い光学義眼（照準ロック閃き）
    px(12, 6 - bob, lock ? "w" : "r");
    px(13, 6 - bob, lock ? "q" : "r");
    if (lock) {
      px(12, 5 - bob, "r"); px(12, 7 - bob, "r");
      px(11, 6 - bob, "r"); px(14, 6 - bob, "r");
    }

    // 銀の義手（右腕・握ったり開いたり）
    rect(15, 10 - bob, 2, 4, "S");
    px(15, 10 - bob, "H");
    if (handOpen) {
      px(15, 14 - bob, "H"); px(17, 14 - bob, "H"); px(16, 15 - bob, "S");
    } else {
      rect(15, 14 - bob, 2, 2, "H");
    }

    return canvas;
  };
})();
return cyborg_scout_8bit;
},
function(){
const exo_geologist_8bit = (() => {
  // 惑星地質調査員 12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#16141e", d: "#242838", m: "#727c96",
    Y: "#a27216", y: "#eab624", l: "#ffe060",
    f: "#f4c6a6", g: "#a8e4fc",
    B: "#123862", c: "#30c6f8", a: "#9ef4ff", w: "#ffffff"
  };

  function px(x, y, k) {
    if (k === "." || !P[k]) return;
    if (x < 2 || x > 19 || y < 2 || y > 19) return;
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
    const scanPhase = ((t + 8) % 24) / 24;
    const scanning = scanPhase < 0.72;
    const bob = (t % 24) < 12 ? 0 : 1;

    // 脚と黒ブーツ（黄色い耐環境スーツ）
    rect(5, 15, 3, 4, "y"); rect(4, 18, 4, 2, "d");
    rect(9, 15, 3, 4, "Y"); rect(9, 18, 4, 2, "d");

    // 胴体と黒ハーネス
    rect(4, 9 - bob, 9, 6, "y");
    rect(4, 9 - bob, 2, 6, "l");
    rect(11, 9 - bob, 2, 6, "Y");
    rect(6, 9 - bob, 1, 5, "d");
    rect(10, 9 - bob, 1, 5, "d");
    rect(4, 13 - bob, 9, 1, "d");

    // 透明ヘルメット（内の顔とハイライト）
    rect(5, 2 - bob, 7, 7, "g");
    rect(6, 3 - bob, 5, 5, "f");
    px(7, 5 - bob, "k"); px(10, 5 - bob, "k");
    px(5, 3 - bob, "w"); px(6, 2 - bob, "w");
    rect(5, 8 - bob, 7, 1, "m"); // 首輪

    // 片手の青いスキャナー棒
    const wy = scanning ? 12 - bob : 11 - bob;
    rect(13, wy, 2, 2, "y");
    rect(14, wy, 2, 1, "m");
    px(15, wy, scanning ? "a" : "c");

    // 先端から扇状に広がって消える水色の探査光
    if (scanning) {
      const fade = scanPhase > 0.5;
      for (let d = 1; d <= 4; d++) {
        const bx = 15 + d;
        const spread = d >= 3 ? 2 : 1;
        for (let dy = -spread; dy <= spread; dy++) {
          const by = wy + dy;
          if (fade && ((bx + by) & 1)) continue;
          if (Math.abs(dy) === spread) px(bx, by, "c");
          else if (d === 1) px(bx, by, "w");
          else px(bx, by, "a");
        }
      }
    }

    return canvas;
  };
})();
return exo_geologist_8bit;
}
]);
