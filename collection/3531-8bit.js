window.pixelBatch("3531-8bit",[
function(){
const blue_grotto_cavern_8bit = (() => {
  // 青の洞窟の水面 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0b101f", // 1 輪郭
    "#141a2b", // 2 岩影
    "#26314a", // 3 岩暗
    "#3c5273", // 4 照り返し岩
    "#0e4da3", // 5 青水深
    "#1482d9", // 6 青水中
    "#3bc2f7", // 7 発光青
    "#9eeeff", // 8 明るい水色
    "#e3fcff"  // 9 光網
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

    // 輝く青い海食洞の水面
    for (let y = 12; y <= 19; y++) {
      const k = (y - 12) / 7;
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const d = Math.abs(x - 11.5) / (4.5 + k * 5);
        const w = Math.sin(x * 0.9 + ph * 2) * Math.cos(y * 1.3 - ph * 2);
        let c = d < 0.4 ? 8 : d < 0.72 ? 7 : d < 1.0 ? 6 : 5;
        if (y >= 15 && w > 0.55 && d < 0.8) c = 9;
        px(x, y, c);
      }
    }

    // 洞窟の入口の光
    for (let y = 7; y <= 12; y++) {
      for (let x = 6; x <= 17; x++) {
        const d = Math.hypot((x - 11.5) / 5.5, (y - 12) / 4.8);
        if (d <= 1) px(x, y, d < 0.5 ? 9 : 8);
      }
    }

    // 暗い岩のアーチと天井に踊る水色の光網
    for (let y = 4; y <= 13; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const d = Math.hypot((x - 11.5) / 5.8, (y - 13) / 5.5);
        if (d <= 1) continue;
        let c = d < 1.25 ? 3 : 2;
        if (y <= 7 && d < 1.4 && ((x + (t >> 3)) % 3 === 0)) c = 4;
        if (d < 1.15 && ((x + y + (t >> 2)) % 4 === 0)) c = 7;
        px(x, y, c);
      }
    }
    // 左右の暗い岩壁裾
    for (let y = 13; y <= 17; y++) {
      px(3, y, 2); px(4, y, y <= 15 ? 3 : 2);
      px(20, y, 2); px(19, y, y <= 15 ? 3 : 2);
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
return blue_grotto_cavern_8bit;
},
function(){
const arctic_midnight_sun_8bit = (() => {
  // 白夜の北極海 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1a2233", // 1 輪郭
    "#28406e", // 2 空上
    "#58709e", // 3 空中
    "#b8a3b5", // 4 桃灰
    "#f2cfa0", // 5 淡金空
    "#fff5c4", // 6 白夜太陽
    "#0e3d6b", // 7 海深
    "#1f6391", // 8 海中
    "#c7e0f0", // 9 氷影
    "#f5fbff", // 10 氷白
    "#ffdd88"  // 11 光の筋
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

    // 白夜の淡い空
    for (let y = 4; y <= 12; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 5 ? 2 : y <= 7 ? 3 : y <= 9 ? 4 : 5);
      }
    }

    // 水平線すれすれの淡い金の太陽
    for (let y = 8; y <= 12; y++) {
      for (let x = 9; x <= 14; x++) {
        if (Math.hypot(x - 11.5, y - 10.6) <= 2.2) px(x, y, 6);
      }
    }

    // 青い海とゆらめく金の光の筋
    for (let y = 13; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const sway = Math.round(Math.sin(y * 1.1 - ph * 2) * 0.6);
        const c = Math.abs(x - (11.5 + sway)) <= 1.2 ? ((y + (t >> 2)) & 1 ? 6 : 11) : y <= 15 ? 8 : 7;
        px(x, y, c);
      }
    }

    // 上下に漂う大小の白い氷塊
    const b1 = Math.round(Math.sin(ph) * 0.7);
    const b2 = Math.round(Math.cos(ph) * 0.7);
    const floes = [[4, 15 + b1, 4], [15, 16 + b2, 5], [9, 18 - b1, 3]];
    for (const [fx, fy, w] of floes) {
      for (let dx = 0; dx < w; dx++) {
        px(fx + dx, fy, 10);
        if (fy + 1 <= 19) px(fx + dx, fy + 1, 9);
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
return arctic_midnight_sun_8bit;
},
function(){
const mediterranean_cliffs_8bit = (() => {
  // 地中海の白亜の断崖 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#182738", // 1 輪郭
    "#1d69d1", // 2 空上
    "#69b8f7", // 3 空中
    "#c7ebff", // 4 空下
    "#28752f", // 5 草暗
    "#58a840", // 6 草明
    "#c2bab0", // 7 崖影
    "#e8e2d8", // 8 崖白
    "#ffffff", // 9 白波・海鳥
    "#0b3e8c", // 10 海深
    "#1c6cc2"  // 11 海明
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

    // 青空と深いコバルトの海
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : 4);
      }
    }
    for (let y = 12; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, y <= 15 ? 11 : 10);
      }
    }

    // 真っ白な石灰岩の断崖と上の緑草
    for (let y = 7; y <= 17; y++) {
      const edge = 9 + (y > 14 ? y - 14 : (y & 1));
      for (let x = 3; x <= edge; x++) {
        if (!inCard(x, y)) continue;
        if (y === 7) px(x, y, 6);
        else if (y === 8) px(x, y, x <= 6 ? 6 : 5);
        else px(x, y, x >= edge - 1 || (y === 12 && x % 2 === 0) ? 7 : 8);
      }
    }

    // 崖下に砕ける白い波しぶき
    const sp = Math.sin(ph * 2) > 0;
    for (let x = 9; x <= 13; x++) {
      if (sp || (x & 1)) px(x, 17, 9);
    }
    if (sp) px(11, 16, 9);

    // 上空を滑空する二つの海鳥影
    const bx = 11 + Math.floor((t / N) * 8);
    const flap = (t % 24) < 12 ? -1 : 0;
    px(bx, 6, 9); px(bx - 1, 6 + flap, 9); px(bx + 1, 6 + flap, 9);
    px(bx + 3, 8, 9); px(bx + 2, 8 - flap, 9); px(bx + 4, 8 - flap, 9);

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
return mediterranean_cliffs_8bit;
},
function(){
const iceberg_starry_sea_8bit = (() => {
  // 氷山と星降る極海 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0b1021", // 1 輪郭
    "#0d193d", // 2 夜空上
    "#1a2d61", // 3 夜空中
    "#294480", // 4 夜空下
    "#e3eeff", // 5 星白
    "#84a1d4", // 6 星淡
    "#39638f", // 7 氷暗
    "#7fb3d9", // 8 氷中
    "#c7e8ff", // 9 氷明
    "#f2fbff", // 10 氷頂
    "#0e203d", // 11 海深
    "#213e63"  // 12 さざ波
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

  const stars = [[5, 5], [9, 6], [15, 5], [19, 6], [6, 9], [18, 9], [13, 5]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 藍色の夜空と星
    for (let y = 4; y <= 13; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, y <= 7 ? 2 : y <= 10 ? 3 : 4);
      }
    }
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      px(sx, sy, ((t >> 2) + i) % 4 === 0 ? 6 : 5);
    }

    // 暗い極海とさざ波・氷山反射
    for (let y = 14; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const rip = Math.sin(y * 1.8 - ph * 2 + x * 0.5);
        let c = rip > 0.4 ? 12 : 11;
        if (x >= 8 && x <= 14 && y <= 17 && rip > 0) c = y === 14 ? 9 : 8;
        px(x, y, c);
      }
    }

    // 青白く輝く鋭い氷山シルエット
    for (let y = 6; y <= 14; y++) {
      const k = (y - 6) / 8;
      const x0 = 11 - Math.floor(k * 4.5);
      const x1 = 11 + Math.floor(k * 4.2);
      for (let x = x0; x <= x1; x++) {
        let c = x < 11 ? 9 : x === 11 ? 8 : 7;
        if (y <= 7 && x <= 11) c = 10;
        px(x, y, c);
      }
    }
    px(15, 12, 8); px(15, 13, 9); px(16, 13, 7);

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
return iceberg_starry_sea_8bit;
},
function(){
const misty_harbor_dawn_8bit = (() => {
  // 朝霧の港町遠景 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1e2430", // 1 輪郭
    "#61728a", // 2 霧上
    "#8b9eb5", // 3 霧中
    "#c4d2e0", // 4 霧下
    "#f0e2d6", // 5 朝光
    "#283445", // 6 影濃
    "#3f5066", // 7 影中
    "#fff5b8", // 8 灯台光
    "#2a3d54", // 9 海深
    "#4f6b87", // 10 海中
    "#a8bfcf"  // 11 水面光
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

    // 青灰色の朝霧
    for (let y = 4; y <= 13; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : y <= 11 ? 4 : 5);
      }
    }

    // 遠くの防波堤と灯台
    for (let x = 3; x <= 10; x++) px(x, 13, 7);
    for (let y = 8; y <= 12; y++) px(6, y, 6);
    px(5, 8, 6); px(7, 8, 6);

    // 規則的に瞬く灯台の光と光条
    const on = (t % 24) < 10;
    if (on) {
      px(6, 7, 8);
      for (let dx = 1; dx <= 5; dx++) {
        px(6 + dx, 7, dx <= 2 ? 8 : 5);
      }
    } else {
      px(6, 7, 4);
    }

    // 停泊する帆マストの影
    for (const [mx, mh] of [[13, 5], [16, 6], [19, 4]]) {
      for (let y = 13 - mh; y <= 13; y++) px(mx, y, 6);
      px(mx - 1, 13 - mh + 2, 7);
      px(mx + 1, 13 - mh + 2, 7);
      px(mx - 1, 13, 6); px(mx + 1, 13, 6);
    }

    // ゆらりと揺れる港の水面
    for (let y = 14; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const rip = Math.sin(y * 1.6 + ph * 2 + x * 0.4);
        let c = rip > 0.65 ? 11 : y <= 16 ? 10 : 9;
        if (on && x === 6 && y <= 17 && (y & 1)) c = 8;
        px(x, y, c);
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
return misty_harbor_dawn_8bit;
},
function(){
const sunlit_coral_shallows_8bit = (() => {
  // 光差し込む珊瑚の海 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0b2429", // 1 輪郭
    "#0e5463", // 2 海底暗
    "#1a8c8f", // 3 海中
    "#47cfb8", // 4 浅海
    "#9ef7e3", // 5 光筋
    "#e6fff9", // 6 水面・気泡
    "#243d45", // 7 岩礁
    "#e05c70", // 8 珊瑚桃
    "#f7944d", // 9 珊瑚橙
    "#f7d65e"  // 10 珊瑚黄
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

    // 明るいエメラルドの海中
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 7 ? 4 : y <= 13 ? 3 : 2);
      }
    }

    // 揺れる水面
    for (let x = 3; x <= 20; x++) {
      const sy = 5 + Math.round(Math.sin(x * 0.6 + ph) * 0.5);
      for (let y = 4; y <= sy; y++) px(x, y, y === sy ? 6 : 5);
    }

    // 差し込む光のカーテン
    const rs = Math.round(Math.sin(ph) * 1.1);
    for (const bx of [6, 12, 17]) {
      for (let y = 5; y <= 17; y++) {
        const x = bx + rs + Math.floor((y - 5) * 0.25);
        if (x >= 3 && x <= 20) px(x, y, y < 12 ? 5 : 4);
      }
    }

    // 海底の岩礁と色とりどりの珊瑚影
    for (let x = 3; x <= 20; x++) {
      const rh = 18 - ((x % 5 === 0) ? 1 : 0);
      for (let y = rh; y <= 19; y++) px(x, y, 7);
    }
    // 珊瑚（桃・橙・黄）
    px(5, 16, 8); px(6, 15, 8); px(6, 16, 8); px(7, 16, 8);
    px(11, 15, 9); px(11, 16, 9); px(11, 17, 9); px(12, 16, 9);
    px(16, 16, 10); px(17, 15, 10); px(17, 16, 10); px(18, 16, 10);

    // 昇る銀の気泡
    const b1y = 17 - ((t >> 2) % 11);
    const b2y = 17 - (((t >> 2) + 5) % 11);
    px(9 + (b1y & 1), b1y, 6);
    px(14 - (b2y & 1), b2y, 6);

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
return sunlit_coral_shallows_8bit;
},
function(){
const himalayan_snow_peaks_8bit = (() => {
  // 雪嶺のヒマラヤ遠景 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#142038", // 1 輪郭
    "#12409c", // 2 空上
    "#286bc7", // 3 空中
    "#7cbdf5", // 4 空下
    "#2d4978", // 5 山深影
    "#6182b3", // 6 氷壁影
    "#b8d4f0", // 7 氷壁明
    "#ffffff"  // 8 純白・雪煙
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
    ctx.clearRect(0, 0, S, S);

    // 澄み切った濃い青空
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, y <= 7 ? 2 : y <= 11 ? 3 : 4);
      }
    }

    // 鋭く尖った純白の連峰
    const peaks = [[6, 10, 6], [12, 6, 8], [17, 10, 6]];
    for (const [cx, top, hw] of peaks) {
      for (let y = top; y <= 19; y++) {
        const span = Math.floor(((y - top) / (19 - top)) * hw);
        for (let x = cx - span; x <= cx + span; x++) {
          if (!inCard(x, y)) continue;
          let c = x < cx ? 8 : x === cx ? 7 : 6;
          if (y >= 16 && x > cx + 1) c = 5;
          px(x, y, c);
        }
      }
    }

    // 氷壁のきらめき
    if ((t % 12) < 4) px(10, 12, 8);
    if ((t % 12) >= 6 && (t % 12) < 10) px(13, 10, 8);

    // 山頂から右へたなびく雪煙
    for (let i = 1; i <= 6; i++) {
      const puff = ((i + (t >> 2)) % 3 !== 0);
      if (puff) px(12 + i, 6 - (i > 3 ? 1 : 0), i <= 3 ? 8 : 7);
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
return himalayan_snow_peaks_8bit;
},
function(){
const mars_red_horizon_8bit = (() => {
  // 火星の赤砂地平線 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#241414", // 1 輪郭
    "#614042", // 2 空上
    "#a86452", // 3 空中
    "#e39c76", // 4 空下
    "#4f1d17", // 5 岩影
    "#8f3422", // 6 砂暗
    "#c7542e", // 7 砂中
    "#e87e45", // 8 砂明
    "#b8d8ff", // 9 青夕日輪
    "#ffffff", // 10 青夕日芯
    "#f2b38c"  // 11 砂塵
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

    // 薄い桃橙の異星空
    for (let y = 4; y <= 12; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : 4);
      }
    }

    // 小さな青い夕日と揺らぐ十字光輪
    const halo = Math.sin(ph) > 0;
    px(11, 10, 10); px(12, 10, 10); px(11, 11, 10); px(12, 11, 10);
    px(10, 10, 9); px(13, 10, 9); px(11, 9, 9); px(12, 9, 9);
    px(10, 11, 9); px(13, 11, 9);
    if (halo) {
      px(11, 8, 9); px(12, 8, 9); px(9, 10, 9); px(14, 10, 9);
    }

    // 遠くの赤岩メサと錆色の砂漠
    for (let x = 3; x <= 20; x++) {
      const m = (x >= 4 && x <= 7) || (x >= 16 && x <= 19) ? 11 : 13;
      for (let y = m; y <= 19; y++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 12 ? 6 : y === 13 ? 8 : y <= 16 ? 7 : 6);
      }
    }
    px(5, 17, 5); px(6, 17, 6); px(6, 18, 5);
    px(16, 16, 5); px(17, 16, 6); px(17, 17, 5); px(18, 17, 5);

    // ゆっくり右へ流れる赤い砂塵の帯
    const sh = Math.floor((t / N) * 18);
    for (let dx = 0; dx < 6; dx++) {
      const x = 3 + ((sh + dx) % 18);
      if (dx % 2 === 0) px(x, 14, 11);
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
return mars_red_horizon_8bit;
},
function(){
const alien_ring_horizon_8bit = (() => {
  // 環の惑星を望む地平 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#110c1c", // 1 輪郭
    "#0b0d1f", // 2 宇宙上
    "#191e40", // 3 宇宙下
    "#ffffff", // 4 星・光
    "#8499c7", // 5 星淡
    "#28628c", // 6 惑星影
    "#479cc4", // 7 惑星中
    "#84d6f0", // 8 惑星明
    "#d9f7ff", // 9 環光
    "#58a8c7", // 10 環色
    "#261b38", // 11 紫岩影
    "#493463"  // 12 紫岩明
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

  const stars = [[5, 6], [18, 6], [6, 13], [19, 13], [14, 5], [8, 5]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 宇宙背景と星
    for (let y = 4; y <= 15; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inCard(x, y)) px(x, y, y <= 10 ? 2 : 3);
      }
    }
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      px(sx, sy, ((t >> 2) + i) % 4 === 0 ? 5 : 4);
    }

    // 環の裏側
    const gp = Math.cos(ph) * 6;
    const ring = (front) => {
      for (let x = 4; x <= 19; x++) {
        const dx = x - 11.5;
        const ry = 10 - dx * 0.35 + (front ? 1.1 : -1.1);
        const y = Math.round(ry);
        if (Math.abs(dx) <= 7.5 && y >= 5 && y <= 15) {
          const shiny = Math.abs(dx - gp) < 1.6;
          px(x, y, shiny ? 4 : front ? 9 : 10);
        }
      }
    };
    ring(false);

    // 巨大な水色の惑星本体
    for (let y = 6; y <= 14; y++) {
      for (let x = 7; x <= 16; x++) {
        const d = Math.hypot(x - 11.5, y - 10);
        if (d <= 4.1) {
          const lit = (x - 10) * 0.6 + (y - 9) * 0.5;
          px(x, y, lit < -0.5 ? 8 : lit < 1.8 ? 7 : 6);
        }
      }
    }
    ring(true);

    // 暗い紫岩の衛星地平線
    for (let x = 3; x <= 20; x++) {
      const top = 16 - (Math.abs(x - 6) < 2 || Math.abs(x - 17) < 2 ? 1 : 0);
      for (let y = top; y <= 19; y++) {
        if (inCard(x, y)) px(x, y, y === top ? 12 : 11);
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
return alien_ring_horizon_8bit;
},
function(){
const neon_rain_alley_bg_8bit = (() => {
  // 雨夜のサイバー路地遠景 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0d0b18", // 1 輪郭
    "#141226", // 2 夜空・路地
    "#242042", // 3 ビル暗
    "#3a3461", // 4 ビル縁
    "#ff4fa3", // 5 桃ネオン
    "#ffb8de", // 6 桃芯
    "#36e3ff", // 7 水ネオン
    "#c7f8ff", // 8 水芯
    "#242c47", // 9 濡れ路面
    "#9cb8d4"  // 10 雨粒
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

  const rain = [[5, 4], [10, 6], [14, 5], [18, 7], [7, 11], [12, 13], [16, 10]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 暗いビル谷間
    for (let y = 4; y <= 14; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        if (x <= 6 || x >= 17) px(x, y, x === 6 || x === 17 ? 4 : 2);
        else if (x <= 9 || x >= 14) px(x, y, y >= 6 ? 3 : 2);
        else px(x, y, 2);
      }
    }

    // 発光看板シルエット（フレーム0で点灯）
    const blink = (t % 24) < 18;
    for (let y = 6; y <= 10; y++) {
      px(5, y, blink ? 6 : 5);
      px(4, y, 5);
    }
    for (let y = 7; y <= 11; y++) {
      px(18, y, 8);
      px(19, y, 7);
    }
    for (let y = 9; y <= 11; y++) px(8, y, 7);
    for (let y = 8; y <= 10; y++) px(15, y, blink ? 5 : 4);

    // 濡れた路面と揺らぐネオン反射
    for (let y = 15; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const w = Math.sin(y * 2 + ph * 2 + x * 0.5);
        let c = 9;
        if (x >= 4 && x <= 9 && w > 0.35) c = (y & 1) ? 5 : 6;
        else if (x >= 14 && x <= 19 && w > 0.25) c = (y & 1) ? 7 : 8;
        px(x, y, c);
      }
    }

    // 斜めの細い雨粒
    for (let i = 0; i < rain.length; i++) {
      const [bx, by] = rain[i];
      const rx = 3 + (((bx - Math.floor(t * 0.45)) % 18) + 18) % 18;
      const ry = 4 + ((by + Math.floor(t * 1.2)) % 15);
      if (inCard(rx, ry)) px(rx, ry, 10);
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
return neon_rain_alley_bg_8bit;
}
]);
