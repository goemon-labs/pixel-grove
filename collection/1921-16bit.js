window.pixelBatch("1921-16bit",[
function(){
const skis_16bit = (() => {
  // スキー板　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const ski = { x: -6, y: -26, rows: [
    "...KKKKKKK...",
    "..KKKKKKKKK..",
    ".KKKRRRRRKKK.",
    ".KKRPPPPRRKK.",
    "KKKRWWPPRRKKK",
    "KKMPWWRRRRMKK",
    "KKMPWWRRRRMKK",
    "KKMPPRRREEMKK",
    "KKMPPRRREEMKK",
    "KKMWPRRREEMKK",
    "KKMWWWRREEMKK",
    "KKMWWWWWEEMKK",
    "KKMCWWWWCCMKK",
    "KKMCCCWWCCMKK",
    "KKMPCCCCCCMKK",
    "KKMPWRCCCCMKK",
    "KKMPWRRRCCMKK",
    "KKMPWRRREEMKK",
    "KKMPWRRREEMKK",
    "KKMPWRRREEMKK",
    "KKMPPRRREEMKK",
    "KKMDBBBBBDMKK",
    "KKDWWWCCCCDKK",
    "KKDAAAAAABDKK",
    "KKDBAAAABBDKK",
    "KKDDBBBBBDDKK",
    "KKKDDDDDDDKKK",
    "KKKDSSDBBDKKK",
    "KKKDSSDBBDKKK",
    "KKKDSSDBBDKKK",
    "KKKDSSDBBDKKK",
    "KKKDDDDDDDKKK",
    "KKKDBBBBBDKKK",
    "KKDWWWWWAADKK",
    "KKDBWWWWBBDKK",
    "KKDDBBBBBDDKK",
    "KKMDDDDDDDMKK",
    "KKMPPRRREEMKK",
    "KKMPPRRREEMKK",
    "KKMPPRRREEMKK",
    "KKMPPRRREEMKK",
    "KKMPPRRREEMKK",
    "KKMEEEEEEEMKK",
    "KKMEEEEEEEMKK",
    "KKMPPRRREEMKK",
    "KKMCCCCCCCMKK",
    "KKMCCCCCCCMKK",
    "KKMMRRRRRMMKK",
    "KKKMMMMMMMKKK",
    ".KKKMMMMMKKK.",
    "..KKKKKKKKK..",
    "...KKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const spread = .19 + .21 * pulse(t, 1, 13, 15, 29) - .23 * pulse(t, 29, 34, 35, 43);
    tilt(ski, 0, 20, -spread, -5);
    tilt(ski, 0, 20, spread, 5);
    return canvas;
  };
})();
return skis_16bit;
},
function(){
const surfboard_16bit = (() => {
  // サーフボード　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", C: "#daefff", W: "#ffffff", E: "#bd1734",
    O: "#e67926", T: "#f6a454", Q: "#164281", Z: "#107eb2",
    X: "#21c6e9", z: "#8ff8fe", n: "#a6f2ff"
  };

  const board = { x: -12, y: -27, rows: [
    "...........KKK...............",
    "..........KKKKK..............",
    ".........KKKZKKK.............",
    "........KKKZXZKKK............",
    ".......KKKZXXXZKKK...........",
    "......KKKQZCCCZZKKK..........",
    ".....KKKQZXCCCXZQKKK.........",
    ".....KKQZXXWWCXXZQKK.........",
    "....KKKZXXzWWCXXZZKKK........",
    "....KKQZXXzWWCzXXZQKK........",
    "...KKKZXXWzWWCzXXZZKKK.......",
    "...KKQZXXWzWWCzXXXZQKK.......",
    "..KKKZXXzWzWWCXXXXZQKKK......",
    "..KKQZXXzzzWWCXXXXZZQKK......",
    ".KKKQZXzzzzWWCXXXXXZQKKK.....",
    ".KKQZZXzzzzWWCXXXXXZQQKK.....",
    ".KKQZXzzzzzWWCXXXXXZZQKK.....",
    ".KKZZXzzzzzWWCXXXXXZZQKK.....",
    "KKKZZXWWzzzWWCXXXXXXZQKKK....",
    "KKQZXXWWzzzWWCXXXXXXZQQKK....",
    "KKQZXXWWzzXWWCXXXXXXZQQKK....",
    "KKQZXXWWzzXWWCXXXXXXZQQKK....",
    "KKQZXXWWzXXWWCXXXXXXZQQKK....",
    "KKQZXXzzzXXWWCXXXXXXZQQKK....",
    "KKQZXzzzzXXWWCXXXXXXZQQKK....",
    "KKQZXzzzzXXWWCXXXXXXZQQKK....",
    "KKQZXzzzXXXWWCXXXXXXZQQKK....",
    "KKQZXzzzXXXWWCXXXXXXZQQKK....",
    "KKQZXzzzXXXWWCXXXXXXZQQKK....",
    "KKQQZzzzXXXWWCXXXXXXZQQKK....",
    "KKQQZzzzXXXWWCXXXXXXZQQKK....",
    "KKQQZzzzXXXWWCXXXXXXZQQKK....",
    "KKQQZXzXXXXWWCXXXXXXZQQKK....",
    "KKQQZXzXXXXWWCXXXXXXZQQKK....",
    "KKQQZXzXXXXWWCXXXXXXZQQKK....",
    "KKQQZXXXXXXWWCXXXXXXZQKKK....",
    "KKKQZXXXXXXWWCXXXXXXZQKK.....",
    ".KKQZZXXXXXWWCXXXXXZQQKK.....",
    ".KKQZZZXXXXWWCXXXXZZQQKK.....",
    ".KKQZXZZXXXWWCXXXZZZQQKK.....",
    ".KKQZZZZZXXWWCXXXZZZQQKKK....",
    ".KKKQZZZZXXWWCXXZZZZQTTKKK...",
    "..KKQZZZZZXWWCXZZZZQQTTTKKK..",
    "..KKQQZXZZZWWCZZZXZQQOTTTKKK.",
    "..KKKQZZXZZWWCZZXZZQOOOTTEKKK",
    "...KKQQZXXZWWCZXXZQQOOOOOOEKK",
    "...KKKQZZXXWWCXXZQQEEEEOOOEKK",
    "....KKQQZXXCCCXZZQQEEEEEEEEKK",
    "....KKKQZZZCCCZZQQKKKKKKEEEKK",
    ".....KKQQQQZZZZQQQKKKKKKKKKKK",
    ".....KKKQQQQQQQQQKKK...KKKKK.",
    "......KKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 34, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const slope = Math.sin(t * Math.PI / 26);
    tilt(board, 0, 2, .15 * slope);
    if (t < 32) {
      const y = t - 15;
      const x = -Math.round(7.8 - y * y / 65 + (y - 2) * slope * .15);
      span(x, y, 2, "W");
      span(x, y + 1, 2, "n");
    }
    return canvas;
  };
})();
return surfboard_16bit;
},
function(){
const boxingglove_16bit = (() => {
  // ボクシンググローブ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e"
  };

  const gauntlet = { x: -17, y: 6, rows: [
    "....KKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKEEEEEEEEEEEEEEEEEEKKK...",
    ".KKKEPPPPPPPPPPPPPPPPPPEKKK..",
    ".KKMRRRRRRRRRRRRRRRRRRREMKK..",
    ".KKMKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKBSSSSSSSSSSSSSSSSSSSBKKKK",
    "KKKBWWWWWWWWCCCCCCCCCSSCCBKKK",
    "KKKBACCWWWWWCCCCCCCCCSSASBKKK",
    "KKKBACCCCCCCCCCCCCCCCSSASBKKK",
    "KKKBACCCCCCCCCCCCCCCCSSASBKKK",
    "KKKBSCCCCCCCCCCCCCCCCSSSSBKKK",
    "KKKBBSSSSSSSSSSSSSSSSSSSBBKKK",
    "KKKKBBBBBBBBBBBBBBBBBBBBBKKKK",
    ".KKMKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKMEEEEEEEEEEEEEEEEEEMKKK..",
    "..KKKMMMMMMMMMMMMMMMMMMKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKKKKKKKKKKKK....."
  ] };

  const glove = { x: -22, y: -25, rows: [
    "..............KKKKKKKK.....................",
    "...........KKKKKKKKKKKKKKK.................",
    ".........KKKKKKRRRRRMKKKKKKK...............",
    ".......KKKKKRRRRRRRRRRRMMKKKK..............",
    "......KKKKRRRRRRRRRRRRRRRMMKKK.............",
    ".....KKKRRRPPPPPRRRRRRRRRRRMKKK............",
    "....KKKRPPWWWWWPPPPRRRRRRRRRMKKK...........",
    "...KKKRPWWWWWWWRRRRPRRRRRRRRRMKKK..........",
    "...KKRPPWWWWRRRRRRRRRRRRRRRRRRMKKK.........",
    "..KKKPPPWWWWRRRRRRRRRRRRRRRRRRMMKKK........",
    ".KKKRPPPPRRRRRRRRRRRRRRRRRRRRRRMMKK........",
    ".KKERPPPPRRRRRRRRRRRRRRRRRRRRRREMKKK.......",
    ".KKERPPPRRRRRRRRRRRRRRRRRRRRRRREMMKK.......",
    ".KKRRPPPRRRRRRRRRRRRRRRRRRRRRRRRMMKKK......",
    "KKKRRPPPRRRRRRRRRRRRRRRRRRRRRRRKKKKKKKK....",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRKKMERRRKKKK...",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRKKMERRRRRRRKKK..",
    "KKERRRRRRRRRRRRRRRRRRRRRRRKKMERRRRRWWRRKK..",
    "KKEERRRRRRRRRRRRRRRRRRRRRRKMMERRRPPWWRRKKK.",
    "KKEERRRRRRRRRRRRRRRRRRRRRKMMEERRPPPPRRRKKK.",
    "KKMERRRRRRRRRRRRRRRRRRRRRKMMERRMMPRRRRRRKK.",
    "KKKEERRRRRRRRRRRRRRRRRRRRKMEERMMMMMMRRRRKKK",
    ".KKEERRRRRRRRRRRRRRRRRRRKMMEERMMMMMMRRRRKKK",
    ".KKEEERRRRRRRRRRRRRRRRRRKMMEEMMMMMMRRRREKKK",
    ".KKMEEERRRRRRRRRRRRRRRRRKMMEMMMMMMMRRRREKKK",
    ".KKKMEEEEERRRRRRRRRRRRRRKMMEMEEMMMRRRRREKKK",
    "..KKMEERREEEEEERRRRRRRRRKMMMEEEMMMRRRREMKKK",
    "..KKKMEERRRREEMEEEEEERREEKMEEEMMMRRREEEKKKK",
    "...KKMMERRRRRRRMEEEEEEEEEMMEEMMMMEEEEEMKKK.",
    "...KKMEEERRRRRRRMMRRREEEEMEEEMMMEEEEEEMKKK.",
    "...KKMEEERRRRRRRRRMRRRRRMEEEMMMMEEEEEMKKKK.",
    "...KKKEEEERRRRRRRRRRRRRRMEEMMMMMEEEMMKKKK..",
    "....KKKEEEEEEEEERRRRRRREEMMMMMMMMMMMKKKKK..",
    ".....KKKEEMMMMEEEEEEEEEEEMMMMKKMMMKKKKKK...",
    "......KKKEEEEEMMMMEEEEEEEMEEMMKKKKKKKKK....",
    ".......KKKMMMMMMMMMMMMMMMMMMMKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const pull = pulse(t, 2, 8, 9, 13);
    const punch = pulse(t, 9, 13, 15, 26);
    const shift = Math.round(5 * punch - 3 * pull);
    tilt(gauntlet, -3, 12, .18 * punch, shift);
    stretch(glove, -2, 10, 1 - .06 * punch, 1 + .035 * pull, shift, -Math.round(1.4 * punch));
    return canvas;
  };
})();
return boxingglove_16bit;
},
function(){
const hurdle_16bit = (() => {
  // ハードル　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", a: "#1b2b61", b: "#1a54b2",
    c: "#198be8", d: "#55cdff"
  };

  const legs = { x: -25, y: 0, rows: [
    "...........KKKKK.................................KKKKK..",
    "..........KKKKKKK...............................KKKKKKK.",
    ".........KKKaaaKKK.............................KKKaaaKKK",
    ".........KKaccaaKK.............................KKaccaaKK",
    "........KKKdccaaKK............................KKKdccaaKK",
    ".......KKKdccaaaKK...........................KKKdccaaaKK",
    ".......KKadccaaKKK...........................KKadccaaKKK",
    "......KKKdccaaaKK...........................KKKdccaaaKK.",
    ".....KKKadccaaKKK..........................KKKadccaaKKK.",
    "....KKKadccaaaKK..........................KKKadccaaaKK..",
    "....KKaadccaaKKK..........................KKaadccaaKKK..",
    "...KKKadccaaaKK..........................KKKadccaaaKK...",
    "..KKKaadccaaKKK.........................KKKaadccaaKKK...",
    ".KKKaadccaaaKK.........................KKKaadccaaaKK....",
    "KKKDBBBBBDaKKK........................KKKDBBBBBDaKKK....",
    "KKDWWWAAAADKK.........................KKDWWWAAAADKK.....",
    "KKDSSSSSSBDKK.........................KKDSSSSSSBDKK.....",
    "KKDBSSSSBBDKK.........................KKDBSSSSBBDKK.....",
    "KKDDBBBBBDDKK.........................KKDDBBBBBDDKK.....",
    "KKKDDDDDDDKKK.........................KKKDDDDDDDKKK.....",
    ".KKKKKKKKKKK...........................KKKKKKKKKKK......",
    "..KKKKKKKKK.............................KKKKKKKKK......."
  ] };

  const uprights = { x: -22, y: -13, rows: [
    "..KKK...................................KKK..",
    ".KabaK.................................KabaK.",
    "KadddaK...............................KadddaK",
    "KaccbaK...............................KaccbaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KaDBDaK...............................KaDBDaK",
    "KDWWADK...............................KDWWADK",
    "KDDBDDK...............................KDDBDDK",
    "KaDDDaK...............................KaDDDaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadabaK...............................KadabaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadabaK...............................KadabaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadabaK...............................KadabaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KadcbaK...............................KadcbaK",
    "KabbbaK...............................KabbbaK",
    "KaabaaK...............................KaabaaK",
    ".KaaaK.................................KaaaK.",
    "..KKK...................................KKK.."
  ] };

  const crossbar = { x: -25, y: -20, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKBSRRRRRRESSSSSSRRRRRRESSSSSSRRRRRRESSSSSSRRRRRREKK",
    "KKBWCPPPPPEECCCCCCPPPPPEECCCCCCPPPPPEECCCCCCPPPPPEEKK",
    "KKBARRRRRRECCCCCCRRRRRRECCCCCCRRRRRRECCCCCCRRRRRREKKK",
    "KKBARRRRREECCCCCCRRRRREECCCCCCRRRRREECCCCCCRRRRREEKK.",
    "KKBRRRRRRECCCCCCRRRRRRECCCCCCRRRRRRECCCCCCRRRRRREKKK.",
    "KKBRRRRREECCCCCCRRRRREECCCCCCRRRRREECCCCCCRRRRREEKK..",
    "KKEEEEEEEAAAAAAEEEEEEEAAAAAAEEEEEEEAAAAAAEEEEEEEBKK..",
    "KKEEEEEEESSSSSSEEEEEEESSSSSSEEEEEEESSSSSSEEEEEEEBKK..",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 35, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const lean = pulse(t, 4, 14, 17, 29) - .24 * pulse(t, 29, 32, 33, 39);
    const dx = Math.round(3 * lean);
    const dy = Math.round(4 * lean);
    paint(legs);
    stretch(uprights, 0, 15, 1, 1 - lean * .17, Math.round(dx / 2));
    paint(crossbar, dx, dy);
    return canvas;
  };
})();
return hurdle_16bit;
},
function(){
const baton_16bit = (() => {
  // リレーバトン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab"
  };

  const pipe = { x: -24, y: -24, rows: [
    "...............................KKK..............",
    "..............................KKKKKK............",
    ".............................KKKHKKKK...........",
    "............................KKKHHOGKKK..........",
    "............................KKHHOYYYKKK.........",
    "...........................KKKHOYYYYGKKK........",
    "..........................KKKHOYYYYYIGKKK.......",
    ".........................KKKYHHYYYYIGGOKKK......",
    "........................KKKHHYYHYYIGGGGOKKKK....",
    "........................KKHHOYYYHIGGGGGGOKKKK...",
    ".......................KKKHOYYYYYHGGGGGOOOHKKK..",
    "......................KKKHOYYYYYYGHHGGOOOOOHKKK.",
    ".....................KKKHOYYYYYIGYYGHOOOOOJJHKKK",
    "....................KKKHOYYYYYIGGGGYOHOOOJJJJHKK",
    "...................KKKHHYYYYYIGGGGGGYOHOJJJJHKKK",
    "...................KKHHGYYYYIGGGGGGOOYOHJJJHKKK.",
    "..................KKKHGYYYYIGGGGGGOOOOYJHJHKKK..",
    ".................KKKHOYYYYYIGGGGGOOOTJJYJHKKK...",
    "................KKKHOYWWYYIGGGGGOOOTJJJJHKKK....",
    "...............KKKHOYWWWYIGGGGGOOOTJJJJHKKK.....",
    "...............KKHOYWWWYIGGGGGOOOTOJJJHKKK......",
    "..............KKKHGWWWYIGGGGGOOOTOJJJHKKK.......",
    ".............KKKHGWWWYIGGGGGOOOOTJJJHHKK........",
    "............KKKHGYWWYYIGGGGGOOOTJJJHHKKK........",
    "...........KKKHGYWWWYIGGGGGOOOTJJJHHKKK.........",
    "...........KKHOYWWWYIGGGGGOOOTJJJHHKKK..........",
    "..........KKKOYWWWYIGGGGGOOOTJJJHHKKK...........",
    ".........KKKOYWWWYIGGGGGOOOTJJJHHKKK............",
    "........KKKOGYWWYIGGGGGOOOTJJJHHKKK.............",
    ".......KKKHGYYYYIGGGGGOOOTJJJHHKKK..............",
    "......KKKHGYYYYYIGGGGOOOOTJJJHKKK...............",
    "......KKHGYYYYYIGGGGGOOOTJJJHKKK................",
    ".....KKKGYYYYYIGGGGGOOOTJJJHKKK.................",
    "...KKKKGYYYYYIGGGGGOOOTJJJHKKK..................",
    "..KKKKOYYYYYIGGGGGOOOTJJJHKKK...................",
    "..KKHOGYYYYIGGGGGOOOTJJJHKKK....................",
    "..KKYHYYYYIGGGGGOOOTJJJHKKK.....................",
    ".KKKGYHHYYIGGGGOOOTJJJHKKK......................",
    "KKKGYYYYHIGGGGOOOTJJJHKKK.......................",
    "KKOGYYYYIHGGGOOOOTJJHHKK........................",
    "KKHOYYYIYGHGGOOOTJJHHKKK........................",
    "KKHOGGGGGYYHOOOTJJHHKKK.........................",
    "KKHHGGGGGGGYHHTJJHHKKK..........................",
    "KKHHOGGGGGOOYTHJHHKKK...........................",
    "KKKHHOOGGOOOJYJHHKKK............................",
    ".KKKHHHHOOOJJJYHKKK.............................",
    "..KKKKHHHHHJJHHKKK..............................",
    "...KKKKKKKHHHHKKK...............................",
    ".....KKKKKKKKKKK................................",
    ".........KKKKKK................................."
  ] };

  const opening = { x: 5, y: -26, rows: [
    ".....KKKK............",
    "...KKKKKKKKK.........",
    "..KKKKGGKKKKKK.......",
    ".KKKGIGIIWWKKKKK.....",
    "KKKGIIJJjJWWIKKKK....",
    "KKHHIJJjjjjjWIIKKK...",
    "KKKHIJJjjjjjjjIIKK...",
    "KKHGGJJjjjjjjjjIKKK..",
    "KKHHIJJjjjjjjjjjIKKK.",
    "KKHHIIJJOjjjjjjjIIKK.",
    "KKKHHIIJOOjjjjjjJIKKK",
    ".KKHHHJJJOOjjjjjjIGKK",
    ".KKKHHIJJJJOjjjjjIGKK",
    "..KKKHHIIJJJOjJJJJGKK",
    "...KKHHHIIIJJJJJJIGKK",
    "...KKKHHHHHIJIJIIGGKK",
    "....KKKKHHHHIHGGGGKKK",
    ".....KKKKKHHHHHHHKKK.",
    ".......KKKKKKHHKKKK..",
    ".........KKKKKKKKK...",
    "............KKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 33, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const swing = pulse(t, 1, 12, 14, 28);
    const angle = .14 * swing;
    const shift = Math.round(2 * swing);
    tilt(pipe, 0, 0, angle, shift);
    tilt(opening, 0, 0, angle, shift);
    if (t >= 4 && t <= 21) {
      const along = (t - 4) / 17;
      const x = -16 + 26 * along, y = 14 - 30 * along;
      shine(Math.round(x * Math.cos(angle) - y * Math.sin(angle)) + shift, Math.round(y * Math.cos(angle) + x * Math.sin(angle)), 2);
    }
    return canvas;
  };
})();
return baton_16bit;
},
function(){
const hockeystick_16bit = (() => {
  // アイスホッケーのスティック　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", a: "#15295e",
    c: "#148cef", d: "#4dcfff"
  };

  const stick = { x: -22, y: -26, rows: [
    "....KKKKK.......................................",
    ".KKKKKKKKK......................................",
    "KKKKKDDDKKK.....................................",
    "KKDDDDSBDKK.....................................",
    "KKDDSSBBBKKK....................................",
    "KKKDDDBSBDKK....................................",
    ".KKDDSSBBBKKK...................................",
    ".KKKDDDBSBDKK...................................",
    "..KKDDSSBaaKKK..................................",
    "..KKKDDaaaaaKKK.................................",
    "...KKaaaaaaaDKK.................................",
    "...KKKacdaaaaKKK................................",
    "....KKaccdaaaDKK................................",
    "....KKKacdaaaaKKK...............................",
    ".....KKaccdaaaDKK...............................",
    ".....KKKacdaaaaKKK..............................",
    "......KKaccdaaWaKKK.............................",
    "......KKKacdWWaaDKK.............................",
    ".......KKDWWdaaaaKKK............................",
    ".......KKKacdaaaWDKK............................",
    "........KKDccdWWaaKKK...........................",
    "........KKKaWWdaaaDKK...........................",
    ".........KKDacdaaaaKKK..........................",
    ".........KKKaccdaaaDKKK.........................",
    "..........KKDacdaaaaDKK.........................",
    "..........KKDaccdaaaaKKK........................",
    "..........KKKDacdaaaaDKK........................",
    "...........KKDDccdaaaaKKK.......................",
    "...........KKKDacdaaaaDKK.......................",
    "............KKDDccdaaaaKKK......................",
    "............KKKDaccaaaCDKKK.....................",
    ".............KKDDaaaCCaaDKK.....................",
    ".............KKKDaCCaaBBDKKK...........KKKKK....",
    "..............KKDDaaBBBBBDKK......KKKKKKKKKKKK..",
    "..............KKKDDDBBBBBDKKKKKKKKKKKKKKDDDKKKK.",
    "...............KKDDDDBBBBBDKKKKKKKKDDDDDCCCDDKK.",
    "...............KKKDDDBBBBBDKKKDDDDDDCCCWAWWSDKK.",
    "................KKDDDDBBBBBDDDDSCCWWAWWWAWWSDKKK",
    "................KKKDDDBBBBBSCWWWAWWWAWWWCACCSDKK",
    ".................KKDDDDBSCWWAWWWAWWCCACCCACCSDKK",
    ".................KKKDDDBSCWWAWCCCACCCACCCACCSDKK",
    "..................KKDDDBSCCCCACCCACCCACCCSSSDKKK",
    "..................KKKDDDBSCCCACCCACCCSSSSSSDKKK.",
    "...................KKDDDBSCCCACCCSSSSSSSDKKKKK..",
    "...................KKKDDSSCCCSSSSSSSDKKKKKKKK...",
    "....................KKDDDSSSSSSSKKKKKKKKKK......",
    "....................KKKKDSSSKKKKKKKKKK..........",
    ".....................KKKKKKKKKKKK...............",
    ".......................KKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 32, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const back = pulse(t, 3, 10, 12, 16);
    const strike = pulse(t, 12, 16, 18, 34);
    tilt(stick, -17, -21, .185 * back - .127 * strike, -Math.round(2 * back));
    return canvas;
  };
})();
return hockeystick_16bit;
},
function(){
const hockeypuck_16bit = (() => {
  // アイスホッケーのパック　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#2c2947", B: "#464768", S: "#737fa3",
    A: "#abc7ea"
  };

  const puck = { x: -24, y: -17, rows: [
    "................KKKKKKKKKKKKKK...................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "........KKKKKKKKKAAAAAASSSSSBKKKKKKKKKK..........",
    "......KKKKKKAAAAASSSBBBBBBBBBSSSSSBKKKKKK........",
    ".....KKKKAAAASBBBBBBBBBBBBBBBBBBBBBSSBKKKKK......",
    "...KKKKAAASBBBBBBBBBDDDDDDDDDBBBBBBBBBSBKKKK.....",
    "..KKKKAASBBBBBBDDDDBBBBBBBBBDDDDDDBBBBBBSBKKK....",
    ".KKKAASBBBBBDDBSSSSSSSBBBBBBBBBBBDDDDBBBBBBKKK...",
    ".KKAASBBBBDDSSSSSSSSSSSSSBBBBBBBBBBDBDDBBBBBKKK..",
    ".KKASBBBBDBSSSSSSSSSSSSSSSBBBBBBBBBBBDBDBBBBBKKK.",
    "KKKSSBBBDBBBSSSSSSSSSSSSSBBBBBBBBBBBBDDBDBBBBBKK.",
    "KKSSBBBDBBBBBBBSSSSSSSBBBBBBBBBBBBBBBBDDBDBBBBKKK",
    "KKSSBBBDBDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBDBBBBBKK",
    "KKSSBBBDBDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBDBBBBBKK",
    "KKBSSBBBDBDDBBBBBBBBBBBBBBBBBBBBBBBDDDDBDBSBBBBKK",
    "KKKSSBBBBDBDDDBBBBBBBBBBBBBBBBBBBDDDDDBDBSSBBBKKK",
    "KKKBSSBBBBDDBDDDDDDBBBBBBBBBDDDDDDDDBDDBSSBBBBKKK",
    "KKBKBSSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDBBSSBBBBKBKK",
    "KKBKKBSSSBBBBBBDDDDDDDDDDDDDDDDDDDBBBSSSSBBBKKBKK",
    "KKBBKKBBSSSBBBBBBBBBDDDDDDDDDBBBBBBSSSSBBBBKKBBKK",
    "KKBBBKKBBBSSSSBBBBBBBBBBBBBBBBSSSSSSSBBBBBKKBBBKK",
    "KKBBBBKKKBBBBSSSSSSSBSSSSSSSSSSSSSBBBBBBKKKBBBBKK",
    "KKBDBBBKKKKBBBBBBBBSSSSSSSSSBBBBBBBBBBKKKKBBBDBKK",
    "KKBDBBBBBKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKBBBBBDBKK",
    "KKBDDBBBBBBKKKKKKKKKBBBBBBBBBKKKKKKKKKBBBBBBDDBKK",
    "KKBBDDDBBBBBBBKKKKKKKKKKKKKKKKKKKKKBBBBBBBDDDBBKK",
    "KKDBDDDDBBBBBBBBBBBBKKKKKKKKKBBBBBBBBBBBBDDDDBDKK",
    "KKDBBDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDBBDKK",
    "KKKDBBBDDDDDDDBBBBBBBBBBBBBBBBBBBBBDDDDDDDBBBDKKK",
    ".KKDDDBBDDDDDDDDDDDDBBBBBBBBBDDDDDDDDDDDDBBDDDKK.",
    ".KKKDDDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDDDDKKK.",
    "..KKKKDDDDBBBBBDDDDDDDDDDDDDDDDDDDDBBBBDDDDKKKK..",
    "...KKKKKDDDDDBBBBBBBDDDDDDDDDBBBBBBBDDDDDKKKKK...",
    ".....KKKKKDDDDDDDDDBBBBBBBBBBBBBDDDDDDDKKKKK.....",
    ".......KKKKKKDDDDDDDDDDDDDDDDDDDDDDDKKKKKK.......",
    ".........KKKKKKKKKKKDDDDDDDDDKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...................KKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const glide = pulse(t, 1, 17, 22, 39);
    const shift = Math.round(glide * 4);
    paint(puck, shift);
    for (let x = -20; x <= 20; x++) {
      const h = Math.round(10 * Math.sqrt(1 - x * x / 484));
      const column = (x + 40 - Math.round(glide * 18)) % 4;
      for (let j = 0; j < 5; j++) {
        const light = Math.abs(x + 12 - shift * 2) < 4;
        const raised = (column + j) % 4 === 0 || (column - j) % 4 === 0;
        dot(x + shift, h + j, raised ? (light ? "S" : "B") : "D");
      }
    }
    const angle = 1.25 * Math.PI * glide;
    span(shift + Math.round(16 * Math.cos(angle)) - 1, Math.round(7 * Math.sin(angle)) - 5, 3, "A");
    return canvas;
  };
})();
return hockeypuck_16bit;
},
function(){
const curlingstone_16bit = (() => {
  // カーリングストーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#5a546a", S: "#8e8ba4",
    A: "#bbbacd", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const granite = { x: -24, y: -12, rows: [
    ".................KKKKKKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKRRRRRRRRREMKKKKKKKKKK..........",
    ".......KKKKKKRRRPPPPPRRRRRRRRRRREEMKKKKKK........",
    "......KKKKERRPPPPPPPPPPPRRRRRRRRRREEEMKKKK.......",
    ".....KKKERRRWWWWPPPPPPPPPRRRRRRRRRRREEEMKKK......",
    "....KKKEERRPWWWWPPPPPPPPPPRRRRRRRRRREEEEMKKK.....",
    "....KKEERRRRPPPPPPPPPPPPPRRRRRRRRRRRREEEEMKKK....",
    "...KKKEEERRRRPPPPPPPPPPPRRRRRRRRRRRREEEEEMMKKK...",
    "..KKKDEEERRRRRRRPPPPPRRRRRRRRRRRRRRREEEEEMMDKK...",
    "..KKBDMEEEERRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMDKKK..",
    ".KKKBDDMEEEEERRRRRRRRRRRRRRRRRRREEEEEEEMMMDDSKKK.",
    ".KKBDBDDMMEEEEEEEERRRRRRRRREEEEEEEEEEMMMMDDSBBKK.",
    "KKKDDDBDDMMMMEEEEEEEEEEEEEEEEEEEEEMMMMMMDDSBBBKKK",
    "KKDDDDDCDDDMMMMMMMMEEEEEEEEEMMMMMMMMMMDDDABBBBBKK",
    "KKDDBBBCCCBDDDMMMMMMMMMMMMMMMMMMMMMDDDAAASSBBBBKK",
    "KKDDBBBBCCBBAADDDDDDMMMMMMMMMDDDDDDAAAAAABBBBBBKK",
    "KKDDBBBBBCBAAAAAAAAADDDDDDDDDABBAAAAACAASBBBBBDKK",
    "KKDDBBBBBBBAAAABAACAAAACAAAABAAAAAAAAAABBBDBBSDKK",
    "KKDDDBBBBBAAAAACAAAAAAAACAAAAAAAACAAABBBBBSBBDDKK",
    "KKDDDDBBBBACAAAAAAAAAACAAAABAAAAAABBBBSBBBBBDDDKK",
    "KKDDDDDBBBAACACABAAAAAAAAAABAAABBBBBBBBCBSBDDDBKK",
    "KKDDDDDDDAAAAAAACAABBBBBBSBBBBBBBBSBSSSBBDDDDBBKK",
    "KKKDDDDDDBBBAAABCAADBBBBBBBBBSBSSSSSBBBBDDDDBBKKK",
    ".KKBBBBDDDDBBBBBBSSSSSSSCSSSSSSSSBBBBBDDDDBBBBKK.",
    ".KKKDDDDDDDDDDBBBBBBBBBBBBBBBBBBBBBDDDDDBBBBBKKK.",
    "..KKDDDDBBBBDDDDDDBSSDBBBBBBBBBDDDDDDBBBDBBDDKK..",
    "..KKKDDDBBBBBBBBBDDDDDDDDDDDDDDDBBBBBBBBBDDDKKK..",
    "...KKKKDDDBBSBBBBBBBBSBBBBBBBBSBBBBBBBBDDDKKKK...",
    "....KKKKDDDDDBBBDBDBBBBBBBBBBBBSBBBBDDDDDKKKK....",
    "......KKKKKDDDDDDDDDBSBBBBBBBDDDDDDDDDKKKKK......",
    ".......KKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKK.......",
    "..........KKKKKKKKKKDDDDDDDDDKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKK..................."
  ] };

  const grip = { x: -10, y: -21, rows: [
    ".......KKKKKKKKKKKKKKKKK...",
    "......KMMMMMMMMMMMMMMMMMK..",
    ".....KMRRRRRRRRRRRRRRRRMMK.",
    "....KMRPWWWWWPPPPPPPPRRRMMK",
    "...KMRRPWWWWWPPPPPPPPRRRRMK",
    "...KMPPRRRRRRRRRRRRRRRRRMMK",
    "...KMPPRRRRRRRRRRRRRRRRMMMK",
    "...KMPPRRRMMMMMMMMMMMMMMMK.",
    "...KMPPRRRMKKKKKKKKKKKKKK..",
    "...KMPPRRRMMK..............",
    "..KMMPPRRRMMK..............",
    "..KMMRRRRRMMK..............",
    "..KMMRRRRRMMK..............",
    "..KMMEEEEEMMMK.............",
    ".KEERRRRREEEEK.............",
    "KEEERRRRREEEEEK............",
    ".KEEEEEEEEEEEK.............",
    "..KKKEEEEEKKK..............",
    ".....KKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const slide = pulse(t, 2, 18, 22, 44);
    const x = Math.round(3 * slide);
    paint(granite, x);
    stretch(grip, -3, -6, 1 - .39 * slide, 1, x + Math.round(4 * slide), Math.round(1.6 * slide));
    const u = Math.round(-15 + 27 * slide);
    span(x + u, 11 - Math.round(u * u / 70), 3, "C");
    return canvas;
  };
})();
return curlingstone_16bit;
},
function(){
const yogamat_16bit = (() => {
  // ヨガマット　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", D: "#403048", W: "#fffefa", f: "#502260",
    g: "#732f9d", h: "#ba69ed", i: "#e5a6ff"
  };

  const sheet = { x: -24, y: -5, rows: [
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".............KKKhhhhhhhhhhhhhhhhhhhhhhhggDKK",
    "............KKKhhhhghhhghhhghhhghhhghhggfDKK",
    "...........KKKhhhighhighhighhighhighhhggfDKK",
    "..........KKKhhhighhighhighhighhighhhggffDKK",
    ".........KKKhhhighhighhighhighhighhhggfffDKK",
    "........KKKhhhighhighhighhighhighhhhgffffDKK",
    ".......KKKhhhighhighhighhighhighhhhggffffDKK",
    "......KKKhhhighhighhighhighhighhhhhgfffffDKK",
    ".....KKKhhhighhighhighhighhighhhhhgffffffDKK",
    "....KKKhhhighhighhighhighhighhhhhgfffffffDKK",
    "...KKKhhhighhighhighhighhighhhhhhgfffffDDDKK",
    "..KKKhhhighhighhighhighhighhhhhhgffffDDDDKKK",
    ".KKKhhhighhighhighhighhighhhhhhgfffDDDDKKKK.",
    "KKKhhhhghhhghhhghhhghhhghhhhhhhffDDDDKKKKK..",
    "KKhiiiiiiiiiiiiiiiiiiiiiiiiihhgDDDDKKKKK....",
    "KKggggggggggggggggggggggggggggDDDKKKKK......",
    "KKggggggggggggggfffffffffffDDDDKKKKK........",
    "KKfffffffffffffffffffffffDDDDKKKKK..........",
    "KKfffffffffffffffffffffDDDDKKKKK............",
    "KKDDDDDDDDDDDDDDDDDDDDDDDKKKKK..............",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK.................."
  ] };

  const roll = { x: -8, y: -17, rows: [
    ".................KKKKKKKKK........",
    "................KhiiiiihhgK.......",
    "...............KhiiiiihhhhgK......",
    "..............KhiWiiihhhhhhgK.....",
    ".............KhiWiiihhhhhhhhgK....",
    "...........KKhiWiiihhhhhhhhhhgK...",
    "..........KhiiWiiihhhhhhhhhhgggK..",
    ".........KhiiWiiihhhhhhhhhhgggggK.",
    "........KhiiiiihhhhhhhhhhhggggggfK",
    ".......KhiKKKKKhhhhhhhhhhgggggggfK",
    "......KhKKfffffKKhhhhhhhggggggggfK",
    ".....KKKfffffffffKKhhhhgggggggggfK",
    "....KKfffffffffffffKhhhggggggggffK",
    "...KKfffhhhhhhhhffffKhgggggggggffK",
    "..KKffhhiiiiiiihhffffKgggggggggffK",
    "..KKfhiihhhhhhhhhhfffKgggggggggffK",
    ".KKfhiihfffffffhhhhfffKgggggggfffK",
    ".KKfhihfffhhhfffhhhhffKggggggffffK",
    ".KKhihfffhiiihfffhhhffKgggggfffffK",
    "KKfhihffhiihhhhffhhhfffKgggffffffK",
    "KKfhihffhihfhhhffhhhfffKggffffffK.",
    "KKhihffhihffhhhffhhhfffKgffffffK..",
    "KKhihffhihfffhfffhhhfffKffffffK...",
    "KKhiihfhiihfffffhhhhfffKfffffK....",
    ".KKhihffhihffffhhhhfffKfffffK.....",
    ".KKhihffhiihhhhhhhffffKffffK......",
    ".KKhihfffhhiiihhhfffffKfffK.......",
    "..KKhihffffhhhhhfffffKfffK........",
    "..KKfhihhffffffffffffKffK.........",
    "...KKfhiihhfffffffffKffK..........",
    "....KKfhiiihhffffffKffK...........",
    ".....KKKhhiiihfffKKKKK............",
    "......KKKKhhhffKKKK...............",
    "........KKKKKKKKK.................",
    "..........KKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 31, 1, 1);
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const open = pulse(t, 2, 16, 21, 40);
    const size = 1 - .13 * open;
    stretch(sheet, -22, 15, 1 + .1 * open, 1);
    stretch(roll, 4, 16, size, size, Math.round(5 * open));
    return canvas;
  };
})();
return yogamat_16bit;
},
function(){
const pommelhorse_16bit = (() => {
  // あん馬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    I: "#ffd588", F: "#fff1c0", a: "#1b2b61", b: "#1a54b2",
    c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const base = { x: -22, y: 0, rows: [
    ".....KKKKKKK.....................KKKKKKK.....",
    "....KKKKKKKKK...................KKKKKKKKK....",
    "...KKKabbbaKKK.................KKKabbbaKKK...",
    "...KKadddnnaKK.................KKadddnnaKK...",
    "...KKaccccbaKK.................KKaccccbaKK...",
    "...KKaccccbaKK.................KKaccccbaKK...",
    "...KKaccccbaKK.................KKaccccbaKK...",
    "...KKaddccbaKK.................KKaddccbaKK...",
    "...KKaddccbaKK.................KKaddccbaKK...",
    "...KKaddccbaKK.................KKaddccbaKK...",
    "...KKaddccbaKK.................KKaddccbaKK...",
    "...KKaddccbaKK.................KKaddccbaKK...",
    "...KKaddccbaKK.................KKaddccbaKK...",
    "...KKaddccbaKK.................KKaddccbaKK...",
    "..KKKaddccbaKKK...............KKKaddccbaKKK..",
    ".KKKKaddccbaKKKK.............KKKKaddccbaKKKK.",
    "KKKDBBBBBBBBBDKKK...........KKKDBBBBBBBBBDKKK",
    "KKDCCCCCAAAAAADKK...........KKDCCCCCAAAAAADKK",
    "KKDBSSSSSSSSBBDKK...........KKDBSSSSSSSSBBDKK",
    "KKDDBBBBBBBBBDDKK...........KKDDBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDKKK...........KKKDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKK.............KKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKK...............KKKKKKKKKKKKK.."
  ] };

  const horse = { x: -25, y: -10, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHHKKK....",
    "...KKKTIFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIITOOHKKK...",
    "..KKKTTIFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIITTOHHKKK..",
    ".KKKTTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHHKKK.",
    "KKKOTTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHHKKK",
    "KKjOTTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHjKK",
    "KKjOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJHjKK",
    "KKjOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJHjKK",
    "KKjJOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJHjKK",
    "KKjJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjKK",
    "KKjHJJOTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHjKK",
    "KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKKK",
    ".KKKjHJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJHHjKKK.",
    "..KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKKK..",
    "...KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK...",
    "....KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const bow = { x: -9, y: -20, rows: [
    "......KKKKKKK......",
    ".....KCCCCCCCK.....",
    "....KWWWWWWWWCK....",
    "...KCWWWWWWWWCCK...",
    "..KAWWCCCCCCCCCSK..",
    "..KAWWCBBBBBCCCSK..",
    "..KAWWBBKKKBBCCSK..",
    "..KAWWBK...KBCCSK..",
    "..KAWWBK...KBCCSK..",
    "..KAWWK.....KCCSK..",
    "..KAWWK.....KCCSK..",
    "..KACCK.....KCCSK..",
    ".KDBBDK.....KDBBDK.",
    "KDAAAADK...KDAAAADK",
    ".KDDDDK.....KDDDDK.",
    "..KKKK.......KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const left = Math.round(3 * pulse(t, 3, 13, 16, 25));
    const right = Math.round(3 * pulse(t, 25, 34, 37, 46));
    paint(base);
    tilt(horse, 0, 4, .011 * (right - left), 0, Math.round((left + right) / 3));
    paint(bow, -10, left);
    paint(bow, 10, right);
    return canvas;
  };
})();
return pommelhorse_16bit;
}
]);
