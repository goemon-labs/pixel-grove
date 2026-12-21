window.pixelBatch("2081-8bit",[
function(){
const kalimba_8bit = (() => {
  // カリンバ　12fps・66コマ
  const S = 22;
  const N = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#271821", d: "#382431", s: "#8393b4", a: "#afc3e2", w: "#fffcf5",
    h: "#53252a", j: "#88321f", o: "#b75524", t: "#dc8535", i: "#fcab57"
  };

  const wood = [
    ".ittttttttttttoj.",
    "otttttttttttttooj",
    "otohhhhhhhhhhhooj",
    "otooooooooooooooj",
    "otojjjjjjjjjjjooj",
    "otooooooooooooooj",
    "otooooooooooooooj",
    "otooooohhhhoooooj",
    "otooohtjjjthooooj",
    "otoohtjkkkjttoooj",
    "otoohtkdddktooooj",
    "otoohtkdddktooooj",
    "otooohthhhhoooooj",
    "otooooohhhhoooooj",
    "hojjjjjjjjjjjjjoh",
    ".hhhhhhhhhhhhhhh."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let j = 0; j < wood.length; j++) {
      const r = wood[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 3 + j, r[i]);
    }

    // 扇形に並ぶ金属キー（中央ほど長い）
    const numKeys = 7;
    for (let i = 0; i < numKeys; i++) {
      const n = (t + N - i * 9) % N;
      const buzz = n < 12 ? Math.sin(n * 2.4) * (12 - n) / 12 : 0;
      const len = 7 - Math.abs(i - 3) + Math.round(buzz * 0.9);
      const kx = 4 + i * 2;
      for (let y = 3; y < 3 + len; y++) {
        dot(kx, y, y === 3 + len - 1 && Math.abs(buzz) > 0.25 ? "w" : "a");
      }
      if (Math.abs(buzz) > 0.35) dot(kx, 3 + len - 1, "w");
    }

    // キーを押さえる横棒（ブリッジ）
    for (let x = 3; x <= 17; x++) {
      dot(x, 5, x % 3 === 0 ? "w" : "s");
      dot(x, 6, "d");
    }

    // 響き穴の縁を回る光
    const ph = (t * Math.PI) / 33;
    dot(10 + Math.round(2.4 * Math.cos(ph)), 13 + Math.round(2.4 * Math.sin(ph)), "i");

    return canvas;
  };
})();
return kalimba_8bit;
},
function(){
const conga_8bit = (() => {
  // コンガ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#403047", b: "#565576", s: "#8393b4", a: "#afc3e2",
    w: "#fffceb", f: "#ffedc4", i: "#f6ce91",
    h: "#6f1b22", j: "#992522", o: "#be3923", t: "#ef722d"
  };

  const barrel = [
    "...bbbbbbbbbbb...",
    "..bwwwwwwwwwwwb..",
    ".bwwfffffffffwwb.",
    ".bwwfffffffffwwb.",
    "..biitttttttiib..",
    ".bbasbbbaabbsabb.",
    ".bdstooojootsddb.",
    ".bdstooojootsddb.",
    ".bdotttioootojjb.",
    ".bhotttioootojhh.",
    "..hotttioootojh..",
    "..hotttioootojh..",
    "..hotttioootojh..",
    "..hotttioootojh..",
    "...otttjooojjh...",
    "...ssjjjjjjjss...",
    "....ddssassdd...."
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
    const hitMid = pulse(t, 8, 11, 12, 16);
    const hitEdge = pulse(t, 23, 26, 27, 31);
    const ring = t > 12 && t < 38 ? Math.sin(t * 2.6) * 0.5 : 0;

    for (let j = 0; j < barrel.length; j++) {
      const r = barrel[j];
      for (let i = 0; i < r.length; i++) {
        let col = r[i];
        let dy = 0;
        if (j >= 1 && j <= 3) {
          if (hitMid > 0.4 && i >= 6 && i <= 10) {
            dy = 1;
            col = "i";
          } else if (hitEdge > 0.4 && i >= 11 && i <= 13) {
            dy = 1;
            col = "i";
          } else if (Math.abs(ring) > 0.35 && j === 2 && (i + Math.round(ring)) % 3 === 0) {
            col = "w";
          }
        }
        dot(2 + i, 2 + j + dy, col);
      }
    }

    return canvas;
  };
})();
return conga_8bit;
},
function(){
const bassclef_8bit = (() => {
  // ヘ音記号　12fps・54コマ
  const S = 22;
  const N = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#1c1c4e", b: "#2a3f84", s: "#506bc0", a: "#93cfff", c: "#daffff"
  };

  const curve = [
    "...bssssssbb..",
    ".bbssaaaassbb.",
    ".dbssdbbbsssb.",
    "dbbbdd..dbssbd",
    "dbbssb...dbbbd",
    "dbasab...dbbbd",
    "dbsssd...dbbbd",
    ".dddd....dbbbd",
    ".........dbbbd",
    "........dbbsbd",
    "........dbbbd.",
    ".......dbbbd..",
    "......dbbbd...",
    ".....dbbbd....",
    "...dbbbdd.....",
    ".dbbbdd.......",
    "dddd.........."
  ];

  const dotBall = [
    ".sb.",
    "sacb",
    "ssbd",
    ".dd."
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
    const a = (t * Math.PI) / 27;

    // 曲線の尾先がしなる
    for (let j = 0; j < curve.length; j++) {
      const dx = j > 8 ? Math.round((j - 8) * 0.16 * Math.sin(a)) : 0;
      const r = curve[j];
      for (let i = 0; i < r.length; i++) dot(2 + i + dx, 2 + j, r[i]);
    }

    // 右の二つの点が交互に弾む
    const b1 = Math.round(1.6 * pulse(t, 5, 13, 15, 23));
    const b2 = Math.round(1.6 * pulse(t, 17, 23, 25, 33));
    paint(dotBall, 15, 4 - b1);
    paint(dotBall, 15, 10 - b2);

    return canvas;
  };
})();
return bassclef_8bit;
},
function(){
const shinai_8bit = (() => {
  // 竹刀　12fps・54コマ
  const S = 22;
  const N = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#565576", s: "#8393b4", a: "#acb5c6", c: "#dde2e7", w: "#fffdf7",
    h: "#74331c", j: "#a74b1e", o: "#b6752d", t: "#ef9945", i: "#ffda85"
  };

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
    const swing = pulse(t, 6, 15, 17, 30);
    const recoil = pulse(t, 30, 34, 35, 46);
    const tipFlex = Math.sin((t - 15) * 0.93) * pulse(t, 14, 17, 19, 26);
    const ang = -Math.PI / 4 + 0.14 * swing - 0.04 * recoil;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    const ox = 4.0, oy = 17.0;

    // 左下の柄から右上の先革へ（全フレーム外周1px以上余白）
    for (let d = 0; d <= 18.5; d += 0.5) {
      const bend = d > 10 ? ((d - 10) / 8.5) * tipFlex * 1.1 : 0;
      const cx = ox + ux * d + nx * bend;
      const cy = oy + uy * d + ny * bend;
      const isGrip = d < 5.0;
      const isGuard = d >= 5.0 && d <= 6.3;
      const isMidTie = d >= 12.5 && d <= 13.5;
      const isTip = d >= 16.5;
      const hw = isGuard ? 2.5 : isGrip ? 1.0 : d < 11 ? 0.9 : 0.7;

      for (let w = -hw; w <= hw; w += 0.5) {
        const px = Math.round(cx + nx * w);
        const py = Math.round(cy + ny * w);
        let col;
        if (isGuard) {
          col = w < -0.5 ? "i" : w > 1.0 ? "h" : "o";
        } else if (isGrip) {
          col = w < -0.2 ? "c" : w > 0.3 ? "b" : "s";
        } else if (isTip || isMidTie) {
          col = w < -0.2 ? "c" : "s";
        } else {
          col = w < -0.2 ? "i" : w > 0.3 ? "j" : "t";
        }
        dot(px, py, col);
      }
      if (d > 6.5 && d < 16.5) {
        dot(Math.round(cx + nx * -1.4), Math.round(cy + ny * -1.4), "w");
      }
    }

    return canvas;
  };
})();
return shinai_8bit;
},
function(){
const barbell_8bit = (() => {
  // バーベル　12fps・60コマ
  const S = 24;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#403047", b: "#565576", s: "#8393b4", a: "#afc3e2", w: "#fffcf5",
    m: "#891333", r: "#f33342", p: "#ff8874",
    k: "#142252", l: "#2671e3", c: "#52c6fa"
  };

  const leftWeight = [
    "..pr..",
    ".cprm.",
    "klprm.",
    "klrrm.",
    "kbrrm.",
    "kbrrm.",
    ".krm..",
    "..mm.."
  ];

  const rightWeight = [
    "..pr..",
    ".mprc.",
    ".mrplk",
    ".mrrmk",
    ".mrrmk",
    ".mrrbk",
    "..mrk.",
    "..mm.."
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
    const lift = pulse(t, 7, 19, 34, 47);
    const lag = pulse(t, 9, 22, 32, 45);
    const dip = pulse(t, 44, 47, 48, 52);
    const midY = 12 - Math.round(3.6 * lift) + Math.round(1.0 * dip);
    const endY = 12 - Math.round(3.2 * lag);

    // 滑り止めのある銀の棒（中央と両端のしなり）
    for (let x = 3; x <= 20; x++) {
      const u = Math.min(1, Math.pow((x - 11.5) / 8, 2));
      const y = Math.round(midY + (endY - midY) * u);
      const grip = x >= 8 && x <= 15 && x % 2 === 0;
      dot(x, y - 1, grip ? "a" : "w");
      dot(x, y, grip ? "b" : "s");
      dot(x, y + 1, "d");
    }

    // 両端の赤い大円盤＋青い小円盤
    paint(leftWeight, 2, endY - 4);
    paint(rightWeight, 16, endY - 4);

    return canvas;
  };
})();
return barbell_8bit;
},
function(){
const exercisebike_8bit = (() => {
  // フィットネスバイク　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#2a263c", b: "#424563", s: "#7d8fa6", a: "#afc3e2",
    c: "#dfefff", w: "#fffcf5", q: "#1a5288", x: "#1fbad9", n: "#bffbff"
  };

  const bike = [
    "............dd..d.",
    "...........dqbbddd",
    "..ddddd....dqb.dd.",
    "..dbbbbdd..dqd.d..",
    "...dddd.....dc.d..",
    "....baa.....dcd...",
    "....bba..wwwwwd...",
    ".....ba.wccwwcb...",
    ".....ba.wcxxxcab..",
    ".....bacccxqxcab..",
    ".....bcdccaaqcab..",
    ".....bcddcaaqcab..",
    ".....bcddcxxqcab..",
    "...bbabddwcxxcab..",
    "..dsssbbaawcwab...",
    ".cssbbccccabcbcc..",
    ".ssssss...ssssss..",
    ".bbbbbb...bbbbbb.."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 12;
    const px = Math.round(3.1 * Math.cos(a));
    const py = Math.round(3.1 * Math.sin(a));

    // 奥のクランク＋ペダル
    dot(8 - Math.round(px * 0.5), 13 - Math.round(py * 0.5), "s");
    dot(8 - px - 1, 13 - py, "d");
    dot(8 - px, 13 - py, "d");
    dot(8 - px + 1, 13 - py, "b");

    for (let j = 0; j < bike.length; j++) {
      const r = bike[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 2 + j, r[i]);
    }

    // 手前のクランク＋ペダル
    dot(8 + Math.round(px * 0.5), 13 + Math.round(py * 0.5), "c");
    dot(8, 13, "a");
    dot(8 + px - 1, 13 + py, "b");
    dot(8 + px, 13 + py, "s");
    dot(8 + px + 1, 13 + py, "d");

    // 計器の点灯
    if (t > 5 && t < 44) {
      dot(14, 3, "x");
      dot(14, 4, "n");
    }

    return canvas;
  };
})();
return exercisebike_8bit;
},
function(){
const treadmill_8bit = (() => {
  // ランニングマシン　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#252038", b: "#46506d", s: "#818eaa", c: "#dfefff",
    r: "#f53a49", u: "#45b547", z: "#174c90", x: "#28cdef", n: "#bffbff"
  };

  const machine = [
    ".........ssssss...",
    "........sszzzzsb..",
    "........sbzzzzsb..",
    ".........bbssbbb..",
    ".........buubrbb..",
    "........sddddb....",
    ".........brbbcsd..",
    ".........bdrbcsd..",
    "..........bb.csd..",
    "....bbbbbbbb.csdb.",
    "...bdddddccddcsdsb",
    "..bddddddddddcswsb",
    ".bdddddddddddcswsb",
    "bssssssssssbbsssbb",
    "bdrrrrrrrrrbbddb..",
    "bdddddddddddddd...",
    ".ddd........ddd..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let j = 0; j < machine.length; j++) {
      const r = machine[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i] === "w" ? "c" : r[i];
        dot(2 + i, 3 + j, ch);
      }
    }

    // ベルトの目印が左へ進む
    const shift = Math.floor((48 - t) / 2) % 4;
    for (let bx = 4 + shift; bx <= 14; bx += 4) {
      dot(bx, 13, "b");
      dot(bx - 1, 14, "s");
    }

    // 表示板の目盛りが増減
    const bars = Math.round(2.5 + 1.5 * Math.sin((t * Math.PI) / 24));
    for (let i = 0; i < bars; i++) {
      dot(12 + i, 5, i % 2 === 0 ? "n" : "x");
    }

    return canvas;
  };
})();
return treadmill_8bit;
},
function(){
const poolcue_8bit = (() => {
  // ビリヤードのキュー　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#282239", b: "#434262", s: "#89819d", c: "#dfefff",
    h: "#783725", o: "#c77830", t: "#eda658", i: "#ffd591",
    y: "#fff38b", z: "#22589b", x: "#51d4f3"
  };

  const cue = [
    ".............xz",
    "............cz.",
    "...........ic..",
    "..........ito..",
    ".........ito...",
    "........ito....",
    ".......ito.....",
    "......itoh.....",
    ".....itoh......",
    "....yhhh.......",
    "...bdyb........",
    "..bdyb.........",
    ".bdyb..........",
    "bddb...........",
    "ddb............"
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
    const pull = pulse(t, 5, 22, 25, 30);
    const push = pulse(t, 25, 30, 32, 45);
    const slide = Math.round(-1.6 * pull + 1.6 * push);

    for (let j = 0; j < cue.length; j++) {
      const r = cue[j];
      for (let i = 0; i < r.length; i++) dot(4 + i + slide, 4 + j - slide, r[i]);
    }

    return canvas;
  };
})();
return poolcue_8bit;
},
function(){
const balancebeam_8bit = (() => {
  // 平均台　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#663a24", j: "#9c623a", o: "#c98f5c", t: "#e8bd86", i: "#fce5b8",
    a: "#13275e", b: "#1c4fab", c: "#348be5", d: "#7accff",
    r: "#302e44", s: "#8890b0"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function leg(cx, botY, topY) {
    // 支柱
    for (let y = topY; y <= botY - 1; y++) {
      dot(cx - 1, y, "d");
      dot(cx, y, "b");
      dot(cx + 1, y, "a");
    }
    // 台座
    dot(cx - 3, botY, "r"); dot(cx - 2, botY, "s");
    dot(cx - 1, botY, "b"); dot(cx, botY, "b"); dot(cx + 1, botY, "a");
    dot(cx + 2, botY, "s"); dot(cx + 3, botY, "r");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t >= 4 && t <= 44 ? (t - 4) / 40 : 0;
    const env = Math.sin(u * Math.PI);
    const sag = u > 0 ? 1.5 * Math.sin(u * Math.PI * 3) * env : 0;

    function beamY(s) {
      const base = 10 - 3.5 * s;
      if (s >= 0.2 && s <= 0.8) return base + sag * Math.sin(((s - 0.2) / 0.6) * Math.PI);
      return base;
    }

    // 奥右の脚と手前左の脚
    leg(16, 15, Math.round(beamY(0.8) + 2));
    leg(6, 18, Math.round(beamY(0.2) + 2));

    // 斜め右奥へ続く角形の梁
    for (let x = 2; x <= 19; x++) {
      const s = (x - 2) / 17;
      const y = Math.round(beamY(s));
      dot(x, y - 1, "i");
      dot(x, y, "t");
      dot(x, y + 1, "o");
      dot(x, y + 2, s > 0.15 && s < 0.85 ? "h" : "j");
    }
    // 手前左の断面
    const yL = Math.round(beamY(0));
    dot(1, yL, "o"); dot(1, yL + 1, "j"); dot(1, yL + 2, "h");

    return canvas;
  };
})();
return balancebeam_8bit;
},
function(){
const lacrossestick_8bit = (() => {
  // ラクロスのクロス　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#485270", s: "#808eb0", a: "#b0c1de", c: "#dee9fa", w: "#ffffff",
    k: "#11245e", b: "#1644a2", l: "#2076da", x: "#4ab0ff", n: "#aae6ff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph - 1.0) * 1.1);
    const twist = Math.sin(ph) * 0.6;

    // 細い銀の柄（左下→中央）
    for (let i = 0; i <= 8; i++) {
      const x = 3 + i;
      const y = 18 - i;
      dot(x, y, i === 0 ? "d" : "w");
      dot(x + 1, y, i === 0 ? "d" : "s");
    }

    // 深く編んだ青い網の袋（柄の回転に遅れて揺れる）
    const net = [
      "...lxl...",
      "..klnxl..",
      ".kblbxb..",
      ".kblblb..",
      ".kbbkbb..",
      "..kbkb..."
    ];
    for (let j = 0; j < net.length; j++) {
      const r = net[j];
      for (let i = 0; i < r.length; i++) {
        dot(11 + i + (j >= 2 ? sway : 0), 5 + j + (j >= 3 ? Math.abs(sway) : 0), r[i]);
      }
    }

    // 白い枠（青灰の陰で明るい背景でもくっきり）
    const frameW = Math.round(twist * 0.5);
    const head = [
      "....wwwwww...",
      "...wwccccwa..",
      "..ww......wa.",
      "..w........a.",
      ".wa.......a..",
      "wa.......a...",
      "aa......a....",
      "bb.....a.....",
      ".b...aa......"
    ];
    for (let j = 0; j < head.length; j++) {
      const r = head[j];
      for (let i = 0; i < r.length; i++) {
        dot(9 + i + (j < 4 ? frameW : 0), 3 + j, r[i]);
      }
    }

    return canvas;
  };
})();
return lacrossestick_8bit;
}
]);
