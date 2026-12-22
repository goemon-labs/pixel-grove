window.pixelBatch("3501-8bit",[
function(){
const sunset_ocean_bay_8bit = (() => {
  // 夕焼けの入り江海 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1e1326", // 1 輪郭
    "#3a1b3b", // 2 空上
    "#6e2647", // 3 空紫赤
    "#b83a3e", // 4 空朱
    "#e35c36", // 5 橙
    "#f68d38", // 6 黄金橙
    "#ffc452", // 7 黄金
    "#ffe88a", // 8 淡黄
    "#fff8d6", // 9 太陽芯
    "#28182e", // 10 岬影
    "#46243d", // 11 岬縁
    "#6d3448"  // 12 遠海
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

  function drawFrame() {
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        const border = x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19));
        if (border) px(x, y, 1);
      }
    }
    for (let x = 4; x <= 19; x++) px(x, 4, 6);
    for (let x = 4; x <= 19; x++) px(x, 19, 10);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 空（上→水平線）
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y <= 4 ? 2 : y <= 5 ? 3 : y <= 6 ? 4 : y <= 8 ? 5 : y <= 10 ? 6 : 7;
        if ((y === 5 || y === 7) && ((x + y) & 1) === 0) c = c === 3 ? 4 : 6;
        px(x, y, c);
      }
    }
    // 薄い夕焼け雲
    const cOff = Math.round(Math.sin(ph) * 0.6);
    px(5 + cOff, 6, 5); px(6 + cOff, 6, 6); px(7 + cOff, 6, 6);
    px(16 - cOff, 7, 7); px(17 - cOff, 7, 7); px(18 - cOff, 7, 6);

    // 沈む太陽
    for (let y = 7; y <= 11; y++) {
      for (let x = 9; x <= 14; x++) {
        const d = Math.hypot(x - 11.5, y - 10.6);
        if (d <= 2.2) px(x, y, 9);
        else if (d <= 3.1) px(x, y, 8);
      }
    }

    // 海面と光の道
    for (let y = 12; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y <= 13 ? 12 : y <= 15 ? 4 : y <= 17 ? 3 : 2;
        const sway = Math.round(Math.sin(ph + y * 0.9) * 0.8);
        const dist = Math.abs(x - (11.5 + sway));
        const half = y <= 13 ? 2.5 : y <= 15 ? 2.0 : y <= 17 ? 1.5 : 1.0;
        if (dist <= half) c = ((y + (t >> 2)) & 1) ? 9 : 8;
        else if (dist <= half + 1.2) c = (y & 1) ? 7 : 6;
        else if (y <= 14 && ((x + y + (t >> 3)) % 5 === 0)) c = 7;
        px(x, y, c);
      }
    }

    // 左右から突き出す暗い岩岬
    const leftLedge = [
      [3, 12, 8], [3, 13, 9], [3, 14, 7], [3, 15, 6],
      [3, 16, 7], [3, 17, 5], [3, 18, 4], [3, 19, 4]
    ];
    for (const [x0, y, x1] of leftLedge) {
      for (let x = x0; x <= x1; x++) px(x, y, x === x1 && y <= 14 ? 11 : 10);
    }
    const rightLedge = [
      [15, 11, 20], [14, 12, 20], [15, 13, 20], [16, 14, 20],
      [15, 15, 20], [17, 16, 20], [18, 17, 20], [18, 18, 20]
    ];
    for (const [x0, y, x1] of rightLedge) {
      for (let x = x0; x <= x1; x++) px(x, y, x === x0 && y <= 13 ? 11 : 10);
    }

    drawFrame();
    return canvas;
  };
})();
return sunset_ocean_bay_8bit;
},
function(){
const aurora_snow_ridge_8bit = (() => {
  // オーロラと雪稜 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#121426", // 1 輪郭
    "#0b1024", // 2 夜空上
    "#121e3b", // 3 夜空中
    "#1c3052", // 4 夜空下
    "#1d6b5e", // 5 緑暗
    "#2eb87e", // 6 緑
    "#7bf2ab", // 7 緑明
    "#c9ffe0", // 8 緑芯
    "#583482", // 9 紫暗
    "#9d5ec4", // 10 紫明
    "#dce8ff", // 11 星白
    "#7a91bf", // 12 雪影
    "#10172b"  // 13 雪山影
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

  const stars = [[5, 5], [9, 6], [14, 5], [18, 6], [7, 8], [16, 9], [11, 5]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 夜空
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 8 ? 2 : y <= 13 ? 3 : 4);
      }
    }

    // 瞬く星
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const tw = ((t >> 2) + i) % 5;
      px(sx, sy, tw === 0 ? 12 : 11);
    }

    // 波打つオーロラ（緑と紫の光のカーテン）
    for (let x = 3; x <= 20; x++) {
      const u = (x - 3) / 17;
      const base = 10 + Math.round(Math.sin(u * 5.0 - ph) * 1.3 + Math.cos(u * 2.5 + ph) * 0.7);
      const h = 4 + Math.round(Math.sin(u * 3.8 - ph) * 1.0);
      for (let dy = 0; dy < h; dy++) {
        const y = base - dy;
        if (y < 4 || y > 13) continue;
        let c = dy === 0 ? 8 : dy === 1 ? 7 : dy === 2 ? 6 : 5;
        if (dy >= 2 && ((x + (t >> 3)) % 4 === 0)) c = dy === 2 ? 10 : 9;
        px(x, y, c);
      }
    }

    // なだらかな雪山稜線と淡い緑の照り返し
    const glow = Math.sin(ph) > 0 ? 7 : 6;
    for (let x = 3; x <= 20; x++) {
      const p1 = 16 - Math.max(0, 4 - Math.abs(x - 7));
      const p2 = 16 - Math.max(0, 4 - Math.abs(x - 15));
      const ridge = Math.min(p1, p2);
      for (let y = ridge; y <= 19; y++) {
        if (!inCard(x, y)) continue;
        px(x, y, y === ridge ? glow : y === ridge + 1 ? 12 : 13);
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
return aurora_snow_ridge_8bit;
},
function(){
const twilight_cloud_sea_8bit = (() => {
  // 群青の夕暮れ雲海 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#18162b", // 1 輪郭
    "#182047", // 2 空天頂
    "#28346e", // 3 群青
    "#47488a", // 4 藍紫
    "#845e9c", // 5 紫
    "#cc8ba5", // 6 桃紫
    "#f5c4ba", // 7 淡桃
    "#393357", // 8 雲影
    "#584c78", // 9 雲暗
    "#84709c", // 10 雲中
    "#bd95b0", // 11 雲縁
    "#f2ced0", // 12 雲ハイライト
    "#ffe8a3", // 13 星
    "#26223d"  // 14 遠山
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

    // 夕暮れグラデ空
    for (let y = 4; y <= 12; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y <= 5 ? 2 : y <= 6 ? 3 : y <= 8 ? 4 : y <= 9 ? 5 : y <= 10 ? 6 : 7;
        if (y === 7 && ((x + y) & 1) === 0) c = 5;
        px(x, y, c);
      }
    }

    // 一番星と小星
    const tw = t % 24;
    px(17, 6, 13);
    if (tw < 8) {
      px(16, 6, 12); px(18, 6, 12); px(17, 5, 12); px(17, 7, 12);
    }
    px(6, 5, (t % 16) < 8 ? 13 : 12);
    px(11, 6, (t % 12) < 6 ? 12 : 13);

    // 遠くの山影
    for (let x = 3; x <= 20; x++) {
      const m = 11 - Math.max(0, 2 - Math.floor(Math.abs(x - 7) * 0.7))
        - Math.max(0, 2 - Math.floor(Math.abs(x - 16) * 0.7));
      for (let y = m; y <= 12; y++) px(x, y, 14);
    }

    // 手前へゆっくり流れる雲海の層
    const sh1 = Math.floor((t / N) * 18);
    const sh2 = Math.floor((t / N) * 24);
    const layers = [
      { y0: 12, sh: sh1, rim: 12, body: 10 },
      { y0: 14, sh: sh2, rim: 11, body: 9 },
      { y0: 17, sh: sh1 + 5, rim: 10, body: 8 }
    ];
    for (const ly of layers) {
      for (let x = 3; x <= 20; x++) {
        const w = Math.round(Math.sin((x + ly.sh) * 0.52) * 1.1);
        const top = ly.y0 + w;
        for (let y = top; y <= 19; y++) {
          if (!inCard(x, y)) continue;
          px(x, y, y === top ? ly.rim : y === top + 1 ? ly.body : Math.max(8, ly.body - 1));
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
return twilight_cloud_sea_8bit;
},
function(){
const misty_cedar_trail_8bit = (() => {
  // 朝霧の針葉樹林道 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#141f1c", // 1 輪郭
    "#22382f", // 2 樹影
    "#2e5040", // 3 樹暗
    "#467355", // 4 樹中
    "#6da16d", // 5 樹明
    "#1a2620", // 6 幹影
    "#3a312c", // 7 道端
    "#614f41", // 8 土道
    "#8f785e", // 9 道明
    "#a8c4b8", // 10 霧中
    "#cfe3d9", // 11 霧明
    "#eef7f0"  // 12 陽光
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

  const trees = [
    [6, 5, 2], [11, 7, 2], [17, 5, 2],
    [4, 8, 3], [19, 8, 3]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    ctx.clearRect(0, 0, S, S);

    // 霧がかった森の背景
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 7 ? 11 : y <= 11 ? 10 : y <= 14 ? 3 : 2);
      }
    }

    // 針葉樹
    for (const [cx, top, w] of trees) {
      for (let y = top; y <= 15; y++) {
        const hw = Math.min(w, Math.floor((y - top) / 3));
        for (let dx = -hw; dx <= hw; dx++) {
          const c = y < top + 4 ? 4 : y < top + 8 ? 3 : 2;
          px(cx + dx, y, dx < 0 && y < top + 6 ? 5 : c);
        }
      }
      px(cx, 16, 6);
    }

    // 奥へ続く小道とやわらかな下草
    for (let y = 13; y <= 19; y++) {
      const k = (y - 13) / 6;
      const cx = 11.5 + Math.sin(k * 2.2) * 0.8;
      const hw = 1 + k * 2.5;
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        const d = Math.abs(x - cx);
        if (d <= hw) px(x, y, d < hw * 0.45 ? 9 : d < hw * 0.85 ? 8 : 7);
        else px(x, y, y <= 15 ? (d < hw + 2 ? 4 : 3) : ((x + y) % 3 === 0 ? 3 : 2));
      }
    }

    // ゆっくり漂う朝霧の帯
    const mx1 = Math.round(Math.sin(ph) * 1.6);
    const mx2 = Math.round(Math.cos(ph) * 1.6);
    for (let x = 4 + mx1; x <= 14 + mx1; x++) {
      if ((x + 11) % 3 !== 0) px(x, 11, 11);
    }
    for (let x = 8 + mx2; x <= 18 + mx2; x++) {
      if ((x + 13) % 3 !== 0) px(x, 13, 10);
    }

    // 斜めに差し込む白い陽光
    const sway = Math.round(Math.sin(ph) * 0.9);
    for (let y = 4; y <= 15; y++) {
      const rx = 8 + sway + Math.floor((y - 4) * 0.55);
      px(rx, y, 12);
      if (y % 2 === 0) px(rx + 1, y, 11);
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
return misty_cedar_trail_8bit;
},
function(){
const desert_oasis_dusk_8bit = (() => {
  // 夕暮れの砂漠オアシス 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#211424", // 1 輪郭
    "#4f1f3d", // 2 空上
    "#9c3240", // 3 茜
    "#d95d39", // 4 朱
    "#f79f40", // 5 橙
    "#ffd978", // 6 太陽金
    "#6e342b", // 7 砂影
    "#ad5632", // 8 砂暗
    "#db863d", // 9 砂中
    "#f7be5e", // 10 砂縁
    "#1e4d6e", // 11 泉深
    "#2e7fa3", // 12 泉青
    "#69c2d9", // 13 さざ波
    "#261821"  // 14 ヤシ影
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

    // 茜色の夕空
    for (let y = 4; y <= 11; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 5 ? 2 : y <= 6 ? 3 : y <= 8 ? 4 : y <= 10 ? 5 : 6);
      }
    }
    // 夕日
    px(13, 8, 6); px(14, 8, 6); px(13, 9, 6); px(14, 9, 6);
    px(12, 9, 6); px(15, 9, 6); px(13, 10, 6); px(14, 10, 6);

    // 黄金の砂丘
    for (let x = 3; x <= 20; x++) {
      const y1 = 11 - Math.round(Math.sin(x * 0.3 + 0.3) * 1.4);
      for (let y = y1; y <= 19; y++) {
        if (!inCard(x, y)) continue;
        px(x, y, y === y1 ? 10 : y <= 14 ? 9 : x > 13 && y >= 17 ? 7 : 8);
      }
    }

    // 青い泉と夕焼けさざ波
    for (let y = 14; y <= 17; y++) {
      for (let x = 7; x <= 16; x++) {
        const dx = (x - 11.5) / 4.8, dy = (y - 15.5) / 1.9;
        if (dx * dx + dy * dy <= 1) {
          const rip = ((x + y + (t >> 3)) % 4 === 0);
          px(x, y, rip ? (y === 15 ? 6 : 13) : y <= 15 ? 12 : 11);
        }
      }
    }

    // 左右のヤシの木シルエット（葉先が風にそよぐ）
    const sw = Math.round(Math.sin(ph) * 0.7);
    // 左ヤシ
    const lt = [[6, 15], [6, 14], [7, 13], [7, 12], [7, 11], [7, 10], [7, 9]];
    for (const [x, y] of lt) px(x, y, 14);
    px(5, 8 + sw, 14); px(6, 8, 14); px(8, 8, 14); px(9, 9 + sw, 14);
    px(5, 10, 14); px(8, 10 - sw, 14); px(7, 8, 14);
    // 右ヤシ
    const rt = [[17, 15], [17, 14], [16, 13], [16, 12], [16, 11], [16, 10], [16, 9], [16, 8]];
    for (const [x, y] of rt) px(x, y, 14);
    px(14, 7 + sw, 14); px(15, 7, 14); px(17, 7, 14); px(18, 8 + sw, 14);
    px(14, 9, 14); px(18, 9 - sw, 14); px(16, 7, 14);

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
return desert_oasis_dusk_8bit;
},
function(){
const snowy_plain_twilight_8bit = (() => {
  // 青い夕暮れの雪原 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1d2138", // 1 輪郭
    "#28386b", // 2 空上
    "#4d5a99", // 3 藍
    "#8d7cb5", // 4 藤紫
    "#d99eb8", // 5 淡桃
    "#f7cdd1", // 6 地平桃
    "#6d82b5", // 7 遠丘影
    "#8ea6d4", // 8 雪原奥
    "#b6cce8", // 9 雪原中
    "#dbe8f7", // 10 雪原明
    "#f7fbff", // 11 光沢
    "#ffffff"  // 12 粉雪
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
    [5, 5], [11, 4], [17, 6], [8, 9], [14, 10],
    [19, 12], [6, 14], [13, 15], [10, 17], [16, 16]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 淡桃と藍の冬空
    for (let y = 4; y <= 12; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y <= 5 ? 2 : y <= 7 ? 3 : y <= 9 ? 4 : y <= 10 ? 5 : 6;
        if (y === 8 && ((x + y) & 1) === 0) c = 5;
        px(x, y, c);
      }
    }

    // 低い雪丘
    for (let x = 3; x <= 20; x++) {
      const h = 12 - Math.round(Math.sin(x * 0.35) * 1.1);
      for (let y = h; y <= 14; y++) px(x, y, y === h ? 9 : 7);
    }

    // 青白い雪原ときらめき
    for (let y = 13; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        let c = y === 13 ? 10 : y <= 15 ? 9 : y <= 17 ? 10 : 9;
        if (y === 14 && x >= 7 && x <= 16) c = 11;
        if (((x * 7 + y * 13 + (t >> 2)) % 19) === 0) c = 12;
        px(x, y, c);
      }
    }

    // 斜め左へ舞う粉雪
    for (let i = 0; i < flakes.length; i++) {
      const [bx, by] = flakes[i];
      const sp = 1 + (i & 1);
      const sx = 3 + (((bx - Math.floor(t * sp * 0.6)) % 18) + 18) % 18;
      const sy = 4 + ((by + Math.floor(t * sp * 0.5)) % 16);
      if (inCard(sx, sy)) px(sx, sy, 12);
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
return snowy_plain_twilight_8bit;
},
function(){
const desert_starry_dunes_8bit = (() => {
  // 星空と砂丘の夜 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#0e1021", // 1 輪郭
    "#0d1533", // 2 夜空上
    "#182854", // 3 紺空
    "#283e75", // 4 地平紺
    "#dce7ff", // 5 星白
    "#8da6db", // 6 星淡
    "#171c36", // 7 砂丘深
    "#29355c", // 8 砂丘中
    "#4f628f", // 9 月光縁
    "#a8bde0", // 10 砂煙
    "#eef4ff"  // 11 三日月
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

  const stars = [[10, 5], [14, 6], [18, 5], [12, 8], [16, 9], [19, 8], [8, 10]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 満天の夜空
    for (let y = 4; y <= 14; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 7 ? 2 : y <= 11 ? 3 : 4);
      }
    }

    // 左上の三日月（16bitと同一配置）
    px(6, 5, 11); px(5, 6, 11); px(5, 7, 11); px(6, 8, 11); px(7, 8, 11);

    // 交互に瞬く星
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const on = ((t >> 2) + i) % 4;
      px(sx, sy, on === 0 ? 6 : 5);
    }

    // 銀色に縁取られたなだらかな砂丘
    for (let x = 3; x <= 20; x++) {
      const y1 = 13 + Math.round(Math.sin(x * 0.34 - 0.5) * 1.4);
      const y2 = 16 + Math.round(Math.cos(x * 0.32 + 0.4) * 1.3);
      for (let y = y1; y <= 19; y++) {
        if (!inCard(x, y)) continue;
        if (y >= y2) px(x, y, y === y2 ? 9 : 7);
        else px(x, y, y === y1 ? 9 : 8);
      }
    }

    // 稜線からそっと舞う砂煙
    const sOff = Math.floor((t / N) * 8);
    px(9 + sOff, 12, 10);
    px(10 + sOff, 12, 6);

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
return desert_starry_dunes_8bit;
},
function(){
const campfire_night_vista_8bit = (() => {
  // 焚き火と夜営の星空 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#101122", // 1 輪郭
    "#0e1633", // 2 夜空上
    "#1a2854", // 3 藍色
    "#2c4073", // 4 地平藍
    "#e2ecff", // 5 星白
    "#86a0d1", // 6 星淡
    "#122126", // 7 草影
    "#1f3b32", // 8 草原
    "#4f3224", // 9 薪暗
    "#7d4f32", // 10 薪明
    "#c93f1f", // 11 炎赤
    "#ff8c2b", // 12 炎橙
    "#ffe166"  // 13 炎芯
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

  const stars = [[5, 5], [9, 6], [13, 5], [17, 6], [7, 8], [15, 8], [19, 5]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 藍色の夜空
    for (let y = 4; y <= 14; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 7 ? 2 : y <= 11 ? 3 : 4);
      }
    }
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      px(sx, sy, ((t >> 2) + i) % 4 === 0 ? 6 : 5);
    }

    // 暗い森の稜線と手前の草むら
    for (let x = 3; x <= 20; x++) {
      const top = 12 - ((x * 5) % 3 === 0 ? 1 : 0);
      for (let y = top; y <= 19; y++) {
        if (!inCard(x, y)) continue;
        px(x, y, y <= 14 ? 7 : 8);
      }
    }

    // 焚き火の照り返し
    for (let x = 8; x <= 15; x++) px(x, 18, 9);
    px(10, 17, 10); px(11, 17, 10); px(12, 17, 10); px(13, 17, 10);

    // 薪
    px(9, 17, 9); px(10, 17, 10); px(11, 17, 9); px(12, 17, 10); px(13, 17, 10); px(14, 17, 9);
    px(10, 18, 9); px(13, 18, 9);

    // ゆらゆら揺れる炎
    const sw = ((t >> 2) % 3) - 1;
    px(10, 16, 11); px(11, 16, 12); px(12, 16, 13); px(13, 16, 11);
    px(10 + (sw > 0 ? 1 : 0), 15, 12); px(11, 15, 13); px(12, 15, 12);
    px(11 + sw, 14, 12); px(12 + sw, 14, 11);
    px(11 + sw, 13, 11);

    // 昇る二つの火の粉
    const sp1 = (t >> 1) % 6;
    const sp2 = ((t >> 1) + 3) % 6;
    px(11 + (sp1 & 1), 12 - sp1, sp1 < 4 ? 13 : 12);
    px(13 - (sp2 & 1), 12 - sp2, sp2 < 4 ? 12 : 11);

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
return campfire_night_vista_8bit;
},
function(){
const tent_view_sunrise_8bit = (() => {
  // テント入口のご来光 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#14211c", // 1 輪郭
    "#1c382c", // 2 テント暗
    "#2a5741", // 3 テント中
    "#46805a", // 4 テント明
    "#6db077", // 5 縁明
    "#2f4070", // 6 朝空青
    "#68548c", // 7 朝空紫
    "#d96b61", // 8 朝焼け桃
    "#ffa95e", // 9 朝焼け橙
    "#ffe58c", // 10 光輪
    "#fffbe0", // 11 朝日芯
    "#344b7a", // 12 山並み
    "#e8f0f5"  // 13 朝霧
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

    const glow = Math.sin(ph) > 0 ? 11 : 10;
    const mist = Math.floor((t / N) * 4);

    for (let y = 2; y <= 21; y++) {
      const k = (y - 2) / 19;
      const half = 1 + k * 8.5;
      const innerHalf = (y >= 7 && y <= 19) ? Math.max(0, (y - 7) / 12 * 5.6) : -1;
      for (let x = 2; x <= 21; x++) {
        const d = Math.abs(x - 11.5);
        if (d > half) continue;
        const outer = y === 2 || y === 21 || d > half - 1.05;
        if (outer) {
          px(x, y, 1);
          continue;
        }
        // テント開口部の外の景色
        if (d <= innerHalf) {
          if (d > innerHalf - 0.85 || y === 19) {
            px(x, y, y === 19 ? 2 : 5);
            continue;
          }
          if (y <= 15) {
            let c = y <= 9 ? 6 : y <= 11 ? 7 : y <= 13 ? 8 : 9;
            const sd = Math.hypot(x - 11.5, y - 15.0);
            if (sd <= 2.0) c = 11;
            else if (sd <= 3.3) c = glow;
            px(x, y, c);
          } else if (y === 16 || y === 17) {
            const mh = 16 + (Math.abs(x - 9) <= 1 || Math.abs(x - 14) <= 1 ? 0 : 1);
            px(x, y, y >= mh ? 12 : 9);
          } else {
            px(x, y, ((x + mist) & 1) ? 13 : 12);
          }
        } else {
          // 濃い緑の三角テント生地
          let c = x < 11.5 ? 4 : 3;
          if (y === 20) c = 2;
          if (d > half - 2.0 && x < 11.5) c = 5;
          px(x, y, c);
        }
      }
    }
    return canvas;
  };
})();
return tent_view_sunrise_8bit;
},
function(){
const train_window_coast_8bit = (() => {
  // 列車車窓の海辺風景 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1e2030", // 1 輪郭
    "#606a82", // 2 枠暗
    "#9da7bd", // 3 枠中
    "#dce2ed", // 4 枠明
    "#f7f9fc", // 5 枠ハイライト
    "#3f87d9", // 6 空上
    "#78bdfa", // 7 空下
    "#c7e8ff", // 8 ガラス光
    "#ffffff", // 9 雲・白波
    "#195ea8", // 10 海深
    "#2e81c7"  // 11 海明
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // 青空と流れる入道雲
    const sh = Math.floor((t / N) * 18);
    for (let y = 5; y <= 12; y++) {
      for (let x = 4; x <= 19; x++) {
        px(x, y, y <= 8 ? 6 : 7);
      }
    }
    const clouds = [[6, 10, 3], [14, 9, 2]];
    for (const [bx, by, r] of clouds) {
      const cx = 4 + (((bx - sh) % 16) + 16) % 16;
      for (const ox of [cx, cx + 16, cx - 16]) {
        for (let dx = -r; dx <= r; dx++) {
          const x = ox + dx;
          if (x < 4 || x > 19) continue;
          px(x, by + 1, 9);
          px(x, by, 9);
          if (Math.abs(dx) < r) px(x, by - 1, 9);
        }
      }
    }

    // 海面と白波（右から左へ流れる）
    for (let y = 13; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        const w = ((x + Math.floor(t / 3) + y * 2) % 5 === 0);
        px(x, y, w ? (y === 13 ? 9 : 8) : y <= 15 ? 11 : 10);
      }
    }

    // ガラスの斜め反射光
    const gx = 7 + Math.floor((t / N) * 10);
    for (let i = 0; i < 4; i++) {
      const x = gx + i, y = 7 + i * 2;
      if (x >= 4 && x <= 19 && y <= 15) px(x, y, 8);
    }

    // 丸みのある列車フレーム
    for (let y = 3; y <= 20; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!inCard(x, y)) continue;
        const outer = x === 2 || x === 21 || y === 3 || y === 20 ||
          ((x === 3 || x === 20) && (y === 4 || y === 19)) ||
          ((x === 4 || x === 19) && (y === 3 || y === 20));
        const inner = x === 3 || x === 20 || y === 4 || y === 19;
        if (outer) px(x, y, 1);
        else if (inner) {
          let c = y === 4 ? 5 : y === 19 ? 2 : 3;
          if (x === 3 && y < 18) c = 4;
          px(x, y, c);
        }
      }
    }
    return canvas;
  };
})();
return train_window_coast_8bit;
}
]);
