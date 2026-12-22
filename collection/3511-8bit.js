window.pixelBatch("3511-8bit",[
function(){
const plane_window_clouds_8bit = (() => {
  // 機窓から望む青空雲海 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#22293b", // 1 輪郭
    "#9da9bf", // 2 枠影
    "#ced6e3", // 3 枠中
    "#edf1f7", // 4 枠明
    "#ffffff", // 5 雲白・光
    "#0e2d6e", // 6 成層圏
    "#1e54ab", // 7 濃青空
    "#4d8ee0", // 8 青空
    "#9ecdf7", // 9 淡青
    "#cfdef0", // 10 雲影
    "#8491a6"  // 11 翼端
  ];

  function px(x, y, c) {
    if (!c || x < 5 || x > 18 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inRectR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.5;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 楕円枠の外形とガラス面
    for (let y = 2; y <= 21; y++) {
      for (let x = 5; x <= 18; x++) {
        if (!inRectR(x, y, 5, 2, 18, 21, 5)) continue;
        const inner = inRectR(x, y, 7, 4, 16, 19, 4);
        if (!inner) {
          const edge = !inRectR(x - 1, y, 5, 2, 18, 21, 5) ||
            !inRectR(x + 1, y, 5, 2, 18, 21, 5) ||
            !inRectR(x, y - 1, 5, 2, 18, 21, 5) ||
            !inRectR(x, y + 1, 5, 2, 18, 21, 5);
          if (edge) px(x, y, 1);
          else px(x, y, y <= 8 && x <= 12 ? 4 : y >= 16 || x >= 16 ? 2 : 3);
        } else {
          const inGlassEdge = !inRectR(x - 1, y, 7, 4, 16, 19, 4) ||
            !inRectR(x + 1, y, 7, 4, 16, 19, 4) ||
            !inRectR(x, y - 1, 7, 4, 16, 19, 4) ||
            !inRectR(x, y + 1, 7, 4, 16, 19, 4);
          if (inGlassEdge) {
            px(x, y, 1);
            continue;
          }
          // 青い成層圏の空と白い雲海
          if (y <= 13) {
            px(x, y, y <= 6 ? 6 : y <= 9 ? 7 : y <= 11 ? 8 : 9);
          } else {
            const sh = Math.floor((t / N) * 16);
            const ridge = 14 + Math.round(Math.sin((x + sh) * 0.7) * 0.8);
            if (y < ridge) px(x, y, 9);
            else px(x, y, y === ridge || ((x + sh + y) & 1) ? 5 : 10);
          }
        }
      }
    }

    // 翼端と瞬く反射光
    for (let x = 8; x <= 12; x++) px(x, 16, 11);
    px(11, 15, 11); px(12, 15, 11);
    px(13, 15, (t % 16) < 6 ? 5 : 10);

    return canvas;
  };
})();
return plane_window_clouds_8bit;
},
function(){
const rainy_cafe_window_8bit = (() => {
  // 雨粒の窓辺と街灯り 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1a1216", // 1 輪郭
    "#2e1b18", // 2 木枠暗
    "#543225", // 3 木枠中
    "#804f36", // 4 木枠明
    "#12192e", // 5 夜街影
    "#1c2a4a", // 6 夜空中
    "#2a406b", // 7 夜空明
    "#ff9638", // 8 橙ボケ外
    "#ffd369", // 9 橙ボケ芯
    "#57b2f2", // 10 青ボケ外
    "#b8e3ff", // 11 青ボケ芯
    "#6c94bd"  // 12 雨粒
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return false;
    if ((x === 2 || x === 21) && (y === 2 || y === 21)) return false;
    return true;
  }

  const drops = [
    [6, 5], [10, 8], [15, 6], [17, 11], [8, 12]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 夜の街背景
    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        px(x, y, y <= 8 ? 5 : y <= 14 ? 6 : 7);
      }
    }
    // ビル影
    for (let y = 9; y <= 19; y++) {
      for (let x = 4; x <= 7; x++) px(x, y, 5);
      for (let x = 16; x <= 19; x++) px(x, y, 5);
    }

    // 揺らぐ丸い街灯りボケ
    const pulse = Math.sin(ph) > 0 ? 1 : 0;
    const bokeh = [
      [8, 9, 8, 9], [15, 8, 8, 9], [10, 14, 10, 11],
      [16, 14, 8, 9], [7, 15, 10, 11]
    ];
    for (let i = 0; i < bokeh.length; i++) {
      const [bx, by, c1, c2] = bokeh[i];
      const bright = (pulse + i) & 1;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1 || bright) px(bx + dx, by + dy, c1);
        }
      }
      px(bx, by, c2);
    }

    // ガラスを滑り落ちる雨粒
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy0] = drops[i];
      const y = 4 + ((dy0 + Math.floor(t * 0.55) + i * 3) % 15);
      px(dx, y, 11);
      if (y > 4) px(dx, y - 1, 12);
    }

    // 濃い木の枠
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        const outer = x === 2 || x === 21 || y === 2 || y === 21;
        const wood = x === 3 || x === 20 || y === 3 || y === 20;
        if (outer) px(x, y, 1);
        else if (wood) px(x, y, y === 3 ? 4 : y === 20 || x === 20 ? 2 : 3);
      }
    }
    return canvas;
  };
})();
return rainy_cafe_window_8bit;
},
function(){
const porthole_blue_sea_8bit = (() => {
  // 船窓の青い水平線 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#241812", // 1 輪郭
    "#63411e", // 2 真鍮暗
    "#a87528", // 3 真鍮中
    "#e3b242", // 4 真鍮明
    "#fff0a8", // 5 真鍮光・鋲
    "#2b7de0", // 6 青空上
    "#72baf5", // 7 青空下
    "#c7ebff", // 8 淡空・雲
    "#0d4c8a", // 9 海深
    "#1e77ba", // 10 海中
    "#4db2db", // 11 波明
    "#ffffff"  // 12 白波
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const cx = 11.5, cy = 11.5;
    const roll = Math.sin(ph) * 0.14;
    const heave = Math.sin(ph) * 0.9;

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 9.8) continue;
        if (d > 8.8) {
          px(x, y, 1);
        } else if (d > 6.8) {
          const lit = (x + y < 21);
          px(x, y, lit ? 4 : d > 7.9 ? 2 : 3);
        } else if (d > 5.8) {
          px(x, y, 1);
        } else {
          // 揺れる青い水平線と空
          const hz = 12.2 + heave + (x - cx) * roll;
          if (y < hz) {
            let c = y <= 8 ? 6 : y <= 10 ? 7 : 8;
            if (y === 9 && x >= 7 && x <= 10) c = 12;
            px(x, y, c);
          } else {
            const sp = ((x + y + (t >> 2)) % 5 === 0);
            px(x, y, sp ? (y < hz + 1.5 ? 12 : 11) : y < hz + 2.5 ? 10 : 9);
          }
        }
      }
    }

    // 鋲（リベット）
    const rivets = [[11, 4], [12, 4], [11, 19], [12, 19], [4, 11], [19, 11], [6, 6], [17, 6], [6, 17], [17, 17]];
    for (const [rx, ry] of rivets) px(rx, ry, rx < 12 && ry < 12 ? 5 : 2);
    px(5, 8, 5); px(6, 7, 5);

    return canvas;
  };
})();
return porthole_blue_sea_8bit;
},
function(){
const cabin_window_snow_8bit = (() => {
  // 山小屋窓の銀世界 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1e1416", // 1 輪郭
    "#402418", // 2 木枠暗
    "#6e4028", // 3 木枠中
    "#a8683a", // 4 木枠明
    "#f5b856", // 5 暖光
    "#283c63", // 6 冬空上
    "#5877a8", // 7 冬空中
    "#9ab6db", // 8 冬空下
    "#1e3b38", // 9 樹暗
    "#315c4e", // 10 樹明
    "#d8e8fa", // 11 雪積
    "#ffffff"  // 12 降雪
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const flakes = [
    [5, 4], [9, 6], [15, 5], [18, 9], [7, 12], [13, 14], [17, 15], [6, 17]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 冬空と雪原
    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        px(x, y, y <= 8 ? 6 : y <= 13 ? 7 : y <= 16 ? 8 : 11);
      }
    }

    // 雪を被ったもみの木
    const trees = [[7, 6], [15, 5], [11, 9]];
    for (const [cx, top] of trees) {
      for (let dy = 0; dy <= 10; dy++) {
        const y = top + dy;
        if (y > 18) break;
        const hw = Math.min(2, Math.floor(dy / 3));
        for (let dx = -hw; dx <= hw; dx++) {
          const cap = dy % 3 === 0;
          px(cx + dx, y, cap ? 12 : dx < 0 ? 10 : 9);
        }
      }
    }

    // 斜めに舞う雪片
    for (let i = 0; i < flakes.length; i++) {
      const [bx, by] = flakes[i];
      const sx = 4 + ((bx + Math.floor(t * 0.45) + i) % 16);
      const sy = 4 + ((by + Math.floor(t * 0.7)) % 16);
      px(sx, sy, 12);
    }

    // 十字格子と木の枠
    const glow = Math.sin(ph) > 0;
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const outer = x === 2 || x === 21 || y === 2 || y === 21;
        const frameIn = x === 3 || x === 20 || y === 3 || y === 20;
        const cross = x === 11 || x === 12 || y === 11 || y === 12;
        if (outer) px(x, y, 1);
        else if (frameIn) {
          let c = y === 3 ? 4 : y === 20 || x === 20 ? 2 : 3;
          if (glow && ((x === 3 && y >= 16) || (y === 20 && x <= 7))) c = 5;
          px(x, y, c);
        } else if (cross) {
          px(x, y, x === 11 || y === 11 ? 3 : 2);
        }
      }
    }
    return canvas;
  };
})();
return cabin_window_snow_8bit;
},
function(){
const sleeper_train_night_8bit = (() => {
  // 寝台列車の星空車窓 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0e101c", // 1 輪郭
    "#1e2438", // 2 枠暗
    "#3a4461", // 3 枠中
    "#5d6c91", // 4 枠明
    "#0c1530", // 5 夜空上
    "#172854", // 6 夜空中
    "#243d75", // 7 夜空下
    "#fff4c4", // 8 三日月
    "#d9e6ff", // 9 星白
    "#7d97cc", // 10 星淡
    "#0d1724", // 11 森影
    "#ffbd54"  // 12 遠灯り
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 3 || y > 20) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 3 || y > 20) return false;
    if ((x === 2 || x === 21) && (y <= 4 || y >= 19)) return false;
    if ((x === 3 || x === 20) && (y === 3 || y === 20)) return false;
    return true;
  }

  const stars = [[6, 6], [9, 8], [12, 6], [14, 10], [7, 10], [18, 9]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 深い夜空
    for (let y = 5; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        px(x, y, y <= 8 ? 5 : y <= 13 ? 6 : 7);
      }
    }

    // 瞬く星
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      px(sx, sy, ((t >> 2) + i) % 5 === 0 ? 10 : 9);
    }

    // 右上の三日月（16bitと同一向き）
    px(16, 6, 8); px(17, 6, 8); px(17, 7, 8); px(17, 8, 8); px(16, 8, 8);

    // 左へ流れる暗い森影と遠い街灯り
    const sh = Math.floor((t / N) * 16);
    for (let x = 4; x <= 19; x++) {
      const u = (x + sh) % 16;
      const top = 13 + (u % 4 === 0 ? -1 : u % 3 === 0 ? 1 : 0);
      for (let y = top; y <= 18; y++) px(x, y, 11);
      if (u === 3 || u === 10 || u === 14) px(x, 16, 12);
    }

    // 暗い寝台列車フレーム
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        const outer = x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19)) ||
          ((x === 4 || x === 19) && (y === 3 || y === 20));
        const inner = x === 3 || x === 20 || y === 4 || y === 19;
        if (outer) px(x, y, 1);
        else if (inner) px(x, y, y === 4 ? 4 : y === 19 ? 2 : 3);
      }
    }
    return canvas;
  };
})();
return sleeper_train_night_8bit;
},
function(){
const savannah_golden_dusk_8bit = (() => {
  // 黄金のサバンナ夕景 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1e1217", // 1 輪郭
    "#6b2126", // 2 空上
    "#b53b26", // 3 赤橙
    "#e66f2b", // 4 橙
    "#f7a838", // 5 黄金橙
    "#ffd96e", // 6 金
    "#e03f26", // 7 夕日縁
    "#ff7b3b", // 8 夕日芯
    "#472219", // 9 草原暗
    "#80401f", // 10 草原中
    "#c47227", // 11 穂先
    "#1d1112"  // 12 アカシア影
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 3 || y > 20) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 3 || y > 20) return false;
    if ((x === 2 || x === 21) && (y === 3 || y === 20)) return false;
    return true;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 橙の夕空
    for (let y = 4; y <= 14; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 5 ? 2 : y <= 7 ? 3 : y <= 10 ? 4 : y <= 12 ? 5 : 6);
      }
    }

    // 大きな赤い夕日
    for (let y = 8; y <= 14; y++) {
      for (let x = 5; x <= 14; x++) {
        const d = Math.hypot(x - 9.5, y - 12.2);
        if (d <= 2.7) px(x, y, 8);
        else if (d <= 3.7) px(x, y, 7);
      }
    }

    // 夕日を横切る薄い雲
    const cx = 3 + ((Math.floor((t / N) * 18) + 2) % 18);
    for (let dx = 0; dx < 5; dx++) {
      const x = 3 + ((cx - 3 + dx) % 18);
      px(x, 10, 3);
    }

    // 草原と風になびく穂先
    for (let y = 15; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y === 15 ? 11 : y <= 17 ? 10 : 9);
      }
    }
    const sw = Math.round(Math.sin(ph * 2) * 0.6);
    for (let x = 4; x <= 19; x += 2) {
      px(x, 14, 10);
      px(x + sw, 13, (x & 2) ? 11 : 12);
    }

    // 平らな樹冠のアカシア
    for (let y = 10; y <= 17; y++) px(15, y, 12);
    px(14, 11, 12); px(16, 11, 12);
    for (let x = 11; x <= 19; x++) px(x, 10, 12);
    for (let x = 12; x <= 18; x++) px(x, 9, 12);

    // 外枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        if (x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19))) px(x, y, 1);
      }
    }
    return canvas;
  };
})();
return savannah_golden_dusk_8bit;
},
function(){
const fjord_emerald_bay_8bit = (() => {
  // フィヨルドの碧い入り江 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#141f24", // 1 輪郭
    "#6190ab", // 2 空上
    "#9bc0cf", // 3 空中
    "#ddebf0", // 4 空下
    "#263332", // 5 断崖影
    "#3f524c", // 6 断崖暗
    "#607569", // 7 断崖中
    "#849c85", // 8 断崖苔
    "#0e454a", // 9 碧水深
    "#1d6f70", // 10 碧水中
    "#47a89c", // 11 碧水明
    "#e6f7fa"  // 12 滝・白波
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 3 || y > 20) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 3 || y > 20) return false;
    if ((x === 2 || x === 21) && (y === 3 || y === 20)) return false;
    return true;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 北欧の淡い空
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : 4);
      }
    }

    // 碧い入り江の水面
    for (let y = 12; y <= 19; y++) {
      const k = (y - 12) / 7;
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const rip = Math.sin(y * 1.4 - ph * 2 + x * 0.4) > 0.65;
        px(x, y, rip ? 12 : k > 0.55 ? 9 : k > 0.25 ? 10 : 11);
      }
    }

    // 左右にそそり立つ断崖
    for (let y = 4; y <= 19; y++) {
      const lEnd = y <= 11 ? 9 - Math.floor((y - 4) * 0.2) : 9 - Math.floor((y - 12) * 0.7);
      const rStart = y <= 11 ? 14 + Math.floor((y - 4) * 0.2) : 14 + Math.floor((y - 12) * 0.7);
      for (let x = 3; x <= lEnd; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 7 ? 8 : x === lEnd ? 7 : x >= lEnd - 2 ? 6 : 5);
      }
      for (let x = rStart; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 7 ? 8 : x === rStart ? 7 : x <= rStart + 2 ? 6 : 5);
      }
    }

    // 左断崖の細い白い滝
    for (let y = 8; y <= 15; y++) {
      px(7, y, ((y + (t >> 2)) & 1) ? 12 : 11);
    }
    px(6, 15, 12); px(8, 15, (t & 4) ? 12 : 11);

    // 外枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        if (x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19))) px(x, y, 1);
      }
    }
    return canvas;
  };
})();
return fjord_emerald_bay_8bit;
},
function(){
const red_canyon_sunset_8bit = (() => {
  // 赤岩渓谷の夕焼け 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#211218", // 1 輪郭
    "#472552", // 2 空紫
    "#823964", // 3 空赤紫
    "#d46759", // 4 空桃橙
    "#ffad66", // 5 空橙
    "#4f1d1b", // 6 岩影
    "#802f22", // 7 岩暗
    "#b84828", // 8 岩中
    "#db6e35", // 9 岩明
    "#f7a652", // 10 夕陽照り返し
    "#fce0c7"  // 11 薄雲
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 3 || y > 20) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 3 || y > 20) return false;
    if ((x === 2 || x === 21) && (y === 3 || y === 20)) return false;
    return true;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    const pulse = Math.sin(ph) > 0;

    // 紫がかった夕空
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 5 ? 2 : y <= 7 ? 3 : y <= 9 ? 4 : 5);
      }
    }

    // 谷間を漂う薄い雲
    const cx = 8 + Math.round(Math.sin(ph) * 2);
    px(cx, 8, 11); px(cx + 1, 8, 11); px(cx + 2, 8, 11); px(cx + 3, 8, 11);

    // 遠景の赤岩層
    for (let y = 10; y <= 19; y++) {
      for (let x = 7; x <= 16; x++) {
        const band = ((y >> 1) + (x > 11 ? 1 : 0)) % 3;
        px(x, y, band === 0 ? 7 : band === 1 ? 8 : pulse ? 10 : 9);
      }
    }

    // 左右の切り立った縞模様岩壁
    for (let y = 6; y <= 19; y++) {
      const lEnd = 6 + Math.floor((y - 6) * 0.28);
      const rStart = 17 - Math.floor((y - 6) * 0.28);
      const band = y % 3;
      const colL = band === 0 ? (pulse ? 10 : 9) : band === 1 ? 8 : 7;
      const colR = band === 0 ? 8 : band === 1 ? 7 : 6;
      for (let x = 3; x <= lEnd; x++) {
        if (inCard(x, y)) px(x, y, x === lEnd ? 10 : colL);
      }
      for (let x = rStart; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, x === rStart ? 9 : colR);
      }
    }

    // 外枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        if (x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19))) px(x, y, 1);
      }
    }
    return canvas;
  };
})();
return red_canyon_sunset_8bit;
},
function(){
const lavender_hill_breeze_8bit = (() => {
  // ラベンダーの丘風景 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#211833", // 1 輪郭
    "#479cf0", // 2 空上
    "#84c8fa", // 3 空中
    "#cceeff", // 4 空下
    "#ffffff", // 5 白雲
    "#4a6b38", // 6 畝影
    "#78a64e", // 7 畝草
    "#47286e", // 8 花影
    "#7242ab", // 9 花中
    "#a870de", // 10 花明
    "#dab8ff"  // 11 花光
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 3 || y > 20) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 3 || y > 20) return false;
    if ((x === 2 || x === 21) && (y === 3 || y === 20)) return false;
    return true;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 初夏の明るい水色の空
    for (let y = 4; y <= 10; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 5 ? 2 : y <= 8 ? 3 : 4);
      }
    }

    // 右へ流れる小さな白雲
    const sh = Math.floor((t / N) * 18);
    const ox = 3 + ((sh + 4) % 18);
    for (const bx of [ox, ox - 18]) {
      for (let dx = 0; dx < 5; dx++) {
        if (bx + dx >= 3 && bx + dx <= 20) {
          px(bx + dx, 6, 5);
          if (dx >= 1 && dx <= 3) px(bx + dx, 5, 5);
        }
      }
    }

    // 遠近感のある紫のラベンダー畝
    for (let y = 10; y <= 19; y++) {
      const k = (y - 9) / 10;
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const u = (x - 11.5) / (0.45 + k * 0.9);
        const ridge = Math.sin(u * 2.2);
        if (ridge > -0.15) {
          const wave = Math.sin(y * 1.1 - ph * 2 + x * 0.25);
          px(x, y, wave > 0.55 ? 11 : ridge > 0.55 ? 10 : ridge > 0.15 ? 9 : 8);
        } else {
          px(x, y, y <= 13 ? 7 : 6);
        }
      }
    }

    // 外枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        if (x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19))) px(x, y, 1);
      }
    }
    return canvas;
  };
})();
return lavender_hill_breeze_8bit;
},
function(){
const alpine_flower_valley_8bit = (() => {
  // アルプス花畑の谷 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1a2433", // 1 輪郭
    "#286ec7", // 2 空上
    "#6db0f0", // 3 空中
    "#c4e6ff", // 4 空下
    "#465d82", // 5 山影
    "#8aa2c4", // 6 山中
    "#dceafa", // 7 雪影
    "#ffffff", // 8 雪白・花白
    "#24592c", // 9 草影
    "#3f873a", // 10 草中
    "#78b848", // 11 草明
    "#ffe14a"  // 12 黄花
  ];

  function px(x, y, c) {
    if (!c || x < 2 || x > 21 || y < 3 || y > 20) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function inCard(x, y) {
    if (x < 2 || x > 21 || y < 3 || y > 20) return false;
    if ((x === 2 || x === 21) && (y === 3 || y === 20)) return false;
    return true;
  }

  const flowers = [
    [5, 16, 12], [8, 15, 8], [11, 17, 12], [14, 15, 8], [17, 16, 12],
    [6, 18, 8], [10, 18, 12], [15, 18, 12], [19, 17, 8], [13, 16, 12]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 澄んだ青空
    for (let y = 4; y <= 13; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : 4);
      }
    }

    // 鋭い白い雪山峰
    for (let x = 3; x <= 20; x++) {
      const p1 = 12 - Math.max(0, 7 - Math.floor(Math.abs(x - 7) * 1.1));
      const p2 = 12 - Math.max(0, 5 - Math.floor(Math.abs(x - 13) * 1.0));
      const p3 = 12 - Math.max(0, 6 - Math.floor(Math.abs(x - 18) * 1.1));
      const top = Math.min(p1, p2, p3);
      for (let y = top; y <= 13; y++) {
        const isLit = (x <= 7 && top === p1) || (x <= 13 && top === p2) || (x <= 18 && top === p3);
        const snow = y - top <= 3;
        px(x, y, snow ? (isLit ? 8 : 7) : (isLit ? 6 : 5));
      }
    }

    // 山頂をかすめて右へ流れる白い雲
    const sh = Math.floor((t / N) * 18);
    const cx = 3 + ((sh + 6) % 18);
    for (let dx = 0; dx < 4; dx++) {
      if (cx + dx <= 20) px(cx + dx, 7, 8);
    }

    // 鮮やかな緑の牧草地とそよぐ高山花
    for (let y = 13; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 14 ? 11 : y <= 17 ? 10 : 9);
      }
    }
    const sw = Math.round(Math.sin(ph * 2) * 0.6);
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy, c] = flowers[i];
      px(fx + (i & 1 ? sw : -sw), fy, c);
    }

    // 外枠
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        if (x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19))) px(x, y, 1);
      }
    }
    return canvas;
  };
})();
return alpine_flower_valley_8bit;
}
]);
