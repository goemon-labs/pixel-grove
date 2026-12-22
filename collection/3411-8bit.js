window.pixelBatch("3411-8bit",[
function(){
const orbital_repair_pod_8bit = (() => {
  // 軌道作業ポッド 12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#8e580e", Y: "#ce8e16", B: "#fac62c", h: "#fff08a",
    s: "#444c5e", M: "#76829a", L: "#b0bcd4", e: "#e8f0fc",
    d: "#1a304e", c: "#3694da", C: "#8ae0ff", w: "#ffffff",
    k: "#202230", r: "#e84a30", p: "#62f2ff"
  };

  // 10x10 黄色球体キャビン（右向き）
  const pod = [
    "...hBBY...",
    "..hBBBYY..",
    ".sBrBddCY.",
    ".MBBdcwCY.",
    "kMBBdcCCY.",
    ".MBBdCCcY.",
    ".sBYYddYy.",
    "..YYYYyy..",
    "...yyyy..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.sin(phase) > 0.25 ? 0 : 1;

    // 背面小型姿勢制御ノズルの水色噴射
    const puffTop = t % 12 < 5;
    const puffBot = (t + 6) % 12 < 5;
    if (puffTop) {
      dot(3, 8 + oy, "p"); dot(2, 7 + oy, "p");
    }
    if (puffBot) {
      dot(3, 13 + oy, "p"); dot(2, 14 + oy, "p");
    }

    // 上アーム（交互に伸び縮み・本体へ確実に連結）
    const ext1 = Math.round((Math.sin(phase) * 0.5 + 0.5) * 2);
    dot(11, 8 + oy, "s"); dot(12, 8 + oy, "M");
    dot(13, 7 + oy, "s"); dot(14, 7 + oy, "M");
    if (ext1 >= 1) dot(15, 7 + oy, "L");
    if (ext1 >= 2) dot(16, 7 + oy, "M");
    dot(15 + ext1, 6 + oy, "M");
    dot(15 + ext1, 8 + oy, "s");
    dot(16 + ext1, 6 + oy, "s");

    // 下アーム
    const ext2 = Math.round((Math.sin(phase + Math.PI) * 0.5 + 0.5) * 2);
    dot(11, 13 + oy, "s"); dot(12, 13 + oy, "M");
    dot(13, 14 + oy, "s"); dot(14, 14 + oy, "M");
    if (ext2 >= 1) dot(15, 14 + oy, "L");
    if (ext2 >= 2) dot(16, 14 + oy, "M");
    dot(15 + ext2, 13 + oy, "s");
    dot(15 + ext2, 15 + oy, "M");
    dot(16 + ext2, 15 + oy, "s");

    paint(pod, 4, 6 + oy);
    // 左上の赤マーカー強調
    dot(7, 8 + oy, "r");
    return canvas;
  };
})();
return orbital_repair_pod_8bit;
},
function(){
const cryo_colony_ark_8bit = (() => {
  // 恒星間移民船 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#525e76", M: "#8a98b2", L: "#c4d0e4",
    w: "#acb8ce", W: "#e0e8f4", h: "#ffffff",
    d: "#1c2a44",
    b: "#2a86e4", B: "#76d6ff", e: "#e4fcff",
    a: "#ffd06c", c: "#44bcec"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function drawRingBack(cx, cy, ry, phase) {
    for (let dy = -ry; dy <= ry; dy++) {
      const f = dy / ry;
      const dx = Math.round(Math.sqrt(Math.max(0, 1 - f * f)) * 2.1);
      const y = cy + dy;
      const lit = ((Math.round(dy + phase * 3) % 4) + 4) % 4;
      dot(cx - dx, y, lit === 0 ? "a" : "w");
      dot(cx - dx + 1, y, "d");
    }
  }

  function drawRingFront(cx, cy, ry, phase) {
    for (let dy = -ry; dy <= ry; dy++) {
      const f = dy / ry;
      const dx = Math.round(Math.sqrt(Math.max(0, 1 - f * f)) * 2.1);
      const y = cy + dy;
      const ang = ((dy + ry) + Math.round(phase * 4)) % 6;
      let ink = "W";
      if (dy < -ry + 2) ink = "h";
      else if (ang === 0) ink = "a";
      else if (ang === 3) ink = "c";
      dot(cx + dx, y, ink);
      dot(cx + dx - 1, y, dy > 2 ? "w" : "W");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase) > 0;
    const cy = 11;

    // 2つの大きな回転居住リング（奥側）
    drawRingBack(9, cy, 8, (t / N) * 4);
    drawRingBack(14, cy, 7, (t / N) * 4 + 1.5);

    // 後端（左）の青い主機関推進炎
    dot(4, cy, "e");
    dot(4, cy - 1, "B"); dot(4, cy + 1, "B");
    dot(3, cy, "B");
    if (pulse) {
      dot(2, cy, "b"); dot(3, cy - 1, "b"); dot(3, cy + 1, "b");
    } else {
      dot(3, cy - 1, "b");
    }

    // 主軸（銀の胴体・右向き先端）
    for (let x = 5; x <= 20; x++) {
      dot(x, cy - 1, x > 17 ? "h" : "L");
      dot(x, cy, x === 20 ? "B" : "M");
      dot(x, cy + 1, "s");
    }
    dot(21, cy, "h");
    dot(5, cy - 2, "M"); dot(5, cy + 2, "s");

    // 中心のスポーク支柱
    for (let y = cy - 6; y <= cy + 6; y += 3) {
      dot(9, y, "M");
      dot(14, y, "M");
    }

    // 2つの回転居住リング（手前側）
    drawRingFront(9, cy, 8, (t / N) * 4);
    drawRingFront(14, cy, 7, (t / N) * 4 + 1.5);

    // 右先端の微かな光点
    if (t % 8 < 4) dot(20, cy, "e");
    return canvas;
  };
})();
return cryo_colony_ark_8bit;
},
function(){
const cyber_sky_tram_8bit = (() => {
  // 未来空中トラム 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#8896b0", L: "#c2cee4", h: "#f0f6ff",
    d: "#202a44",
    c: "#1a88d4", C: "#60e0ff", e: "#e0fcff",
    a: "#d67a34", A: "#fabc4e", w: "#ffec9a",
    g: "#446c9e", G: "#92caf2"
  };

  // 18x7 ガラス張り流線型キャビン（右向き）
  const tram = [
    "..hLLLLLLLLLLLLh..",
    ".hAAAwAAAwdAAwAAh.",
    "sLAAaAGAAwdAAaGALs",
    "sLAAaAAAAwdAAAAALs",
    "sdddddddddddddddds",
    ".sLLLLLLLLLLLLLLs.",
    "..ssccccccccccss.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.sin(phase * 2) > 0.2 ? 0 : 1;

    // 上部の青白い磁気ガイド
    for (let x = 6; x <= 17; x++) {
      const bright = ((x + t) % 6 === 0);
      dot(x, 6 + oy, bright ? "e" : ((x + t) % 3 === 0 ? "C" : "c"));
    }
    dot(8, 7 + oy, "s"); dot(15, 7 + oy, "s");

    paint(tram, 3, 8 + oy);

    // 窓越しに流れる反射光
    const gx = 5 + (t % 12);
    dot(gx, 10 + oy, "G");
    dot(gx, 9 + oy, "w");

    // 先頭ライト（右）
    dot(20, 11 + oy, "e");
    dot(20, 12 + oy, "C");

    // 底面の磁気光帯が後ろ（左）へ流れる
    for (let x = 4; x <= 19; x++) {
      const idx = (x + t * 2) % 5;
      if (idx === 0) dot(x, 15 + oy, "e");
      else if (idx === 1 || idx === 2) dot(x, 15 + oy, "C");
      else dot(x, 15 + oy, "c");
    }
    // 下のわずかな揺らぎ光
    for (let x = 6; x <= 17; x += 4) {
      dot(x + (t % 2), 16 + oy, "c");
    }
    return canvas;
  };
})();
return cyber_sky_tram_8bit;
},
function(){
const heavy_loader_mech_8bit = (() => {
  // 重機パワーローダー 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#88540c", Y: "#d09416", B: "#faca2a", h: "#fff090",
    s: "#343a48", M: "#626c80", L: "#9ca8c0", e: "#dce4f2",
    k: "#1c1e2a", o: "#e85c18", a: "#ffe45c", w: "#ffffff"
  };

  // 10x16 黄色い鉄骨フレームと二足脚（右向き）
  const body = [
    ".hBBBY....",
    "hBBBsBY...",
    "YBYssBY...",
    "YBYYkBY...",
    "YBBkBBY...",
    "YBBBYYs...",
    "sYYYYMs...",
    ".sMMyMs...",
    ".yBBYMy...",
    ".yBBYMy...",
    ".sMM.sM...",
    ".sML.sL...",
    ".yBY.yB...",
    "kBBYkBBY..",
    "sskksskk.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jaw = Math.round((Math.sin(phase) * 0.5 + 0.5) * 2); // 0=閉, 2=開
    const oy = jaw > 1 ? 1 : 0;

    // 2本の大型油圧アームと爪（右向き・頑丈に連結）
    const ax = 10, ay = 9 + oy;
    // 奥アーム
    dot(ax, ay - 2, "s"); dot(ax + 1, ay - 2, "M"); dot(ax + 2, ay - 2, "M");
    dot(ax + 3, ay - 1, "s"); dot(ax + 4, ay - 1, "M"); dot(ax + 5, ay - 1, "s");
    dot(ax + 6, ay - 2 - (jaw > 0 ? 1 : 0), "s");
    dot(ax + 7, ay - 2 - (jaw > 0 ? 1 : 0), "M");

    // 本体
    paint(body, 4, 5 + oy);

    // 肩の黄色い回転灯（明滅）
    const bOn = t % 8 < 4;
    dot(6, 4 + oy, bOn ? "w" : "o");
    dot(5, 4 + oy, bOn ? "a" : "y");
    dot(7, 4 + oy, bOn ? "a" : "y");

    // 手前油圧アーム（大きく開閉）
    dot(ax, ay, "s"); dot(ax + 1, ay, "Y");
    dot(ax + 2, ay + 1, "B"); dot(ax + 3, ay + 1, "Y");
    dot(ax + 4, ay + 1, "s"); dot(ax + 5, ay + 1, "M"); dot(ax + 6, ay + 1, "s");
    // 上下クロウ爪（濃い鋼で視認性高く）
    const spread = jaw === 2 ? 2 : 1;
    dot(ax + 6, ay + 1 - spread, "M");
    dot(ax + 7, ay + 1 - spread, "s");
    dot(ax + 8, ay + 1 - spread, "M");
    dot(ax + 8, ay + 2 - spread, "s");

    dot(ax + 6, ay + 1 + spread, "s");
    dot(ax + 7, ay + 1 + spread, "M");
    dot(ax + 8, ay + 1 + spread, "s");
    dot(ax + 8, ay + spread, "k");
    return canvas;
  };
})();
return heavy_loader_mech_8bit;
},
function(){
const recon_hover_drone_8bit = (() => {
  // 偵察ホバー機 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1e202e", K: "#34384c", s: "#58607c", L: "#8e98b8",
    b: "#1680d0", B: "#60daff", e: "#defaff",
    r: "#8a1224", R: "#e42638", p: "#ff868a", w: "#fff4f4"
  };

  // 20x8 三葉円盤ボディ（正面）
  const body = [
    ".......sLLLLs.......",
    "......sKbbbbKs......",
    "...ssKKKBBBBKKKss...",
    ".sKKKbbKKssKKbbKKKs.",
    "kKbbBbbKKKKKKbbBbbKk",
    ".kKbbBKKKKKKKKBbbKk.",
    "..ssKKkssKKsskKKss..",
    ".....kk.sKKs.kk....."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.sin(phase) > 0.25 ? 0 : 1;

    paint(body, 2, 5 + oy);

    // 3つのダクトファンの回転する青いブレード glint
    const f = t % 4;
    const fanCoords = [
      [[4, 9], [5, 9], [6, 9], [5, 10]],
      [[16, 9], [17, 9], [18, 9], [17, 10]],
      [[10, 6], [11, 6], [12, 6], [11, 7]]
    ];
    fanCoords.forEach((pts, idx) => {
      const p = pts[(f + idx) % pts.length];
      dot(p[0], p[1] + oy, "e");
    });

    // ファンの下の淡いホバー気流
    if (t % 4 < 2) {
      dot(5, 12 + oy, "B"); dot(17, 12 + oy, "B");
    } else {
      dot(4, 12 + oy, "b"); dot(6, 12 + oy, "b");
      dot(16, 12 + oy, "b"); dot(18, 12 + oy, "b");
    }

    // 中央に吊り下げた赤い光学センサー球（左右を見回す）
    const look = Math.round(Math.sin(phase) * 1.1);
    dot(11, 12 + oy, "s"); dot(12, 12 + oy, "s");
    dot(10, 13 + oy, "K"); dot(11, 13 + oy, "s"); dot(12, 13 + oy, "s"); dot(13, 13 + oy, "K");
    dot(9, 14 + oy, "k"); dot(10, 14 + oy, "r"); dot(11, 14 + oy, "r"); dot(12, 14 + oy, "r"); dot(13, 14 + oy, "r"); dot(14, 14 + oy, "k");
    dot(9, 15 + oy, "k"); dot(10, 15 + oy, "r"); dot(11, 15 + oy, "R"); dot(12, 15 + oy, "R"); dot(13, 15 + oy, "r"); dot(14, 15 + oy, "k");
    dot(10, 16 + oy, "k"); dot(11, 16 + oy, "k"); dot(12, 16 + oy, "k"); dot(13, 16 + oy, "k");
    // 瞳（赤い光）
    dot(11 + look, 15 + oy, "p");
    dot(11 + look, 14 + oy, "w");
    return canvas;
  };
})();
return recon_hover_drone_8bit;
},
function(){
const hyperloop_capsule_8bit = (() => {
  // 真空チューブ車両 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#66748e", M: "#9eaec6", L: "#d6e0ee", h: "#ffffff",
    d: "#163056",
    c: "#1890e0", C: "#62e2ff", e: "#e0fcff",
    k: "#30384e"
  };

  // 17x6 右向き弾丸型流線ボディ
  const pod = [
    ".sLLLLLLLLLLLLs..",
    "kLMMMMMMMMMMMMLs.",
    "kdcCCCCCCCCCCcdLs",
    "kLssssssssssssMs.",
    ".kMMMMMMMMMMMMs..",
    "..ssssssssssss..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ox = (t % 3 === 0) ? 1 : 0; // 高速の水平微振動
    const oy = (t % 4 === 0) ? 0 : 1;

    // 後ろ（左）の気流ストリーク
    const s1 = t % 3;
    dot(2 + ox, 10 + oy, s1 === 0 ? "e" : "C");
    dot(2 + ox, 12 + oy, "c");

    paint(pod, 4 + ox, 9 + oy);

    // 側面の光帯が前（右）から後ろ（左）へ高速に走る
    for (let x = 6; x <= 17; x++) {
      const idx = ((x + t * 2) % 6);
      if (idx === 0) dot(x + ox, 11 + oy, "e");
      else if (idx === 1) dot(x + ox, 11 + oy, "C");
      else dot(x + ox, 11 + oy, "c");
    }
    // 前窓 glint
    dot(18 + ox, 11 + oy, "e");
    dot(19 + ox, 11 + oy, "C");
    return canvas;
  };
})();
return hyperloop_capsule_8bit;
},
function(){
const exo_sub_explorer_8bit = (() => {
  // 氷海惑星探査艇 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#98a6c0", W: "#d4deec", h: "#f8faff",
    o: "#9c3e10", O: "#e06618", B: "#ff9e34",
    d: "#184892", c: "#3098e8", C: "#88e0ff", e: "#e0fcff",
    a: "#fff4b2", k: "#363e52"
  };

  // 15x11 右向き魚雷型探査艇
  const sub = [
    ".....dd........",
    "....dcCd.......",
    "...cBBBhhss....",
    "..cOOBWWWhhss..",
    ".kCOOWWWWWdChs.",
    ".kcOOWWWWWddCa.",
    ".kCOOWWWWWdChs.",
    "..cOOBWWWhhss..",
    "...cBBsssWWs...",
    "....dcCd.......",
    ".....dd........"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.sin(phase) > 0.25 ? 0 : 1;

    // 左端の三連推進リング（回転光）
    const spin = t % 4;
    for (let k = 0; k < 3; k++) {
      const rx = 2 + k;
      const lit = (spin + k) % 3 === 0;
      dot(rx, 9 + oy, lit ? "e" : "c");
      dot(rx, 11 + oy, lit ? "C" : "d");
      dot(rx, 13 + oy, lit ? "e" : "c");
    }

    paint(sub, 4, 6 + oy);

    // 探査艇の背中の白い光沢
    dot(11, 9 + oy, "h"); dot(12, 9 + oy, "h");
    dot(11, 13 + oy, "s");

    // 右先端の探査灯が淡い光を前へ照らす
    const pulse = (t % 12) < 6;
    dot(18, 11 + oy, "a");
    dot(19, 11 + oy, "e");
    dot(20, 10 + oy, pulse ? "e" : "C");
    dot(20, 11 + oy, "C");
    dot(20, 12 + oy, pulse ? "e" : "C");
    if (pulse) {
      dot(21, 9 + oy, "C");
      dot(21, 11 + oy, "e");
      dot(21, 13 + oy, "C");
    } else {
      dot(21, 10 + oy, "c");
      dot(21, 12 + oy, "c");
    }
    return canvas;
  };
})();
return exo_sub_explorer_8bit;
},
function(){
const space_elevator_car_8bit = (() => {
  // 軌道昇降キャビン 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#56627a", M: "#8e9cb6", L: "#c6d2e8", h: "#f4f8ff",
    w: "#b0bcd2", W: "#e2eaf6", d: "#1c2c48",
    b: "#2086e2", B: "#6cdeff", e: "#e2fcff",
    a: "#ffc656"
  };

  // 10x7 六角形耐圧キャビン
  const cabin = [
    "..hWWWWw..",
    ".hWLMMLWw.",
    "hWLdWWdLWw",
    "WLLdaWdLLw",
    "WLLdWWdLLw",
    ".wWLMMLWw.",
    "..wwwwww.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cy = 9 + Math.round(Math.sin(phase) * 3.2); // 上下へ滑らかに移動 (6..12)

    // 中央を貫く銀のガイド支柱（縦）
    for (let y = 2; y <= 21; y++) {
      const tick = (y + t) % 6 === 0;
      dot(10, y, "L");
      dot(11, y, tick ? "h" : "M");
      dot(12, y, tick ? "h" : "M");
      dot(13, y, "s");
    }

    // 上下の青い磁気リング
    const glow = (t % 6) < 3;
    const rYTop = cy - 1;
    const rYBot = cy + 7;
    if (rYTop >= 2) {
      for (let x = 9; x <= 14; x++) {
        dot(x, rYTop, (x === 11 || x === 12) ? (glow ? "e" : "B") : (glow ? "B" : "b"));
      }
    }
    if (rYBot <= 21) {
      for (let x = 9; x <= 14; x++) {
        dot(x, rYBot, (x === 11 || x === 12) ? (glow ? "e" : "B") : (glow ? "B" : "b"));
      }
    }

    // 白い六角形キャビン
    paint(cabin, 7, cy);

    // 窓の暖色光（中央にわずかな点滅変化）
    dot(10, cy + 3, (t % 12 < 6) ? "a" : "B");
    dot(13, cy + 3, (t % 12 < 6) ? "B" : "a");
    return canvas;
  };
})();
return space_elevator_car_8bit;
},
function(){
const holo_projector_pad_8bit = (() => {
  // ホログラム投影機 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#4c566e", M: "#8492ae", L: "#c2cee4", h: "#f4f8ff",
    d: "#1a2842",
    b: "#1666b2", B: "#2eb2f2", C: "#88e8ff", e: "#e4feff",
    g: "#34e09e"
  };

  // 14x5 八角形の銀色台座
  const pad = [
    "...hLLddLLs...",
    ".hLLMMCCMMLLs.",
    "sLMMMMMMMMMMLs",
    "sMMMMMMMMMMMMs",
    ".ssssssssssss."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const scanY = 14 - Math.floor((t / N) * 12); // 下から上へ走る走査線

    // 台座の淡い投影光錐
    for (let x = 9; x <= 14; x++) dot(x, 15, (x === 11 || x === 12) ? "C" : "B");
    for (let x = 10; x <= 13; x++) dot(x, 14, "B");

    // 浮遊する水色の立体地球モデル（自転 + 走査線）
    const cx = 11.5, cy = 7.5, R = 4.6;
    for (let y = 3; y <= 12; y++) {
      for (let x = 7; x <= 16; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > R * R) continue;
        const z = Math.sqrt(Math.max(0, R * R - d2));
        const lon = Math.atan2(dx, z) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, dy / R)));
        const continent = Math.sin(lon * 2.1 + 0.5) * Math.cos(lat * 2.3) + 0.25 * Math.cos(lon * 3 - lat * 2) > 0.2;
        const onRim = d2 > (R - 0.9) * (R - 0.9);
        let ink = continent ? "g" : (onRim ? "C" : "B");
        if (Math.sin(lon * 2) > 0.88 && !continent) ink = "b";
        if (y === scanY) ink = "e";
        dot(x, y, ink);
      }
    }

    paint(pad, 5, 16);
    // レンズの発光脈動
    dot(11, 17, (t % 6 < 3) ? "e" : "C");
    dot(12, 17, (t % 6 < 3) ? "C" : "e");
    return canvas;
  };
})();
return holo_projector_pad_8bit;
},
function(){
const cryo_sleep_pod_8bit = (() => {
  // コールドスリープ装置 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#66728a", M: "#9caac2", w: "#ced8e8", W: "#f0f6ff", h: "#ffffff",
    d: "#1a304e", b: "#3080c6", C: "#7ad6ff", e: "#d6f8ff",
    g: "#2aba8a", G: "#62ffc4", k: "#202434"
  };

  // 18x10 流線型カプセル（斜めのガラス蓋）
  const pod = [
    "...sWsss..........",
    "..sWMddCMs........",
    ".sWMdbCCCMWs......",
    "sWMdbCCebCdMWs....",
    "sWMdbCeeCCdbMWMs..",
    "sWwwMbbbbddMMWWMs.",
    ".sWWkkWWWWWWWWWWMs",
    "..ssMMMMMMMMMMMMs.",
    "...ss..........ss."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    paint(pod, 3, 7);

    // ガラス内部でゆるやかに渦巻く冷気の霧
    const m1x = 8 + Math.round(Math.sin(phase) * 1.4);
    const m1y = 10 + Math.round(Math.cos(phase) * 0.6);
    const m2x = 12 - Math.round(Math.sin(phase) * 1.3);
    const m2y = 11 - Math.round(Math.cos(phase) * 0.6);
    dot(m1x, m1y, "e"); dot(m1x + 1, m1y, "C");
    dot(m2x, m2y, "e");

    // ガラスの斜め光沢
    dot(9, 9, "h"); dot(11, 10, "C");

    // 側面の心拍LEDが規則的に点滅
    const beat = (t % 12) < 4;
    dot(7, 13, beat ? "G" : "g");
    dot(8, 13, beat ? "e" : "g");
    return canvas;
  };
})();
return cryo_sleep_pod_8bit;
}
]);
