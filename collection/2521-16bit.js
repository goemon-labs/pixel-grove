window.pixelBatch("2521-16bit",[
function(){
const steelchakram_16bit = (() => {
  // 鋼のチャクラム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    K: "#201729", S: "#788eb7", W: "#fffefb", b: "#2c62bd",
    c: "#4498eb", e: "#7fd4ff", z: "#182147"
  };

  const ring = { x: 6, y: 8, rows: [
    "...........................KKKKK.....................",
    ".....................KKKKKKWWWWWKKKKK................",
    "..................KKKWWWWWWWWWWWWWWWWKKK.............",
    "................KKWWWWWWWWWWWWWWWWWWWWWWKK...........",
    "..............KKWWWWWWWCCCCCCCCCCCCWWWWWWWKK.........",
    ".............KWWWWWCCCCCCCCCCCCCCCCCCCWWWWWWK........",
    "...........KKWWWWCCCCCCCCSSSSSSSCCCCCAAAWWWWWK.......",
    "..........KWWWWCCCCCCSSSSSSSSSSSSSSSAAAAAAWWWWK......",
    ".........KWWWWCCCCCSSSSSSSDDDDDSSSSSSBAAAAAWWWWK.....",
    "........KWWWCCCCCSSSSSDDDDDDDDDDDDDSBBBBAAAAWWWCK....",
    ".......KWWWCCCCSSSSDDDDKKKKKKKKKKKDDDBBBBAAAAWCCCK...",
    "......KWWWCCCCSSSDDDKKK...........KKDDDBBBAAAACCCK...",
    ".....KWWWCCCCSSSDDKK................KKDDBBBAAAACCCK..",
    "....KWWWCCCCSSSDDK....................KDDBBBAAAACCCK.",
    "...KWWWCCCCSSSDDK......................KDDBBBAASCCCK.",
    "...KWWWCCCSSSDDK........................KDDBBASSSCCK.",
    "..KWWWCCCSSSDDK.........................KDDBBBSSSCCCK",
    "..KWWWCCCSSDDK...........................KDDBBSSSCCCK",
    ".KWWWCCCSSDDK............................KDDBBBSSSCCK",
    ".KWWWCCCSSDDK.............................KDBBBSSSCCK",
    ".KWWCCCSSDDK..............................KDDBBSSSCCK",
    "KWWWCCCSSDDK..............................KDDBBSSSCCK",
    "KWWWCCSSSDK...............................KDDBBSSSCCK",
    "KWWCCCSSSDK...............................KDDBBSSSCCK",
    "KWWCCCSSDDK...............................KDDBBSSSCCK",
    "KWWCCCSSDDK...............................KDBBBSSSCCK",
    "KWWCCCSSDDK...............................KDBBBSSCCCK",
    "KWWCCCSSDDK..............................KDDBBSSSCCCK",
    "KWWCCCSSDDK..............................KDDBBSSSCCK.",
    "KWWCCCSSSDK.............................KDDBBSSSCCCK.",
    "KWWCCCSSSDDK............................KDDBBSSSCCCK.",
    "KWWWCCCSSDDK...........................KDDBBSSSCCCK..",
    "KWWWCCCSSSDDK.........................KDDBBBSSSCCCK..",
    ".KWWCCCCSSDDK........................KDDBBBSSSCCCK...",
    ".KWWWCCCSSSDDK......................KDDBBBSSSSCCCK...",
    ".KWWWCCCASBBDDK.K..................KDDBBBSSSSCCCK....",
    "..KWWWCAAABBBDDKbKK..............KKDDBBBSSSSCCCK.....",
    "...KWWWAAAABBBDDzbbKKKKKKKKKK.KKKDDDBBBSSSSCCCK......",
    "...KWWWWAAAABBBzbbbzbbbzbbzbbKDDDDBBBBSSSSCCCK.......",
    "....KWWWWAAAABzzcbbzbbzzbbzbbzDBBBBBSSSSSCCCK........",
    ".....KWWWWAAAzzccczzbbzbbbzbbzBBBBSSSSSCCCCK.........",
    "......KWWWWAzzcccczccczccczcczBBSSSSSSCCCCK..........",
    ".......KWWWezzecczzccczccczcczSSSSSSCCCCKK...........",
    "........KWWzzeeeezecczzccczcccSSSSCCCCCK.............",
    ".........KzzeeeezzeeezzeeezeeezCCCCCCKK..............",
    "..........KeeeeezeeeezeeezzeeezCCCCKK................",
    "...........KKKezzeeeezeeezzeeezCKKK..................",
    "..............KKKeeezzeeezzeeeKK.....................",
    ".................KKKKKKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = 0.14 * Math.sin(t * Math.PI / 24);
    tilt(ring, 32, 32, ang);
    // Bright white gleam orbiting sharp outer rim
    const a = t * 2 * Math.PI / 48 - 1.2;
    const gx = Math.round(32 + Math.cos(a) * 23);
    const gy = Math.round(32 + Math.sin(a) * 21);
    if (t % 3 !== 2) shine(gx, gy, t % 8 < 3 ? 2 : 1, "W");
    return canvas;
  };
})();
return steelchakram_16bit;
},
function(){
const woodboomerang_16bit = (() => {
  // 木のブーメラン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", F: "#fffbd0", K: "#201729",
    O: "#d97a12", T: "#f79f2a", W: "#fffefb", Y: "#ffed76",
    f: "#d6995b", n: "#5c3322", t: "#b06e3c", u: "#844b2b"
  };

  const boom = { x: 12, y: 6, rows: [
    "..KKKKKKKK.....................................",
    ".KftffffffKK...................................",
    "KtffftffffffKK.................................",
    "KuutffftffffffK................................",
    "KuuuttffttfffffKK..............................",
    "KnuuuttfftttfffffKK............................",
    "KnnnuuuttfftttWWWWWKK..........................",
    ".KnnnuuutttftWWWWWWWWKK........................",
    ".KnnnnnuuuttCCWWtfYYYYYK.......................",
    "..KnnnnnnuuCCCCtYYYYYYYYKK.....................",
    "...KnnnnnnuCCCtTTYYYYYWWWWKK...................",
    "....KnnnnnnAACtTTTTYWWWWWWWWKK.................",
    ".....KKnnnnAAATTTTTCCWWWWWfffWK................",
    ".......KnnnAAAOOTTCCCCWWttfffffKK..............",
    "........KKnAAAOOOOCCCCCttttffffffKK............",
    "..........KKAAOOOOACCCtutttttffffffK...........",
    "............KAnOOOAAACttuutttttfffffKK.........",
    ".............KKOOOAAAttttuutttttfffYYfKK.......",
    "...............KOOAAAnntttuuutttYYYYYYYYK......",
    "................KKOAAnnntttuuutYYYYYYYYYYKK....",
    "..................KAAnnnnntttuTTTYYYTTTTTTTK...",
    "...................KAAnnnnntttTTTTTTTTTTTTTTK..",
    "....................KKnnnnnnntTTTTnnnnnTTTTTTK.",
    "......................KnnnnnnTTTnnnnnnnnTTTTTTK",
    ".......................KKnnnnTnnnnnnnnuuuTTTTYK",
    ".........................KnnnnnnnnnnnuuuuuTYYYK",
    "..........................KKnnnnnnnuuuuuutYYYYK",
    ".........................KnnnnnnnnuuuuuttttYYYK",
    ".......................KKAAAAAnnuuuuuuttttfYYYK",
    "......................KAAAAAAAAAuuuuttttfffYYYK",
    "....................KKAAAAAAAACCCuutttfffffYYK.",
    "...................KOOOOOOAAACCCCtttffffffYYK..",
    "..................KOOOOOOOOCCCCCCWffffffffYK...",
    "................KKnnnOOOOOTTCCCCWWfffffffKK....",
    "...............KAAAAAnnOTTTTTCWWWWffffffK......",
    ".............KKAAAAAAAAuTTTTTWWWWWffffKK.......",
    "............KnnnnnAAACCCuTTYYWWWWWffKK.........",
    "..........KKnnnnnnuuCCCCfYYYYWWWWffK...........",
    "........KKnnnnnnnuuuuCCCWYYYYWWWfKK............",
    ".......KnnnnnnnuuuuutCWWWfYYYWWKK..............",
    ".....KKnnnnnnnuuuttffWWWWYYYWWK................",
    "....KnnnnnnnuuuttfffftWWfYYYKK.................",
    "...KnnnnnnnuutttffftffWWfYKK...................",
    "..KnnnnnnuutttffftfffWWfKK.....................",
    ".KnnnnnnuuttfffttffffWWK.......................",
    ".KnnnnnutttffttfffffWKK........................",
    "KnnnnutttftttffffffKK..........................",
    "KnnnuttftttffffffKK............................",
    "KnntttttfffffffKK..............................",
    "KutttfffffffffK................................",
    "KtffffffffffKK.................................",
    ".KffffffffKK...................................",
    "..KKKKKKKK....................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -2, y + 1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -2 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -2 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ang = 0.08 * Math.sin(t * Math.PI / 24);
    tilt(boom, 34, 32, ang);
    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const sx = Math.round(18 + Math.sin(k * Math.PI) * 32);
      const sy = Math.round(12 + k * 40);
      dot(sx, sy, "F");
      if (k > 0.4 && k < 0.6) shine(sx, sy, 1, "W");
    }
    return canvas;
  };
})();
return woodboomerang_16bit;
},
function(){
const ironflail_16bit = (() => {
  // 鉄のフレイル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", K: "#201729",
    O: "#d97a12", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", f: "#d6995b", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b", w: "#3a2224"
  };

  const handle = { x: 6, y: 16, rows: [
    "................................KKK....",
    "...............................KDDDK...",
    "..............................KDCCCDK..",
    ".............................KDCCCCSDK.",
    "............................KDCCWCSSSDK",
    "............................KDCCCSSSSDK",
    "............................KDCCSSSSSDK",
    "...........................KffDSSSSSDK.",
    "...........................KfftDSSSDK..",
    "..........................KffttuDDDK...",
    ".........................KffttuuuuK....",
    "........................KfffttuuuK.....",
    "........................KffttuuuK......",
    ".......................KffttuuuK.......",
    "......................KffttuuuuK.......",
    "......................KffttuuuK........",
    ".....................KffttuuuK.........",
    "....................KffttuuuuK.........",
    "...................KfffttuuuK..........",
    "...................KffttuuuK...........",
    "..................KffttuuuK............",
    ".................KffttuuuuK............",
    ".................KffttuuuK.............",
    "................KffttuuuK..............",
    "...............KffttuuuuK..............",
    "..............KffftuuuuK...............",
    "..............KffttuuuK................",
    ".............KffttuuuK.................",
    "............KffttuuuuK.................",
    "............KwfttuuuK..................",
    "...........KuwwnuuuK...................",
    "..........KuuunwwuuK...................",
    ".........KwuunnnwwK....................",
    ".........KuwnnnnnK.....................",
    "........KuuuwwnnK......................",
    ".......KuuunnnwnK......................",
    ".......KwwnnnnnK.......................",
    "......KuuwwnnnK........................",
    ".....KuuunnwwnK........................",
    "....KwwunnnnwK.........................",
    "....KuuwwnnnK..........................",
    "..KKuuunwwnK...........................",
    ".KFFFYGnnnwK...........................",
    "KFFFYGGTnnK............................",
    "KFYYGGTTnK.............................",
    "KYYGGTOOK..............................",
    "KYGGTOOJK..............................",
    "KGTTOOJJK..............................",
    ".KTOJJJK...............................",
    "..KKKKK................................"
  ] };

  const ball = { x: 1, y: 1, rows: [
    ".............K.............",
    "............KWK............",
    "...........KAAAK...........",
    "..........KAAAAAK..........",
    ".....K....KAABAAK....K.....",
    "....KWKK.KKAAAAAKK.KKWK....",
    ".....KBBKDDDAAADDDKCBK.....",
    ".....KCBDDWCCCCCCDDBBK.....",
    "......KDDWWCCCCCAADDK......",
    ".....KDDWWWCCCCAAASDDK.....",
    ".....KDWWWWCCCAAASSSDK.....",
    "....KDDCCCCCCAAASSSSDDK....",
    ".KKKBDDCCCCCAAASSSSBDDCKKK.",
    "KWWBBDDCCCCAAASSSSBBDDBBWWK",
    ".KKKCDDCCCAAASSSSBBBDDBKKK.",
    "....KDDCCAAASSSSBBBBDDK....",
    ".....KDCAAASSSSBBBBBDK.....",
    ".....KDDAASSSSBBBBBDDK.....",
    "......KDDSSSSBBBBBDDK......",
    ".....KBBDDSSBBBBBDDBCK.....",
    ".....KBCKDDDDDDDDDKBBK.....",
    "....KWKK.KKDDDDDKK.KKWK....",
    ".....K.....KBBCK.....K.....",
    "............KBK............",
    "............KWK............",
    "............KWK............",
    ".............K............."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  function drawLink(cx, cy, vertical) {
    if (vertical) {
      for (let dy = -2; dy <= 2; dy++) {
        dot(cx - 2, cy + dy, "K"); dot(cx + 2, cy + dy, "K");
        dot(cx - 1, cy + dy, dy < 0 ? "C" : "S");
        dot(cx + 1, cy + dy, dy < 0 ? "A" : "B");
      }
      dot(cx, cy - 2, "W"); dot(cx, cy + 2, "D");
      dot(cx, cy - 3, "K"); dot(cx, cy + 3, "K");
    } else {
      for (let dx = -2; dx <= 2; dx++) {
        dot(cx + dx, cy - 2, "K"); dot(cx + dx, cy + 2, "K");
        dot(cx + dx, cy - 1, dx < 0 ? "C" : "S");
        dot(cx + dx, cy + 1, dx < 0 ? "A" : "B");
      }
      dot(cx - 2, cy, "W"); dot(cx + 2, cy, "D");
      dot(cx - 3, cy, "K"); dot(cx + 3, cy, "K");
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = Math.sin(t * Math.PI / 24);
    const hAng = -0.07 * lift;
    tilt(handle, 14, 58, hAng);
    // Compute handle tip position after pivot rotation around (14, 58)
    const tx = Math.round(14 + Math.cos(hAng) * (39 - 14) - Math.sin(hAng) * (21 - 58));
    const ty = Math.round(58 + Math.sin(hAng) * (39 - 14) + Math.cos(hAng) * (21 - 58));
    // Chain & ball lag behind handle like a heavy pendulum!
    const swing = 0.24 * Math.sin((t - 8) * Math.PI / 24);
    const chainLen = 20;
    const bx = Math.round(tx + 9 + Math.sin(swing) * chainLen);
    const by = Math.round(ty + 4 + Math.cos(swing) * chainLen);
    // Draw 4 alternating iron chain links cleanly between tip and ball top
    for (let i = 1; i <= 3; i++) {
      const u = i / 4;
      const lx = Math.round(tx + (bx - tx) * u);
      const ly = Math.round(ty + (by - 9 - ty) * u);
      drawLink(lx, ly, i % 2 === 1);
    }
    paint(ball, bx - 14, by - 14);
    if (t >= 18 && t <= 26) shine(bx - 3, by - 3, 2, "W");
    return canvas;
  };
})();
return ironflail_16bit;
},
function(){
const foilrapier_16bit = (() => {
  // 細身のレイピア　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", D: "#35314e", K: "#201729",
    S: "#788eb7", W: "#fffefb", b: "#2c62bd", c: "#4498eb",
    z: "#182147"
  };

  const rapier = { x: 7, y: 7, rows: [
    "..........................................................K.",
    ".........................................................KWK",
    "........................................................KWK.",
    ".......................................................KWK..",
    ".....................................................KKWK...",
    "....................................................KWWK....",
    "...................................................KWWWK....",
    "..................................................KWWWK.....",
    ".................................................KWWWK......",
    "...............................................KKWWWK.......",
    "..............................................KWWCAK........",
    ".............................................KWWCAK.........",
    "............................................KWWCAAK.........",
    "...........................................KWWCAAK..........",
    "..........................................KWWCAAK...........",
    ".........................................KWWCAAK............",
    "........................................KWWCAAK.............",
    ".......................................KWWCAAK..............",
    "......................................KWWCAAK...............",
    ".....................................KWWCAAK................",
    "....................................KWWCAAK.................",
    "...................................KWWCAAK..................",
    "..................................KWWCAAK...................",
    ".................................KWWCAAK....................",
    "................................KWWCAAK.....................",
    "...............................KWWCAAK......................",
    "..............................KWWCAAK.......................",
    ".............................KWWCAAK........................",
    "............................KWWCAAK.........................",
    "...........................KWWCAAK..........................",
    "..........................KWWCAAK...........................",
    ".........................KWWCAAK............................",
    "........................KWWCAAK.............................",
    ".......................KWWCAAK..............................",
    "..............KKKKKKK.KWWCAAK...............................",
    ".............KCCCCCCCKWWCAAK................................",
    "............KWCWWWWWCCWCAAK.................................",
    "...........KSWWWWWWWWCCAAK..................................",
    "..........KSSSWWWDWWDCCCK...................................",
    "...........KSSSWWWWCCCACCK..................................",
    "............KSSSWWCCCAAACK..................................",
    ".............KSSSWWCDAAACK..................................",
    ".............KcSSSWWAAAACK..................................",
    "............KcccSSSWWAAACK..................................",
    "...........KzzcbbSSSWWAACK..................................",
    "..........KcczzbbbSSSWWCCK..................................",
    ".........KzzcbzzbKKSSSWWK...................................",
    "........KcczzbbzK..KSSSSK...................................",
    ".......KzccbzzbK....KSSK....................................",
    "......KcczbbbzK....KCCSK....................................",
    ".....KzccbzbbK.....KCSSK....................................",
    "....KcczbbbzK.....KCCSK.....................................",
    "..KKWccbzbbK....KKCCSSK.....................................",
    ".KWWWWAbbzKKKKKKCCSSSK......................................",
    ".KWWWAACCCCCCCCCSSSSK.......................................",
    "KWWWAAAASSSSSSSSSSKK........................................",
    ".KWAAAAKKKSSSSKKKK..........................................",
    ".KAAAAAK..KKKK..............................................",
    "..KKAKK.....................................................",
    "....K......................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const d = Math.round(2.5 * pulse(t, 6, 12, 16, 28));
    paint(rapier, d, -d);
    if (t >= 10 && t <= 22) {
      shine(64 + d, 9 - d, Math.max(0, 3 - Math.abs(t - 16)), "W");
    }
    return canvas;
  };
})();
return foilrapier_16bit;
},
function(){
const handcrossbow_16bit = (() => {
  // 片手クロスボウ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", E: "#bd1734",
    G: "#ffc523", K: "#201729", O: "#d97a12", P: "#ff7f7d",
    S: "#788eb7", W: "#fffefb", f: "#d6995b", n: "#5c3322",
    t: "#b06e3c", u: "#844b2b"
  };

  const bow = { x: 9, y: 8, rows: [
    ".........................K..............",
    "........................KGK.............",
    ".......................KGGGK............",
    "......................KGGGGGK...........",
    ".......................KGGGACK..........",
    "........................KGBACCK.........",
    ".........................KBBACCK........",
    "..........................KBBACCK.......",
    "..........................KBBBACCK......",
    "...........................KBBBACCK.....",
    "............................KBBACCK.....",
    ".............................KBBACCK....",
    ".............................KBBAACK....",
    "..............................KBBACCK...",
    "..............................KBBAACK...",
    "...............................KBBACCK..",
    "...............................KBBAACK..",
    ".............KKKKKKKKKKKKKKKKKKKBBBACKK.",
    "............KSSSSSSSSSSSSSSSSSSSSBBACCSK",
    "............KSSSSSSSSSSSSSSSSSSSSBBACCSK",
    "...........KfffffffffffffffffffffBBACCK.",
    "..........KttttttttttttttttttttttBBAACK.",
    ".........KtttttttttttttttttttttttBBACCK.",
    "........KttttttttttttttttttttttttBBACCK.",
    ".......KnnnnnnnnnnnnnnnnnnnnnnnnnBBACCK.",
    "......KunnnnnnnnnnnnnnnnnnnnnnnnnBBACCK.",
    "......KunnnnnnnKKKKKKKKKKKKKKKKKKBBACCK.",
    "......KunnnnnnGK....K..........KBBBACK..",
    ".....KuunnnnnnnGK..KOK.........KBBACCK..",
    ".....KuunnnnnnnGKKKOK..........KBBACCK..",
    "....KuuunnnnnnKKGOOK..........KBBAACK...",
    "....KuuunnnnnnKKOKK...........KBBACCK...",
    "....KuuunnnnnnK.K............KBBAACK....",
    "...KuuuunnnnnnK..............KBBACCK....",
    "...KuuuunnnnnK..............KBBACCK.....",
    "..KuuuuunnnnnK.............KBBBACCK.....",
    "..KuuuuunnnnnK............KBBBACCK......",
    "..KuuuuunnnnnK............KBBACCK.......",
    ".KuuuuuunnnnK............KBBACCK........",
    ".KuuuuuunnnnK...........KGBACCK.........",
    "KuuuuuuunnnnK..........KGGGCCK..........",
    ".KKKKKKKKKKK..........KGGGGGK...........",
    ".......................KGGGK............",
    "........................KGK.............",
    ".........................K.............."
  ] };

  const bolt = { x: 20, y: 22, rows: [
    ".KK..........................KKK.......",
    "KPPKK.......................KWWWKK.....",
    "KPPPPKK.....................KWWWWWKK...",
    ".KPPPPPKKKKKKKKKKKKKKKKKKKKKKWWWWWWWKK.",
    ".KEEEEEffffffffffffffffffffffAAAAAAAAAK",
    ".KEEEEEuuuuuuuuuuuuuuuuuuuuuuAAAAAAAKK.",
    ".KEEEEEKKKKKKKKKKKKKKKKKKKKKKAAAAAKK...",
    "KEEEEKK.....................KAAAKK.....",
    "KEEKK........................KKK.......",
    ".KK...................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + 3, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 3 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 3 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  function drawString(pull) {
    const midX = 24 - pull;
    for (let y = 12; y <= 48; y++) {
      const u = Math.abs(y - 30) / 18;
      const sx = Math.round(midX + u * (34 - midX));
      dot(sx + 0, y, "K");
      dot(sx + 1, y, "C");
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pull = Math.round(3.0 * pulse(t, 4, 18, 26, 40));
    drawString(pull);
    paint(bow);
    paint(bolt, -pull, 0);
    if (t >= 18 && t <= 28) {
      shine(57 - pull, 26, Math.max(0, 2 - Math.abs(t - 23)), "W");
    }
    return canvas;
  };
})();
return handcrossbow_16bit;
},
function(){
const compositebow_16bit = (() => {
  // 合成弓　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", E: "#bd1734", F: "#fffbd0", G: "#ffc523",
    K: "#201729", M: "#7a1536", O: "#d97a12", P: "#ff7f7d",
    R: "#f33743", S: "#788eb7", W: "#fffefb", Y: "#ffed76",
    d: "#2c2938", g: "#413e52", s: "#86869e"
  };

  const bow = { x: 18, y: 4, rows: [
    "....KK...........................",
    "...KOOK..........................",
    "..KOOGGK.........................",
    ".KOOFFFFK........................",
    ".KGFFFFK.........................",
    "KOGFFFKK.........................",
    "KOGGFFFFKK.......................",
    "KOOGGFssssKK.....................",
    "KOOOGggsssssKK...................",
    ".KOOOdgggsssssKK.................",
    "..KOOdddgggsssssK................",
    "...KKdddddgggssssKK..............",
    ".....KddddddgggssFFKK............",
    "......KKddddddgGGFFFFK...........",
    "........KKdddddOGGgsssK..........",
    "..........KKdddOOgggsssKK........",
    "............KKdOOdgggssssK.......",
    "..............KOOdddgggsssK......",
    "...............KKddddgggsssK.....",
    ".................KdddddggFFsK....",
    "..................KddddOGGFFFK...",
    "...................KdddOOGRPFK...",
    "....................KddOORRMMPK..",
    ".....................KdOEMMMMMMK.",
    "......................KOMMERRPPK.",
    ".......................KMEERRPPPK",
    ".......................KEEMMMMMPK",
    ".......................KEMEERRPMK",
    ".......................KEEEERRPPK",
    "........................KEMMMRPPK",
    ".......................KEMMEMMMPK",
    ".......................KMEOORRMPK",
    ".......................KOOOOGFPMK",
    ".......................KOddOGFPMK",
    "......................KddddgGFPK.",
    ".....................KddddggsFMK.",
    "....................KddddggssFK..",
    "...................KddddgggssK...",
    "..................KddddgggsssK...",
    ".................KOOOdgggsssK....",
    "...............KKOOOOGggsssK.....",
    "..............KddddOGGFsssK......",
    "............KKddddggGFFssK.......",
    "..........KKdddddgggFFFKK........",
    "........KKdddddgggssFFK..........",
    "......KKddddddgggsssFK...........",
    ".....KddddddgggssssKK............",
    "...KKOOOOdgggssssKK..............",
    "..KOOOOOGGgsssssK................",
    ".KOOGGGGFFssssKK.................",
    "KOOGGFFFFFssKK...................",
    "KOOFFFFFFsKK.....................",
    "KOGFFFFFKK.......................",
    "KOOGFFKK.........................",
    ".KOGGFFK.........................",
    ".KOOOGFFK........................",
    "..KOOOGK.........................",
    "...KOOK..........................",
    "....KK..........................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + 1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  function drawBowstring(pull) {
    const tipX = 23, topY = 8, botY = 58;
    const midX = 23 - pull, midY = 33;
    for (let y = topY; y <= botY; y++) {
      const frac = Math.abs(y - midY) / 25;
      const sx = Math.round(midX + frac * (tipX - midX));
      dot(sx - 1, y, "B");
      dot(sx, y, "W");
      dot(sx + 1, y, "S");
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pull = Math.round(6.0 * pulse(t, 4, 18, 26, 42));
    drawBowstring(pull);
    paint(bow);
    if (t >= 10 && t <= 26) shine(24, 9, Math.max(0, 2 - Math.abs(t - 18)), "F");
    if (t >= 20 && t <= 36) shine(24, 57, Math.max(0, 2 - Math.abs(t - 28)), "F");
    if (t >= 4 && t <= 24) shine(44, 24, 1, "Y");
    return canvas;
  };
})();
return compositebow_16bit;
},
function(){
const magestaff_16bit = (() => {
  // 魔導士の杖　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", K: "#201729",
    O: "#d97a12", T: "#f79f2a", W: "#fffefb", Y: "#ffed76",
    a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff",
    f: "#d6995b", i: "#ccf3ff", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b"
  };

  const staff = { x: 5, y: 8, rows: [
    "......................................KK........K...........",
    ".....................................KFFK......KeK..........",
    "....................................KFFGGK....KeeeK.........",
    "..................................KKFGGGK....KieeebK........",
    ".................................KFFGGGK....KiieeebbK.......",
    ".................................KFGGGK....KiiieeebbK.......",
    "................................KFGGGK.....KiiWeeebbbK......",
    "................................KFGGK.....KiiWieeebbbbK.....",
    "...............................KFFGGK....KiiiiiabbbbbbbK....",
    "................................KFGGK...KcccccccbbbbbbbbK...",
    "................................KFGGGK.KccccccccaaaaaaaaK...",
    "................................KFFGGGKKKcccccccaaaaaaaK....",
    ".................................KFFGGGGKKccccccaaaaaaK.....",
    "..................................KFFGGGGYOcccccaaaaaK......",
    "...................................KFFFGGOOOccccaaaaK.......",
    "....................................KFFFGOOOOcccaaaK........",
    "....................................KYYFFFOOOOccaaK.........",
    "...................................KYYYYFFOOOYKcaK..........",
    "..................................KYYYYGGGOOYYKKK........K..",
    "..................................KYYYGGGOOOOYYK........KYK.",
    "..................................KfYGGGOOOOOOYYK......KYOOK",
    ".................................KfftGGOOOOKOOYYK.....KYYOOK",
    "................................KffttuOOOOKKOOOYYK...KYYOOK.",
    "...............................KffttunnOOK..KOOOYYKKKYYOOK..",
    "..............................KffttunnKKK....KOOOYYYYYOOK...",
    ".............................KffttunnK........KOOOYYYOOOK...",
    "............................KffttunnK..........KOOOOOOKK....",
    "...........................KffffunnK............KKKOKK......",
    "..........................KffffunnK................K........",
    ".........................KffffunnK..........................",
    "........................KffttunnK...........................",
    ".......................KffttunnK............................",
    "......................KffttunnK.............................",
    ".....................KffttunnK..............................",
    "....................KffttunnK...............................",
    "...................KffttunnK................................",
    "..................KffttunnK.................................",
    ".................KffttunnK..................................",
    "................KffffunnK...................................",
    "...............KffffunnK....................................",
    "..............KffffunnK.....................................",
    ".............KffttunnK......................................",
    "............KffttunnK.......................................",
    "...........KffttunnK........................................",
    "..........KffttunnK.........................................",
    ".........KffttunnK..........................................",
    "........KffttunnK...........................................",
    ".......KffttunnK............................................",
    "......KffttunnK.............................................",
    ".....KffffunnK..............................................",
    "....KffffunnK...............................................",
    "..KKFfffunnK................................................",
    ".KFFYGGunnK.................................................",
    ".KFYGGTnnK..................................................",
    "KFYGGTOJK...................................................",
    ".KGGTOJK....................................................",
    ".KTTOJJK....................................................",
    "..KKJKK.....................................................",
    "....K......................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(staff);
    // Blue crystal pulse glow
    const gp = pulse(t, 4, 16, 22, 36);
    if (gp > 0.3) {
      dot(53, 18, gp > 0.7 ? "W" : "i");
      dot(52, 17, "W");
      dot(54, 17, "e");
      dot(53, 19, "c");
      if (gp > 0.65) shine(53, 18, 2, "i");
    }
    // Single floating light mote rising near crystal and fading out
    if (t >= 12 && t <= 36) {
      const k = (t - 12) / 24;
      const mx = Math.round(45 + Math.sin(k * 4) * 2);
      const my = Math.round(14 - k * 8);
      if (k < 0.75) dot(mx, my, k > 0.4 ? "i" : "e");
      if (k > 0.25 && k < 0.55) shine(mx, my, 1, "W");
    }
    return canvas;
  };
})();
return magestaff_16bit;
},
function(){
const magicwand_16bit = (() => {
  // 魔法のワンド　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", K: "#201729",
    O: "#d97a12", T: "#f79f2a", W: "#fffefb", Y: "#ffed76",
    d: "#2c2938", g: "#413e52", k: "#ff52a8", m: "#5f5d74",
    y: "#ffa6d4"
  };

  const wand = { x: 9, y: 5, rows: [
    ".........................................K..........",
    "........................................KFK.........",
    "........................................KFK.........",
    ".......................................KFFYK........",
    ".......................................KFYYK........",
    ".......................................KYYYK........",
    "......................................KYYYYGK.......",
    "................................KKKKKKKYYYGGKKKKKKK.",
    "...............................KFFFFYYYYGGGGGGTTTTOK",
    "................................KFFYYYYGWGGGGTTTTOK.",
    ".................................KYYYYGGGFGTTTTTOK..",
    "..................................KYYGGGGGTTTTTOK...",
    "...................................KKGGGGTTTTTKK....",
    "..................................KFKGGGTTTTTOK.....",
    ".................................KFFFGGTTTTOOOK.....",
    "................................KFFFGGTTTTOOOOJK....",
    "...............................KFFFFGTTTTKOOOJJK....",
    "..............................KFFFFGTTTGK.KKJJJK....",
    "..............................KFFFGGTTGK....KJJK....",
    ".............................KFFFGGTGGK......KKJK...",
    "............................KmmFGGGGGK.........K....",
    "...........................KmmggGGGGK...............",
    "..........................KmmggddGKK................",
    ".........................KmmggdddK..................",
    "........................KmmggdddK...................",
    ".......................KmmggdddK....................",
    "......................KmmggdddK.....................",
    ".....................KmmggdddK......................",
    "....................KmmggdddK.......................",
    "...................KmmggdddK........................",
    "..................KmmggdddK.........................",
    ".................KmmggdddK..........................",
    "................KmmggdddK...........................",
    "...............KmmggdddK............................",
    "..............KmmggdddK.............................",
    ".............KmmggdddK..............................",
    "............KmmggdddK...............................",
    "...........KmmggdddK................................",
    "..........KmmggdddK.................................",
    ".........KmmggdddK..................................",
    "........KmmggdddK...................................",
    ".......KmmggdddK....................................",
    "......KmmggdddK.....................................",
    ".....KmmggdddK......................................",
    "....KmmggdddK.......................................",
    "...KmmggdddK........................................",
    "..KmmggdddK.........................................",
    ".KFYYgdddK..........................................",
    "KFYGGTddK...........................................",
    "KYGGTOdK............................................",
    "KGGTOJK.............................................",
    ".KTOJK..............................................",
    "..KKK..............................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -2, y + 2, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -2 + dx, oy = 2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -2 + dx, oy = 2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const ang = 0.06 * Math.sin(t * Math.PI / 22);
    tilt(wand, 20, 46, ang);
    // Soft pale pink opaque magic sparkle aura around star tip (visible at f0!)
    const p = 0.5 + 0.5 * Math.cos(t * 2 * Math.PI / 44);
    const col = p > 0.65 ? "y" : "k";
    shine(37, 13, p > 0.6 ? 2 : 1, col);
    dot(59, 12, p > 0.4 ? "y" : "k");
    dot(58, 24, col);
    if (p > 0.5) shine(50, 16, p > 0.8 ? 2 : 1, "W");
    return canvas;
  };
})();
return magicwand_16bit;
},
function(){
const grimoire_16bit = (() => {
  // 魔法書　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", J: "#ad531d",
    K: "#201729", M: "#7a1536", O: "#d97a12", R: "#f33743",
    W: "#fffefb", Y: "#ffed76"
  };

  const book = { x: 10, y: 7, rows: [
    "................................KKKKKKKKK.......",
    ".............................KKKFFFFFFFFGK......",
    "........................KKKKKRRRRFFFFFFGGK......",
    "..................KKKKKKRRRRRRRRRFFFFFGGGK......",
    "............KKKKKKRRRRRRRRRRRRRRRFFFFGGGGK......",
    ".......KKKKKFFFFFRRRRRRRRRRRRROOOOORGGGGGK......",
    "......KFFFFFFFFFFRRRRRRRROOOOORRRRRRRGGGGK......",
    "......KKFFFFFFFFFEEOOOOOOEEEEEEEEEEEMGGGGK......",
    ".....KMMFFFFFFFFFOOEEEEEEEEEEEEEEEEMMGGGGYK.....",
    "...KKEMMFFFFOOEEEEEEEEEEEEEEEEEEEEMMMJMMMOYK....",
    ".KKEEEMMFFFFFEEEEEEEEEEEEEEEEEEEEMMMMMJMMYOYK...",
    "KEEEEEMMFFFFFEEEEEEEEEEEEEEEEEEEMMMMMMJMMMYOYK..",
    ".KEEEEMMFFFFFEEEEEEEEEGGGGGGGGGMMMMMMMJMMMOYOK..",
    ".KEEEEMMFFFFFEEEEEEEGGEEEEYEEEMGGMMMMMJMMMYOYK..",
    ".KEEEEMMFFFFFEEEEEEGGEEEEYEYEMMMGGMMMMJMMMOYOK..",
    ".KEEEEMMMRRROEEEEEGEEEEEYYYYYMMMMMGMMMJMMMYOYK..",
    ".KEEEEMMMRRROEEEEEGEEEYYYEEMYYYMMMGMMMJMMMOYOK..",
    ".KGGGGGGGRRROEEEEGEEEYYEYEMMYMYYMMMGMMJMMMYOYK..",
    ".KGGGGGGGRRROEEEGGEEYYEYEMMMMYMYYMMGGMJMMMOYOK..",
    ".KEEEEMMMRRROEEEGEEEYEEYMMMMMYMMYMMMGMJMMMYOYKK.",
    "..KEEEMMMRRROEEEGEEYEEYMMMMMMMYMMYMMGMJYYYYYYYYK",
    "..KEEEMMMRRROEEEGEEYEEYMMMFMMMYMMYMMGMMYYYYYYYYK",
    "..KEEEMMMRRREOEEGEEYEYMMMFFFMMMYMYMMGMMYYYFYYYYK",
    "..KEEEMMMMRREOEEGEEYMYMMFFFFFMMYMYMMMGMOOOOOOOOK",
    "..KEEEMMMMRREOEEGEEYYMMMMFFFMMMMYYMMGMMOOOOOOOOK",
    "..KEEEMMMMRREOEEGEMYYMMMMMFMMMMMYYMMGMMOOOOOOOOK",
    "..KEEEMMMMRREOEEGMMYMMMMMMMMMMMMMYMMGMMJMMMYOKK.",
    "..KEEEMMMMRREOEEGMMYYMMMMMMMMMMMYYMMGMMJMMMOYK..",
    "...KEEMMMMRREOEMGGYYYYYYYYYYYYYYYYYGGMMJMMMYOK..",
    "...KEEMMMMRREOMMMGMMMYYMMMMMMMYYMMMGMMMJMMMOYK..",
    "...KEEMMMMRREOMMMMGMMMYYYMMMYYYMMMGMMMMJMMMYOK..",
    "...KGGGGGGRRMMOMMMGMMMMMYYYYYMMMMMGMMMMJMMMMYK..",
    "...KGGGGGGGRMMOMMMMGGMMMMMMMMMMMGGMMMMMMJMMMOK..",
    "...KEEMMMMMRMMOMMMMMGGMMMMMMMMMGGMMMMMMOOOOOYK..",
    "...KEEMMMMMRMMOMMMMMMMGGGGGGGGGMMMMMMMMOOOOOOK..",
    "...KEEMMMMMRMMOMMMMMMMMMMMMMMMMMMMMMMMMOOOOOYK..",
    "...KEEMMMMMRMMOMMMMMMMMMMMMMMMMMMMMMMMMOOOOOOK..",
    "....KEMMMMMRMMOMMMMMMMMMMMMMMMMMMMMMMMJOOOOOYK..",
    "....KEMMMMMRMMOMMMMMMMMMMMMMMMMMMMJJJJMOOOOOOK..",
    "....KEMMMMMOOOOOOMMMMMMMMMMMMMJJJJMOOOOOOOOOYK..",
    "....KEMMMMMMOOOOOMMMMMMMMMJJJJMMMMMOOOOOOOOOOK..",
    "....KEMMMMMMOOOOOMMMMMJJJJMMMMMMMMMOOOOOOOOOYK..",
    "....KEMMMMMMOOOOOMJJJJMMMMMMMMMMMMMOOOOOYYYYOK..",
    "....KGGGGGGGOOOOOOOOOMMMMMMMMMMMMMMFFFFFFFFFYK..",
    "....KGGGGGGGOOOOOOOOOMMMMMMMMMMYYYYYYYYYYYYYYK..",
    ".....KMMMMMMOOOOOOOOOMMMMMFFFFFFFFFFFFFFFFFFFK..",
    ".....KMMMMMMOOOOOOOOOMYYYYYYYYYYYYYYYYYYYYYYYK..",
    ".....KMMMMMMOOOOOFFFFFFFFFFFFFFFFFFFFFFFFKKKK...",
    ".....KMMMMMMMMYYYYYYYYYYYYYYYYYYYYYYYKKKK.......",
    ".....KMMMMMMMKFFFFFFFFFFFFFFFFFFKKKKK...........",
    ".....KMMMMMKKKYYYYYYYYYYYYYYKKKK................",
    ".....KMMMMK..KFFFFFFFFFKKKKK....................",
    ".....KMMKK...KYYYYYKKKK.........................",
    "......KK......KKKKK............................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.0);
    paint(book, 0, dy);
    // Magic circle smooth pulsing glow across whole cycle
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (gp > 0.2) {
      const col = gp > 0.8 ? "W" : (gp > 0.55 ? "F" : "Y");
      shine(36, 30 + dy, gp > 0.75 ? 3 : 2, col);
      if (gp > 0.5) {
        dot(36, 19 + dy, col);
        dot(27, 36 + dy, col);
        dot(45, 36 + dy, col);
      }
    }
    return canvas;
  };
})();
return grimoire_16bit;
},
function(){
const magicorb_16bit = (() => {
  // 魔導オーブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", J: "#ad531d", K: "#201729",
    O: "#d97a12", T: "#f79f2a", W: "#fffefb", Y: "#ffed76",
    h: "#8b43d6", l: "#c47dff", p: "#32194f", v: "#5a2896",
    x: "#f0d4ff"
  };

  const backRing = { x: 6, y: 8, rows: [
    "..................................KKKKK..............",
    "................................KKOOOOOK.............",
    "..............................KKOFFFFFOOK............",
    ".............................KOFFFOOOOFOOK...........",
    "............................KFFFOOOKKKKOK............",
    "...........................KFFOOOKK....K.............",
    "..........................KFFOOKK....................",
    ".........................KFFOOK......................",
    "........................KFOOOK.......................",
    ".......................KFOOKK........................",
    "...................KKKKFOOKKKKKKKK...................",
    "...............KKKKYYYYYYYYYYYYYYYKKKK...............",
    "............KKKYYYGGGGGGGGGGGGGGGYYYYYKKK............",
    ".........KKKYYGGGGGGGGGGGGGGGGGGGGGGGGYYYKKK.........",
    ".......KKYYGGGGGGGGGFOOKKKKKKKKKKGGGGGGGGYYYKK.......",
    "......KYGGGGGGGKKKKFOOK..........KKKKKGGGGGYYYK......",
    ".....KGGGGGGKKK..KFFOOK...............KKKGGGGYYK.....",
    "....KGGGGGKK....KFFOOK...................KKGGGYYK....",
    "...KGGGGKK......KFOOK......................KKGGYYK...",
    "..KGGGGK.......KFFOOK........................KGGYYK..",
    ".KGGGGK........KFOOK..........................KGGYGK.",
    ".KGGGK........KFOOK............................KGYYK.",
    "KGGGGK........KFOOK............................KGGYGK",
    "KGGGK........KFOOK..............................KGYGK",
    "KGGGK.......KFFOOK..............................KGGGK",
    ".KGK........KFOOK................................KGK.",
    "..K.........KFOOK.................................K..",
    "...........KFOOK.....................................",
    "...........KFOOK.....................................",
    "..........KFFOOK.....................................",
    "..........KFOOK......................................",
    "..........KFOOK......................................",
    ".........KFFOOK......................................",
    ".........KFOOK.......................................",
    ".........KFOOK.......................................",
    ".........KFOOK.......................................",
    ".........KFOOK.......................................",
    ".........KFOOK.......................................",
    "........KFFOOK.......................................",
    "........KFOOK........................................",
    "........KFOOOK.......................................",
    ".........KOOOK.......................................",
    ".........KFOOK.......................................",
    ".........KFOOK.......................................",
    ".........KFOOOK......................................",
    "..........KOOOOK.....................................",
    "...........KOOK......................................",
    "............KK......................................."
  ] };

  const orb = { x: 17, y: 17, rows: [
    "..........KKKKKKKKKKK..........",
    "........KKpppppppppppKK........",
    ".......KppppppphpppppppK.......",
    ".....KKppphhhhhhhhhhhpppKK.....",
    "....KppppxxxxhhhhhhhhhppppK....",
    "...KpppxxxxxxxxhhhhhhhhhpppK...",
    "...KppxWWWWWxxxxhhhhhhhhhppK...",
    "..KppxWWWWWWWxxxhhhhhhhhhvppK..",
    ".KpppxWWWWWWWxxxhhhhhhhhvvpppK.",
    ".KppxxWWWWWWWxxxxlhhhhhvvvvppK.",
    "KpphxxWWWWWWWxxxxlllhhvvvvvvppK",
    "KpphxxWWWWWWxxxxxllllvvvvvvvppK",
    "KpphxxxWWWWxxxxxlllllvvvvvvpppK",
    "KpphhxxxxxxxxxxxllllllvvvvppppK",
    "KpphhxxxxxxxxxxlllllllvvvpppppK",
    "KphhhhxxxxxxxxllllllllvvppppppK",
    "KpphhhhhhxxxllllllllllvpppppppK",
    "KpphhhhhhlllllllllllllppppppppK",
    "KpphhhhhhhlllllllllllpppppppppK",
    "KpphhhhhhhlllllllllllpppppppppK",
    "KpphhhhhhhhlllllllllppppppppppK",
    ".KpphhhhhhhvvlllllpppppppppppK.",
    ".KppphhhhhvvvvvvvppppppppppppK.",
    "..KpphhhhvvvvvvvppppppppppppK..",
    "...KpphhvvvvvvvppppppppppppK...",
    "...KpppvvvvvvvpppppppppppppK...",
    "....KppppvvvvpppppppppppppK....",
    ".....KKpppvvppppppppppppKK.....",
    ".......KpppppppppppppppK.......",
    "........KKpppppppppppKK........",
    "..........KKKKKKKKKKK.........."
  ] };

  const frontRing = { x: 5, y: 5, rows: [
    "..........................KKK..........................",
    ".........................KFFYK.........................",
    "........................KFYYGTK........................",
    "........................KYGGTOK........................",
    "........................KGGTOJK.........KK.............",
    ".........................KTOJK.........KOOK............",
    "..........................KKK.........KFFOOK...........",
    ".......................................KFFOOK..........",
    "........................................KFOOK..........",
    "........................................KFOOK..........",
    "........................................KFOOK..........",
    "........................................KFFOOK.........",
    ".........................................KOOOK.........",
    "........................................KFOOOK.........",
    "........................................KFOOK..........",
    "........................................KFOOK..........",
    "........................................KFOOK..........",
    "........................................KFOOK..........",
    "........................................KOOOK..........",
    ".......................................KFOOOK..........",
    ".......................................KFOOK...........",
    ".......................................KOOOK...........",
    "......................................KFOOOK...........",
    "......................................KFOOK............",
    "..KKK.................................KOOOK.......KKK..",
    ".KFFYK...............................KFOOK.......KFFYK.",
    "KFYYGTK..............................KOOOK......KFYYGTK",
    "KYGGTOK.............................KFOOOK......KYGGTOK",
    "KGGTOJK.............................KOOOK.......KGGTOJK",
    ".KTOJGK............................KFOOK........KGTOJK.",
    "..KGGGK............................KOOOK........KYYGK..",
    "..KGGGGK..........................KFOOK........KYYGGK..",
    "...KGGGGK.........................KFOOK.......KYYGGK...",
    "....KGGGGKK......................KOOOK......KKYYGGK....",
    ".....KGGGGYKK...................KOOOOK....KKYYYGGK.....",
    "......KGGGGGYKKK...............KFOOOK..KKKYYYGGGK......",
    ".......KGGGGGGYYKKKKK..........KOOOKKKKYYYGGGGGK.......",
    "........KKGGGGGGGYYYYKKKKKKKKKKOOOYYYYYGGGGGGKK........",
    "..........KKKGGGGGGGGGYYYYYYYYYYYYYGGGGGGGKKK..........",
    ".............KKKGGGGGGGGGGGGGGGGGGGGGGGKKK.............",
    "................KKKKGGGGGGGGGGGGGGGKKKK................",
    "....................KKKKKKKKOOOKKKK....................",
    ".........................KKOOOK........................",
    "........................KOOOOK.........................",
    ".......................KOOOOK..........................",
    ".....................KKOOOOK...........................",
    "..............K....KKOOOOOK............................",
    ".............KOKKKKOOOOOOK.............................",
    "............KFOOOOOOOOOOK.KKK..........................",
    ".............KOOOOOOOOKK.KFFYK.........................",
    "..............KOOOOOKK..KFYYGTK........................",
    "...............KKKKK....KYGGTOK........................",
    "........................KGGTOJK........................",
    ".........................KTOJK.........................",
    "..........................KKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.4);
    paint(backRing);
    paint(orb, 0, dy);
    // Rotating pale purple swirl inside orb!
    const baseA = t * 2 * Math.PI / 48;
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 1; i <= 9; i++) {
        const rad = baseA + arm * Math.PI + i * 0.42;
        const r = i * 1.05;
        const sx = Math.round(32 + Math.cos(rad) * r);
        const sy = Math.round(32 + dy + Math.sin(rad) * r);
        dot(sx, sy, i < 4 ? "W" : (i < 7 ? "x" : "l"));
      }
    }
    paint(frontRing);
    if (t >= 18 && t <= 28) shine(26, 26 + dy, 2, "W");
    return canvas;
  };
})();
return magicorb_16bit;
}
]);
