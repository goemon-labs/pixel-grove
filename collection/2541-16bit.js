window.pixelBatch("2541-16bit",[
function(){
const towershield_16bit = (() => {
  // タワーシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    G: "#ffc523", K: "#201729", O: "#d97a12", S: "#788eb7",
    W: "#fffefb", Y: "#ffed76"
  };

  const shield = { x: 11, y: 8, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK...",
    "..KBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK..",
    "..KBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK..",
    ".KBBBCCCCCCCCCCCCCCCCYYGGOOOAAAAAAAAAAACCCK.",
    ".KBBBCCCCCCWCCCCCCCCCYYGGOOOAAAAAAAWCAACCBK.",
    "KBBBCCCCCCCSDCCCCCCCCYYGGOOOAAAAAAASDAAABBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAAAAAAAABBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAAAAAAAABBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAAAAAAAABBBK",
    "KBBBCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWAAABBBK",
    "KBBBCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDAAABBBK",
    "KBBBCCCCCCCDKKKKKKKKKKKKKKKKKKKKKKKKDAAABBBK",
    "KBBBCCCCCCCDKKKKKKKKKKKKKKKKKKKKKKKKDAAABBBK",
    "KBBBCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDAAABBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAAAAAAAABBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAAAAAAASBBBK",
    "KBBBCCCCWCCCCCCCCCCCCYYGGOOOAAAAAAAAAAWCBBBK",
    "KBBBCCCCSDCCCCCCCCCCCYYGGOOOAAAAAAAAASSDBBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAAAASSSSBBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAAASSSSSBBBK",
    "KBBBCCCCCCCCCCCCCCCCCYYGGOOOAAAAAASSSSSSBBBK",
    "KDDDCCCCCCCCCCCCCCCCCYYGGOOOAAAAASSSSSSSBBBK",
    "KDDDCCCCCCCCCCCCCCCCCYYGGOOOAAAASSSSSSSSBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOAAASSSSSSSSSBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOAASSSSSSSSSSBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOASSSSSSSSSSSBBBK",
    "KDDDCCCYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYBBBK",
    "KDDDCCCGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGBBBK",
    "KDDDCCCOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOSSSSSSSSSBBBBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOSSSSSSSSBBBBBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOSSSSSSSBBBBBBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOSSSSSSBBBBBBBBBK",
    "KDDDCCCAAAAAAAAAAAAAAYYGGOOOSSSSSBBBBBBBBBBK",
    "KDDDCCCAWCAAAAAAAAAASYYGGOOOSSSSBBBBBBWCBBBK",
    "KDDDCCCASDAAAAAAAAASSYYGGOOOSSSBBBBBBBSDBBBK",
    "KDDDCCCAAAAAAAAAAASSSYYGGOOOSSBBBBBBBBBBBBBK",
    "KDDDCCCAAAAAAAAAASSSSYYGGOOOSBBBBBBBBBBBBBBK",
    "KDDDCCCAAAAAAAAASSSSSYYGGOOOBBBBBBBBBBBBBBBK",
    ".KDDDCSSAAAAAAASSSSSSYYGGOOOBBBBBBBBBBBBBBK.",
    ".KDDDSSSAAAAAASSSSSSSYYGGOOOBBBBBBBBBBBBBBK.",
    "..KDDDSSSAAAASSSSSSSSYYGGOOOBBBBBBBBBBBBBK..",
    "..KDDDSSSAAASSSSSSSSSYYGGOOOBBBBBBBBBBBBBK..",
    "...KDDDSSSASSSSSSSSSSYYGGOOOBBBBBBBBBBBBK...",
    "...KDDDSSSSSSSSSSSSSSYYGGOOOBBBBBBBBBBBBK...",
    "...KDDDSSSSSSWCSSSSSSYYGGOOOBBBBBWCBBBBK....",
    "....KDDDSSSSSSDSSSSSBYYGGOOOBBBBBSDBBBBK....",
    "....KDDDSSSSSSSSSSSBBYYGGOOOBBBBBBBBBBK.....",
    ".....KDDDSSSSSSSSSBBBYYGGOOOBBBBBBBBBBK.....",
    ".....KDDDSSSSSSSSSSSSSSSSSSSSBBBBBBBBK......",
    "......KDDDSSSSSSSSSSSSSSSSSSSBBBBBBBBK......",
    ".......KKKSSSSSSSSSSSSSSSSSSSBBBBBBBK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = 0 + dy;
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
    const ox = 2 + dx, oy = 0 + dy;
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
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    tilt(shield, 34, 34, ang);
    if (t >= 8 && t <= 32) {
      sheen(shield, 18 + (t - 8) * 2.5, 0.75, 4.0, function(ch, d) {
        if (ch !== "C" && ch !== "A" && ch !== "S") return null;
        return d < 1.8 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return towershield_16bit;
},
function(){
const buckler_16bit = (() => {
  // バックラー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    G: "#ffc523", K: "#201729", S: "#788eb7", W: "#fffefb",
    Y: "#ffed76", f: "#d6995b", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b"
  };

  const buckler = { x: 7, y: 7, rows: [
    "....................KKKKKKKKKKK..................",
    ".................KKKfffffffffffKKK...............",
    "...............KKfffffffffffffffffKK.............",
    ".............KKffffffffffYGfffffffffKK...........",
    "...........KKfffffffffffffffffffffffffK..........",
    "..........KnffffffffDDDDDDDDDDDffffffftK.........",
    ".........KnfffffffDDDDDDDDDDDDDDDfffftttK........",
    "........KnffffffDDDDDCCCCCCCCCDDDDDftttttK.......",
    ".......KnfffffDDDDDCCCCCCCCCCCCCDDDDDtttttK......",
    "......KnfffYGDDDDCCCCCCCCCCCCCCAAADDDDtYGttK.....",
    ".....KnfffffDDDCCCCCCCCCCCCCCCAAAAAADDDtttttK....",
    "....KnnffffDDDCCCCCCCCCCCCCCCAAAAAAAADDDttttK....",
    "....KnfffffDDCCCCCCCCSSSSSSSSSAAAAAAAADDtttuuK...",
    "...KnnffffDDCCCCCCCSSSSSSSSSSSSSAAAAAAADDtuuuK...",
    "...KnffffDDDCCCCCCSSSSSSSSSSSSSSSAAAAASDDDuuuuK..",
    "..KnnffffDDCCCCCCSSSSSAAAAAAASSSSSAAASSSDDuuuuK..",
    "..KnffffDDDCCCCCSSSSWWAAAAAAAAASSSSASSSSDDDuuuuK.",
    ".KnnffffDDCCCCCSSSSWWWAAAAAAAAAASSSSSSSSSDDuuuuK.",
    ".KnnfffDDDCCCCCSSSWWWWAAAAAAAAAAASSSSSSSSDDDuuuK.",
    ".KnffffDDCCCCCSSSWWWWWAAAAAAAAAAAASSSSSSSSDDuunnK",
    "KnnffffDDCCCCCSSSWWWWWAACCCAAAAAABSSSSSSSSDDunnnK",
    "KnnffffDDCCCCSSSWWWWWWCWCCCCCAAAABBSSSSSSSDDnnnnK",
    "KnnffffDDCCCCSSSAAAAACWCCCCCCCAABBBSSSSSSBDDnnnnK",
    "KnnfffDDCCCCCSSSAAAAACCCCCCCCCABBBBSSSSSBBBDDnnnK",
    "KnnfffDDCCCCCSSSAAAAACCCCCCCCCBBBBBSSSSBBBBDDnnnK",
    "KnnffYGDCCCCCSSSAAAAACCCCCCCCCBBBBBSSSBBBBBDDnYGK",
    "KnnfffDDCCCCCSSSAAAAACCCCCCCCCBBBBBSSSBBBBBDDnnnK",
    "KnnfffDDCCCCCSSSAAAAACCCCCCCCCBBBBBSSSBBBBBDDnnnK",
    "KnnffffDDCCCCSSSAAAAACCCCCCCCCBBBBBSSSBBBBDDnnnnK",
    "KnnffffDDCCCCSSSAAAAAACCCCCCCBBBBBBSSSBBBBDDnnnnK",
    "KnnffffDDCCCAASSSAAAAAAACCCBBBBBBBSSSBBBBBDDnnnnK",
    "KnnffffDDCCAAASSSAAAAAABBBBBBBBBBBSSSBBBBBDDnnnnK",
    "KnnnfffDDDAAAAASSSAAAABBBBBBBBBBBSSSBBBBBDDDnnnK.",
    ".KnnffffDDAAAAASSSSAAABBBBBBBBBBSSSSBBBBBDDnnnnK.",
    ".KnnffffDDDAAAAASSSSABBBBBBBBBBSSSSBBBBBDDDnnnnK.",
    ".KnnnffffDDAAAAAASSSSSBBBBBBBSSSSSBBBBBBDDnnnnK..",
    "..KnnffffDDDAAAAAASSSSSSSSSSSSSSSBBBBBBDDDnnnnK..",
    "..KnnnffftDDAAAAASSSSSSSSSSSSSSSBBBBBBBDDnnnnK...",
    "...KnnfftttDDAAASSSSSSSSSSSSSSBBBBBBBBDDnnnnnK...",
    "...KnnnttttDDDASSSSSSSSSSBBBBBBBBBBBBDDDnnnnK....",
    "....KnntttttDDDSSSSSSSSSBBBBBBBBBBBBDDDnnnnnK....",
    "....KnnntttYGDDDDSSSSSSBBBBBBBBBBBDDDDnYGnnK.....",
    ".....KnnntttttDDDDDSSSBBBBBBBBBBDDDDDnnnnnK......",
    "......KnnntttttuDDDDDBBBBBBBBBDDDDDnnnnnnK.......",
    ".......KnnntttuuuuDDDDDDDDDDDDDDDnnnnnnnK........",
    "........KnnntuuuuuuuDDDDDDDDDDDnnnnnnnnK.........",
    ".........KnnnuuuuuuuunnnnnnnnnnnnnnnnnK..........",
    "..........KnnnnuuuuunnnnnYGnnnnnnnnnKK...........",
    "...........KKnnnnuunnnnnnnnnnnnnnnKK.............",
    ".............KKnnnnnnnnnnnnnnnnnKK...............",
    "...............KKKnnnnnnnnnnnKKK.................",
    "..................KKKKKKKKKKK...................."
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
    const t = frame % 44;
    const ang = 0.06 * Math.sin(t * Math.PI / 22);
    tilt(buckler, 32, 32, ang);
    const a = t * 2 * Math.PI / 44;
    shine(Math.round(32 + Math.cos(a) * 19), Math.round(32 + Math.sin(a) * 21), (t % 11 < 4) ? 2 : 1, "W");
    if (t >= 14 && t <= 26) shine(30, 29, 2, "W");
    return canvas;
  };
})();
return buckler_16bit;
},
function(){
const kiteshield_16bit = (() => {
  // カイトシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", F: "#fffbd0", G: "#ffc523",
    H: "#883b20", J: "#ad531d", K: "#201729", O: "#d97a12",
    T: "#f79f2a", W: "#fffefb", Y: "#ffed76", a: "#233b7a",
    b: "#2c62bd", c: "#4498eb"
  };

  const shield = { x: 10, y: 8, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK....",
    "....KJJFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK....",
    "...KJJFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK...",
    "..KJJFFFccccccccccccccccOWWWWWWWWWWWWWCCCFFGK..",
    ".KJJFFFcccccccccccccccccOWWWWWWWWWWWWCCCCCGGGK.",
    "KJJFFFccccccccccccccccccOWWWWWWWWWWWCCCCCCCGGGK",
    "KJJFFFccccccccccccccccccOWWWWWWWWWWCCCCCCCCGGGK",
    "KJJFFFccccccccccccccccccOWWWWWWWWWCCCCCCCCCGGGK",
    "KJJFFFcccccccccccccccHHHHHHHWWWWWCCCCCCCCCCGGGK",
    "KJJFFFccccccccccccccHYYYYYYYHWWWCCCCCCCCCCCGGGK",
    "KJJFFFcccccccccccccHYYFYYYYYYHWCCCCCCCCCCCCGGGK",
    "KJJFFFccccccccccccHYYYGFYYYGGGHHCCCCCCCCCCCGGGK",
    ".KJJFFFccccccccccHYYYGGGGYYGGHGGHCCCCCCCCCGGGK.",
    ".KJJFFFcccccccccccHGGGGGGGGGGGGGHCCCCCCCCCGGGK.",
    ".KJJFFFccccccccccHGGGGGGGGGGGGGGHCCCCCCCCCGGGK.",
    ".KJJFFFcccccccccHGGGGGGGGGGGGHHHYHCCCCCCCCGGGK.",
    ".KJJFFFccccccccHGGGGGGGGGGGGHYYYYYHCCCCCCCGGGK.",
    ".KJJFFFcccccccHGGGGGGYYYGGGYYYYYYYHCCCCCCCGGGK.",
    ".KJJFFFccccccHGGGGHHYYYYGGYYYYYYYHCCCCCCCCGGGK.",
    "..KJJFFFcccccHGGGHcHYYYYGGYYYYYHHCCCCCCCCGGGK..",
    "..KJJOOOOOOOHGGGHOOHYYYYGGGYHHHHHHOOOOOOOOOOK..",
    "...KJJFFFWWWHGGGHWWHYYYYGGGGGGGGGGHbbbbbGGGK...",
    "...KJJFFFWWWHGGGHWWHYYYYGGGGGGGGGGHbbbbbGGGK...",
    "....KJJFFFWWWHGGGHCHYYYYGGGGGGGGGGHbbbbGGGK....",
    "....KJJFFFWWWHGGGGHHHYYYOOHHHHHHHHbbbbbGGGK....",
    ".....KJJFFFWWWHGGGGGHYYYOOOHbbbbbbbbbbGGGK.....",
    ".....KJJFFFWWWWHHGGGGYYYOOOOHbbbbbbbbbGGGK.....",
    "......KJJFFFWWCCCHGGGGYYOOOOHbbbbbbbbOOOK......",
    "......KJJFFFWCCCCCHHGGGYOOOOOHbbbbbbbOOOK......",
    ".......KJJFFFCCCCCCHGGGGOOOOOHaaaaaaOOOK.......",
    ".......KJJFFFCCCCCHGGGGGOOOOOHaaaaaaOOOK.......",
    "........KJJFFFCCCCHGGGGHHOOOOOHaaaaOOOK........",
    "........KJJFFFCCCHGGGGGHOHOOOOHaaaaOOOK........",
    ".........KJJFOOAAHGGGGHAOHOOOOOHaaOOOK.........",
    "..........KJJOOOHGGGGGHAOaHOOOOOHOOOK..........",
    "..........KJJOOOHGGGGHAAOaaHOOOHaOOOK..........",
    "...........KJJOOOHGGGHAAOaaaHOHaOOOK...........",
    "...........KJJOOOAHHHAAAOaaaaHaaOOOK...........",
    "............KJJOOOAAAAAAOaaaaaaOOOK............",
    "............KJJOOOAAAAAAOaaaaaaOOOK............",
    ".............KJJOOOAAAAAOaaaaaOOOK.............",
    "..............KJJOOOAAAAOaaaaOOOK..............",
    "..............KJJOOOAAAAOaaaaOOOK..............",
    "...............KJJOOOAAAOaaaOOOK...............",
    "................KJJOOOAAOaaOOOK................",
    "................KJJOOOAAOaaOOOK................",
    ".................KJJOOOAOaOOOK.................",
    "..................KJJOOOOOOOK..................",
    "..................KJJOOOOOOOK..................",
    "...................KJKOOOOOK...................",
    "....................K.KOOOK....................",
    ".......................KOK.....................",
    "........................K......................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = 0 + dy;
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
    const ox = 2 + dx, oy = 0 + dy;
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
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.2);
    paint(shield, 0, dy);
    if (t >= 6 && t <= 34) {
      sheen(shield, 18 + (t - 6) * 2.4, 0.85, 4.2, function(ch, d) {
        if (ch === "K" || ch === "H" || ch === "J" || ch === "a") return null;
        if (ch === "G" || ch === "O" || ch === "T") return d < 1.8 ? "F" : "Y";
        return d < 1.8 ? "W" : "C";
      }, 0, dy);
    }
    return canvas;
  };
})();
return kiteshield_16bit;
},
function(){
const knighthelm_16bit = (() => {
  // 騎士兜　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", J: "#ad531d",
    K: "#201729", M: "#7a1536", O: "#d97a12", P: "#ff7f7d",
    R: "#f33743", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", r: "#ffd0c4"
  };

  const plume0 = { x: 6, y: 8, rows: [
    "..................KKKKKKKKKKKKK....",
    "..............KKKKMMMMMMMMMMMMMKK..",
    "............KKMMMMMMMMMMMMMMMMMEEK.",
    "..........KKMMMMMMMMMMMMMMMMEEEEEK.",
    ".........KMMMMMMEEEEEEEEEEEFFYYGPRK",
    "........KMMMMMEEEEEEEEEEEEFFYGGTTPK",
    ".......KMMMMMEEEEEEPEEEEEEYYGGTOOPK",
    "......KMMMMMEEEERRRPPPRRRRGGTTOJJK.",
    "......KMMMMEEERRRRRPPPRRRRRTOOJJrK.",
    ".....KMMMMEEERRRRRRrrPRRRRPPPPPKK..",
    "....KMMMMEEERRRRPPPrrrPPPPrrPPK....",
    "....KMMMEEEPPRPPPPPrrrPPPPrPPK.....",
    "...KMEEEEEPPPrPPPPPrrPPPPrrKK......",
    "...KEEEEEEEPrrPPPPPrrPPPrKK........",
    "...KEEEEEEEErrPPPPrPPPKKK..........",
    "..KEEEEEEEEErrPPPKKKKK.............",
    "..KEEEEEEEEErrPKK..................",
    "..KEEEEEEEEErKK....................",
    ".KEEEEEEEEEEK......................",
    ".KEEEEEEEEEK.......................",
    ".KEEEEEEEEK........................",
    "KEEEEEEEEK.........................",
    "KEEEEEEEK..........................",
    ".KEEEEEK...........................",
    "..KEEEK............................",
    "...KKK............................."
  ] };

  const plume1 = { x: 6, y: 5, rows: [
    ".....................KKKK..........",
    "..................KKKMMMMKKK.......",
    "................KKMMMMMMMMMMKK.....",
    "...............KMMMMMEEEEEEEMMK....",
    "..............KMMMMMEEEEEEEEEEMKK..",
    ".............KMMMMEEEEEERRPPEEEMMK.",
    "............KMMMMEEEEERRRRPPPREEMK.",
    "...........KMMMMEEEEERRRRRPFFYYGEMK",
    "..........KMMMMEEEEEPRRRRPFFYGGTTEK",
    ".........KMMMMMEEEEPPRRPPPYYGGTOOEK",
    "........KMMMMMEEEEPPPPPPPPGGTTOJJK.",
    "........KMMMMEEEERPPPrPPPPrTOOJJRK.",
    ".......KMMMMMEEERRRPrrPPPPrPPrrKK..",
    "......KMMMMMEEERRRRrrrPPPKKKKKK....",
    "......KMMMMEEERRRRPrrrPPK..........",
    ".....KMMMMEEEERRRPPrrrPK...........",
    "....KMMMMMEEERRRPPPrrPK............",
    "....KMEEEEEEPRRPPPPrrK.............",
    "...KEEEEEEEPPPPPPPPKK..............",
    "...KEEEEEEEEPrPPPPK................",
    "..KEEEEEEEEErrPPPK.................",
    "..KEEEEEEEEErrPPK..................",
    ".KEEEEEEEEEErrPK...................",
    ".KEEEEEEEEEErKK....................",
    "KEEEEEEEEEErK......................",
    "KEEEEEEEEEKK.......................",
    ".KEEEEEEKK.........................",
    "..KEEEKK...........................",
    "...KKK............................."
  ] };

  const helm = { x: 15, y: 13, rows: [
    "........KKK....KKKKKKKKK...................",
    ".......KCCCKKKKBBBBBBBBBKKK................",
    ".......KCCCCCBBBBBBBBBBBBBBKK..............",
    ".......KCCCCCCCBCCCCCCCBBBBBBK.............",
    "........KCCCCCCCCCCCCCCCCCBBBBK............",
    ".......KBBBCCCCCCCCCCCCCCCAABBBK...........",
    "......KBBBWWWCCCCCCCCCCCCAAAABBBK..........",
    ".....KBBBWWWWWWCCCCCCCCCAAAAAABBBK.........",
    "....KBBBWWWWWWWCCCCCCCCAAAAAAAABBBK........",
    "...KBBBWWWWWWWWCCCCCCCCCCAAAAASSBBBK.......",
    "...KBBWWWWWWWWWCCCCCCCCCCCCAASSSSBBK.......",
    "..KBBBWWWWWWWWWCCCCCACCCCCCCSSSSSBBBK......",
    "..KBBWWWWWWWWWWCCCCAAAACCCCCCCSSSSBBK......",
    "..KBBWWWWWWWWWWCCCAAAAAAACCCCCCCSBBBK......",
    ".KBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK.....",
    ".KBBCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWK.....",
    ".KBBCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAK....",
    ".KBBCCCCCCCCCAAAAAKKKKKKKKKKKKKKKKKKKKKK...",
    ".KBBCCCCCCCCCFCCCCKKKKKKKKKKKKKKKKKKKKKK...",
    ".KBBCCCCCCCFFYGGCCCCCCCCCCCAAAAAAAAAAAAK...",
    ".KBBCCCCCCCFWGGTCCCCCCCCCCAAAAAAAAAAAABBK..",
    ".KBBCCCCCCFYGGTOJCCCCCCCCAAAAAAAAAAAABBBBK.",
    ".KBBBCCCCAAGGTOJCCCCCCCCAAAAAAAAAAAABBBBBK.",
    "..KBBCCCAAATTOJJCCCCCCCAAAAAAAAAAAABBBBBBBK",
    "..KBBCCAAAAAAJCCCCCCCCAAAAKADAKADAKBDBBBBBK",
    "..KBBBAAAAAAACCCCCCCCAAAAAKADAKADBKBDBBBBBK",
    "...KBBAAAAAAACCCCCCCAAAAAAKADAKADBKBDBBBBK.",
    "...KBBBAAAAASCCCCCCAAAAAAAKADAKBDBKBDBBBK..",
    "....KBBBAAASSCCCCCAAAAAAAAAKADSKBDBKBDBBK..",
    ".....KBBBASSSCCCCAAAAAAAAAAKADSKBDBKBDBK...",
    "......KBBBSSSCCCAAAAAAAAAAAKSDSKBDBKBDK....",
    ".......KBBBSSCCAAAAAAAAAAAAKSDSKBDBKBDK....",
    "........KBBBBCAAAAAAAAAAAASSSSSBBBBBBK.....",
    ".........KBBBAAAAAAAAAAAASSSSSSBBBBBK......",
    "..........KKBAAAAAAAAAAASSSSSSSBBBBBK......",
    "...KKKKKKKKKKAAAAAAAAAASSSSSSSSBBBBK.......",
    "..KCCCCCCCCCCCCAAAAAAAAAASSSSSSSKKK........",
    "..KCCCCCCCCCCCCAAAAAAAAAASSSSSSSK..........",
    "..KCCCCCCCCCCCCAAAAAAAAAASSSSSSSSK.........",
    ".KCCCCCCCCCCCCCAAAAAAAAAASSSSSSSSK.........",
    ".KCCCCCCCCCCCCCAAAAAAAAAASSSSSSSSSK........",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK........",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.......",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.......",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 2, y + 3, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 2 + dx, oy = 3 + dy;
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
    const ox = 2 + dx, oy = 3 + dy;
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
    const t = frame % 40;
    const pIdx = Math.floor(t / 10) % 2;
    paint(pIdx === 0 ? plume0 : plume1, 0, Math.round(Math.sin(t * Math.PI / 20)));
    paint(helm);
    if (t >= 8 && t <= 28) {
      sheen(helm, 26 + (t - 8) * 2.2, 0.75, 3.8, function(ch, d) {
        if (ch !== "C" && ch !== "A" && ch !== "S") return null;
        return d < 1.8 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return knighthelm_16bit;
},
function(){
const wizardhat_16bit = (() => {
  // 魔法帽　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", K: "#201729", O: "#d97a12",
    W: "#fffefb", Y: "#ffed76", a: "#233b7a", b: "#2c62bd",
    c: "#4498eb", z: "#182147"
  };

  const hat = { x: 8, y: 6, rows: [
    "............................KKKKKK...................",
    ".........................KKKccccccKK.................",
    ".......................KKcccccccccccK................",
    "......................KcccccccccbccccK...............",
    ".....................KccccccccbabbccccK..............",
    "....................KccccccbbbaaaabbcccK.............",
    "...................KccccccbbaaaaaaabbcccK............",
    "..................KccccccbbaaazzzaaaabccK............",
    ".................KccccccbbaaaazzzzzzaabccK...........",
    ".................KcccccbbaaazzzzzzzzzaabccK..........",
    "................KccccccbaaaazzzzzzzzzzzabcK..........",
    "................KcccccbbaaaazzzzzzzzKzzzabcK.........",
    "...............KccccccbbaaazzzzzzzzzKKKKzzbcK........",
    "...............KcccccbbaaaazzzzzzzzzK...KKzbK........",
    "..............KccccccbbaaaazzzzzzzzzK.....KzbK.......",
    "..............KccccccbbaaaazzzzzzzzzK......KzK.......",
    ".............KcccccccbbaaaazzYzzzzzzK.......K........",
    ".............KccccccbbbaaaazYFYzzzzzK................",
    ".............KccccccbbbaaaazzYzzzzzzK................",
    "............KcccccccbbbaaaazzzzzzzzzK................",
    "............KcccccccbbbaaaaazzzzzzzzzK...............",
    "............KcccccccbbaaaaaazzzzzzzzzK...............",
    "...........KcccccYcbbbaaaaaazzzzzzzzzK...............",
    "...........KccccYFYbbbaaaaaazzzzzzzzzK...............",
    "...........KcccccYcbbbaaaaaazzzzzzzzzK...............",
    "...........KcccccccbbbaaaaaazzzzzzzzzOK..............",
    "...........KcccccccbbbaaYaaazzzzzzzzzOK..............",
    "..........KFcccccccbbbaYFYaazzzzzzzzzOK..............",
    "..........KFFccccccbbbaaYaaaazzzzzzzzOK..............",
    "..........KFFccccccbbbaaaaaaazzzzzzzzOOK.............",
    "..........KFFccccccbbbaaaaaaazzzzzzzOOOK.............",
    "..........KFFFcccccbbbaaaaaaazzzzzzzOOOK.............",
    "..........KFFFFccccbbbaaaaaaazzzzzzOOOOOK............",
    ".........KKFFFFccccbYYYYYYaaaazzzzOOOOOOzKKK.........",
    "......KKKzFFFFFFcccbYYYYYYaaaazzzOOOOOOOzzzzKKK......",
    ".....KzzzzFFFFFFFFcbYYzzYYaaaazzOOOOOOOOazzzzzzK.....",
    "...KKzzzzbFFFFFFFFFbYYzzYYaaaaOOOOOOOOOOzaaazzzzKK...",
    "..KzzzzzbbcFFFFFFFFFYYYYYYaOOOOOOOOOOOOOzaaazzzzzzK..",
    ".KzzzzbbbbcFFFFFFFFFGGGGGGGOOOOOOOOOOOOOzzzzzzzzzzzK.",
    "KzzzzzbbbbcFFFFFFFFFGGGGGGGOOOOOOOOOOOOzzzzzzzzzzzzzK",
    "KzzzzbbbbbcFFFFFFFFFGGGGGGGOOOOOOOOOOOOzzzzzzzzzzzzzK",
    "KzzccbbbbbccFFFFFFFFGGGGGGGOOOOOOOOOOOOzzzzzzzzzcczzK",
    "KzzzcccbbbbcFFFFFFFFFGGGGGGOOOOOOOOOOOzzzzzzzzccczzzK",
    "KzzzzccccbbccFFFFFFFFGGGGGGOOOOOOOOOOzzzzzzzcccczzzzK",
    ".KzzzzbcccccccFFFFFFFGGGGGGGOOOOOOOOOzzzzzcccczzzzzK.",
    "..KzzzzzbcccccFFFFFFFGGGGGGGOOOOOOOOzzzKcccczzzzzzK..",
    "...KKzzzzaaccccFFFFFFGGGGGGGOOOOOOOzzzzccczzzzzzKK...",
    ".....KzzzzzKKccccFFFFGGGGGGGOOOOOOzzzzccKKzzzzzK.....",
    "......KKKzzKKKccccFFFGGGGGGGOOOOazzzzcKKKKzzKKK......",
    ".........KKKKKKcccccbGGGGGGGGOaaazzzKKKKKKKK.........",
    "............KKKKccccbbbbbaaaaaaaaazKKKKKK............",
    "................KcccbbbbbaaaaaaaaaK..................",
    ".................KKcbbbbbaaaaaaaKK...................",
    "...................KKKbbbbaaaKKK.....................",
    "......................KKKKKKK........................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const rows = hat.rows;
    for (let j = 0; j < rows.length; j++) {
      const y = hat.y + j;
      // Gently sway only upper drooping tip!
      const dx = y < 34 ? Math.round((34 - y) * 0.08 * wave) : 0;
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(hat.x + i + dx, y, ch);
      }
    }
    // Twinkling yellow star on crown!
    const sp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (sp > 0.45) {
      const sx = 37 + Math.round((34 - 23) * 0.08 * wave);
      shine(sx, 23, sp > 0.8 ? 2 : 1, sp > 0.72 ? "W" : "F");
    }
    return canvas;
  };
})();
return wizardhat_16bit;
},
function(){
const vikinghelm_16bit = (() => {
  // 角付き兜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    G: "#ffc523", K: "#201729", O: "#d97a12", S: "#788eb7",
    W: "#fffefb", g: "#413e52", m: "#5f5d74", s: "#86869e"
  };

  const helm = { x: 5, y: 9, rows: [
    "....KK...............................................KK....",
    "...KWWK.............................................KWWK...",
    "..KWWK...............................................KWWK..",
    ".KWWWK...............................................KWWWK.",
    ".KWWWK...............................................KWWWK.",
    ".KWWWK....................KKKKKKK....................KWWWK.",
    "KWWCSSK..................KCCAAASSK..................KSSCWWK",
    "KWWCSSK..................KCCAAASSK..................KSSCWWK",
    "KWWCASSK.................KCCAAASSK.................KSSACWWK",
    "KWWCASSSK................KCCAAASSK................KSSSACWWK",
    ".KWCCASSKK............KKKDCCAAASSDKKK............KKSSACCWK.",
    ".KWWCAASSSK..........KDDDDCCAAASSDDDDK..........KSSSAACWWK.",
    ".KWWCCASSSSK.......KKDDDDDCCAAASSDDDDDKK.......KSSSSACCWWK.",
    "..KWWCCASSSSKK....KDDDDDCACCAAASSAADDDDDK....KKSSSSACCWWK..",
    "..KWWWCCAASSSSK..KDDDDCCCACCAAASSAAAADDDDK..KSSSSAACCWWWK..",
    "...KWWCCCAASSSSKKDDDDCCCCACCAAASSAAAASDDDDKKSSSSAACCCWWK...",
    "...KWWWCCCAAGGSSDDDCCCCCCACCAAASSAAASSSSDDDSSOOAACCCWWWK...",
    "....KWWWCCCOGGGDDDCCCCCCCACCAAASSAASSSSSSDDDOOOOCCCWWWK....",
    "....KWWWWCOOOGGDDDCCCCCCCACCAAASSASSSSSSSDDDOOOGGCWWWWK....",
    ".....KWWWWOOOODDDCCCCCCCCACCAAASSSSSSSSSSBDDDOGGGWWWWK.....",
    "......KWWWWOOODDCCCCCCCCCACCAAASSSSSSSSSBBBDDOGGWWWWK......",
    ".......KWWWWODDDCCCCCCCCCACCAAASSSSSSSSBBBBDDDGWWWWK.......",
    ".......KWWWWWDDCCCCCCCCCCACCAAASSSSSSSBBBBBBDDWWWWWK.......",
    "........KWWWWDDCCCCCCCCCCACCAAASSSSSSSBBBBBBDDWWWWK........",
    ".........KWWDDDCCCCCCCCCCACCAAASSSSSSBBBBBBBDDDWWK.........",
    "..........KWDDDAAAAAAAAAAACCAAASSSSSBBBBBBBBDDDWK..........",
    "...........KDDAAAAAAAAAAAACCAAASSSSBBBBBBBBBBDDK...........",
    "...........KDDAAAAAAAAAAAACCAAASSSBBBBBBBBBBBDDK...........",
    "...........KDDAAAAAAAAAAASCCAAASSBBBBBBBBBBBBDDK...........",
    "..........KsssssssssssssssCCAAASSssssssssssssssK...........",
    "..........KsssssssssssssssCCAAASSssssssssssssssK...........",
    "..........KmmmmmmmmmmmmmmmCCAAASSmmmmmmmmmmmmmmK...........",
    "..........KmmmmmWmmmmmWmmmCCAWASSmmmWmmmmmWmmmmK...........",
    "..........KmmmmmmDmmmmmDmmCCAADSSmmmmDmmmmmDmmmK...........",
    "..........KgggggggggggggggCCCABBSggggggggggggggK...........",
    "..........KggggggggggggggggCCABBgggggggggggggggK...........",
    "...........KKKKKKKKKKKKKKKKCCABBKKKKKKKKKKKKKKK............",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "..........................KCCABBK..........................",
    "...........................KKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 2, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 2 + dy;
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
    const ox = 1 + dx, oy = 2 + dy;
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
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    tilt(helm, 34, 34, ang);
    if (t >= 10 && t <= 28) {
      sheen(helm, 14 + (t - 10) * 2.8, 0.55, 3.6, function(ch, d) {
        if (ch !== "C" && ch !== "A" && ch !== "S" && ch !== "s" && ch !== "m") return null;
        return d < 1.7 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return vikinghelm_16bit;
},
function(){
const hoodedcloak_16bit = (() => {
  // 旅人のフードマント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", H: "#883b20", K: "#201729", L: "#7fe677",
    N: "#1a683f", O: "#d97a12", T: "#f79f2a", U: "#28a653",
    V: "#0e3c30"
  };

  const cloak = { x: 9, y: 9, rows: [
    "..................KKKKKKKKKKKKKKK..............",
    "................KKLLLUUUUUUUUUUNNK.............",
    "...............KLLLLLUUUUUUUUUNNNNK............",
    ".............KKLLLLLLUUUUUUUUNNNNNNK...........",
    "............KLLLLLLLLUUUUUUUNNNNNNNNK..........",
    "..........KKLLLLLLLLLUUUUUVKKKKKKKKNK..........",
    ".........KLLLLLLLLLLLUUUUVVKKKKKKKKKVK.........",
    ".......KKLLLLLLLLLLLLUUUUVVKKKKKKKKKKVK........",
    "......KLLLLLLLLLLLLLLUUUVVVKKKKKKKKKKVK........",
    ".......KUUUUUUUUUUUUUUUNVVVKKKKKKKKKKKVK.......",
    "........KUUUUUUUUUUUUUNVVVVKKKKKKKKKKKKVK......",
    ".........KUUUUUUUUUUUNNNVVVKKKKKKKKKKKKVK......",
    "..........KUUUUUUUUUNNNNVVVKKKKKKKKKKKKVK......",
    "..........KUUUUUUUUNNNNNVVVKKKKKKKKKKKVK.......",
    "..........KLUUUUUUNNNNNNNVVKKKKKKKKKKVVK.......",
    "..........KLLUUUUNNNNNNNNVVVVVVVVVVVVVK........",
    "..........KLLLUUNNNNNNNNNVVVVVVVVVVVVVNK.......",
    ".........KLLLLLNNNNNNNNNNVVVVVVVVVVVVNNK.......",
    ".........KUUUUUUUUUUUUUUUUUHHHHHNNNNNNNNK......",
    ".........KUUUUUUUUUUUUUUUUHFFTTTHNNNNNNNK......",
    "........KUUUUUUUUUUUUUUUUUHFFTTOHNNNNNNNNK.....",
    "........KUUUUUUUUUUUUUUUUUHTTTOOHNNNNNNNNNK....",
    "........KUUUUUUUUUUUUUUUUUHTTOOOHNNNNNNNNNK....",
    ".......KVVVVVVVVVVVVVVVVVVHTOOOOHVVVVVVVVVVK...",
    ".......KVVVVVVVVVVVVVVVVVVVHHHHHVVVVVVVVVVVK...",
    "......KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK...",
    ".......KUULVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUKK....",
    ".......KULLLLVVVVVVVVVVVVVVVVVVVVVVVVVNNULK....",
    "......KNULLLLLUVVVVVVVVVVVVVVVVVVVVVVVNUULK....",
    "......KUULLLLLUNVVVVVVVVVVVVVVVVVVVVVVNULLLK...",
    ".....KNULLLLLUUNVVVVVNNULLLLLUNNVVVVVNUULLLK...",
    ".....KNULLLLLUNNVVVVVNUULLLLLUNVVVVVVNULLLLK...",
    "....KNUULLLLLUNVVVVVVNULLLLLUUNVVVVVNNULLLLK...",
    "....KNULLLLLUUNVVVVVNNULLLLLUNNVVVVVNUULLLLK...",
    "...KNNULLLLLUNNVVVVVNUULLLLLUNVVVVVVNULLLLLUK..",
    "...KNUULLLLLUNVVVVVVNULLLLLUUNVVVVVNNULLLLLUK..",
    "..KVNULLLLLUUNVVVVVNNULLLLLUNNVVVVVNUULLLLLUK..",
    "..KNNULLLLLUNNVVVVVNUULLLLLUNVVVVVVNULLLLLUUK..",
    ".KVNUULLLLLUNVVVVVVNULLLLLUUNVVVVVNNULLLLLUNK..",
    ".KVNULLLLLUUNVVVVVNNULLLLLUNNVVVVVNUULLLLLUNVK.",
    "KVNNULLLLLUNVVVVVVNUULLLLLUNVVVVVVNULLLLLUUNVK.",
    ".KNUULLLLUUNVVVVVVNULLLLLUUNVVVVVNNULLLLLUNNVK.",
    ".KNULLLLLUNNVVVVVNNULLLLLUNVVVVVVNUULLLLLUNVVK.",
    "..KULLLLLUNVVVVVVNUULLLLUUNVVVVVVNULLLLLUUNVVK.",
    "..KLLLLLUUNVVVVVVNULLLLLUNNVVVVVNNULLLLLUNVVVVK",
    "...KLLLLUNNVVVVVNNULLLLLUNVVVVVVNUULLLLLUNVVVVK",
    "...KUUUUUNNNNNNNNUUUUUUUUNNNNNNNNUUUUUUUNNVVVVK",
    "....KUUUUNNNNNNNNUUUUUUUNNNNNNNNNUUUKKKKKKVVVVK",
    "....KUUUNNNNNNKKKKKKKUUUNNNNNNNNUUKK......KKKK.",
    ".....KUUNNKKKK.......KKUNNNNNNNNKK.............",
    "......KKKK.............KKKNNNNKK...............",
    "..........................KKKK................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 3, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 3 + dx, oy = 0 + dy;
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
    const ox = 3 + dx, oy = 0 + dy;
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
    const wave = Math.sin(t * Math.PI / 24);
    const rows = cloak.rows;
    for (let j = 0; j < rows.length; j++) {
      const y = cloak.y + j;
      const dx = y > 32 ? Math.round((y - 32) * 0.14 * wave) : Math.round((32 - y) * 0.04 * wave);
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(cloak.x + i + dx, y, ch);
      }
    }
    if (t >= 10 && t <= 26) shine(37, 29, Math.max(0, 2 - Math.abs(t - 18)), "F");
    return canvas;
  };
})();
return hoodedcloak_16bit;
},
function(){
const platearmor_16bit = (() => {
  // プレートアーマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    F: "#fffbd0", G: "#ffc523", K: "#201729", O: "#d97a12",
    S: "#788eb7", W: "#fffefb", Y: "#ffed76"
  };

  const armor = { x: 5, y: 8, rows: [
    "...........................KKKKK...........................",
    ".......................KKKKKKKKKKKKK.......................",
    ".........KKKKK........KKKKKKKKKKKKKKK........KKKKK.........",
    "......KKKDDDDDKKK....KKKKKKKKKKKKKKKKK....KKKDDDDDKKK......",
    ".....KDDDDDDDDDDDK..KKKKKKKKKKKKKKKKKKK..KDDDDDDDDDDDK.....",
    "....KDDDWWWWWWWDDDKKKKKKKKKKKKKKKKKKKKKKKDDDCCCCCCCDDDK....",
    "...KDDWWWWWWWWWWCDDKCCCCCCCCCAAAAAAAAAAKDDCCCCCCCCCCADDK...",
    "..KDDWWWWWWWWWWCCCDDCCCCCCCCCAAAAAAAAAADDCCCCCCCCCCAAADDK..",
    ".KDDWWWWWWWWWWCCCCCDDYYYYYYYYOOOOOOOOODDCCCCCCCCCCAAAAADDK.",
    ".KDWWWWWWWWWWCCCCCCCDYYYYYYYYOOOOOOOOODCCCCCCCCCCAAAAAAADK.",
    "KDDWWWWWWWWWCCCCCCCCDDYYYYYYYOOOOOOOODDCCCCCCCCCAAAAAAAADDK",
    "KDDWWWWWWWWCCCCCCCCCDDWWCCCCCSSSSSSSBDDCCCCCCCCAAAAAAAAADDK",
    "KDDWWWWWWCCCCCCCCCCCDDWWCCCCCSSSSSSSBDDCCCCCCAAAAAAAAAAADDK",
    "KDDDDDDDDDDDDDDDDDDDDDWWCCCCWWSSSSSSBDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDYWCCCCWWSSSSSSBDDDDDDDDDDDDDDDDDDDDDK",
    ".KDWWWAAAAAAAAAAAAAADYYYYCCCWWSSSSSGGGDCCCSSSSSSSSSSSSSSDK.",
    ".KDDWAAAAAAAAAAAAAADDWYYYYCCWWSSSSGGGGDDCSSSSSSSSSSSSSSDDK.",
    "..KDDAAAAAAAAAAAAADDWWWWYYYYWWSSGGGGBBBDDSSSSSSSSSSSSSDDK..",
    "...KYYYYYYYYYYYYYYYWWWWWCYYYYYGGGGGSBBBBOOOOOOOOOOOOOOOK...",
    "....KYYYYYYYYYYYYYWWWWWWCCCYYGGGGSSSBBBBBOOOOOOOOOOOOOK....",
    ".....KYYYYYYYYYYYWWSSSSSSSCCWGGSSSSSSSSSBBOOOOOOOOOOOK.....",
    "......KKKYYYYYKKWWWSSSSSSSCCWWSSSSSSSSSSBBBKKOOOOOKKK......",
    ".........KKKKK.KWWWSSSSSSSCCWWSSSSSSSSSSBBBK.KKKKK.........",
    "...............KWWWWWWWWCCCCWWSSSSSSBBBBBBBK...............",
    "...............KCCCCCCCCCCCCWWSSSSSSBBBBBBBK...............",
    "...............KCCCCCCCCCCCCWWSSSSSSBBBBBBBK...............",
    "...............KCCCCCCCCCCCCWWSSSSSSBBBBBBBK...............",
    "................KCCCCCCCCCCCWWSSSSSSBBBBBBK................",
    "................KAAAAAAAAAAAWWSSSSSSBBBBBBK................",
    "................KAAAAAAAAAAAWWSSSSSSBBBBBBK................",
    "................KAAAAAAAAAAAWWSSSSSSBBBBBBK................",
    "................KAAAAAAAAAAAWWSSSSSSBBBBBBK................",
    "................KAAAAAAAAYYYFFYYYSSSBBBBBBK................",
    "................KYYYYYYYYYYYFFYYYOOOOOOOOOK................",
    "................KYYYYYYYYGGGFFGGGOOOOOOOOOK................",
    "...........KKKKKKYYYYYYYYGGGFFGGGOOOOOOOOOKKKKK............",
    "..........KCCCCCCYYYYYYYYGGGFFGGGOOOOOOOOSSSSSSK...........",
    "..........KCCCCCCCCCCCKYYYYYYOOOOOOKKSSSSSSSSSSSK..........",
    "..........KCCCCCCCCCCCKKKWWWWAAAAAK.KSSSSSSSSSSSK..........",
    "..........KCCCCCCCCCCCK.KWWWWAAAAAK.KSSSSSSSSSSSK..........",
    "..........KCCCCCCCCCCCK.KWWWWAAAAAK.KSSSSSSSSSSSK..........",
    "..........KDDDDDDDDDDDK.KDDDDDDDDDK.KDDDDDDDDDDDK..........",
    "..........KCCCCCCCCCCCK.KWWWWAAAAAK.KSSSSSSSSSSSK..........",
    "..........KAAAAAAAAAAAK.KWWWWAAAAAK.KBBBBBBBBBBBK..........",
    "..........KAAAAAAAAAAAK.KWWWWAAAAAK.KBBBBBBBBBBBK..........",
    "..........KDDDDDDDDDDDK.KDDDDDDDDDK.KDDDDDDDDDDDK..........",
    "..........KAAAAAAAAAAAK.KWWWWAAAAAK.KBBBBBBBBBBBK..........",
    "..........KGGGGGGGGGGGK.KYYYYYYYYYK.KOOOOOOOOOOOK..........",
    ".........KGGGGGGGGGGGGK.KYYYYYYYYYK.KOOOOOOOOOOOK..........",
    "..........KKKKKKGGGGGGK.KYYYYYYYYYK.KOOOOOOKKKKK...........",
    "................KKKKKK..KYYYYYYYYYK..KKKKKK................",
    "........................KYYYYYYYYK.........................",
    ".........................KKYYYYKK..........................",
    "...........................KKKK............................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 0 + dy;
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
    const ox = 1 + dx, oy = 0 + dy;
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
    const breathe = Math.round(Math.sin(t * Math.PI / 24) * 1.1);
    const rows = armor.rows;
    for (let j = 0; j < rows.length; j++) {
      const y = armor.y + j;
      // Chest & shoulders subtly breathe up/down while tassets stay grounded!
      const dy = y < 43 ? breathe : 0;
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(armor.x + i, y + dy, ch);
      }
    }
    if (t >= 8 && t <= 32) {
      sheen(armor, 14 + (t - 8) * 2.4, 0.72, 4.0, function(ch, d) {
        if (ch !== "C" && ch !== "A" && ch !== "S") return null;
        return d < 1.8 ? "W" : "C";
      }, 0, breathe);
    }
    return canvas;
  };
})();
return platearmor_16bit;
},
function(){
const magerobe_16bit = (() => {
  // 魔法使いのローブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", K: "#201729",
    M: "#7a1536", O: "#d97a12", P: "#ff7f7d", R: "#f33743",
    Y: "#ffed76", a: "#233b7a", b: "#2c62bd", z: "#182147"
  };

  const robe = { x: 8, y: 9, rows: [
    "........................KKKKK.......................",
    "......................KKKKKKKKK.....................",
    ".....................KKKKKKKKKKK....................",
    ".................KKKKKKKKKKKKKKKKKK.................",
    "................KbbbKKKKKKKKKKKKKazK................",
    "................KbbbbKKKKKKKKKKKbazzK...............",
    "...............KbbbbYYKKKKKKKKKbGGzzzK..............",
    "..............KbbbbbYYYzKKKKKbbGGGzzzzK.............",
    ".............KbbbbbbbYYYzzabbbbGGazzzzzK............",
    ".............KbbbbbbbbYYzzabbbGGGazzzzzK............",
    "............KbbbbbbbbbYYYGGGbGGGbazzzzzzK...........",
    "...........KbbbbbbbbbbzYYYGGGGGbbazzzzzzaK..........",
    "..........KbbbbbbbbbbbzzYYYGGGbbbazzzzzzabK.........",
    "..........KbbbbbbbbbbbzzzYYGGGbbbazzzzzzabK.........",
    ".........KbbbbbbbbbbbbzzzYGGGbbbbazzzzzzabbK........",
    "........KbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbK.......",
    ".......KbbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbbK......",
    ".......KbbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbbK......",
    "......KbbbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbbbK.....",
    ".....KbbbbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbbbbK....",
    "....KbbbbbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbbbbaK...",
    "....KbbbbbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbbbbaK...",
    "...KbbbbbbbbbbbbbbbbbbzzzGGGbbbbbazzzzzzabbbbbbazK..",
    "..KYYYYYYYYbbbbKbbbbbbzzzGGGbbbbbazzzKzzabGGGGGGGGK.",
    ".KYYYYYYYYYbbbKKbbbbbbzzzGPGbbbbbazzzKKzabGGGGGGGGGK",
    "KYYYYYYYYYYbbKPPPPPPPPPPPPPPRPPPPPPPPPKKabGGGGGGGGGK",
    ".KKKKYYYYYYbKKPPPPPPPPPPPPPRRPPPPPPPPPKKabGGGGGGGKKK",
    "..KKKKYYYYYzKKRRRRRRRRRPPPRRRRRRRRRRRRK.KbGGGGGGKKKK",
    "...KKKKKYYYK.KRRRRRRRRRRPRRRRRRRRRRRRRK..KGGGGKKKKK.",
    "....KKKKKzK..KEEEEEEEEEERRRRREEEEEEEEEK...KbbKKKKK..",
    ".....KKKKKK...KKbbbazzzzRRRRRRbbbazzzK.....KKKKKK...",
    ".......KKKK...KbbbbazzzzRRGGRRbbbazzzzK....KKKK.....",
    "........KK....KbbbbazzzzRRGGRRbbbazzzzK.....KK......",
    "..............KbbbbazzzRRRGGRRRbbazzzzK.............",
    "..............KbbbbazzzRRRGGRRRbbazzzzK.............",
    "..............KbbbbazzzEEEGGMMMbbazzzzK.............",
    "..............KbbbbazzzEEEGGMMMbbazzzzK.............",
    "..............KbbbbazzEEEEGGMMMMbazzzzK.............",
    "..............KbbbbazzEEEEGGMMMMbazzzzK.............",
    "..............KbbbbazzEEEGGGMMMMbazzzzK.............",
    "..............KbbbbazzzzzGGGbbbbbazzzzK.............",
    ".............KbbbbbazzzzzGGGbbbbbazzzzzK............",
    ".............KbbbbbazzzzzGGGbbbbbazzzzzK............",
    ".............KbbbbbazzzzzGGGbbbbbazzzzzK............",
    ".............KbbbbbazzzzzGGGbbbbbazzzzzK............",
    ".............KbbbbbazzzzzGGGbbbbbazzzzzK............",
    ".............KbbbbbazzzzzGGGbbbbbazzzzzK............",
    ".............KYYYYYGOOOOOOGYYYYYYGOOOOOK............",
    ".............KYYYYYGOOOOOOGYYYYYYGOOOOOK............",
    ".............KYYYYYGOOOOOOGYYYYYYGOOOOOK............",
    "............KYYYYYYGOOOOOOGYYYYYYGOOOOOK............",
    ".............KKKKKKKOOOOOOGYYYYYYKKKKKK.............",
    "....................KKKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 0 + dy;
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
    const ox = 1 + dx, oy = 0 + dy;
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
    const wave = Math.sin(t * Math.PI / 24);
    const rows = robe.rows;
    for (let j = 0; j < rows.length; j++) {
      const y = robe.y + j;
      const dx = y > 35 ? Math.round((y - 35) * 0.10 * wave) : 0;
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(robe.x + i + dx, y, ch);
      }
    }
    if (t >= 10 && t <= 22) shine(34, 57, Math.max(0, 2 - Math.abs(t - 16)), "F");
    if (t >= 26 && t <= 38) shine(28, 17, 1, "F");
    return canvas;
  };
})();
return magerobe_16bit;
},
function(){
const whiterobe_16bit = (() => {
  // 白魔のローブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", E: "#bd1734", F: "#fffbd0",
    G: "#ffc523", J: "#ad531d", K: "#201729", O: "#d97a12",
    P: "#ff7f7d", R: "#f33743", S: "#788eb7", T: "#f79f2a",
    W: "#fffefb", Y: "#ffed76", r: "#ffd0c4"
  };

  const robe = { x: 8, y: 8, rows: [
    "....................KKKKKKKKKKKKK...................",
    ".................KKKWWWWWWWWWWWWWKKK................",
    "...............KKWWWWWWWWWWWWWWWWCCCKK..............",
    "..............KWWWWWWWWWWWKWWWWCCCCCCCK.............",
    ".............KWWWWWWWWKKKKKKKKKCCCCCAAAK............",
    "............KWWWWWWWWKKKKKKKKKKKCCAAAAAAK...........",
    "............KWWWWWWWWKKKKKKKKKKKCCASAAAAK...........",
    "............KWWWWWWWWKKKKKKKKKKKCCASSAAAK...........",
    "............KWWWWWWWWWKKKKKKKKKWCCASSSAAK...........",
    "............KWWWWWWWWWWSSAKCWWWWCCASSSSAK...........",
    "............KWRRWWWWWWWSSFYYWWWWCCASSSEEK...........",
    "............KWRRRRWWWWWSFWGGTWWWCCASEEEEK...........",
    "...........KWWWRRRRRWWWSYGGTOWWWCCEEEEEACK..........",
    "..........KWWWWWWRRRRRWSGGTOJWWWEEEEESSACWK.........",
    ".........KWWWWWWWWWRRRRRSTOJWWEEEEESSSSACWK.........",
    ".........KWWWWWWWWWWWRRRSACCWWEEECASSSSACWWK........",
    "........KWWWWWWWWWWWWWWSSARCWWWWCCASSSSACWWWK.......",
    ".......KWWWWWWWWWWWWWWWSSRPRWWWWCCASSSSACWWWWK......",
    "......KWWWWWWWWWWWWWWWWSSACCWWWWCCASSSSACWWWWK......",
    "......KWWWWWWWWWWWWWWWWSSACCWWWWCCASSSSACWWWWWK.....",
    ".....KWWWWWWWWWWWWWWWWWSSACCWWWWCCASSSSACWWWWWCK....",
    "....KWWWWWWWWWWWWWWWWWWSSACCWWWWCCASSSSACWWWWWCCK...",
    "...KWWWWWWWWWWWWWWWWWWWSSARCWWWWCCASSSSACWWWWWCCK...",
    "...KWWWWWWWWWWWWWWWWWWWSSRPRWWWWCCASSSSACWWWWWCCAK..",
    "..KWWWWWWWWWWWWKWWWWWWWSSACCWWWWCCASSKSACWWWWWCCASK.",
    ".KWRRWWWWWWWWWKKWWWWWWWSSACCWWWWCCASSKKACWWWWWCCAEEK",
    "KWWRRRRSSSSACCKKWWCCASSSSACCWWWWCCASSKKACWWWWWCEEEEK",
    ".KWSRRRRSSSACK.KWWCCASSSSACCWWWWCCASSK.KCWWWWWEEEESK",
    "..KSSSRRRSSAK..KWWCCASSSSARCWWWWCCASSK..KWWWWEEESSSK",
    "...KSSSRRRRK...KWWCCASSSSRPRWWWWCCASSK...KWEEEESSSK.",
    "....KSSSRRRRK.KWWWCCASSSSACCWWWWCCASSSK..KEEEESSSK..",
    ".....KSSSSRRK.KWWWCCASSSSACCWWWWCCASSSK..KEEWSSSK...",
    "......KSSSKK..KWWWCCASSSSACCWWWWCCASSSK...KKSSSK....",
    ".......KSSK...KWWWCCASSSSACCWWWWCCASSSK....KSSK.....",
    "........KK....KWWWCCASSSSARCWWWWCCASSSK.....KK......",
    "..............KWWWCCASSSSRPRWWWWCCASSSK.............",
    "..............KWWWCCASSSSACCWWWWCCASSSK.............",
    ".............KWWWWCCASSSSACCWWWWCCASSSSK............",
    ".............KWWWWCCASSSSACCWWWWCCASSSSK............",
    ".............KWWWWCCASSSSACCWWWWCCASSSSK............",
    ".............KWWWWCCASSSSARCWWWWCCASSSSK............",
    ".............KWWWWCCASSSSRPRWWWWCCASSSSK............",
    ".............KWWWWCCASSSSACCWWWWCCASSSSK............",
    ".............KWPWWCCAPSSSACPWWWWCPASSSSK............",
    "............KCWPWWCCAPSSSACPWWWWCPASSSSAK...........",
    "............KCPPWWCCPPSSSAPPWWWWPPASSSSAK...........",
    "............KCRRRWCCRRRSSARRRWWWRRRSSSSAK...........",
    "............KCRRRWCCRRRSSARRRWWWRRRSSSSAK...........",
    "............KRRRRWCRRRRSSRRRRWWRRRRSSSSAK...........",
    "............KRRRRRCRRRRRSRRRRRWRRRRRSSSAKK..........",
    "...........KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK.........",
    "...........KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK.........",
    "............KKKKKKKCASSSSACCWWWWCKKKKKKKKK..........",
    "...................KKKKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 0 + dy;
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
    const ox = 1 + dx, oy = 0 + dy;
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
    const wave = Math.sin(t * Math.PI / 24);
    const rows = robe.rows;
    for (let j = 0; j < rows.length; j++) {
      const y = robe.y + j;
      const dx = y > 34 ? Math.round((y - 34) * 0.09 * wave) : 0;
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(robe.x + i + dx, y, ch);
      }
    }
    if (t >= 8 && t <= 32) {
      const lx = 21 + Math.round((t - 8) * 1.1);
      dot(lx, 55, "W"); dot(lx + 1, 56, "r");
    }
    if (t >= 18 && t <= 30) shine(34, 19, 1, "F");
    return canvas;
  };
})();
return whiterobe_16bit;
}
]);
