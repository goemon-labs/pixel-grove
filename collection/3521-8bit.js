window.pixelBatch("3521-8bit",[
function(){
const mirror_salt_flat_8bit = (() => {
  // 天空を映す塩湖 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1e2b3d", // 1 輪郭
    "#4793e0", // 2 空濃青
    "#84c4f7", // 3 空中青
    "#ccebff", // 4 地平水色
    "#f7fbff", // 5 雲白
    "#c7dffa", // 6 雲影
    "#dceeff", // 7 地平線
    "#a8d6fa"  // 8 波紋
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

    // 上空と完全に鏡映しの塩湖
    const hz = 12;
    for (let y = 4; y <= 19; y++) {
      const dist = Math.abs(y - hz);
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y === hz ? 7 : dist <= 2 ? 4 : dist <= 5 ? 3 : 2);
      }
    }

    // 揃って右へ流れる綿雲と水鏡の雲
    const sh = Math.floor((t / N) * 18);
    const clouds = [[5, 7, 3], [14, 6, 2]];
    for (const [bx, by, r] of clouds) {
      const cx = 3 + ((bx + sh) % 18);
      for (const ox of [cx, cx - 18]) {
        const ry = hz + (hz - by);
        for (let dx = -r; dx <= r; dx++) {
          const x = ox + dx;
          if (x < 3 || x > 20) continue;
          px(x, by, 5);
          if (Math.abs(dx) < r) px(x, by + 1, 6);
          px(x, ry, 5);
          if (Math.abs(dx) < r) px(x, ry - 1, 6);
        }
      }
    }

    // 足元の水面に広がる小さな波紋
    const rr = Math.floor(((t % 24) / 24) * 4);
    if (rr > 0) {
      px(11 - rr, 17, 5); px(12 + rr, 17, 5);
      if (rr >= 2) {
        px(11, 16, 8); px(12, 16, 8); px(11, 18, 8); px(12, 18, 8);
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
return mirror_salt_flat_8bit;
},
function(){
const tropical_lagoon_noon_8bit = (() => {
  // 南国ラグーンの昼下がり 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#18303b", // 1 輪郭
    "#227ce0", // 2 空上
    "#6bc2f7", // 3 空中
    "#c7f0ff", // 4 空下
    "#ffffff", // 5 雲・白波
    "#b8dcf2", // 6 雲影
    "#12699c", // 7 水平海
    "#1ea8a8", // 8 浅瀬中
    "#58e0c9", // 9 浅瀬明
    "#a6f7e0", // 10 光模様
    "#e6d2a8", // 11 砂浜
    "#fff0c7"  // 12 砂明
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

    // 青空と入道雲
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : 4);
      }
    }
    const cloud = [
      [14, 7], [15, 7], [16, 7],
      [13, 8], [14, 8], [15, 8], [16, 8], [17, 8],
      [12, 9], [13, 9], [14, 9], [15, 9], [16, 9], [17, 9], [18, 9],
      [6, 9], [7, 9], [8, 9], [7, 8]
    ];
    for (const [cx, cy] of cloud) px(cx, cy, cy === 9 && cx > 13 ? 6 : 5);

    // エメラルドの浅瀬と水底の光模様
    for (let y = 11; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y === 11 ? 7 : y <= 13 ? 8 : 9;
        if (y >= 13 && y <= 16 && Math.sin(x * 0.9 + ph) * Math.cos(y * 1.1 - ph) > 0.55) c = 10;
        px(x, y, c);
      }
    }

    // 寄せては引く白波と白砂の浜
    const tide = Math.sin(ph) * 0.9;
    for (let y = 15; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const edge = 16.8 + Math.sin(x * 0.35 + 0.5) * 0.8 + tide;
        if (y >= edge + 1) px(x, y, y >= 19 ? 12 : 11);
        else if (y >= edge) px(x, y, 5);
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
return tropical_lagoon_noon_8bit;
},
function(){
const autumn_maple_lake_8bit = (() => {
  // 紅葉と静かな湖畔 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#24181e", // 1 輪郭
    "#6193bd", // 2 空上
    "#a8cce0", // 3 空中
    "#e3eef0", // 4 霧
    "#63758c", // 5 遠山
    "#8f2424", // 6 紅葉影
    "#cc3c29", // 7 紅葉赤
    "#e87b27", // 8 紅葉橙
    "#f7bf3b", // 9 黄葉
    "#1e4d7a", // 10 湖深
    "#3978a8", // 11 湖中
    "#c77a52"  // 12 映り込み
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

  function puff(cx, cy, c1, c2) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) px(cx + dx, cy + dy, dx + dy < 0 ? c2 : c1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 秋空と霧の遠山
    for (let y = 4; y <= 12; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : 4);
      }
    }
    for (let x = 3; x <= 20; x++) {
      const m = 11 - (Math.abs(x - 11) < 3 ? 2 : Math.abs(x - 11) < 5 ? 1 : 0);
      for (let y = m; y <= 13; y++) px(x, y, 5);
    }

    // 静かな青い湖面と紅葉の映り込み
    for (let y = 13; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const rip = Math.sin(y * 1.8 + ph * 2 + x * 0.35);
        let c = y <= 15 ? 11 : 10;
        if ((x <= 8 || x >= 15) && y <= 17 && rip > -0.2) c = (y & 1) ? 12 : 9;
        else if (rip > 0.72) c = 3;
        px(x, y, c);
      }
    }

    // 左右を囲む紅葉樹
    puff(5, 10, 6, 7);
    puff(8, 12, 8, 9);
    puff(18, 10, 6, 7);
    puff(15, 12, 8, 9);
    puff(19, 13, 7, 8);

    // ひらひら舞う二枚の落ち葉
    const l1x = 9 + Math.round(Math.sin(ph) * 1.5);
    const l1y = 7 + ((t >> 2) % 9);
    const l2x = 13 + Math.round(Math.cos(ph) * 1.5);
    const l2y = 9 + (((t >> 2) + 5) % 9);
    px(l1x, l1y, 7);
    px(l2x, l2y, 9);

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
return autumn_maple_lake_8bit;
},
function(){
const golden_wheat_field_8bit = (() => {
  // 黄金の麦畑と青空 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#241d15", // 1 輪郭
    "#2a80e0", // 2 空上
    "#78c4fa", // 3 空中
    "#cceeff", // 4 空下
    "#ffffff", // 5 飛行機雲
    "#8f5b19", // 6 麦影
    "#c78822", // 7 麦暗
    "#f0b83a", // 8 麦中
    "#ffe578"  // 9 麦光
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

    // 明るい水色の空
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 6 ? 2 : y <= 9 ? 3 : 4);
      }
    }

    // 伸びる白い飛行機雲
    const tip = 6 + Math.floor((t / N) * 14);
    for (let x = 4; x <= Math.min(19, tip); x++) {
      const cy = 9 - Math.floor((x - 4) * 0.25);
      px(x, cy, 5);
    }

    // うねる黄金の麦の海
    for (let y = 11; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const w = Math.sin(x * 0.55 - ph * 2 + y * 0.7);
        px(x, y, w > 0.55 ? 9 : w > -0.1 ? 8 : w > -0.55 ? 7 : 6);
      }
    }

    // 手前の麦の穂先
    for (let x = 4; x <= 19; x += 2) {
      const sw = Math.round(Math.sin(ph * 2 - x * 0.4) * 0.7);
      px(x, 19, 6);
      px(x, 18, 7);
      px(x + sw, 17, 8);
      px(x + sw, 16, 9);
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
return golden_wheat_field_8bit;
},
function(){
const tuscan_cypress_hills_8bit = (() => {
  // 糸杉の丘の夕景 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#211819", // 1 輪郭
    "#6b4466", // 2 空紫
    "#d47b50", // 3 空橙
    "#f7b65c", // 4 空金
    "#ffe89e", // 5 夕陽縁
    "#6b4c24", // 6 丘影
    "#a87832", // 7 丘暗
    "#d9a646", // 8 丘中
    "#f7d26a", // 9 丘明
    "#1e331f", // 10 糸杉暗
    "#31542d", // 11 糸杉中
    "#4f7a3c", // 12 糸杉明
    "#f2dec0"  // 13 並木道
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

  const trees = [[6, 12, 4], [9, 13, 3], [14, 14, 4], [17, 15, 5], [11, 16, 4]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 黄金の夕空
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 5 ? 2 : y <= 7 ? 3 : y <= 9 ? 4 : 5);
      }
    }
    // 夕空を流れる淡い光雲
    const sh = Math.floor((t / N) * 18);
    const ox = 3 + (sh % 18);
    px(ox, 6, 4);
    if (ox + 1 <= 20) px(ox + 1, 6, 4);

    // 波打つ黄金の丘と並木道
    for (let x = 3; x <= 20; x++) {
      const h1 = 11 - Math.round(Math.sin(x * 0.35 + 0.2) * 1.1);
      const h2 = 14 - Math.round(Math.cos(x * 0.32 - 0.6) * 1.2);
      for (let y = h1; y <= 19; y++) {
        if (!inCard(x, y)) continue;
        if (y < h2) px(x, y, y === h1 ? 9 : 8);
        else {
          const road = 12 + Math.sin((y - 14) * 0.6) * 1.9;
          const c = Math.abs(x - road) < 0.7 ? 13 : y === h2 ? 9 : y <= 16 ? 7 : 6;
          px(x, y, c);
        }
      }
    }

    // まっすぐ立つ細長い糸杉（梢のみそよぐ）
    const sw = Math.sin(ph) > 0.45 ? 1 : Math.sin(ph) < -0.45 ? -1 : 0;
    for (const [bx, by, h] of trees) {
      px(bx + sw, by - h, 12);
      for (let i = 1; i < h; i++) {
        px(bx, by - i, 11);
      }
      px(bx, by, 10);
      px(bx + 1, by - 1, 10);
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
return tuscan_cypress_hills_8bit;
},
function(){
const thunderstorm_horizon_8bit = (() => {
  // 稲光る嵐の水平線 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0e0f1c", // 1 輪郭
    "#151c33", // 2 暗雲深
    "#24304f", // 3 暗雲中
    "#3c4a70", // 4 雲明
    "#7886b0", // 5 稲光雲
    "#121f36", // 6 海深
    "#223857", // 7 海中
    "#4f6b8f", // 8 波頭
    "#d8b8ff", // 9 稲妻外
    "#ffffff"  // 10 稲妻芯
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

    // 16bitと同タイミングの閃光
    const flash = (t <= 4) || (t >= 18 && t <= 22) || (t >= 38 && t <= 40);

    // 重く垂れ込める暗紺の積乱雲
    for (let y = 4; y <= 14; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y <= 7 ? 2 : 3;
        if (y >= 11 && Math.sin(x * 0.6) > 0.2) c = 2;
        if (y >= 6 && y <= 9 && ((x + y) % 5 === 0)) c = 4;
        if (flash && Math.hypot(x - 12, y - 9) < 5.5 && c >= 3) c = 5;
        px(x, y, c);
      }
    }

    // 閃く細い白紫の稲妻
    if (flash) {
      const ox = t >= 38 ? -3 : t >= 18 ? 2 : 0;
      const bolt = [
        [13, 8], [12, 9], [11, 10], [12, 11], [13, 11],
        [12, 12], [11, 13], [11, 14]
      ];
      for (const [bx, by] of bolt) {
        px(bx + ox, by, 10);
        px(bx + ox + 1, by, 9);
      }
    }

    // うねる暗い嵐の海原
    for (let y = 14; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const w = Math.sin(x * 0.8 + ph * 2 + y * 1.3);
        px(x, y, w > 0.65 ? (flash ? 9 : 8) : y <= 16 ? 7 : 6);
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
return thunderstorm_horizon_8bit;
},
function(){
const summer_cumulus_sky_8bit = (() => {
  // 入道雲の夏空 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#182b47", // 1 輪郭
    "#1962c7", // 2 空濃青
    "#3f94eb", // 3 空中青
    "#84c9fa", // 4 空明青
    "#cceeff", // 5 空下
    "#99b8db", // 6 雲影
    "#cfe2f5", // 7 雲中
    "#ffffff"  // 8 雲白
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

  function ball(cx, cy, r, c) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.4) px(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 鮮やかな濃い青の夏空
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 7 ? 2 : y <= 12 ? 3 : y <= 16 ? 4 : 5);
      }
    }

    // 右へ流れる薄い筋雲
    const sh = Math.floor((t / N) * 18);
    const ox = 3 + (sh % 18);
    for (const bx of [ox, ox - 18]) {
      for (let dx = 0; dx < 5; dx++) {
        if (bx + dx >= 3 && bx + dx <= 20) px(bx + dx, 6, 8);
      }
    }

    // もこもこ丸い巨大入道雲
    const puff = Math.round(Math.sin(ph) * 0.7);
    const blobs = [
      [11, 10 - puff, 3], [14, 10, 2],
      [8, 13, 3], [15, 13, 3],
      [6, 16, 3], [11, 15, 4], [17, 16, 3],
      [9, 18, 3], [15, 18, 3]
    ];
    for (const [bx, by, r] of blobs) ball(bx + 1, by + 1, r, 6);
    for (const [bx, by, r] of blobs) ball(bx, by, r, 7);
    for (const [bx, by, r] of blobs) ball(bx - 1, by - 1, Math.max(1, r - 1), 8);
    // 左上の明るい輪郭をふんわり強調
    px(10, 7 - puff, 8); px(11, 7 - puff, 8); px(7, 11, 8); px(14, 11, 8);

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
return summer_cumulus_sky_8bit;
},
function(){
const purple_twilight_sky_8bit = (() => {
  // 紫紺のマジックアワー 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#171429", // 1 輪郭
    "#182352", // 2 天頂群青
    "#39387d", // 3 紫紺
    "#785299", // 4 藤紫
    "#bf789e", // 5 桃紫
    "#f2a699", // 6 桃橙
    "#ffdbb0", // 7 地平光
    "#fff8d6", // 8 三日月・星芯
    "#a8b8eb", // 9 星淡
    "#281f3d"  // 10 薄雲影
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

    // 群青→藤紫→桃橙のグラデ空
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y <= 6 ? 2 : y <= 9 ? 3 : y <= 12 ? 4 : y <= 15 ? 5 : y <= 17 ? 6 : 7;
        if ((y === 10 || y === 13) && ((x + y) & 1) === 0) c = c === 4 ? 5 : 4;
        px(x, y, c);
      }
    }

    // 左上の細い三日月
    px(7, 6, 8); px(6, 7, 8); px(6, 8, 8); px(6, 9, 8); px(7, 10, 8); px(8, 10, 8);

    // 瞬く一番星
    const tw = (t % 24) < 8;
    px(16, 8, 8);
    if (tw) {
      px(15, 8, 9); px(17, 8, 9); px(16, 7, 9); px(16, 9, 9);
    }
    px(13, 6, (t % 16) < 8 ? 8 : 9);
    px(18, 10, 9);

    // 横切る暗い薄雲シルエット
    const sh = Math.floor((t / N) * 18);
    const bars = [[4, 14, 7], [13, 16, 6]];
    for (const [bx, by, len] of bars) {
      const ox = 3 + ((bx + sh) % 18);
      for (let dx = 0; dx < len; dx++) {
        const x = 3 + ((ox - 3 + dx) % 18);
        px(x, by, 10);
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
return purple_twilight_sky_8bit;
},
function(){
const blizzard_whiteout_8bit = (() => {
  // 吹雪の白銀山嶺 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#283547", // 1 輪郭
    "#617891", // 2 岩影
    "#849bb3", // 3 山霞
    "#a8bfd4", // 4 吹雪暗
    "#cfe0ed", // 5 吹雪中
    "#eaf3fa", // 6 吹雪明
    "#ffffff"  // 7 雪粒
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

  const flakes = [
    [4, 5], [9, 4], [14, 6], [19, 5], [6, 9], [12, 8], [17, 10],
    [5, 13], [11, 14], [16, 13], [8, 17], [15, 16], [19, 18]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 氷青の視界
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 8 ? 4 : y <= 14 ? 5 : 6);
      }
    }

    // 吹雪に霞む岩山
    const clear = Math.sin(ph) > -0.2;
    for (let x = 3; x <= 20; x++) {
      const m = 13 - Math.max(0, 6 - Math.floor(Math.abs(x - 10) * 0.9))
        - Math.max(0, 4 - Math.floor(Math.abs(x - 17) * 0.9));
      for (let y = m; y <= 19; y++) {
        if (!inCard(x, y)) continue;
        if (clear || ((x + y) & 1) === 0) px(x, y, y < m + 3 ? 3 : 2);
      }
    }

    // 針葉樹の影
    for (const [fx, top] of [[5, 12], [18, 13]]) {
      for (let dy = 0; dy <= 6; dy++) {
        const hw = Math.min(2, Math.floor(dy / 2));
        for (let dx = -hw; dx <= hw; dx++) px(fx + dx, top + dy, 2);
      }
    }

    // 斜め右下へ吹き抜ける雪粒
    for (let i = 0; i < flakes.length; i++) {
      const [bx, by] = flakes[i];
      const sp = 1 + (i % 2);
      const sx = 3 + ((bx + Math.floor(t * sp * 1.1)) % 18);
      const sy = 4 + ((by + Math.floor(t * sp * 0.7)) % 16);
      if (inCard(sx, sy)) {
        px(sx, sy, 7);
        if (i % 3 === 0 && inCard(sx - 1, sy - 1)) px(sx - 1, sy - 1, 6);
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
return blizzard_whiteout_8bit;
},
function(){
const jungle_rain_canopy_8bit = (() => {
  // 熱帯雨林のスコール 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0d1c16", // 1 輪郭
    "#142e22", // 2 密林奥
    "#1f4a32", // 3 幹・葉影
    "#316b40", // 4 葉暗
    "#4f9650", // 5 葉中
    "#7cc269", // 6 葉明
    "#a6cfcf", // 7 雨淡
    "#e3f7f7"  // 8 雨白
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

  const drops = [
    [5, 4], [9, 7], [13, 5], [17, 6], [6, 11],
    [11, 13], [15, 10], [19, 12], [8, 16], [14, 15]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 深い密林背景と幹
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 8 ? 3 : 2);
      }
    }
    for (const tx of [7, 11, 16]) {
      for (let y = 4; y <= 19; y++) px(tx, y, 2);
    }

    // 斜めの白い驟雨
    for (let i = 0; i < drops.length; i++) {
      const [bx, by] = drops[i];
      const rx = 3 + (((bx - Math.floor(t * 0.7)) % 18) + 18) % 18;
      const ry = 4 + ((by + Math.floor(t * 1.4)) % 15);
      if (inCard(rx, ry)) px(rx, ry, i & 1 ? 8 : 7);
      if (inCard(rx - 1, ry + 1)) px(rx - 1, ry + 1, i & 1 ? 7 : 8);
    }

    // 雨で揺れる手前の大きなシダ葉
    const nod = Math.round(Math.sin(ph * 2) * 0.7);
    const frond = (x0, y0, dir, c1, c2) => {
      for (let s = 0; s <= 6; s++) {
        const fx = x0 + dir * s;
        const fy = y0 + Math.floor(s * 0.35) + (s >= 4 ? nod : 0);
        px(fx, fy, c2);
        px(fx, fy + 1, c1);
        if (s >= 1 && s <= 4) px(fx, fy + 2, c1);
      }
    };
    frond(3, 6, 1, 4, 6);
    frond(3, 14, 1, 4, 5);
    frond(20, 7, -1, 4, 6);
    frond(20, 15, -1, 3, 5);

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
return jungle_rain_canopy_8bit;
}
]);
