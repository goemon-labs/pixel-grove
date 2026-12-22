window.pixelBatch("3541-8bit",[
function(){
const rice_terraces_8bit = (() => {
  // 水鏡の棚田 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#18241d", // 1 輪郭
    "#472e21", // 2 畦影
    "#784e34", // 3 土壁
    "#28612b", // 4 苗暗
    "#49963b", // 5 苗中
    "#84cc52", // 6 苗明
    "#1e62a8", // 7 水深
    "#4fa3e3", // 8 水中
    "#99d4f7", // 9 水明
    "#ffffff"  // 10 雲反射
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    g[y * S + x] = c;
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const tiers = [
    [11.5, 16.5, 9.0, 3.2, 2],
    [11.5, 13.5, 7.8, 2.8, 2],
    [11.5, 10.5, 6.2, 2.3, 2],
    [11.5, 7.5, 4.4, 1.8, 2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    const cShift = Math.sin(ph) * 1.4;
    const sw = (t % 12) < 6 ? 6 : 5;

    for (let k = 0; k < tiers.length; k++) {
      const [cx, cy, rx, ry, h] = tiers[k];
      // 土壁と緑の段差
      for (let dy = 1; dy <= h; dy++) {
        for (let x = 3; x <= 20; x++) {
          const dx = (x - cx) / rx;
          if (Math.abs(dx) > 1) continue;
          const rimY = Math.round(cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry);
          p(x, rimY + dy, dy === 1 ? 4 : dx > 0.25 ? 2 : 3);
        }
      }
      // 澄んだ水鏡と畦の苗
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d > 1) continue;
          if (d > 0.78) p(x, y, ((x + k) % 3 === 0) ? sw : 5);
          else {
            const refl = Math.abs(x - (cx + cShift)) < rx * 0.35 && y <= cy;
            p(x, y, refl ? 10 : d < 0.4 ? 9 : y < cy ? 8 : 7);
          }
        }
      }
    }
    flush();
    return canvas;
  };
})();
return rice_terraces_8bit;
},
function(){
const lava_plateau_8bit = (() => {
  // 溶岩台地 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#140e12", // 1 輪郭
    "#241e26", // 2 玄武岩影
    "#3c3440", // 3 玄武岩中
    "#5c5261", // 4 玄武岩明
    "#a82419", // 5 溶岩赤
    "#e34b1e", // 6 溶岩朱
    "#ff9624", // 7 溶岩橙
    "#ffe866"  // 8 溶岩芯・火の粉
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return;
    g[y * S + x] = c;
  }

  function dot(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    // 黒い玄武岩の台地側面
    for (let y = 11; y <= 18; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - 11.5) / 8.8;
        if (Math.abs(dx) > 1) continue;
        const bot = 15.2 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 3.0;
        if (y <= bot) p(x, y, x < 10 ? 3 : 2);
      }
    }

    // 上面と亀裂を流れる赤橙の溶岩
    for (let y = 7; y <= 15; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - 11.5) / 8.8, dy = (y - 11) / 4.2;
        if (dx * dx + dy * dy > 1) continue;
        const f1 = Math.abs(x - (11.5 + Math.sin(y * 0.85) * 1.6));
        const f2 = Math.abs(x - (13.5 - (y - 7) * 0.5));
        const edge = Math.hypot(dx, dy) > 0.84;
        if (f1 < 0.9 || (y >= 9 && f2 < 0.7)) {
          const flow = Math.sin(y * 1.2 - ph * 2);
          p(x, y, f1 < 0.45 && flow > 0.1 ? 8 : flow > -0.2 ? 7 : 6);
        } else {
          p(x, y, edge ? 4 : dy < 0 ? 3 : 2);
        }
      }
    }
    p(12, 16, 6); p(12, 17, 5);
    if ((t % 12) < 6) p(12, 18, 7);

    flush();

    // 輪郭外へ昇る小さな火の粉（後描きで軽く）
    const sp1 = (t >> 2) % 4;
    const sp2 = ((t >> 2) + 2) % 4;
    dot(11 + (sp1 & 1), 6 - sp1, sp1 < 2 ? 8 : 7);
    dot(14 - (sp2 & 1), 7 - sp2, sp2 < 2 ? 7 : 6);
    return canvas;
  };
})();
return lava_plateau_8bit;
},
function(){
const glacier_crevasse_8bit = (() => {
  // 氷河のクレバス 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#14243b", // 1 輪郭
    "#0b2c69", // 2 深青
    "#175eb5", // 3 青光
    "#2eb5f2", // 4 鮮青
    "#8ae8ff", // 5 発光水色
    "#82a8cf", // 6 氷壁影
    "#b8d8f2", // 7 氷中
    "#e6f4ff", // 8 氷明
    "#ffffff"  // 9 雪白・雪煙
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return;
    g[y * S + x] = c;
  }

  function dot(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    const pulse = Math.sin(ph) > 0;

    // 菱形気味の厚い氷河塊と中央の深い裂け目
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        const topOK = y >= 5 + Math.abs(x - 11.5) * 0.34;
        const botOK = y <= 18.5 - Math.abs(x - 11.5) * 0.3;
        if (!topOK || !botOK) continue;
        const crackX = 11.5 + (y - 11) * 0.25;
        const dist = Math.abs(x - crackX);
        const cliff = y >= 14.5 - Math.abs(x - 11.5) * 0.2;
        if (dist <= 1.8) {
          p(x, y, dist < 0.7 ? (pulse ? 5 : 4) : dist < 1.25 ? 3 : 2);
        } else if (cliff) {
          p(x, y, x < crackX ? 7 : 6);
        } else {
          p(x, y, x < crackX ? (y <= 8 ? 9 : 8) : (y <= 9 ? 8 : 7));
        }
      }
    }

    flush();

    // 縁から軽く舞う雪煙（後描き）
    const s1 = (t >> 2) % 4;
    dot(9 - s1, 5 - (s1 >> 1), 9);
    dot(13 + (s1 & 1), 4, pulse ? 9 : 8);
    return canvas;
  };
})();
return glacier_crevasse_8bit;
},
function(){
const sky_waterfall_isle_8bit = (() => {
  // 滝落ちる浮遊岩島 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#1a212b", // 1 輪郭
    "#3f332c", // 2 岩影
    "#6b5444", // 3 岩中
    "#9c7d61", // 4 岩明
    "#285c2d", // 5 苔影
    "#4f963d", // 6 苔中
    "#8cd459", // 7 苔明
    "#2682c7", // 8 泉・滝青
    "#9ee8ff", // 9 滝水色
    "#ffffff"  // 10 白霧
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return;
    g[y * S + x] = c;
  }

  function dot(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    // ゆっくり上下に浮遊
    const bob = Math.round(Math.sin(ph) * 1.0);
    const ty = 7 + bob;

    // 下向きの浮遊岩塊
    for (let dy = 0; dy <= 7; dy++) {
      const w = Math.max(0, Math.round((1 - dy / 7.5) * 7.5));
      for (let dx = -w; dx <= w; dx++) {
        p(11 + dx, ty + 1 + dy, dx < -2 ? 4 : dx <= 2 ? 3 : 2);
      }
    }

    // 上の緑の苔と小さな泉
    for (let y = ty - 2; y <= ty + 1; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = (x - 11.5) / 7.8, dy = (y - (ty - 0.3)) / 2.2;
        if (dx * dx + dy * dy > 1) continue;
        p(x, y, y === ty - 2 ? 7 : dx < 0.2 ? 6 : 5);
      }
    }
    for (let x = 10; x <= 14; x++) p(x, ty - 1, 8);
    p(11, ty - 1, 9); p(12, ty - 1, 9);

    // 縁から落ちる白い滝と水霧
    for (let y = ty; y <= ty + 11; y++) {
      p(12, y, ((y + (t >> 1)) & 1) ? 10 : 9);
      p(13, y, ((y + (t >> 1)) & 1) ? 8 : 9);
    }
    const mw = (t % 12) < 6 ? 1 : 0;
    p(11 - mw, ty + 12, 10); p(12, ty + 12, 10); p(13, ty + 12, 10); p(14 + mw, ty + 12, 9);

    flush();

    // 脇に漂う小さな浮遊岩片（十字輪郭にならないよう後描き）
    dot(4, ty + 6 - bob, 1); dot(4, ty + 5 - bob, 3);
    dot(19, ty + 5 + bob, 1); dot(19, ty + 4 + bob, 2);
    dot(11 - mw, ty + 13, 10); dot(14 + mw, ty + 13, 9);
    return canvas;
  };
})();
return sky_waterfall_isle_8bit;
},
function(){
const coral_atoll_ring_8bit = (() => {
  // 環礁サンゴ島 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#122b38", // 1 輪郭
    "#17639e", // 2 外洋青
    "#28a8ba", // 3 浅礁湖中
    "#61e8cf", // 4 浅礁湖明
    "#b8fff0", // 5 きらめき
    "#f27c93", // 6 桃珊瑚暗
    "#ffadc2", // 7 桃珊瑚明
    "#e3c691", // 8 砂洲暗
    "#fff0c7", // 9 砂洲白
    "#39853b", // 10 ヤシ緑
    "#ffffff"  // 11 さざ波
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    g[y * S + x] = c;
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    const wave = Math.sin(ph) * 0.06;

    // 3/4斜め上から見た環礁のリング
    for (let y = 5; y <= 18; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - 11.5) / 8.8, dy = (y - 11.5) / 6.0;
        const d = Math.hypot(dx, dy);
        if (d > 1.03) continue;
        const gap = x >= 15 && y >= 12 && y <= 14;
        if (d > 0.92 + wave) {
          p(x, y, ((x + y + (t >> 3)) & 1) ? 11 : 2);
        } else if (d > 0.78 && !gap) {
          p(x, y, d < 0.85 ? 7 : 6);
        } else if (d > 0.62 && !gap) {
          p(x, y, y < 12 ? 9 : 8);
        } else {
          const sp = ((x * 5 + y * 3 + (t >> 2)) % 11 === 0);
          p(x, y, sp ? 5 : d < 0.36 ? 4 : gap ? 2 : 3);
        }
      }
    }
    // 砂洲の上の小さなヤシ緑
    p(7, 9, 10); p(8, 8, 10); p(15, 8, 10);

    flush();
    return canvas;
  };
})();
return coral_atoll_ring_8bit;
},
function(){
const ancient_step_ruins_8bit = (() => {
  // 古代遺跡の大階段 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#211b19", // 1 輪郭
    "#614d3d", // 2 石影
    "#8f7356", // 3 石暗
    "#c2a47d", // 4 石中
    "#e3cca4", // 5 石明
    "#285931", // 6 苔・蔦暗
    "#4f8c44", // 7 苔・蔦明
    "#fff5b8"  // 8 光の塵
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return;
    g[y * S + x] = c;
  }

  function dot(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    // 5段の風化した砂岩階段と左右の崩れた手すり（幅20px以内・中央配置）
    for (let s = 0; s < 5; s++) {
      const y0 = 6 + s * 3;
      const hw = 3 + s;
      const x0 = 11 - hw, x1 = 12 + hw;
      for (let x = x0; x <= x1; x++) {
        p(x, y0, s % 2 === 0 ? 5 : 4);
        p(x, y0 + 1, 3);
        p(x, y0 + 2, 2);
      }
      // 左手すり
      if (s !== 2) {
        p(x0 - 1, y0 - 1, 5); p(x0 - 1, y0, 3); p(x0 - 1, y0 + 1, 2);
      } else {
        p(x0 - 1, y0, 4); p(x0 - 1, y0 + 1, 2);
      }
      // 右手すり
      p(x1 + 1, y0 - 1, 4); p(x1 + 1, y0, 2); p(x1 + 1, y0 + 1, 2);
      // 段上の苔
      if (s % 2 === 0) p(x0 + 1, y0, 7);
      else p(x1 - 1, y0, 6);
    }

    // 風に揺れる緑の蔦
    const sw = Math.round(Math.sin(ph) * 0.7);
    p(7, 7, 7); p(7 + sw, 8, 6); p(7 + sw, 9, 7);
    p(16, 9, 7); p(16 + sw, 10, 6); p(16 + sw, 11, 7);

    flush();

    // 輪郭外で軽やかに舞い上がる光の塵
    const m1 = (t >> 2) % 6;
    const m2 = ((t >> 2) + 3) % 6;
    dot(9 + (m1 & 1), 15 - m1, 8);
    dot(14 - (m2 & 1), 16 - m2, 8);
    return canvas;
  };
})();
return ancient_step_ruins_8bit;
},
function(){
const travertine_terraces_8bit = (() => {
  // 白い石灰棚の池 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#24303d", // 1 輪郭
    "#99adc2", // 2 石灰影
    "#cad6e3", // 3 石灰暗
    "#edf2f7", // 4 石灰明
    "#ffffff", // 5 純白縁
    "#1e90b8", // 6 温泉青深
    "#58d4ed", // 7 温泉水色
    "#c7f8ff"  // 8 きらめき
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    g[y * S + x] = c;
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const pools = [
    [11.5, 6.5, 4.8, 1.9, 2],
    [7.5, 10.5, 4.6, 2.0, 2],
    [15.5, 11.0, 4.6, 2.0, 2],
    [11.5, 15.5, 8.2, 2.7, 2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.fill(0);

    for (let k = 0; k < pools.length; k++) {
      const [cx, cy, rx, ry, h] = pools[k];
      // 白い石灰岩の縦筋側面
      for (let dy = 1; dy <= h; dy++) {
        for (let x = 3; x <= 20; x++) {
          const dx = (x - cx) / rx;
          if (Math.abs(dx) > 1) continue;
          const rimY = Math.round(cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry);
          p(x, rimY + dy, (x & 1) ? 4 : dx > 0.2 ? 2 : 3);
        }
      }
      // 半円棚縁と澄んだ水色の温泉水
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d > 1) continue;
          if (d > 0.72) p(x, y, y < cy ? 5 : 4);
          else {
            const sp = ((x + y + (t >> 2) + k * 2) % 7 === 0);
            p(x, y, sp ? 8 : y < cy ? 7 : 6);
          }
        }
      }
    }

    // 上段から溢れ落ちる水の筋
    const tick = (t >> 1) & 1;
    for (let y = 8; y <= 10; y++) p(10, y, (y & 1) === tick ? 8 : 7);
    for (let y = 12; y <= 14; y++) p(8, y, (y & 1) === tick ? 8 : 7);
    for (let y = 13; y <= 14; y++) p(15, y, (y & 1) !== tick ? 8 : 7);

    flush();
    return canvas;
  };
})();
return travertine_terraces_8bit;
},
function(){
const basalt_columns_8bit = (() => {
  // 玄武岩の柱状節理 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#14151c", // 1 輪郭
    "#282a38", // 2 岩影
    "#404457", // 3 岩中
    "#5e657d", // 4 岩明
    "#848ea8", // 5 六角頂面
    "#b8e3fa", // 6 波水色
    "#ffffff"  // 7 しぶき・光
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    g[y * S + x] = c;
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  // 奥→手前の階段状六角柱
  const cols = [
    [5, 13, 6], [8, 10, 9], [11, 6, 13], [14, 8, 11], [17, 12, 7],
    [6, 15, 4], [10, 12, 7], [13, 11, 8], [16, 14, 5], [19, 15, 4], [4, 15, 4]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    for (let i = 0; i < cols.length; i++) {
      const [cx, topY, h] = cols[i];
      for (let y = topY; y <= topY + h; y++) {
        p(cx - 1, y, 4);
        p(cx, y, 3);
        p(cx + 1, y, 2);
      }
      // 頂面（濡れて光る六角面）
      const wet = ((i + (t >> 2)) % 5 === 0);
      p(cx - 1, topY, 5);
      p(cx, topY, wet ? 7 : 5);
      p(cx + 1, topY, 4);
    }

    // 足元の白い波しぶき
    for (let x = 3; x <= 20; x++) {
      const w = Math.sin(x * 0.9 + ph * 2);
      if (w > 0.05) {
        p(x, 19, 7);
        p(x, 20, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return basalt_columns_8bit;
},
function(){
const desert_rock_arch_8bit = (() => {
  // 砂漠の天然石アーチ 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#241412", // 1 輪郭
    "#59241c", // 2 岩影
    "#8f3924", // 3 岩暗
    "#c4562d", // 4 岩中
    "#e67c3c", // 5 岩明
    "#f7b267", // 6 頂明
    "#fce5c7"  // 7 砂埃
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return;
    g[y * S + x] = c;
  }

  function dot(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.fill(0);

    // 砂岩の台地
    for (let y = 16; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = (x - 11.5) / 9.0;
        const bot = 17.5 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 2.0;
        if (y <= bot) p(x, y, y === 16 ? 5 : y === 17 ? 4 : 3);
      }
    }

    // 大きく丸くくり抜かれた朱褐色の赤岩アーチ
    for (let y = 5; y <= 16; y++) {
      for (let x = 4; x <= 19; x++) {
        const ox = (x - 11.5) / 7.8;
        const oy = (y - 15.5) / 10.2;
        const outer = Math.pow(Math.abs(ox), 2.4) + Math.pow(Math.max(0, -oy), 2.2) <= 1.04;
        const ix = (x - 12.2) / 3.8;
        const iy = (y - 16.0) / 6.2;
        const hole = ix * ix + iy * iy <= 1;
        if (!outer || hole) continue;
        const band = y % 3;
        let c = y <= 6 ? 6 : (x >= 15 && y >= 8 ? 2 : band === 0 ? 5 : band === 1 ? 4 : 3);
        p(x, y, c);
      }
    }

    flush();

    // アーチのくぐりを左から右へ抜ける砂埃の帯（後描きで自然な抜けに）
    const sh = Math.floor((t / N) * 8);
    for (let i = 0; i < 3; i++) {
      const x = 9 + ((sh + i * 3) % 7);
      dot(x, 14, i === 1 ? 7 : 6);
    }
    return canvas;
  };
})();
return desert_rock_arch_8bit;
},
function(){
const red_mesa_butte_8bit = (() => {
  // 赤岩のテーブルマウンテン 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = [
    null,
    "#241414", // 1 輪郭
    "#59221a", // 2 岩影
    "#8f3723", // 3 岩暗
    "#bf542d", // 4 岩中
    "#e37b3d", // 5 岩明
    "#f7b269", // 6 頂面
    "#fcead4"  // 7 砂風
  ];
  const g = new Uint8Array(S * S);

  function p(x, y, c) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return;
    g[y * S + x] = c;
  }

  function dot(x, y, c) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (g[y * S + x]) continue;
        if (g[(y - 1) * S + x] > 1 || g[(y + 1) * S + x] > 1 ||
          g[y * S + x - 1] > 1 || g[y * S + x + 1] > 1) {
          g[y * S + x] = 1;
        }
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y * S + x];
        if (!c) continue;
        ctx.fillStyle = P[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    const shift = Math.sin(ph) > 0 ? 1 : 0;

    // 平らな頂上面
    for (let x = 6; x <= 17; x++) p(x, 6, 6);
    for (let x = 5; x <= 18; x++) p(x, 7, 5);

    // 水平の地層縞を刻んだ急斜面と裙野
    for (let y = 8; y <= 18; y++) {
      const k = (y - 8) / 10;
      const hw = Math.min(8, Math.round(5.5 + (k < 0.5 ? k * 2 : 1 + (k - 0.5) * 4)));
      const strata = y % 3;
      const rim = 13 + shift;
      for (let x = 11 - hw; x <= 12 + hw; x++) {
        let c;
        if (x > rim) c = strata === 0 ? 3 : 2;
        else if (x === 11 - hw) c = 5;
        else c = strata === 0 ? 5 : strata === 1 ? 4 : 3;
        p(x, y, c);
      }
    }
    for (let x = 4; x <= 19; x++) p(x, 19, x > 13 ? 2 : 3);

    flush();

    // 頂上の縁をすっと通り抜ける白い砂風（輪郭なしで軽やかに描画）
    const wx = 5 + Math.floor((t / N) * 14);
    dot(wx, 4, 7);
    if (wx + 1 <= 19) dot(wx + 1, 4, 7);
    if (wx + 2 <= 19 && (t & 4)) dot(wx + 2, 4, 6);
    return canvas;
  };
})();
return red_mesa_butte_8bit;
}
]);
