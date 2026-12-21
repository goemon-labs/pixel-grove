window.pixelBatch("2561-8bit",[
function(){
const dragonscale_8bit = (() => {
  // 竜の鱗　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4d0f24", d: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d", L: "#ffc7c2",
    u: "#ad531d", o: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb"
  };

  const scale = [
    "...cgg...........",
    "..cyggRRf........",
    ".cyyRPRrRff......",
    ".cgyRLPRrRRf.....",
    "cgRRRLPRrrRrf....",
    "cgPPRLPRrrrRrf...",
    "cgRPrLPrrrrdRof..",
    "cgRPrRLPrdrdRRof.",
    "cgrPrRLPrrdrdRof.",
    ".cgRrRRLPrrdrdRof",
    ".cgRrrRLPrrrdrdof",
    "..cgRrRrLPrrrddof",
    "..cgdrRrRLPrrddou",
    "...cgdRrRrLPrrdou",
    "....cgdrRrRrPdou.",
    ".....cgfdrRrdou..",
    "......fffdfoou..."
  ];

  function paint(dx, dy, pos, sparkR) {
    const ox = 2 + dx, oy = 2 + dy;
    for (let j = 0; j < scale.length; j++) {
      const row = scale[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let out = ch;
        if (pos !== null && (ch === "r" || ch === "R" || ch === "P" || ch === "L" || ch === "d")) {
          const d = Math.abs((i + j * 0.75) - pos);
          if (d < 0.7) out = "c";
          else if (d < 1.55) out = "g";
        }
        ctx.fillStyle = palette[out];
        ctx.fillRect(ox + i, oy + j, 1, 1);
      }
    }
    if (sparkR > 0) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(ox + 3, oy + 3, 1, 1);
      if (sparkR >= 2) {
        ctx.fillStyle = palette.c;
        ctx.fillRect(ox + 2, oy + 3, 1, 1);
        ctx.fillRect(ox + 4, oy + 3, 1, 1);
        ctx.fillRect(ox + 3, oy + 2, 1, 1);
        ctx.fillRect(ox + 3, oy + 4, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const dx = tilt > 0.65 ? 1 : tilt < -0.65 ? -1 : 0;
    const dy = tilt > 0.65 ? -1 : tilt < -0.65 ? 1 : 0;
    const pos = Math.abs(tilt) <= 0.65 ? 4 + ((t * 0.55) % 24) : null;
    const sparkR = t >= 10 && t < 18 ? (t >= 12 && t < 16 ? 2 : 1) : 0;
    paint(dx, dy, pos, sparkR);
    return canvas;
  };
})();
return dragonscale_8bit;
},
function(){
const phoenixfeather_8bit = (() => {
  // 不死鳥の羽　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4d0f24", d: "#7a1536", r: "#bd1734", R: "#f33743", j: "#f5761a",
    o: "#ffaa2e", g: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb"
  };

  // 先端の切れ込みと根元の羽軸がはっきり見えるシルエット
  const feather = [
    "............rr..dd",
    "..........rrRRrRdk",
    ".........RRjjRRrdk",
    "........jjjRjRjr..",
    ".......ojjjjRrd...",
    "......oocjjjrdr...",
    "......goocjRrd....",
    ".....ggocjjr......",
    "....gggycgj.......",
    "....ggycgj........",
    "...ggycgj.........",
    "....ycgg..........",
    "...cy.............",
    "..cg..............",
    ".cg...............",
    "cg................"
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const dx = sway > 0.65 ? 1 : 0;
    const dy = sway < -0.5 ? 1 : 0;
    const ox = 2 + dx, oy = 3 + dy;

    for (let j = 0; j < feather.length; j++) {
      const row = feather[j];
      const shift = j < 7 ? (sway > 0.45 ? 1 : sway < -0.45 ? -1 : 0) : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          const px = ox + i + shift;
          const py = oy + j;
          if (px >= 1 && px <= 20 && py >= 1 && py <= 20) dot(px, py, row[i]);
        }
      }
    }

    // 先端から浮いて消える金の火の粉
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      if (k < 24) {
        const p = k / 24;
        const ex = 14 + i * 2 + Math.round(Math.sin(p * 5 + i) * 1.1);
        const ey = 6 - Math.round(p * 4.2);
        if (ex >= 1 && ex <= 20 && ey >= 1 && ey <= 20) {
          dot(ex, ey, p < 0.35 ? "c" : p < 0.7 ? "g" : "o");
        }
      }
    }

    if (t >= 6 && t < 16) {
      const px = Math.min(19, ox + 12), py = oy + 3;
      dot(px, py, "w");
      if (t >= 9 && t < 13) {
        dot(px - 1, py, "c");
        dot(px + 1, py, "c");
        dot(px, py - 1, "c");
      }
    }
    return canvas;
  };
})();
return phoenixfeather_8bit;
},
function(){
const mithrilore_8bit = (() => {
  // ミスリル鉱石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#242333", d: "#38384f", m: "#545673", g: "#7a7d9c", l: "#a6abc4",
    s: "#788eb7", b: "#b1cde8", c: "#e2f2ff", w: "#fffefb"
  };

  const rock = [
    ".....lgggmmm.....",
    "...llggccbbmmd...",
    "..llggcwcbbsmmd..",
    ".llgcbscbbbsmmmd.",
    ".lgcwcbmmmmmmmmd.",
    "lgccbsmmddmmmccmd",
    "lgggmmddmdmmcwcbd",
    "gmmdmmmdmdmmcbbbd",
    "gmddmllmdmdmmbskd",
    "dmmdldmdmmmmmddkd",
    "dmdmccbmdcbbsdkkd",
    ".ddcwcbdmcwcskkd.",
    ".ddmcbdddmbsdkkd.",
    "..dddddmdmdkkkd..",
    "...dddmdkkkkkd...",
    ".....dkkkkkd....."
  ];

  const glintPts = [
    [5, 4], [8, 2], [6, 11], [13, 6], [11, 11]
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 3;
    const sheenPos = 1 + ((t * 0.42) % 18);

    for (let j = 0; j < rock.length; j++) {
      const row = rock[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if ((ch === "b" || ch === "c" || ch === "s") && Math.abs((i + j * 0.25) - sheenPos) < 1.1) {
          ch = "w";
        }
        dot(ox + i, oy + j, ch);
      }
    }

    // 露出した鉱脈が左から右へ順にきらりと光る
    glintPts.forEach(([sx, sy], i) => {
      const k = (t - i * 9 + 48) % 48;
      if (k < 9) {
        dot(ox + sx, oy + sy, "w");
        if (k >= 2 && k <= 6) {
          dot(ox + sx - 1, oy + sy, "c");
          dot(ox + sx + 1, oy + sy, "c");
          dot(ox + sx, oy + sy - 1, "c");
          dot(ox + sx, oy + sy + 1, "c");
        }
      }
    });
    return canvas;
  };
})();
return mithrilore_8bit;
},
function(){
const orichalcum_8bit = (() => {
  // オリハルコン塊　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4f2419", q: "#7a3b22", u: "#a85a2d", r: "#bd1734",
    o: "#d97a12", j: "#f5761a", f: "#f79f2a", h: "#ffaa2e",
    g: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb",
    p: "#ffa8c4", P: "#ffe0eb", n: "#99f4ff", t: "#38dcf5"
  };

  // ゴツゴツした多角形の黄金鉱塊
  const ore = [
    "......ycnp.......",
    "....ycgggpnn.....",
    "...cgggggppnhh...",
    "..ygggggggghhhr..",
    ".fgggggggyyhhPrr.",
    "uffgggggyyohPrrr.",
    "uuffggyyooorrrrr.",
    "uuuoooooooorrrrr.",
    "uuuopppooorrrrr..",
    ".upojjoooqqrrr...",
    ".ufjjjjqqqqtrr...",
    "..jjjjqqqqqtr....",
    "...jjjqqqqqrr....",
    "....qqqqqkkk.....",
    "......kkkk......."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 3;
    const pos = 3 + ((t * 0.55) % 24);

    for (let j = 0; j < ore.length; j++) {
      const row = ore[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let out = ch;
        const d = Math.abs((i + j * 0.65) - pos);
        if (ch !== "k" && d < 1.35) {
          out = d < 0.6 ? "w" : "p";
        }
        dot(ox + i, oy + j, out);
      }
    }

    if (t >= 4 && t < 14) {
      dot(ox + 7, oy + 1, "w");
      if (t >= 6 && t < 12) {
        dot(ox + 6, oy + 1, "P");
        dot(ox + 8, oy + 1, "P");
        dot(ox + 7, oy, "P");
        dot(ox + 7, oy + 2, "P");
      }
    }
    if (t >= 24 && t < 34) {
      dot(ox + 13, oy + 4, "w");
      if (t >= 26 && t < 32) {
        dot(ox + 12, oy + 4, "P");
        dot(ox + 14, oy + 4, "P");
      }
    }
    return canvas;
  };
})();
return orichalcum_8bit;
},
function(){
const magicstone_8bit = (() => {
  // 魔石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#121d4a", p: "#26113d", q: "#4a1d75", v: "#7a2eb8", l: "#ae5beb", m: "#dc9eff",
    d: "#1d3880", B: "#2661bf", b: "#389cf0", n: "#38dcf5", c: "#99f4ff", e: "#e0ffff", w: "#fffefb"
  };

  const gem = [
    "......m......",
    ".....mwv.....",
    "....mmwvv....",
    "...mmmwvvv...",
    "..mmmBwvvvv..",
    ".mmwmBBvvvvr.",
    "mwdBBBBvvvvpp",
    "ddBbbbbvvvppp",
    "ddBbnbbvqqppp",
    "ddBbbbbvvqppp",
    "ddBBBBbvqqppp",
    "ddkBBBBqqqppp",
    ".dkkBBqqqppp.",
    "..dkkBqqppp..",
    "...dkkqqpp...",
    "....dkqpp....",
    ".....dqp.....",
    "......p......"
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 4, oy = 2;

    for (let j = 0; j < gem.length; j++) {
      const row = gem[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(ox + i, oy + j, ch === "r" ? "q" : ch);
      }
    }

    // 内側から呼吸のように明滅する淡い水色の魔力光
    const g = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const rx = 2.1 + g * 1.1;
    const ry = 2.8 + g * 1.2;
    for (let j = -4; j <= 4; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d <= 0.9) {
          const c = d < 0.22 ? "w" : d < 0.45 ? "e" : d < 0.72 ? "c" : "n";
          dot(ox + 6 + i, oy + 8 + j, c);
        }
      }
    }

    // 上部の角がきらりと光る
    if (t >= 8 && t < 20) {
      dot(ox + 6, oy + 1, "w");
      if (t >= 11 && t < 17) {
        dot(ox + 5, oy + 1, "e");
        dot(ox + 7, oy + 1, "e");
        dot(ox + 6, oy, "e");
        dot(ox + 6, oy + 2, "e");
      }
    }
    if (t >= 28 && t < 38) dot(ox + 2, oy + 5, "e");
    return canvas;
  };
})();
return magicstone_8bit;
},
function(){
const starfragment_8bit = (() => {
  // 星のかけら　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#ad531d", o: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb"
  };

  const star = [
    ".......g.......",
    "......gwc......",
    "......cwc......",
    ".....gwwcg.....",
    ".....cwwcc.....",
    ".gcccwwwwcgg...",
    "gyywwwwwwccygg.",
    ".gyywwwwccyfou.",
    "..ggyywwwyyoo..",
    "...gywwwwwyo...",
    "...gyywwyyoo...",
    "..gyyggoogyoo..",
    "..gyyo...oooo..",
    ".gfyo.....oou..",
    ".ffo.......uu.."
  ];

  const tips = [[7, 1], [1, 6], [2, 13], [12, 13]];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.1);
    const ox = 3, oy = 3 + dy;
    const pos = 2 + ((t * 0.55) % 24);

    for (let j = 0; j < star.length; j++) {
      const row = star[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const d = Math.abs((i + j * 0.7) - pos);
        dot(ox + i, oy + j, d < 0.85 ? "w" : ch);
      }
    }

    // 星先の順次きらめき
    tips.forEach(([tx, ty], i) => {
      const k = (t - i * 11 + 48) % 48;
      if (k < 9) {
        dot(ox + tx, oy + ty, "w");
        if (k >= 2 && k <= 6) {
          if (ox + tx - 1 >= 1) dot(ox + tx - 1, oy + ty, "c");
          if (ox + tx + 1 <= 20) dot(ox + tx + 1, oy + ty, "c");
          if (oy + ty - 1 >= 1) dot(ox + tx, oy + ty - 1, "c");
          if (oy + ty + 1 <= 20) dot(ox + tx, oy + ty + 1, "c");
        }
      }
    });
    return canvas;
  };
})();
return starfragment_8bit;
},
function(){
const magicdust_8bit = (() => {
  // 魔法の粉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#8a234c", p: "#f2729a", P: "#ffa8c4", b: "#ffe0eb",
    t: "#0f7291", n: "#38dcf5", c: "#99f4ff", e: "#e0ffff", w: "#fffefb"
  };

  const mound = [
    "........P.......",
    ".......Pce......",
    "......Pbwnt.....",
    ".....pPbcnct....",
    "....pPebPnpnt...",
    "...pPcnPebpctt..",
    "..dpPbpcPecnttd.",
    "..pPcpPbnPcnpnt.",
    ".dpPbcpbPecnbtt.",
    ".dpnPebpcPbnpntd",
    "dpPbPcnPebPcpttd",
    "dpPbnPbncPbnttdd",
    ".ddpPtpnttnttdd."
  ];

  const tw = [
    [5, 8, "w"], [10, 7, "e"], [7, 10, "b"],
    [12, 10, "w"], [3, 10, "b"], [8, 4, "e"]
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 7;

    for (let j = 0; j < mound.length; j++) {
      const row = mound[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 表面の光の粒が次々と瞬く
    tw.forEach(([sx, sy, c], i) => {
      const k = (t + i * 8) % 48;
      if (k < 8) {
        dot(ox + sx, oy + sy, k >= 2 && k <= 5 ? "w" : c);
      }
    });

    // 頂点から立ち昇って消える光の粉
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      if (k < 28) {
        const p = k / 28;
        const mx = 11 + Math.round(Math.sin(p * 6 + i * 2) * (1.2 + p * 1.4));
        const my = 6 - Math.round(p * 4.5);
        if (my >= 1 && my <= 20) {
          dot(mx, my, i % 2 === 0 ? (p < 0.5 ? "b" : "P") : (p < 0.5 ? "e" : "c"));
        }
      }
    }
    return canvas;
  };
})();
return magicdust_8bit;
},
function(){
const ethercrystal_8bit = (() => {
  // エーテル結晶　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#0a435c", d: "#0f7291", m: "#18a9c9", n: "#38dcf5", c: "#99f4ff", e: "#e0ffff", w: "#fffefb"
  };

  const cluster = [
    "........w........",
    ".......ewm.......",
    "......cewmd......",
    "......cewmd......",
    "......cewmd......",
    "..w...cewmd...w..",
    ".ewd..cnwmd..ewd.",
    "cewmd.cnwmd.cewmd",
    "cewmd.cnwmd.cewmd",
    "cnwmd.cnwmd.cnwmd",
    ".cnmd.cnwmd.cnmd.",
    ".cnmd.cnwmd.cnmd.",
    "..cnd.cnwmd.cnd..",
    "..cmd.cnwmd.cmd..",
    "..cmk.cmnmd.cmd..",
    "...ckd.mmk.dkk...",
    "....kk.dkd.kk...."
  ];

  // 中央柱・左柱・右柱の光の走り上げ判定
  function pillarOf(i) {
    if (i >= 6 && i <= 10) return 0;
    if (i <= 4) return 1;
    if (i >= 12) return 2;
    return -1;
  }

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 2, oy = 2;

    const bandY = (start) => {
      const k = t - start;
      return k >= 0 && k < 18 ? 15 - k * 0.9 : -99;
    };
    const yc = bandY(2), ys = bandY(16);

    for (let j = 0; j < cluster.length; j++) {
      const row = cluster[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        const p = pillarOf(i);
        const by = p === 0 ? yc : ys;
        if (Math.abs(j - by) <= 1.2 && ch !== "k") {
          ch = Math.abs(j - by) < 0.6 ? "w" : "e";
        }
        dot(ox + i, oy + j, ch);
      }
    }

    if (t >= 16 && t < 24) {
      dot(ox + 8, oy, "w");
      if (t >= 18 && t < 22) {
        dot(ox + 7, oy, "e"); dot(ox + 9, oy, "e");
        dot(ox + 8, oy - 1, "e");
      }
    }
    if (t >= 28 && t < 36) {
      dot(ox + 2, oy + 5, "w");
      dot(ox + 14, oy + 5, "w");
    }
    return canvas;
  };
})();
return ethercrystal_8bit;
},
function(){
const darkcrystal_8bit = (() => {
  // 闇の結晶　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#141021", b: "#241c38", d: "#3b2e59", m: "#594582", s: "#886eb8",
    q: "#4a1d75", v: "#7a2eb8", l: "#ae5beb", c: "#dc9eff", e: "#f5dcff", w: "#fffefb"
  };

  const crystal = [
    ".......m.......",
    "......smd......",
    ".....smmdd.....",
    "....smmmddd....",
    "...smmmmdddd...",
    "..bmmmmddddd...",
    ".bddmmdqddvbb..",
    ".dmmbbqqqqqbbb.",
    "smbbbbbvvqbbbb.",
    "sddbbbvvvvbbbbk",
    ".ddbbbvccvbbbbk",
    ".ddbbbvvvvbbbkk",
    "..dbbbvvvbbbkk.",
    "..dbbbbbbbbkkk.",
    "...kbbbbbbkkk..",
    "....kbbbbkkk...",
    ".....kbbkkk...."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 2;
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);

    for (let j = 0; j < crystal.length; j++) {
      const row = crystal[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // ゆっくり脈打つ紫の芯光
    const rx = 1.6 + glow * 1.1;
    const ry = 2.1 + glow * 1.3;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d <= 0.92) {
          dot(ox + 7 + i, oy + 9 + j, d < 0.25 ? "e" : d < 0.5 ? "c" : d < 0.75 ? "l" : "v");
        }
      }
    }

    // 黒結晶の縁に移る淡い紫の照り
    if (glow > 0.45) {
      dot(ox + 4, oy + 4, "c");
      dot(ox + 0, oy + 8, "c");
      dot(ox + 13, oy + 8, "l");
      dot(ox + 10, oy + 6, "l");
    }
    if (glow > 0.82) dot(ox + 7, oy + 9, "w");
    return canvas;
  };
})();
return darkcrystal_8bit;
},
function(){
const holybranch_8bit = (() => {
  // 聖なる枝　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#5b668c", s: "#8996ba", b: "#c3cde6", a: "#e6ecf7", w: "#fffefb",
    o: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0"
  };

  const branch = [
    "...........ycgg..",
    "..........yccggf.",
    "..........ygyggo.",
    "..gg.......ygy...",
    ".gyyg......s.gyyg",
    "..ggw.....wbyyygo",
    "...bw....wb.fggoo",
    "...bs...wbs..oo..",
    "....bw.wbs.......",
    "....bswbs........",
    ".....wbs.........",
    "....wbs..........",
    "...wbs...........",
    "..wbs............",
    ".wbs.............",
    "wbs..............",
    "bm..............."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const ox = 2, oy = 3;

    for (let j = 0; j < branch.length; j++) {
      const row = branch[j];
      // 根元を軸に枝先が優しくしなる
      const flex = j < 6 ? (sway > 0.4 ? 1 : sway < -0.4 ? -1 : 0) : 0;
      const flexY = j < 5 && sway > 0.55 ? -1 : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          const px = ox + i + flex;
          const py = oy + j + flexY;
          if (px >= 1 && px <= 20 && py >= 1 && py <= 20) dot(px, py, row[i]);
        }
      }
    }

    const lf = sway > 0.4 ? 1 : sway < -0.4 ? -1 : 0;
    const ly = sway > 0.55 ? -1 : 0;
    if (t >= 2 && t < 16) {
      const sx = ox + 12 + lf, sy = oy + 1 + ly;
      dot(sx, sy, "w");
      if (t >= 5 && t < 12 && sy - 1 >= 1) dot(sx, sy - 1, "c");
    }
    if (t >= 18 && t < 32) {
      const sx = ox + 15 + lf, sy = oy + 5 + ly;
      if (sx <= 20) dot(sx, sy, "w");
    }
    if (t >= 30 && t < 44) {
      const sx = ox + 2 + lf, sy = oy + 4 + ly;
      if (sx >= 1) dot(sx, sy, "w");
    }
    return canvas;
  };
})();
return holybranch_8bit;
}
]);
