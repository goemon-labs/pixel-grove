window.pixelBatch("3881-8bit",[
function(){
const bismuth_crystal_8bit = (() => {
  // ビスマス結晶　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1638",
    b: "#30369e", c: "#2aa8cc", m: "#4ee09c",
    g: "#f8ce44", p: "#ee58ac", v: "#824ee0", W: "#fffff4"
  };
  const ring = ["c", "m", "g", "p", "v", "b"];

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shift = Math.floor((t / N) * 6);
    const col = (o) => ring[(shift + o) % 6];

    // 四角い階段状の幾何学模様が内側へ落ち込む虹色ビスマス結晶
    const cx = 10.5, cy = 8.5;
    // 外側の立体壁（下側）
    for (let dy = 0; dy <= 5; dy++) {
      const y = 13 + dy;
      const hw = 8 - dy;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < 0 ? col(4) : dx > 3 ? "k" : "b";
        if (dy === 0) c = dx < 0 ? col(0) : col(2);
        if (dy === 1 && dx < 0) c = col(1);
        px(cx + dx, y, c);
      }
    }

    // 上面の同心階段ホッパー（虹色の層）
    for (let y = 3; y <= 14; y++) {
      for (let x = 2; x <= 19; x++) {
        const d = Math.abs(x - cx) / 8.2 + Math.abs(y - cy) / 5.4;
        if (d > 1) continue;
        let c;
        if (d > 0.78) c = col(0);
        else if (d > 0.60) c = "k";
        else if (d > 0.44) c = col(2);
        else if (d > 0.28) c = col(3);
        else if (d > 0.14) c = col(4);
        else c = "k";
        px(x, y, c);
      }
    }
    // 右上に飛び出た小さな段結晶
    px(15, 5, col(1)); px(16, 5, col(1)); px(17, 6, col(2)); px(16, 6, "k"); px(15, 6, col(0));
    // 左下の段ステップ
    px(3, 10, col(3)); px(4, 10, col(3)); px(4, 11, col(2)); px(5, 11, "k");

    // 鋭い角のきらめき
    const corners = [[10, 3], [18, 8], [2, 8], [10, 13]];
    const [gx, gy] = corners[Math.floor((t / N) * 4)];
    px(gx, gy, "W");
    return canvas;
  };
})();
return bismuth_crystal_8bit;
},
function(){
const opal_gem_8bit = (() => {
  // オパール　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#a4aec6", m: "#ced6e8", w: "#eef0f8", W: "#ffffff",
    g: "#36da90", b: "#3eacf8", o: "#fc8a3e", y: "#ffd45c", v: "#a87cf2"
  };
  const play = ["g", "b", "o", "y", "v"];

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shift = Math.floor((t / N) * 5);
    const cx = 10.5, cy = 10.5;

    // 乳白色のカボション型オパール（輪郭がくっきり見える青灰の陰）
    for (let y = 2; y <= 19; y++) {
      for (let x = 3; x <= 18; x++) {
        const d = Math.hypot((x - cx) / 7.3, (y - cy) / 8.5);
        if (d > 1) continue;
        let col = "w";
        if (d > 0.85) col = (x + y < 20) ? "m" : "s";
        else if (d > 0.72 && (x > 11 || y > 12)) col = "s";
        else if (d > 0.56 && (x > 10 || y > 10)) col = "m";
        else if (x < 9 && y < 8) col = "W";
        px(x, y, col);
      }
    }

    // 内部でゆらめき色を変える多色の遊色斑
    const flecks = [
      [[8, 9], [9, 9], [8, 10]],
      [[12, 8], [13, 8], [13, 9]],
      [[9, 13], [10, 13], [10, 14]],
      [[12, 12], [13, 12], [12, 13]],
      [[10, 6], [11, 6]]
    ];
    for (let i = 0; i < flecks.length; i++) {
      const col = play[(i + shift) % play.length];
      for (const [fx, fy] of flecks[i]) px(fx, fy, col);
    }

    // 左上のドーム艶
    px(7, 5, "W"); px(6, 6, "W"); px(7, 6, "W");
    return canvas;
  };
})();
return opal_gem_8bit;
},
function(){
const lapis_lazuli_8bit = (() => {
  // ラピスラズリ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#12206a", b: "#1c38a8", c: "#3460da", d: "#5e92f6",
    v: "#b0b8d6", g: "#d69e22", G: "#fce060", W: "#ffffd4"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const specks = [
    [7, 7, 0], [11, 5, 1], [14, 8, 2], [9, 11, 3],
    [13, 12, 0], [6, 12, 2], [11, 15, 1], [15, 13, 3]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.09;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const tw = Math.floor((t / N) * 4);
    const cx = 10.5, cy = 10.5;

    // ゴツゴツと割れた深い群青色の原石
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const rx = dx * ca + dy * sa;
        const ry = -dx * sa + dy * ca;
        const ang = Math.atan2(ry, rx);
        const rad = 7.4 + 1.1 * Math.cos(ang * 5 + 0.4) + 0.6 * Math.sin(ang * 3 - 0.5);
        if (Math.hypot(rx, ry) > rad) continue;
        let col = "b";
        if (rx + ry < -3.5) col = "d";
        else if (rx + ry < 0.5) col = "c";
        else if (rx + ry > 4.2) col = "a";
        // 淡い方解石の筋
        if (Math.abs(rx - ry * 0.8 + 2.5) < 0.45 && ry > 1) col = "v";
        px(x, y, col);
      }
    }

    // 星空のように散る金色の黄鉄鉱の粒（交互にきらり）
    for (const [sx, sy, g] of specks) {
      const dx = sx - cx, dy = sy - cy;
      const x = cx + dx * ca - dy * sa;
      const y = cy + dx * sa + dy * ca;
      px(x, y, g === tw ? "W" : g === (tw + 1) % 4 ? "G" : "g");
    }
    return canvas;
  };
})();
return lapis_lazuli_8bit;
},
function(){
const turquoise_stone_8bit = (() => {
  // ターコイズ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#146884", m: "#20a2c0", l: "#4cd6e6", f: "#9cf2f8", W: "#ffffff",
    k: "#2a1c18", b: "#52362a"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = (t / N) * 34 - 4;
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.35;
    const cx = 10.5, cy = 10.5;

    // 丸みを帯びた鮮やかな空色のターコイズ原石（占有率77%）
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx);
        const rx = 8.4 + 0.5 * Math.cos(ang * 3 + 0.5);
        const ry = 7.6 + 0.5 * Math.sin(ang * 4 - 0.3);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1) continue;
        let col = "m";
        if (dx + dy < -2.4) col = boost ? "f" : "l";
        else if (dx + dy > 4.6 || d > 0.86) col = "d";
        if (Math.abs((x + y) - sheen) < 1.1) col = "W";
        else if (Math.abs((x + y) - sheen) < 2.1 && col !== "d") col = "f";
        px(x, y, col);
      }
    }

    // 濃い黒茶色の繊細な網目模様
    const veins = [
      [4, 8], [5, 8], [6, 9], [7, 9], [8, 10], [9, 10], [10, 11], [11, 11], [12, 12], [13, 13], [14, 14],
      [9, 9], [10, 8], [11, 7], [12, 6], [13, 5],
      [11, 10], [13, 10], [14, 11], [15, 11], [16, 12], [17, 12],
      [7, 11], [6, 12], [5, 13], [4, 14]
    ];
    for (let i = 0; i < veins.length; i++) {
      px(veins[i][0], veins[i][1], i % 3 === 0 ? "b" : "k");
    }
    return canvas;
  };
})();
return turquoise_stone_8bit;
},
function(){
const fluorite_octahedron_8bit = (() => {
  // 蛍石の八面体　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#3a1c76", P: "#6c34bc", v: "#ac76f2",
    t: "#126c72", T: "#22aea6", a: "#62e8d0",
    g: "#e8fffc", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.12;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const glow = Math.sin(ph * 2) > 0.25;
    const sheenY = 3 + (t / N) * 16;
    const cx = 10.5, cy = 10.5;

    // 鋭く整った正八面体（紫と青緑の層状グラデーション）
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const rx = dx * ca + dy * sa;
        const ry = -dx * sa + dy * ca;
        if (Math.abs(rx) / 7.8 + Math.abs(ry) / 8.8 > 1) continue;

        const left = rx < -0.6;
        const band = Math.abs(ry) < 3.4;
        let col;
        if (band) col = left ? (glow ? "a" : "T") : "t";
        else col = left ? (glow ? "v" : "P") : "p";

        // 鋭い中央の稜線と赤道ライン
        if (Math.abs(rx + 0.6) < 0.7 || Math.abs(ry - 0.5) < 0.65) {
          col = Math.abs(y - sheenY) < 1.5 ? "W" : "g";
        }
        px(x, y, col);
      }
    }
    px(10, 2, glow ? "W" : "g");
    return canvas;
  };
})();
return fluorite_octahedron_8bit;
},
function(){
const pyrite_cube_8bit = (() => {
  // 黄鉄鉱の立方体　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#764e18", b: "#b0802a", c: "#e0b242", d: "#f8dc72", s: "#fffacc", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function cube(rows, ox, oy, sheen) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        let ch = rows[j][i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        if (Math.abs((x + y) - sheen) < 1.1) {
          ch = ch === "d" ? "W" : ch === "c" ? "s" : ch === "b" ? "d" : "c";
        }
        px(x, y, ch);
      }
    }
  }

  // 奥の小さな黄金の立方体
  const small = [
    "...dddd...",
    ".dddddddd.",
    "ddcddcddda",
    "ccbbbbaaaa",
    "cbcbbaabaa",
    "ccbbbbaaaa",
    ".ccbbbaaa.",
    "..cbbaaa.."
  ];
  // 手前の主キューブ（鋭い平面と筋）
  const big = [
    "....dd......",
    "..dddddd....",
    "ddddcddddd..",
    "dcccddcccda.",
    "ccccbbaaabaa",
    "cbccbbaaabaa",
    "ccccbbaaabaa",
    "cbccbbaaaba.",
    "ccccbbaaaba.",
    ".cccbbbaaa..",
    "..ccbbaaa...",
    "...cbaaa...."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = (t / N) * 34 - 4;
    const glint = (t % 24) < 5;

    cube(small, 11, 3, sheen - 4);
    cube(big, 2, 7, sheen);

    if (glint) {
      px(7, 9, "W"); px(6, 9, "s"); px(8, 9, "s");
      px(7, 8, "s"); px(7, 10, "s");
    }
    return canvas;
  };
})();
return pyrite_cube_8bit;
},
function(){
const malachite_ore_8bit = (() => {
  // 孔雀石　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#0a3824", b: "#12623a", c: "#229852", d: "#4ccc74", e: "#92eea6", W: "#f4fff8"
  };
  const bands = ["a", "b", "c", "d", "e", "d", "c", "b"];

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = (t / N) * 32 - 3;
    const cx = 10.5, cy = 10.5;

    // 磨かれた孔雀石の同心円状の縞模様
    for (let y = 3; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx);
        const rx = 7.8 + 0.6 * Math.sin(ang * 3 + 0.2);
        const ry = 6.9 + 0.5 * Math.cos(ang * 3 - 0.3);
        if (Math.hypot(dx / rx, dy / ry) > 1) continue;

        const r1 = Math.hypot(x - 8, y - 10);
        const r2 = Math.hypot(x - 14, y - 11.5);
        const r = Math.min(r1, r2 * 1.15);
        let col = bands[Math.floor(r * 1.65) % bands.length];
        if (Math.abs((x + y) - sheen) < 1.0) col = "W";
        else if (Math.abs((x + y) - sheen) < 1.9 && col !== "a") col = "e";
        px(x, y, col);
      }
    }
    return canvas;
  };
})();
return malachite_ore_8bit;
},
function(){
const tourmaline_prism_8bit = (() => {
  // ウォーターメロントルマリン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#104a2e", b: "#1c8044", c: "#4cc066", z: "#baeeca",
    p: "#b62454", m: "#ee4c7e", l: "#ff94b2", h: "#ffdee8", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph) > 0.25;
    const sideIdx = Math.floor((t / N) * 3);

    // 六角柱の側面（鮮やかな深緑の外周）
    for (let y = 9; y <= 18; y++) {
      for (let x = 5; x <= 16; x++) {
        if (y === 18 && (x === 5 || x === 16)) continue;
        let col = "b";
        if (x <= 7) col = sideIdx === 0 ? "z" : "c";
        else if (x >= 14) col = sideIdx === 2 ? "b" : "a";
        else if (x >= 8 && x <= 13 && sideIdx === 1) col = "c";
        if (y === 18 && x > 10) col = "a";
        px(x, y, col);
      }
    }

    // 上の六角断面（外周深緑・薄い白緑の帯・真っ赤な桃色の中心）
    const cx = 10.5, cy = 7;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if (ay > 4 || ax + ay * 0.7 > 6.5) continue;
        const edge = Math.max(ay / 4, (ax + ay * 0.7) / 6.5);
        let col;
        if (edge > 0.78) col = dx < 0 ? "c" : "b";
        else if (edge > 0.64) col = "z";
        else if (edge > 0.44) col = pulse ? "m" : "p";
        else if (edge > 0.22) col = pulse ? "l" : "m";
        else col = pulse ? "W" : "h";
        px(cx + dx, cy + dy, col);
      }
    }
    return canvas;
  };
})();
return tourmaline_prism_8bit;
},
function(){
const philosophers_stone_8bit = (() => {
  // 賢者の石　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#5e0a1c", b: "#9c1226", c: "#d82634", d: "#ff6244",
    g: "#f8ba30", y: "#fff49e", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph * 0.5) * 0.8);
    const glint = (t % 24) < 6;
    const cx = 10.5, cy = 10.5 + bob;

    // 鋭い多面体の真紅の秘石
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.abs(dx) / 6.8 + Math.abs(dy) / 7.2;
        if (d > 1) continue;
        let col = "b";
        if (dx < 0 && dy < 0) col = pulse > 0.5 ? "d" : "c";
        else if (dx >= 0 && dy >= 0) col = "a";
        else col = dy < 0 ? "b" : "c";

        if (d < 0.42) col = pulse > 0.6 ? "y" : "g";
        else if (d < 0.58 && (dx <= 0 || dy <= 0)) col = "d";
        px(cx + dx, cy + dy, col);
      }
    }

    // 鋭い面のきらめき
    if (glint) {
      px(cx - 2, cy - 3, "W");
      px(cx - 3, cy - 3, "y");
      px(cx - 2, cy - 4, "y");
    }

    // 周囲にふわりと浮かんで消える二つの赤い光粒
    const s1y = 14 - Math.floor(((t % 24) / 24) * 10);
    const s2y = 15 - Math.floor((((t + 12) % 24) / 24) * 10);
    px(3, s1y, t % 24 < 12 ? "d" : "g");
    px(18, s2y, (t + 12) % 24 < 12 ? "d" : "y");
    return canvas;
  };
})();
return philosophers_stone_8bit;
},
function(){
const mercury_droplet_8bit = (() => {
  // 銀の水銀滴　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#2a2e42", a: "#444a62", b: "#76809a", c: "#acb6ce", d: "#dce4f4", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function drop(cx, cy, rx, ry, wob, hiShift) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const dy = y - cy;
        const shear = (dy < 0 ? wob * (-dy / ry) : 0);
        const d = Math.hypot((x - cx - shear) / rx, dy / ry);
        if (d > 1) continue;
        let col = "c";
        if (dy > ry * 0.45) col = "k";
        else if (dy > ry * 0.1) col = "a";
        else if (dy > -ry * 0.2) col = "b";
        else if (dy < -ry * 0.45) col = "d";
        // 鏡面の白いハイライト
        if (Math.hypot(x - (cx - rx * 0.35 + hiShift), y - (cy - ry * 0.42)) < (rx > 4 ? 1.8 : 1.0)) {
          col = "W";
        }
        px(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.sin(ph) * 1.1;
    const sq = Math.cos(ph) * 0.5;

    // 大きな鏡面の銀の水銀滴（床や容器なし）
    drop(9, 12, 6.4 + sq, 5.1 - sq * 0.6, wob, Math.sin(ph) * 1.2);
    // 脇の小さな一滴
    drop(17.5, 14.5, 2.3, 1.9, wob * 0.2, -Math.sin(ph) * 0.4);
    return canvas;
  };
})();
return mercury_droplet_8bit;
}
]);
