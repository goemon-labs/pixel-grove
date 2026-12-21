window.pixelBatch("2141-8bit",[
function(){
const sailplane_8bit = (() => {
  // グライダー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", S: "#778fbf", A: "#abc7ea", C: "#daefff",
    W: "#ffffff", E: "#bd1734", R: "#f33743", b: "#1552af",
    c: "#148cef", d: "#4dcfff"
  };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  const hull = [
    "RRR...............",
    ".RS...............",
    "..CWWWWW.....dd...",
    "..AWWWWWWCCWdWcb..",
    "...BBBBBAAACCCAA..",
    ".........BBBBBB..."
  ];

  const wingBack = [
    "RR...",
    ".EC..",
    "..SC.",
    "...SC",
    "...SB"
  ];

  const wingNear0 = [
    "......W.",
    ".....WCB",
    "....WCAB",
    "...WCAB.",
    "..ECAB..",
    ".RREB...",
    "RRB....."
  ];

  const wingNearUp = [
    "......W.",
    ".....WCB",
    "...WWCAB",
    "..RECAB.",
    ".RRB...."
  ];

  const wingNearDn = [
    "......W.",
    ".....WCB",
    "....WCAB",
    "....WCAB",
    "...WCAB.",
    "..ECAB..",
    ".RREB...",
    "RRB....."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const roll = Math.sin(t * Math.PI / 24);
    const rise = roll > 0.55 ? -1 : roll < -0.55 ? 1 : 0;
    const backY = 4 + rise + (roll > 0.55 ? 1 : 0);
    paint(wingBack, 6, backY);
    paint(hull, 2, 7 + rise);
    const near = roll > 0.45 ? wingNearUp : roll < -0.45 ? wingNearDn : wingNear0;
    paint(near, 3, 11 + rise);
    return canvas;
  };
})();
return sailplane_8bit;
},
function(){
const paddlesteamer_8bit = (() => {
  // 外輪船　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", E: "#bd1734", R: "#f33743",
    b: "#1552af", G: "#ffbf24"
  };

  const boat = [
    "....DDD..DDD........",
    "....DBD..DBD........",
    "....RRR..RRR........",
    "...EEEEEEEEEEE......",
    "...CWbWWbWWbWS......",
    "...CBbBBbBBbBS......",
    "..RRRRRRRRRRRRRR....",
    "..CWWbWWbWWbWWWS....",
    "..CWWbWWbWWbWWWS..D.",
    ".CCCCCCCCCCCCCCCWDD.",
    "DRRRRRRRRRRRRRRREER.",
    "DREEEGGEEEEEEEEERD..",
    ".DDDDDDDDDDDDDDD...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const dy = wave > 0.55 ? 1 : wave < -0.55 ? -1 : 0;
    for (let j = 0; j < boat.length; j++) {
      const row = boat[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j + dy, row[i]);
    }
    // 側面の大きな赤い水車（回る）
    const cx = 10, cy = 15 + dy;
    const angle = t * Math.PI / 24;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d2 = i * i + j * j;
        if (d2 > 10) continue;
        if (d2 >= 7) {
          dot(cx + i, cy + j, i + j < 0 ? "R" : "E");
        } else {
          dot(cx + i, cy + j, "D");
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      const a = angle + k * Math.PI / 2;
      for (let r = 1; r <= 2; r++) {
        dot(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), r === 1 ? "G" : "R");
      }
    }
    dot(cx, cy, "G");
    return canvas;
  };
})();
return paddlesteamer_8bit;
},
function(){
const bumpercar_8bit = (() => {
  // バンパーカー　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    W: "#fffefb", M: "#7a1536", R: "#f33743", O: "#d97a12",
    G: "#ffc523", Y: "#ffed76"
  };

  const car = [
    "...BRR......B...",
    "..GYRMD....AD...",
    ".GYWYMMA...B....",
    ".GYYYYMGGGOO....",
    ".OYYYYGGGGGWOH..",
    ".ORROOYYYYGWWOH.",
    "DBAABBBBBBBBSBD.",
    "DBBBBBBBBBBBBDD.",
    ".DDDDD...DDDDD.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const dash = pulse(t, 2, 10, 11, 16);
    const rebound = pulse(t, 12, 16, 17, 26);
    const dx = Math.round(2 * dash - rebound);
    const bounce = rebound > 0.55 ? 1 : 0;
    const px = 4 + dx;
    // 後ろの長い集電棒（遅れてしなる）
    const lean = rebound > 0.4 ? 1 : dash > 0.4 ? -1 : 0;
    const topX = Math.max(2, px - 1 + lean);
    dot(topX, 3, "B"); dot(topX + 1, 3, "A"); dot(topX + 2, 3, "S");
    dot(topX + 1, 4, "S");
    for (let y = 5; y <= 9; y++) {
      const rx = Math.round(topX + 1 + (px - topX) * (y - 4) / 6);
      dot(rx, y, y % 2 === 0 ? "A" : "S");
    }
    // バンパーカー本体
    for (let j = 0; j < car.length; j++) {
      if (bounce && j === 4) continue;
      const row = car[j];
      const y = 9 + j + (bounce && j < 4 ? 1 : 0);
      for (let i = 0; i < row.length; i++) dot(2 + i + dx, y, row[i]);
    }
    return canvas;
  };
})();
return bumpercar_8bit;
},
function(){
const palletjack_8bit = (() => {
  // ハンドリフト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    H: "#883b20", O: "#d97a12", G: "#ffc523", Y: "#ffed76"
  };

  const truck = [
    ".BDDDDDDDDDDDDDD.",
    "BSBDDDDDDDDSDDDDD",
    "BBDD..SS...SDDSSD",
    ".DDD.......DD.DD."
  ];

  const forks = [
    "..YY............",
    ".YYG............",
    "YYGGGGGGGGGGGGH.",
    "YGGHOOOOOOOOOOH.",
    "YGGGGGGGGGGGGGH.",
    ".HHHHHHHHHHHHH.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pump = pulse(t, 3, 16, 18, 26);
    const lift = pulse(t, 8, 20, 30, 42) > 0.45 ? 1 : 0;
    const tilt = pump > 0.45 ? 1 : 0;
    // 左の黒い長い輪形ハンドル（手前に倒れる）
    const hx = 3 - tilt;
    const hy = 3 + tilt * 2;
    dot(hx + 1, hy, "S"); dot(hx + 2, hy, "S"); dot(hx + 3, hy, "B");
    dot(hx, hy + 1, "B"); dot(hx + 4, hy + 1, "B");
    dot(hx, hy + 2, "D"); dot(hx + 4, hy + 2, "D");
    dot(hx + 1, hy + 3, "D"); dot(hx + 2, hy + 3, "D"); dot(hx + 3, hy + 3, "D");
    for (let y = hy + 4; y <= 14; y++) {
      const sx = Math.round(hx + 2 + (5 - (hx + 2)) * (y - (hy + 3)) / (14 - (hy + 3)));
      dot(sx, y, "D");
      dot(sx + 1, y, "S");
    }
    // 台車ベースと車輪
    for (let j = 0; j < truck.length; j++) {
      const row = truck[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 15 + j, row[i]);
    }
    // 黄色いフォーク（持ち上がって下がる）
    for (let j = 0; j < forks.length; j++) {
      const row = forks[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 11 + j - lift, row[i]);
    }
    // ポンプ軸
    dot(5, 15, "A"); dot(6, 15, "S"); dot(5, 16, "S");
    return canvas;
  };
})();
return palletjack_8bit;
},
function(){
const planetaryrover_8bit = (() => {
  // 惑星探査車　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    W: "#fffefb", R: "#f33743", H: "#883b20", O: "#d97a12",
    G: "#ffc523", c: "#148cef"
  };

  const rover = [
    ".R........A.....",
    "RRR.......A.....",
    ".ASBB.....A.....",
    ".ASSS.....A.....",
    "GGGGGGGGGGGGG...",
    "HOOOOOOOOOODH...",
    "HOOOOBBBBBBDH...",
    ".HBBBAWSSBHHH...",
    "...BBSBBSSB.....",
    "..SB..S...S....."
  ];

  const cam = [
    ".JJJJJ.",
    "JOcOcOH",
    "HODODOH"
  ];

  const pal = { ...palette, J: "#ad531d" };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function wheel(cx, cy, phase) {
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) === 2 && Math.abs(j) === 2) continue;
        dot(cx + i, cy + j, Math.abs(i) === 2 || Math.abs(j) === 2 ? "D" : "B");
      }
    }
    dot(cx, cy, "A");
    const sx = Math.round(Math.cos(phase));
    const sy = Math.round(Math.sin(phase));
    dot(cx + sx, cy + sy, "W");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const bump = pulse(t, 5, 15, 18, 29);
    const fy = bump > 0.5 ? 2 : bump > 0.2 ? 1 : 0;
    const nod = pulse(t, 8, 18, 22, 36) > 0.45 ? 1 : 0;
    // 前輪アーム（少し上がる）
    for (let k = 0; k <= 4; k++) {
      const ax = 13 + k;
      const ay = Math.round(13 + (3 - fy) * k / 4);
      dot(ax, ay, "S");
    }
    // 機体
    for (let j = 0; j < rover.length; j++) {
      const row = rover[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 5 + j, row[i]);
    }
    // 双眼カメラ（下を向く）
    for (let j = 0; j < cam.length; j++) {
      const row = cam[j];
      for (let i = 0; i < row.length; i++) dot(12 + i, 2 + j + nod, row[i]);
    }
    // 3つの車輪（回転）
    const phase = t * Math.PI / 20;
    wheel(5, 16, phase);
    wheel(11, 16, phase);
    wheel(17, 16 - fy, phase);
    return canvas;
  };
})();
return planetaryrover_8bit;
},
function(){
const glassprism_8bit = (() => {
  // 三角プリズム　12fps・48コマ（完全不透明）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", A: "#abc7ea", C: "#c8edff", d: "#4dcfff",
    c: "#148cef", W: "#ffffff", R: "#f33743", O: "#e67926",
    G: "#ffbf24", L: "#b1ed58", h: "#9556e7"
  };

  const prism = [
    "...........BB.....",
    "..........WWBB....",
    ".........WWWdBB...",
    "........WWdddcBB..",
    ".......WWddddcBB..",
    "......AWWdddddcBB.",
    ".....AAWddddddcBB.",
    "....ACWddddddddcBB",
    "...ACWdddddddddcBB",
    "..ACWWddddddddccBB",
    ".ACWWddddddddccBB.",
    "ACWWddddddddccBB..",
    "ACCCCCCCCCCccBB...",
    "AWWWWWWWWWWABB....",
    "AAAAAAAAAAABB....."
  ];

  const rainbow = [
    "WWRRRR.",
    "WWOORR.",
    ".GGGOO.",
    "..LLGG.",
    "...ccL.",
    "....hh."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const p = pulse(t, 2, 16, 24, 43);
    for (let j = 0; j < prism.length; j++) {
      const row = prism[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }
    // 端面の内側で赤から紫の帯に分かれて消える（完全不透明）
    if (p > 0.12) {
      const maxC = Math.round(rainbow[0].length * p);
      for (let j = 0; j < rainbow.length; j++) {
        const row = rainbow[j];
        for (let i = 0; i < Math.min(row.length, maxC); i++) {
          dot(7 + i, 10 + j, row[i]);
        }
      }
      // 斜面の白い反射筋
      const gx = 9 + Math.round(3 * p);
      dot(gx, 7, "W");
      dot(gx + 1, 8, "W");
      dot(gx + 2, 9, "C");
    }
    return canvas;
  };
})();
return glassprism_8bit;
},
function(){
const graduatedcylinder_8bit = (() => {
  // メスシリンダー　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", b: "#1552af", c: "#148cef",
    d: "#4dcfff"
  };

  const tube = [
    ".WSSSSSSW.",
    ".SWCCCCAS.",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    "..SCWCAS..",
    ".BACCCCAB.",
    "BAWSSSSAB.",
    "BBBAAAABBB",
    ".BBBBBBBB."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 10) * pulse(t, 0, 7, 13, 34);
    for (let j = 0; j < tube.length; j++) {
      const row = tube[j];
      for (let i = 0; i < row.length; i++) dot(6 + i, 2 + j, row[i]);
    }
    // 青い液面（わずかに波打って静まる）
    for (let x = 9; x <= 12; x++) {
      const sy = 10 + Math.round(wave * Math.sin((x - 9) * 1.1 + t * 0.4));
      dot(x, sy, "W");
      dot(x, sy + 1, "d");
      for (let y = sy + 2; y <= 15; y++) {
        dot(x, y, x === 12 ? "b" : "c");
      }
    }
    // 細かな目盛り線（数字なし）
    for (const my of [5, 7, 9, 11, 13]) {
      dot(12, my, "D");
      if (my === 7 || my === 11) dot(11, my, "D");
    }
    // ガラス左縁のつや
    for (let y = 4; y <= 15; y++) dot(9, y, "W");
    return canvas;
  };
})();
return graduatedcylinder_8bit;
},
function(){
const eyedropper_8bit = (() => {
  // スポイト　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", S: "#778fbf", A: "#abc7ea", C: "#daefff",
    W: "#ffffff", E: "#bd1734", R: "#f33743", P: "#ff7f7d",
    c: "#148cef", d: "#4dcfff"
  };

  const tube = [
    "...........SCB...",
    "..........WCCAB..",
    ".........WCCAB...",
    "........WCCAB....",
    ".......WCCAB.....",
    "......WCCAB......",
    ".....WCCAB.......",
    "....WCCAB........",
    "...WCCAB.........",
    "..ACCSB..........",
    ".BASB............",
    "BBS.............."
  ];

  const bulb0 = [
    "...RRR..",
    ".PPWWRE.",
    "PPRRRREE",
    "RRRRRRE.",
    "RERRRE..",
    ".EREE..."
  ];

  const bulbSq = [
    "...RR...",
    ".PWWRR..",
    ".PRRRE..",
    ".RRREE..",
    ".EEEE..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const press = pulse(t, 2, 11, 17, 32);
    const sq = press > 0.45;
    for (let j = 0; j < tube.length; j++) {
      const row = tube[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 5 + j, row[i]);
    }
    // ガラス管の中の青い液（下がる）
    const level = Math.round(press * 4);
    for (let k = level; k <= 6; k++) {
      const lx = 10 - k;
      const ly = 9 + k;
      dot(lx, ly, k === level ? "d" : "c");
      dot(lx + 1, ly, "c");
    }
    // 赤いゴム球（縮む）
    const bulb = sq ? bulbSq : bulb0;
    for (let j = 0; j < bulb.length; j++) {
      const row = bulb[j];
      for (let i = 0; i < row.length; i++) dot(12 + i, 2 + j + (sq ? 1 : 0), row[i]);
    }
    // 先端から一滴だけ落ちる（ガラス管から分離して落下）
    if (t > 6 && t < 22) {
      const dy = Math.min(2, Math.round(Math.max(0, t - 11) * 0.25));
      dot(3, 18 + dy, t >= 9 && t <= 18 ? "W" : "d");
      dot(2, 18 + dy, "c");
    }
    return canvas;
  };
})();
return eyedropper_8bit;
},
function(){
const watermolecule_8bit = (() => {
  // 水分子　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", S: "#778fbf", A: "#abc7ea", C: "#daefff",
    W: "#ffffff", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d"
  };

  const oxygen = [
    "..EEEEE..",
    ".PWWWWRE.",
    "PWWPPPRRE",
    "RPPPPPRRM",
    "RRRRRRRRM",
    "ERRRRRREM",
    "EERRREEMM",
    ".MMMEEMM.",
    "..MMMMM.."
  ];

  const hydrogen = [
    ".WWA.",
    "WWWAS",
    "AAACS",
    "BSBBB",
    ".BBB."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function bond(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      dot(x, y, "B");
      dot(x, y - 1, "S");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const bend = Math.sin(t * Math.PI / 18);
    const spread = Math.round(5.5 + bend * 1.1);
    const hy = Math.round(15 - bend * 1.2);
    bond(11, 8, 11 - spread, hy);
    bond(11, 8, 11 + spread, hy);
    paint(oxygen, 7, 3);
    paint(hydrogen, 9 - spread, hy - 2);
    paint(hydrogen, 9 + spread, hy - 2);
    return canvas;
  };
})();
return watermolecule_8bit;
},
function(){
const resistor_8bit = (() => {
  // 抵抗器　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", S: "#788eb7", A: "#abc4e5", W: "#fffefb",
    H: "#883b20", O: "#d97a12", T: "#f79f2a", I: "#ffe1ab",
    G: "#ffc523", R: "#f33743", F: "#fffbd0"
  };

  const part = [
    "...HHH......GGO...",
    "..TIHIFIIIIFRRFO..",
    "..TTHHTBBTTIRRIG..",
    "AAOOHHTBBTTIRRGGOA",
    "ASOTTTTOOTTTTTOOSA",
    "BS.HHH....HHH...SB",
    "BS..............SB",
    "BS..............SB",
    "BB..............BB"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    for (let j = 0; j < part.length; j++) {
      const row = part[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }
    if (t < 6) {
      const y = 13 - Math.round(t * 0.6);
      dot(2, y, "W"); dot(3, y, "W");
    } else if (t < 34) {
      const x = 4 + Math.floor((t - 6) * 0.52);
      const y = (x >= 5 && x <= 7) || (x >= 13 && x <= 15) ? 7 : 8;
      dot(x, y, "W");
      if (x + 1 <= 18) dot(x + 1, y, "W");
      if (x >= 14 && x <= 15) {
        dot(14, 6, "W"); dot(15, 6, "W");
        dot(14, 8, "F"); dot(15, 8, "F");
        dot(14, 9, "W");
      }
    } else {
      const y = 9 + Math.round((t - 34) * 0.6);
      if (y <= 14) {
        dot(18, y, "W"); dot(19, y, "W");
      }
    }
    return canvas;
  };
})();
return resistor_8bit;
}
]);
