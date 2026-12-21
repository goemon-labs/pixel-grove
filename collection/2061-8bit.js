window.pixelBatch("2061-8bit",[
function(){
const icetray_8bit = (() => {
  // 製氷皿　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    q: "#1a4781", z: "#2d76b9", x: "#45abd7", a: "#74d6ed",
    c: "#cbf8ff", w: "#fffdf8"
  };

  const tray = [
    "...cwwwwwwwwwwwwc...",
    "..caaaaaaaaaaaacx...",
    ".cazzzazzzazzzacxq..",
    ".cazzzazzzazzzacxq..",
    "cawwwwwwwwwwwwacxqq.",
    "caaaaaaaaaaaaacxzqq.",
    "cazzzazzzazzzacxzqq.",
    "cazzzazzzazzzacxzq..",
    "cxxxxxxxxxxxxxxzzq..",
    ".qzzzzzzzzzzzzzzq...",
    "..qqqqqqqqqqqqqq...."
  ];

  const cube = [
    "wcc",
    "caa",
    "zaz"
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const twist = pulse(t, 7, 22, 28, 45) - 0.6 * pulse(t, 43, 50, 54, 65);
    const roll = x => Math.round((x - 9.5) * twist * 0.21);

    for (let j = 0; j < tray.length; j++) {
      const r = tray[j];
      for (let i = 0; i < r.length; i++) {
        dot(1 + i, 6 + j + roll(i), r[i]);
      }
    }

    // 2列×4個の氷が順に少し持ち上がる
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const start = col * 3 + row * 4;
        const lift = Math.round(2.4 * pulse(t - start, 10, 20, 25, 34));
        const cx = 3 + col * 3 + (row ? 0 : 1);
        const cy = 6 + row * 4 - lift + roll(cx - 1);
        for (let j = 0; j < cube.length; j++) {
          for (let i = 0; i < cube[j].length; i++) dot(cx + i, cy + j, cube[j][i]);
        }
      }
    }

    return canvas;
  };
})();
return icetray_8bit;
},
function(){
const drinkingstraw_8bit = (() => {
  // ストロー　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#8393b4", a: "#afc3e2", c: "#dfefff", w: "#fffcf5",
    e: "#b81932", r: "#f33442", p: "#ff8990"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  function drawSeg(x0, y0, ang, len, phaseOff, isJoint) {
    const ux = Math.sin(ang), uy = -Math.cos(ang);
    const nx = Math.cos(ang), ny = Math.sin(ang);
    const steps = len * 2;
    for (let s = 0; s <= steps; s++) {
      const u = s / 2;
      const cx = x0 + ux * u;
      const cy = y0 + uy * u;
      const stripe = Math.floor((u + phaseOff) * 0.55) % 2 === 0;
      const hw = isJoint ? (s % 2 === 0 ? 1.5 : 1.0) : 1.2;
      for (let w = -hw; w <= hw; w += 0.6) {
        const px = Math.round(cx + nx * w);
        const py = Math.round(cy + ny * w);
        let col;
        if (isJoint) {
          col = w < -0.4 ? "w" : w > 0.6 ? "s" : "c";
        } else if (stripe) {
          col = w < -0.4 ? "p" : w > 0.5 ? "e" : "r";
        } else {
          col = w < -0.4 ? "w" : w > 0.5 ? "a" : "c";
        }
        dot(px, py, col);
      }
    }
    return [x0 + ux * len, y0 + uy * len];
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const flex = pulse(t, 5, 24, 34, 53);
    const bend = 0.25 + 1.05 * (0.5 - 0.5 * Math.cos(flex * Math.PI));

    // 下から上へ本体→蛇腹→口元
    const stemBaseX = 7.2, stemBaseY = 18.8;
    const stemAng = 0.19;
    const [jx, jy] = drawSeg(stemBaseX, stemBaseY, stemAng, 10, 0, false);
    const [mx, my] = drawSeg(jx, jy, stemAng + bend * 0.55, 2.5, 0, true);
    const [tx, ty] = drawSeg(mx, my, stemAng + bend, 5.8, 1.5, false);

    // 飲み口の穴を少し表現
    dot(Math.round(tx), Math.round(ty), "e");
    dot(Math.round(tx) - 1, Math.round(ty), "w");

    return canvas;
  };
})();
return drinkingstraw_8bit;
},
function(){
const sakeflask_8bit = (() => {
  // 徳利　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#424161", s: "#8c8da6", a: "#babbd1", c: "#e3e4ee",
    w: "#fffef9", z: "#293986", x: "#486dba", l: "#7bd3ff"
  };

  const flask = [
    "..ccbbc...",
    "...sbs....",
    "...wca....",
    "...wca....",
    "..wwcca...",
    ".wwwccas..",
    "wwwwcccas.",
    "wwwwcccas.",
    "wwwwcccas.",
    "zzxxxxzzb.",
    "zzxxxxzzb.",
    "swwcccaas.",
    ".acccaab..",
    "..ssssb..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const pour = pulse(t, 7, 28, 38, 62);
    const angle = pour * 1.48;
    const c = Math.cos(angle), s = Math.sin(angle);
    const cx = 10 - pour * 1.5, cy = 12 - pour * 0.5;
    const w = flask[0].length, h = flask.length;
    const ox = 4.0, oy = 6.5;

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const lx = x - cx, ly = y - cy;
        const u = Math.round(c * lx + s * ly + ox);
        const v = Math.round(-s * lx + c * ly + oy);
        if (v < 0 || v >= h || u < 0 || u >= w) continue;
        dot(x, y, flask[v][u]);
      }
    }

    if (t >= 26 && t <= 48) {
      const f = Math.max(0, t - 34);
      const dy = Math.min(19, 10 + Math.round(f * f * 0.14));
      dot(16, dy, "l");
      dot(16, dy + 1, "w");
      if (dy < 18) dot(15, dy + 1, "x");
    }

    return canvas;
  };
})();
return sakeflask_8bit;
},
function(){
const asianpear_8bit = (() => {
  // 和梨　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#603027", j: "#904521", o: "#bf6322", t: "#e99530",
    g: "#f7b945", i: "#ffda79", y: "#ffed9f",
    v: "#194632", n: "#34712b", u: "#70ac2b", l: "#bcda4b"
  };

  const pear = [
    ".......hh.....",
    ".......hh.....",
    "....gghjhtg...",
    "..ggyitttggo..",
    ".gyyiiiigggto.",
    ".giyyiigigitj.",
    "giiiiggigggtoj",
    "giigggigggttto",
    "tgggggiggigtto",
    "ogggiggggtttoj",
    "otggggggtttooj",
    ".ootggtttoooj.",
    "..ooootooooj..",
    "...jjoooojj...",
    "....hhhhhh...."
  ];

  const leaf = [
    "...lluu.",
    ".lullunv",
    "luunnvv.",
    "vnvvv..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 36;
    const roll = Math.sin(a);
    const ang = roll * 0.14;
    const c = Math.cos(ang), s = Math.sin(ang);
    const sx = Math.round(roll * 1.1);

    // 梨本体を少し回転させて転がす
    for (let y = 3; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const lx = x - (10 + sx), ly = y - 12;
        const u = Math.round(c * lx + s * ly + 6.5);
        const v = Math.round(-s * lx + c * ly + 7.5);
        if (v < 0 || v >= pear.length || u < 0 || u >= pear[0].length) continue;
        dot(x, y, pear[v][u]);
      }
    }

    // 葉先が遅れてしなる
    const lBend = Math.round(Math.sin(a - 0.9) * 1.2);
    for (let j = 0; j < leaf.length; j++) {
      const r = leaf[j];
      for (let i = 0; i < r.length; i++) {
        const bend = i >= 5 ? lBend : 0;
        dot(10 + sx + i, 2 + j + bend, r[i]);
      }
    }

    return canvas;
  };
})();
return asianpear_8bit;
},
function(){
const peppercorns_8bit = (() => {
  // 黒こしょう　12fps・78コマ
  const S = 22;
  const N = 78;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1f141d", d: "#2a1e27", b: "#473332", s: "#675148",
    j: "#7d5a43", a: "#ac8860", t: "#c79978"
  };

  const ball = [
    ".as.",
    "stbd",
    "bjdk",
    ".dk."
  ];

  // 丸みを帯びた不揃いな小山
  const coords = [
    [3, 12], [6, 13], [10, 14], [13, 13], [15, 11],
    [5, 9], [9, 10], [12, 9],
    [8, 6], [10, 7]
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawBall(ox, oy, rot) {
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        let ch = ball[j][i];
        if (ch === ".") continue;
        if (rot === 1 && i === 1 && j === 1) ch = "b";
        if (rot === 1 && i === 2 && j === 1) ch = "t";
        if (rot === 2 && i === 1 && j === 2) ch = "a";
        dot(ox + i, oy + j, ch);
      }
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (const [x, y] of coords) drawBall(x, y, 0);

    // てっぺんの一粒が右下へ転がって山の裾で止まる
    if (t <= 58) {
      const r = pulse(t, 8, 44, 57, 58);
      const rx = Math.round(9 + r * 7);
      const ry = Math.round(4 + r * r * 10 - Math.abs(Math.sin(r * Math.PI * 3)) * 1.1);
      drawBall(rx, ry, Math.floor(r * 6) % 3);
    } else {
      const reset = (t - 58) / 20;
      if (reset < 0.5) drawBall(16, 14, 2);
      else drawBall(9, 4, 0);
    }

    return canvas;
  };
})();
return peppercorns_8bit;
},
function(){
const cinnamon_8bit = (() => {
  // シナモンスティック　12fps・66コマ
  const S = 22;
  const N = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#3b151d", h: "#64211b", j: "#94351a", o: "#b95021",
    t: "#e88038", i: "#ffbd6b"
  };

  const stick = [
    "...hottj........",
    "..oitttoo.......",
    ".jottittoo......",
    "hjjtttttooo.....",
    "hjjottotjooo....",
    ".hjjottotjooj...",
    "..hjjjtttodjtt..",
    "...hhjjtttdtidth",
    "....hhjjtododhhd",
    ".....hhjjohdttdo",
    "......hhjodtdhho",
    ".......hhjhohdo.",
    "........hhjhtj..",
    ".........hhhh..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 33;
    const dx = Math.round(Math.sin(a));
    const dy = Math.round(Math.cos(a) * 0.6);
    const loose = pulse(t, 10, 24, 34, 52);

    for (let j = 0; j < stick.length; j++) {
      const r = stick[j];
      for (let i = 0; i < r.length; i++) {
        dot(3 + i + dx, 4 + j + dy, r[i]);
      }
    }

    // 巻き端が少し緩んで戻る
    const lift = Math.round(loose * 1.4);
    dot(15 + dx - lift, 11 + dy - lift, "t");
    dot(16 + dx - lift, 12 + dy - lift, "i");
    dot(14 + dx, 14 + dy, loose > 0.5 ? "o" : "j");

    return canvas;
  };
})();
return cinnamon_8bit;
},
function(){
const basil_8bit = (() => {
  // バジル　12fps・66コマ
  const S = 22;
  const N = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    v: "#0c472a", n: "#107334", u: "#35ad2f", l: "#86d538", y: "#c9f764"
  };

  const topLeaf = [
    "..uuv..",
    ".ullyu.",
    ".ulnlu.",
    "ulunluv",
    ".ununv.",
    "..vvv.."
  ];

  const leftLeaf = [
    ".uulll..",
    "ulylluv.",
    "ulnlluvv",
    ".vnnnv..",
    "..vvv..."
  ];

  const rightLeaf = [
    "..llluu.",
    ".vulllyu",
    "vvullnuv",
    "..vnnnv.",
    "...vvv.."
  ];

  const lowLeft = [
    "..lll..",
    ".lylln.",
    "ullnnuv",
    ".vvnnv."
  ];

  const lowRight = [
    "..lll..",
    ".nllyu.",
    "vunnllu",
    ".vnnvv."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 33;

    const topShift = Math.round(Math.sin(a));
    const ulShift = Math.round(Math.sin(a + 0.8));
    const urShift = Math.round(Math.cos(a + 0.2));
    const llShift = Math.round(Math.sin(a - 0.7));
    const lrShift = Math.round(Math.cos(a - 0.9));

    // 茎
    for (let y = 7; y <= 17; y++) {
      dot(10 - (y > 14 ? 1 : 0), y, y % 2 === 0 ? "l" : "n");
      dot(11 - (y > 14 ? 1 : 0), y, "v");
    }

    paint(topLeaf, 7 + Math.round(topShift * 0.5), 2);
    paint(leftLeaf, 2, 6 + ulShift);
    paint(rightLeaf, 12, 6 + urShift);
    paint(lowLeft, 2, 12 + llShift);
    paint(lowRight, 12, 12 + lrShift);

    // 葉脈の間のつやが移動
    const g = Math.floor(((t % 33) / 33) * 5);
    if (g === 0) dot(10, 3 + Math.min(0, topShift), "y");
    if (g === 1) dot(5, 7 + ulShift, "y");
    if (g === 2) dot(16, 7 + urShift, "y");
    if (g === 3) dot(4, 13 + llShift, "y");
    if (g === 4) dot(15, 13 + lrShift, "y");

    return canvas;
  };
})();
return basil_8bit;
},
function(){
const maitake_8bit = (() => {
  // マイタケ　12fps・66コマ
  const S = 22;
  const N = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#482933", h: "#694641", j: "#947061", o: "#b58b6a",
    t: "#ceac85", i: "#ebceaa", f: "#fff0d1"
  };

  const stalk = [
    "..oifio..",
    "..oifio..",
    "..otfto..",
    "...ooo..."
  ];

  const backCaps = [
    "...hjj..hh..jjh...",
    ".jjoojjjoojjjoojj.",
    "hjhhjhhdhhdhhjhhjh"
  ];

  const midCaps = [
    ".hjj.hjj..jjh.jjh.",
    "joojhjoojjoojhjooj",
    "hdddhhddhhddhhdddh",
    ".hiohhioffoihhoih."
  ];

  const frontCaps = [
    ".hjj..jjh.",
    "joojhhjooj",
    "hdhdhhdhdh",
    "..oifffio."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const open = pulse(t, 6, 23, 29, 48);
    const lift = Math.round(open);
    const ripple = Math.round(Math.sin((t * Math.PI) / 11) * open * 0.8);

    paint(stalk, 6, 13);
    // 겹겹이 重なる灰褐色のかさ（中央もぎっしり）
    paint(backCaps, 2, 5 - lift);
    paint(midCaps, 2, 8 + ripple);
    paint(frontCaps, 6, 11 - (ripple > 0 ? 1 : 0));

    dot(3, 8 - lift + ripple, "f");
    dot(18, 8 - lift - ripple, "f");

    return canvas;
  };
})();
return maitake_8bit;
},
function(){
const salad_8bit = (() => {
  // グリーンサラダ　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#78768f", a: "#b2bcd1", c: "#dee6ed", w: "#fffef8",
    v: "#15522b", n: "#298129", u: "#66bd22", l: "#b3ed43",
    e: "#be1833", r: "#f53a49", p: "#ff837f", i: "#eeffb8"
  };

  const backRim = [
    "...cccwwwwwwccc...",
    ".ccwwvvvvvvvvwwcc.",
    "ccwvvnnnnnnnnvvwwc"
  ];

  const bowl = [
    "bwcwwccwcccccwccab",
    "bwwwwwwwwwcccccaab",
    ".bccccwwwwccccabb.",
    ".bbcccccccccaaabb.",
    "..bbbccccccaaabb..",
    "...bbbbaaaaabbb...",
    ".....bbbbbbbb....."
  ];

  const lettuce = [
    "..llluu.ullu.llu..",
    ".lulluulnillululn.",
    "ulunullliiiiuuunuv",
    "unnuunnnunnuunnnvv"
  ];

  const tomatoL = [
    "ppr",
    "rre"
  ];

  const tomatoR = [
    "pr",
    "re"
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const rise = pulse(t, 5, 16, 20, 34);
    const lift = Math.round(rise * 1.4);
    const leafWave = Math.round(Math.sin((t * Math.PI) / 10) * rise * 0.9);

    paint(backRim, 2, 8);
    // ふわっと膨らんで沈む葉と具材
    for (let j = 0; j < lettuce.length; j++) {
      const r = lettuce[j];
      for (let i = 0; i < r.length; i++) {
        const w = i < 6 ? leafWave : i > 11 ? -leafWave : 0;
        dot(2 + i, 5 + j - lift + (j < 2 ? w : 0), r[i]);
      }
    }
    paint(tomatoL, 4, 7 - lift);
    paint(tomatoR, 14, 7 - lift);
    // きゅうり輪切りの強調
    dot(10, 6 - lift, "i"); dot(11, 6 - lift, "i");
    dot(10, 7 - lift, "u"); dot(11, 7 - lift, "i");
    dot(10, 5 - lift, "v"); dot(11, 5 - lift, "v");

    paint(bowl, 2, 11);

    return canvas;
  };
})();
return salad_8bit;
},
function(){
const lemonade_8bit = (() => {
  // レモネード　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6286a4", a: "#acdaf1", c: "#dcf6fb", w: "#fffcf5",
    o: "#e89616", g: "#ffcb18", y: "#ffee69", f: "#fffdd8"
  };

  const glass = [
    ".sccccwwwwccccs.",
    "scwacccccccccaws",
    "scaggffffggggags",
    "scgyyyyyyyyyygas",
    "scwyyyyyyyyyygas",
    "scwyyyyyyyyyygas",
    "saoyyyyyyyyyygas",
    "saoyyyyyyyyyygas",
    "saoyyyyyyyyyygas",
    ".sowyyyyyyyyogs.",
    ".saoyyyyyyyyogs.",
    ".saooyyyyyyoogs.",
    ".saaooggggooags.",
    ".saawwccccccaas.",
    "..ssaaaaaaaaas..",
    "...ssssssssss..."
  ];

  const lemon = [
    ".oooo.",
    "owwww.",
    "owgfwo",
    "owffwo",
    "owgfwo",
    ".oooo."
  ];

  const ice = [
    "wwc",
    "wfa",
    "caa"
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 36;

    paint(glass, 3, 3);

    const ice1Y = 6 + Math.round(Math.cos(a * 2));
    const ice2Y = 6 + Math.round(Math.sin(a * 2));
    paint(ice, 11, ice1Y);
    paint(ice, 6, ice2Y);

    const lx = 8 + Math.round(Math.cos(a) * 0.7);
    const ly = 9 + Math.round(Math.sin(a * 2 - 0.4) * 1.1);
    const rot = Math.floor(((t % 36) / 36) * 4);
    for (let j = 0; j < lemon.length; j++) {
      for (let i = 0; i < lemon[j].length; i++) {
        let ch = lemon[j][i];
        if (ch === ".") continue;
        if (j === 1 && i === 5) ch = "o";
        if (j === 2 && i === 4 && rot % 2 === 1) ch = "y";
        if (j === 3 && i === 2 && rot % 2 === 0) ch = "y";
        dot(lx + i, ly + j, ch);
      }
    }
    dot(lx + 5, ly + 1, "o");
    dot(lx + 2, ly + 3, "g");
    dot(lx + 3, ly + 2, "w");

    dot(4, 5, "w"); dot(4, 6, "w"); dot(4, 7, "w");
    dot(5, 8, "w"); dot(5, 9, "w");

    return canvas;
  };
})();
return lemonade_8bit;
}
]);
