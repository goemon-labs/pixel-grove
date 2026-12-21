window.pixelBatch("2061-16bit",[
function(){
const icetray_16bit = (() => {
  // 製氷皿　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#141a3b", A: "#74d6ed", C: "#cbf8ff", W: "#fffdf8",
    Q: "#1a4781", Z: "#2d76b9", X: "#45abd7", b: "#2453aa"
  };

  const tray = { x: -2, y: 0, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...........KKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCKK.",
    "...........KKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKK.",
    "..........KKKCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCKKK.",
    ".........KKKCCQQQQQQQQQZAQQQQQQQQQZAQQQQQQQQQZAQQQQQQQQQZAAAAACCXKK.",
    "........KKKCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAACCQXKK.",
    "........KKCCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAACCXQKK.",
    ".......KKKCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAACCZXQKK.",
    "......KKKCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAACCXQQKK.",
    "......KKCCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAACCCXZQKK.",
    ".....KKKCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAACCXZZQKK.",
    "....KKKCCCWWWWWWWWWWAWWWWWWWWWWAWWWWWWWWWWAWWWWWWWWWWAAAAACCCXZZQKKK",
    "...KKKCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCXZZZQQKK",
    "..KKKQCCQQQQQQQQQZAQQQQQQQQQZAQQQQQQQQQZAQQQQQQQQQZAAAAAACCCXZZZQQKK",
    "..KKQCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAAACCXZZZZQQKK",
    ".KKKCCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAACCCXZZZQQQKK",
    "KKKCCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAAACCXZZZZQQKKK",
    "KKQCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAAACCCXZZZQQQKK.",
    "KKCCCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAAACCXZZZZQQKKK.",
    "KKKCZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAZZZZZZZZZZAAAAAAACCCXZZZQQQKK..",
    ".KKCWWWWWWWWWWCWWWWWWWWWWCWWWWWWWWWWAWWWWWWWWWWAAAAAAACCXZZZZQQKKK..",
    ".KKQCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCXZZZQQKKK...",
    ".KKQCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCXZZZQQQKK....",
    ".KKKQZAAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAAXXZZZQQKKK....",
    "..KKQZAAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAXXXZZQQQKK.....",
    "..KKQZZAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAXXZZZQQKKK.....",
    "..KKKQZAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAAAAAAAAZCAAXXZZQQKKK......",
    "...KKQZXXXXXXXXXZCXXXXXXXXXZCXXXXXXXXXZCXXXXXXXXXZCXXXZZQQQKK.......",
    "...KKQZXXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXXZZQQKKK.......",
    "...KKQQZXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXXZQQQKK........",
    "...KKKQZXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXZZQQKKK........",
    "....KKQZXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXXXXXXXXZXXXZQQKKK.........",
    "....KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKK..........",
    "....KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKKK..........",
    "....KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK...........",
    ".....KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK...........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const cube = { x: -1, y: -1, rows: [
    "....bbbbbbbb.",
    "...bZWWWWWCCb",
    "..bZWWWCCCCZb",
    "..bAWWWCCCCZb",
    ".bZCCCCCCCZZb",
    "bZCCCCCCCAZZb",
    "bAAAAAAAAZZb.",
    "bZXXXXXXZZb..",
    "bZZZZZZZZb...",
    ".bbbbbbbb...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 24, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const twist = pulse(t, 7, 22, 28, 45) - .6 * pulse(t, 43, 50, 54, 65);
    const roll = x => Math.round((x - 31) * twist * .125);
    wave(tray, roll);
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 4; i++) {
        const x = 9 + 11 * i - 6 * j;
        const start = i * 3 + j * 4;
        const y = 4 + 9 * j - Math.round(6 * pulse(t - start, 10, 20, 25, 34));
        paint(cube, x, y + roll(x + 4));
      }
    }
    return canvas;
  };
})();
return icetray_16bit;
},
function(){
const drinkingstraw_16bit = (() => {
  // ストロー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301325", S: "#8393b4", A: "#afc3e2", C: "#dfefff",
    W: "#fffcf5", M: "#8f1d36", E: "#b81932", R: "#f33442",
    P: "#ff8990"
  };

  const stem = { x: -6, y: -1, rows: [
    ".KKKKKKKKKKK.",
    "KKKKKKKKKKKKK",
    "KKWWWWWWWAAKK",
    "KKWWWWWWWAAKK",
    "KKWWWWWWWARKK",
    "KKWWWWWWREEKK",
    "KKWWWWRRREEKK",
    "KKWWRRRRREEKK",
    "KKRRRRRRREEKK",
    "KKRPPRRRREEKK",
    "KKRPPRRRWAAKK",
    "KKRPPRWWWAAKK",
    "KKRPPWWWWAAKK",
    "KKWWWWWWWAAKK",
    "KKWWWWWWWARKK",
    "KKWWWWWWREEKK",
    "KKWWWWRRREEKK",
    "KKWWRRRRREEKK",
    "KKRRRRRRREEKK",
    "KKRPPRRRREEKK",
    "KKRPPRRRWAAKK",
    "KKRPPRWWWAAKK",
    "KKRPPWWWWAAKK",
    "KKWWWWWWWAAKK",
    "KKWWWWWWWARKK",
    "KKWWWWWWREEKK",
    "KKWWWWRRREEKK",
    "KKWWRRRRREEKK",
    "KKRRRRRRREEKK",
    "KKRPPRRRREEKK",
    "KKRPPRRRWAAKK",
    "KKRPPRWWWAAKK",
    "KKRPPWWWWAAKK",
    "KKWWWWWWWAAKK",
    "KKWWWWWWWARKK",
    "KKWWWWWWREEKK",
    "KKWWWWRRREEKK",
    "KKWWRRRRREEKK",
    "KKRRRRRRREEKK",
    "KKWWPRRRREEKK",
    "KKWWPRRRWAAKK",
    "KKWWPRWWWAAKK",
    "KKWWPWWWWAAKK",
    "KKWWWWWWWAAKK",
    "KKWWCCCCCAAKK",
    "KKCSSSSSSSCKK",
    "KKKKCCCCCKKKK",
    ".KKKKKKKKKKK.",
    "...KKKKKKK..."
  ] };

  const mouth = { x: -6, y: -27, rows: [
    "....KKKKK....",
    "..KKKKKKKKK..",
    ".KKKKCCCKKKK.",
    "KKKCCMMMCCKKK",
    "KKCMKKKKKMCKK",
    "KKWCCMMMCCRKK",
    "KKWWWCCCREEKK",
    "KKWWWWRRREEKK",
    "KKWWRRRRREEKK",
    "KKRPPRRRREEKK",
    "KKRPPRRRRRSKK",
    "KKRPPRRRCCSKK",
    "KKRRRRWWCCSKK",
    "KKRRWWWWCCSKK",
    "KKWWWWWWCCRKK",
    "KKWWWWWWREEKK",
    "KKWWWWRRREEKK",
    "KKWWRRRRREEKK",
    "KKRPPRRRREEKK",
    "KKRPPRRRRRSKK",
    "KKRPPRRRCCSKK",
    "KKRRRRWWCCSKK",
    "KKRRWWWWCCSKK",
    "KKWWWWWWCCSKK",
    "KKWWWWWWCCSKK",
    "KKKKKKKKKKKKK",
    ".KKKKKKKKKKK."
  ] };

  const joint = { x: -6, y: -7, rows: [
    "....KKKKK....",
    "..KKSSSSSK...",
    ".KAAAAAAAAK..",
    ".KCCWWWWWWSK.",
    "KSCCWWWWWWSSK",
    "KSCCAAAAAASSK",
    "KSCCWWWWWWSSK",
    "KSCCWWWWWWSSK",
    "KSCCAAAAAASSK",
    ".KCCWWWWWWSK.",
    ".KCCWWWWWWK..",
    "..KKSSSSSK...",
    "....KKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 37, 1, 1);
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
    const t = frame % 60;
    const flex = pulse(t, 5, 24, 34, 53);
    const turn = .34 + 1.01 * (.5 - .5 * Math.cos(flex * Math.PI));
    tilt(stem, 0, 0, .17);
    tilt(mouth, 0, 0, turn, 0, -1);
    tilt(joint, 0, 0, turn * .55);
    return canvas;
  };
})();
return drinkingstraw_16bit;
},
function(){
const sakeflask_16bit = (() => {
  // 徳利　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211931", B: "#424161", S: "#8c8da6", A: "#babbd1",
    C: "#e3e4ee", W: "#fffef9", Z: "#293986", X: "#486dba"
  };

  const flask = { x: 2, y: -3, rows: [
    ".................KKKKKKKKK.................",
    ".............KKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKKCCCCCCCKKKKKKK...........",
    "..........KKKKCCCBBBBBBBBBCCCKKKK..........",
    ".........KKKCBBBBKKKKKKKKKBBBBCKKK.........",
    "........KKKCBBKKKKKKKKKKKKKKKBBCKKK........",
    "........KKCCCBBBBKKKKKKKKKBBBBCCCKK........",
    "........KKKCCCCCCBBBBBBBBBCCCCCCKKK........",
    "........KKSSWWWWWWWWWWWCCCCCCCCSSKK........",
    "........KKKSWWWWWWWWWWWCCCCCCSSSKKK........",
    ".........KKKSSSSSSCCCCCCCSSSSSSKKK.........",
    "..........KKKKSSSSSSSSSSSSSSSKKKK..........",
    "...........KKKACCWSSSSSSSAASSKKK...........",
    "............KKACCWWWWWCCAAASSKK............",
    "............KKKCWWWWWCCAAAASKKK............",
    ".............KKAWWWWWCCAAASSKK.............",
    "............KKKSWWWWWCCAAASSKK.............",
    "............KKSSWWWWWCCAAASSKKK............",
    "............KKSAWWWWWCCCAAASSKK............",
    "...........KKKACWWWWWCCCAAASSKK............",
    "...........KKSACWWWWWWCCCAAASKKK...........",
    ".........KKKKAAWWWWWWWCCCAAASSKK...........",
    "........KKKKACCWWWWWWWWCCCAAASKKK..........",
    "......KKKKACCWWWWWWWWWWWCCAAAAAKKKK........",
    ".....KKKKCWWWWWWWWWWWWWWWCCCAAAAKKKK.......",
    "....KKKACWWWWWWWWWWWWWWWWCCCCAAAAAKKK......",
    "....KKAWWWWWWWWWWWWWWWWWWWCCCCAAAAAKK......",
    "...KKKWWWWWWWWWWWWWWWWWWWCCCCCAAAAAKKK.....",
    "..KKKAWWWWWWWWWWWWWWWWWWWCCCCCCAAAAAKKK....",
    "..KKAWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAAKKK...",
    ".KKKAWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAASKKK..",
    ".KKAWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAASKK..",
    ".KKAWWWCCWWWWWWWWWWWWWWWWWWCCCCCCAAAAASKKK.",
    ".KKAWWWCCWWWWWWWWWWWWWWWWWWCCCCCCAAAAASSKK.",
    "KKKAWWWCCWWWWWWWWWWWWWWWWWWCCCCCCACAAASSKK.",
    "KKACWWWCCWWWWWWWWWWWWWWWWWWCCCCCCCCAAAASKK.",
    "KKACCWCCCWWWWWWWWWWWWWWWWWCCCCCCCCCAAAASKKK",
    "KKACCWCCWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAASSKK",
    "KKACCCCCWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASSKK",
    "KKACCCCCWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASSKK",
    "KKSACCCWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAASSSKK",
    "KKSZZCCCCWWWWWWWWWWWWWCCCCCCCCCCCAAAAAZZSKK",
    "KKKZZZZZZCWWWWWWWWWWWCCCCCCCCCCCCAAAZZZZKKK",
    ".KKAZZXXZZZZCWWWWWCCCCCCCCCCCCCCCZZZZZZZKK.",
    ".KKSZZZXXXXXZZZZCCCCCCCCCCCCCCCZZZZZZZZSKK.",
    ".KKSAZZXXXXXXXXXZZZZZZZZZZZZZZZZZZZZZZZSKK.",
    ".KKKSZZZXXXXXXXXXXXZZZZZZZZZZZZZZZZZZZBKKK.",
    "..KKSSBZZZXXXXXXXXXZZZZZZZZZZZZZZZZZBBSKK..",
    "..KKKSABBBZZZZXXXXXXZZZZZZZZZZZZZZBBBBKKK..",
    "...KKKSACBBBBZZZZZXXZZZZZZZZZZZZBBBBBKKK...",
    "....KKKSSCCBBBBBBBBBBBBBBBBBBBBBBBBSKKK....",
    ".....KKKSSACCCBBBBBBBBBBBBBBBBBBBSSKKK.....",
    "......KKKSSSACCCBBBBBBBBBBBBBBBSSSKKK......",
    ".......KKKSSSSAZZZZZZZZZZZZZZSSSSKKK.......",
    "........KKBASSSSSSAAAAASSSSSSSSABKK........",
    "........KKBAAASSSSSSSSSSSSSSSAAABKK........",
    "........KKBBAACCCCSSSSSSSAAAAAABBKK........",
    "........KKKBBACCCCCCCCCCCAAAAABBKKK........",
    ".........KKKBBBBBBBBBBBBBBBBBBBKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const drop = { x: -3, y: -5, rows: [
    "...Z....",
    "..ZXZ...",
    "..ZXXZ..",
    ".ZXXXXZ.",
    ".ZXCXXZ.",
    "ZXWCCXXZ",
    "ZCWCCCXZ",
    "ZXCCCXXZ",
    "ZXXCXXXZ",
    ".ZXXXZZ.",
    "..ZZZ..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 12, 1, 1);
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
    const t = frame % 72;
    const pour = pulse(t, 7, 28, 38, 62);
    const angle = pour * 1.61;
    const dx = -Math.round(11 * pour);
    const dy = -Math.round(6 * pour);
    tilt(flask, 23, 33, angle, dx, dy);
    if (t >= 26 && t <= 48) {
      const fall = Math.max(0, t - 35);
      const size = pulse(t, 25, 34, 42, 49);
      stretch(drop, 0, -4, size, size, 41, 40 + Math.round(fall * fall * .14));
    }
    return canvas;
  };
})();
return sakeflask_16bit;
},
function(){
const asianpear_16bit = (() => {
  // 和梨　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351d24", H: "#603027", J: "#904521", O: "#bf6322",
    T: "#e99530", G: "#f7b945", Y: "#ffed9f", I: "#ffda79",
    F: "#fff6ca", V: "#194632", N: "#34712b", U: "#70ac2b",
    L: "#bcda4b"
  };

  const pear = { x: 0, y: 1, rows: [
    "........................KKKK.........................",
    "......................KKKKKKK........................",
    ".....................KKKKHHKK........................",
    ".....................KKHHHHKK........................",
    "....................KKKOHHHKK........................",
    "....................KKHOHHHKK........................",
    "...................KKKHOHHHKK........................",
    "...................KKHOHHHKKK........................",
    "...................KKHOHHHKK.........................",
    "...............KKKKKKHOHHKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKKKHHHKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKTTTTTGHHHHTTTOKKTTTTTKKKKKK..........",
    ".........KKKTTTTGGGGGTHHHHGGTTTTTTTTTTTTTKKK.........",
    "........KKKTTGGGGGGGGGHHHHGTTTTTGGGGGTTTTTKKK........",
    ".......KKKTGGGOOGGGGGJJHHHHTTOOOOOGGGGGGTTTKKK.......",
    "......KKKTGGGGGOOOJJJJJHHHHJJJJOIOOOOGGGGGTTKKK......",
    ".....KKKTGGGGIIIIOIYJJJJJJJJJJOOOOOIIIGGGGGTTKK......",
    "....KKKGTGGGIIIIIIOOOJJJJJJJOOOOGIIIIIIIIGGTTKK......",
    "...KKKGGGGIIIIIIIIIIOOOOOOOOGGIIIIIIIIIIGGGGTKKK.....",
    "...KKGGGGIIIYYYIIIIIIIIIIIIIIIIIIIIIIIGGGGGGTOKKK....",
    "..KKKGGIIIIYYYYYIIIIIIIIIIIIIIIIIIIIGGGGGGGGTTOKKK...",
    "..KKGGIIIIYYYYFFYIIIIIIIIIIIIIIIIGIGGGGGGGITTTOOKK...",
    ".KKKGGIIIYYYYFFFYYIIIIIIIIIIIIIGGGGGGGGOGGGTTTTOKKK..",
    ".KKGGGIIIYYYFFFYYYIIIIIIIIIIGGGGGGGGGGGGGGTTTTTOOKK..",
    ".KKGGIIIIYYFFFYYYYGGGGGGGGGGGGGIGGGGIGGGGGTTTTTTOKKK.",
    "KKKGGIIIIIFFFYYYYIGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTOOKK.",
    "KKGGGIIIIIFFYYYYIIGIGGGGGGGIGGGGGGGGGGGGGGGTITTIOOKK.",
    "KKGGGIIIIIIIYYYIIIGGGGGGOGGGGGGGGGGGGGGGIGGTTTTTTOKK.",
    "KKGGIIIIIIIIIIIIIGGGGGGGGGGGGGGIYGGOYGGGGGGTTTTTTOKKK",
    "KKGGIIIIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTOOKK",
    "KKGGGIIIIIIIIIIIIOGGGGIGGGGGGGGGGGGGGGGGGGGTTTTTTOOKK",
    "KKTGGGIIIIIIIIIIGGGGGGGGGGOGGGGGGIGGGGGIYGTITTTTTOOKK",
    "KKOGGGGIIIIIIIIGGGGGGGIGGGGGGGGGGGGGGGGGGGTTTTOTOOOKK",
    "KKOGGGGIIGIIIGGIYGGGGGGGIYGGGGGGGGGGIGGGGGTTTTTTOOOKK",
    "KKJTGGGGGGGGGGGGGGGGGGGGGGGGGGGGOGGGGGGGGTTTTTTTOOJKK",
    "KKKOGGGGGGGGGGGGGGGIYGGGGGGGGGGGGGGGGGGGGOYTTTTOOOKKK",
    ".KKOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTITTOOOKK.",
    ".KKOOGGGGGGGGGIGGGGGGGGIGGGGIGGGGGGGGIGGTTTTTTOOOOKK.",
    ".KKJOTGGGGIGGGGGGGGOGGGGGGGGGGGGIGGGGGGTTTTTTTOOOJKK.",
    ".KKKOOTOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTOOOOKKK.",
    "..KKJOOTGGGGGGGGGGGGGGGGGGIGGGGGGGGGGTTTIYTTOOOOJKK..",
    "..KKKOOOTGGGGGGIGGGGGIGGGGGGGGGGGGGGTTTTTTTOOOOOKKK..",
    "...KKJOOOTTGGIGGGGGGGGGGGGGGGGOGGGTITTTTTTIOOOOJKK...",
    "...KKKJOOOOTTGGGGGGGGGGGGGGGGGGGTTTTTTTTOOOOOOJKKK...",
    "....KKKJOOOOTTTGGGGOGGGGGIGGGGTTTTTTOTTOOOOOOJKKK....",
    ".....KKKJOOOOOTTTTTGGGGGGGTTTTITTTTTTOOOOOOOJKKK.....",
    "......KKKJOOOOOOOITTTTTTTTTTTTTTTTOOOOOOOOOJKKK......",
    ".......KKKJJOOOOOOOOOOTTITTTTOOOOOOOOOOOOJJKKK.......",
    "........KKKKJOOOOOOOOOOOOOOOOOIOOOOOOOOOJKKKK........",
    ".........KKKKJJOOOJJJJOOOOOOOOOOOOOOOOJJKKKK.........",
    "...........KKKKJJJOOOOJJJJJOOOOOOOOJJJKKKK...........",
    "............KKKKKKJJJJJOOOOOOOJJJJJKKKKKK............",
    "..............KKKKKKKKKJJJJJJJKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };

  const leaf = { x: 23, y: 1, rows: [
    "................KKKKK.......",
    "...........KKKKKVVVVVKK.....",
    ".........KKVVVVVNUUUUNVKK...",
    "........KVVNUUUULLLLUUUNVKK.",
    ".......KVNUULLLLLLUUUUUUNNVK",
    ".....KKNUULLLLLUUUUVVUNNNVVK",
    "....KVNULLLLUUUVVVVNNNNNVVK.",
    "..KKNULLLLUVVVVUNNNNNNNVVVK.",
    ".KNULLLVVVVUNNNNNNNNNNVVVK..",
    "KNULLVVNNNUUNNNNNNNNVVVVVK..",
    ".KVNNNNNNNNNUUNNNNNVVVVVK...",
    "..KKVVNNNNNNNNUUNNVVVVVK....",
    "....KVVVNNNNNNNNVVVVVKK.....",
    ".....KKVVVVNNNVVVVVKK.......",
    ".......KKKKVVVVVVKK.........",
    "...........KKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const turn = Math.sin(a) * .126;
    const x = Math.round(2 * Math.sin(a));
    tilt(pear, 26, 33, turn, x, 0);
    tilt(leaf, 24, 10, turn + .24 * Math.sin(a - .9), x + Math.round(23 * turn), 0);
    return canvas;
  };
})();
return asianpear_16bit;
},
function(){
const peppercorns_16bit = (() => {
  // 黒こしょう　12fps・78コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f141d", D: "#2a1e27", B: "#473332", S: "#675148",
    A: "#ac8860", H: "#382730", J: "#7d5a43", T: "#c79978"
  };

  const pile = { x: -2, y: 4, rows: [
    "...................KKK.................................",
    "................KKKKKKKKK......KKK.....................",
    "...............KKKKDDDKKKK...KKKKKKK...................",
    "..............KKBSAAABDDKKK.KKKDJDKKK..................",
    ".............KKBJSSSSDDBDKKKKBAAABDDKK.................",
    ".............KKSHSSSSSDBDDKKBSSDHBBDKKK................",
    ".............KBDSTHSSDBBKKKBKTSSHBBBDKK.KKK............",
    "..........KKKKBSSSSHHKKKDJDKKKDDHBDDDDKKKKKKKK.........",
    ".......KKKKKKKBBSSSDKBSAAABBDKKHBDBBDKKKDDDKKKK........",
    "......KKKKDDDKKKBSDKBSSSDHBBBDKKDKKKKBSAAABBJKKK.......",
    ".....KKBSAAABDDKKDBKSSSSSHSBBDKKKDDDKKSDSSBBHDKKK......",
    "....KKBJSSSSDDBDKKBBKSTSSHSBBBKBAAABDJKSDSSDHDDKK......",
    "....KKSHSSSSSDBDDKKBDDDDDHSBDKBSDSBBBHDKDSSHBBDKK......",
    "....KBDSTHSSDBBBDKKDBSSSDSDDBBSTSDSBDBDKSDSHBBDDKK.....",
    "...KKBSSSSHHDBBKKKKDBBSSKKKBKBBSSSDBHBDDKSHBBBDDKK.....",
    "...KKBBSSSDSBKKDDKKKBKKKDDDKKKKBDDBHBBDDKBDDBDKDKK.....",
    "...KKDBBSDSDKBAAADDDKBSAAABBKKKDBHBDDDKDKBBJDDDKK......",
    "....KKBKDBBKBKSSDDBKBSSHSSBBDDKKBHBBKKKKDBBBDDDKK......",
    "....KKDDBBBBSTDSSDBKSSDSHSSDDDDKDKKKDDDJKKDDDDKKK......",
    "....KKKKKDKBDSSDDDBBSSTSHSSDBBDKKBSAAABHDKKDDKKKKKK....",
    "...KKKDKDKKBBBSHBBKBSSSSSHSDBBDKBKSSSSDHBDKKKKDKDKKK...",
    "..KKBAAABDDKBJHBDHKBKSSDDSDBBBDKSDSSSSSHBDDKBAAABDDKK..",
    ".KKBSSDDBBDKKHBBKKKDDDDSHBDDBDKBDSTDSSHBBBKBSSDDBBDJKK.",
    ".KBJTSSDBBBDKDKJDDDKKBBBHBBKKKKBSSSSDDHBBBBJTSSDBBBHKK.",
    "KKBHHHHDBDDDDKBAAABDKKBBKKKDDDJKKSSSHSBBBKBHHHHDBHDDDKK",
    "KKDBBSDBDBBDKBDSHBBBDDKKBSAAABHDKKSHSDDDDKDBBSDBHBBDDKK",
    "KKDBBBDHBBDDBSTSHSBDBDKBKSSSSDHBDKKBBDBJBKDBBBDDBBDDDKK",
    ".KKDBKBBHJJKBBSSSHBDBDKSDSSSSSHBDDKBBBDBDDKDBKBBDJKDKK.",
    ".KKDDDDDDDHKBKBDDBDBBDBDSTDSSHBBBDKDDDKDDDKDDDDDDDDDKK.",
    "..KKDDDDDDDKDDDBDBHHDKBSSSSDDHBBBKDKDDDDDKKKDDDDDDDKK..",
    "...KKKDDDKKKDDBBDBBJHKBBSSSDSBBBDDDKDDDKKKKKKKDDDKKK...",
    "....KKKKKKKKKDDDKDDDDKDBBSDSHDDDDDDKKKKKKK..KKKKKKK....",
    "......KKK...KKDDDDDDDKKBKDBBHBJBDDKKKKK.......KKK......",
    ".............KKDDDDKKKKDDBBBBHBDDDKK...................",
    "..............KKKKKKKKKDDDDDDJDDDKKK...................",
    "................KKK...KKKDDDDHDDKKK....................",
    ".......................KKKKDDDKKKK.....................",
    "........................KKKKKKKKK......................",
    "...........................KKK........................."
  ] };

  const grain = { x: -7, y: -7, rows: [
    "......KKK......",
    "...KKKDDDKKK...",
    "..KBSAAABBJKK..",
    ".KBSSDSSBBHDKK.",
    ".KSSDSDSSDHDDK.",
    ".BSSTSDSSHBBDK.",
    "KBSSSSSDSHBBDDK",
    "KBJSSHHSHBBBDDK",
    "KDHHHSDBDDBDKDK",
    ".DBBBBDBBJDDDK.",
    ".KDBBBDBBBDDDK.",
    ".KKDDDKDDDDDKK.",
    "..KKDDDDDDDKK..",
    "...KKDDDDKKK...",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 23, 1, 1);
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
    const t = frame % 78;
    const roll = pulse(t, 8, 42, 56, 57);
    const x = Math.round(21 + roll * 35);
    const y = Math.round(1 + roll * roll * 30 - Math.abs(Math.sin(roll * 4 * Math.PI)) * 2);
    paint(pile);
    if (t <= 56) tilt(grain, 0, 0, roll * 6.5, x, y);
    if (t > 56) {
      const reset = pulse(t, 56, 76, 77, 78);
      stretch(grain, 0, 0, 1 - reset, 1 - reset, 56, 31);
      stretch(grain, 0, 0, reset, reset, 21, 6 - Math.round(5 * reset));
    }
    return canvas;
  };
})();
return peppercorns_16bit;
},
function(){
const cinnamon_16bit = (() => {
  // シナモンスティック　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#31131c", D: "#3b151d", H: "#64211b", J: "#94351a",
    O: "#b95021", T: "#e88038", I: "#ffbd6b"
  };

  const stick = { x: 0, y: -1, rows: [
    "...............KKKKKKKKKK..................................",
    "............KKKKKKKKKKKKKK.................................",
    "..........KKKKKKHHHOOTJJKKKK...............................",
    "........KKKKKHHJJOOTTTTTOKKKKK.............................",
    "......KKKKKHHHHOOTTTTTTTTOOKKKK............................",
    "....KKKKKJHHHOOIITTTTTTTTTOOOKKK...........................",
    "...KKKKJJHHHHHOOTIITTTTTTTTTOOKKKK.........................",
    "..KKKJJJJHHHHHHOOOTIITTTTTTTTOOKKKK........................",
    "..KKJJJJHOOHHHHHHOOTTIITTTTTTTOOOKKK.......................",
    ".KKKJJJOOJHHHHHHHHOOOTTIITTTTTTTOOKKKK.....................",
    ".KKJJOOOTTJJHHHHHHHOJOTTTTTTTTTTTOOKKKK....................",
    ".KKJJOITTTTTJHHHHHHHOJJOTTTTTTTTTTOOOKKK...................",
    "KKKJOTTIITTTTJHHHHHHHOOJOTTTTTTTTTTTOOKKKK.................",
    "KKJJTTTTTITTTTJJHHHHHHHOJJOTTTTTTTTTTOOKKKK................",
    "KKJOOTTTTTIITTTTJHHHHHHHOOJOTTTTTTTTTTOOOKKK...............",
    "KKJOOOOTTTTTITTTTJHHHHHHHOOJJTTTTTTTTTTOOOKKKK.............",
    "KKOOOOOJTTTTTIITTTJJHHHHHHOOOJOTTTTTTTTTOOOKKKK............",
    "KKJOOOOOJJTTTTTITTDDJHHHHHHHOOJJTTTTTTTTTOOOOKKK...........",
    "KKKJOOOOOOJTTTTTTTDDDJHHHHHHHOOOJOTTTTTTTTOOOOKKKKK........",
    ".KKJJOOOOOOJJTTTTTTDDDJJHHHHHHOOOJOTTTTTTTTOOOOKKKKKK......",
    ".KKJJJOOOOOOOJTTTTTTTDDDJHHHHHHOOOJJOTTTTTTTOJJJJJKKKKK....",
    ".KKKJJJOJOOOOOJJTTTTITTDDJDHHHHHHOOOJOTTTTTJJJJJJJJJKKKK...",
    "..KKHHHHOJOOOOOOJJTTTIITDDJJHHHHHHOOOJJOTJJJJJJJJJJJJJKKK..",
    "..KKKHHHHOTOOOOOOOJTTTTITTDDJDHHHHHOOOOJJJJJJJJJJJJJJJJKKK.",
    "...KKKHHHHHTTOOOOOOJJTTTIITDDDDDHHHHOOOJJJJJJJJJJJJJJJJJKK.",
    "....KKKHHHHHHTOOOOOOOJTTTTITTDDDDHHHHOOJJJJJJJJJJJJJJJJJKK.",
    ".....KKKKHHHHHHOOOOOOOOTTTTTTTTDDDDHHHHJJJJJJJJJJJJJJJJJKKK",
    "......KKKKHHHHHHHOOOOTOOOTTTTTTTDDDDDHJJJJJJJJJJJJJJJJJJJKK",
    "........KKKHHHHHHHOOOOTTOOTTTTTTTTDDDDJJJJJJJJJJJJJJJJJJJKK",
    ".........KKKHHHHHHHOOOOOTOOOTTTTTTHHHHJJJJJJJJJJJJJJJJJJJKK",
    "..........KKKHHHHHHHHOOOOTTOOTTHHHHHHHHJJJJJJJJJJJJJJJJJKKK",
    "...........KKKKHHHHHHHOOOOOTOOHHHHHHHHHJJJJJJJJJJJJJJJJJKK.",
    "............KKKKHHHHHHHOOOOOTHHHHHHHHHHJJJJJJJJJJJJJJJJJKK.",
    "..............KKKHHHHHHHHOOOHHHHHHHHHHHHJJJJJJJJJJJJJJJKKK.",
    "...............KKKHHHHHHHHOHHHHHHHHHHHHHHJJJJJJJJJJJJJKKK..",
    "................KKKHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJJKKKK...",
    ".................KKKHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJKKKKK....",
    "..................KKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK......",
    "...................KKKKHHHHHHHHHHHHHHHHHHHHHHHHKKKK........",
    ".....................KKKHHHHHHHHHHHHHHHHHHHHHHHKK..........",
    "......................KKKHHHHHHHHHHHHHHHHHHHHHKKK..........",
    ".......................KKKHHHHHHHHHHHHHHHHHHHHKK...........",
    "........................KKKHHHHHHHHHHHHHHHHHHHKK...........",
    ".........................KKKHHHHHHHHHHHHHHHHHKKK...........",
    "..........................KKKHHHHHHHHHHHHHHHKKK............",
    "...........................KKKHHHHHHHHHHHHHKKK.............",
    "............................KKKHHHHHHHHHHHKKK..............",
    ".............................KKKKKHHHHHKKKKK...............",
    "..............................KKKKKKKKKKKKK................",
    ".................................KKKKKKK..................."
  ] };

  const curl = { x: 27, y: 19, rows: [
    ".................TTTTTTT......",
    "...............TTIIIOOOTTT....",
    "..............TTOOOHHHOOOTT...",
    ".............TOOHHHDDDHHHOOT..",
    "............TTOHDDOOOOODDHOTT.",
    "...........TTOHDOOTTTTTOODHOT.",
    "...........TOOHDOTTDDDTTOOHOO.",
    "...........TOHDDDTDDDDDTTODHOO",
    "...........TOHDDDDDDDDDDTODHOO",
    "...........TOHDDDDDDDDDDTODHOO",
    ".......OOOOTOOHDDDDDDDTTOOHOO.",
    ".....OOOOOOTTOHDDOODDDOOODHOO.",
    "...OOOOODDDOOOOHDDOOOOODDHOOO.",
    "..TOODDDDDDDDOOOHHHDDDHHHOOO..",
    ".TOODDDDDDDDDDOOOOOHHHOOOOO...",
    "TTOHDOOTDDDDDDDHOOOOOOOOO.....",
    "TOODOOTTDDDDDOODOOOOOOO.......",
    "TOHDOTTDHHHDDDODHOO...........",
    "TIHDOTDDDDDDDDODHOO...........",
    "TIHHOTDDDDDDDDOHHOO...........",
    "TIOHOOTTDDDTTOOHOO............",
    "TIOHHOOTTTTTOOHHOO............",
    ".TOOHHHOOOOOHHHOOO............",
    "..TOOHHHHHHHHHOOT.............",
    "...TTOOOHHHOOOTT..............",
    "....TTTOOOOOTTT...............",
    "......TTTTTTT................."
  ] };

  const tip = { x: 36, y: 30, rows: [
    ".....HH.",
    "....HTTH",
    "....HTTH",
    "...HJJJH",
    ".HHJJJH.",
    "HTTJJH..",
    "HTTJH...",
    ".HHH...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const t = frame % 66;
    const a = t * Math.PI / 33;
    const roll = Math.sin(a) * .07;
    const dx = -Math.round(2 * Math.sin(a));
    tilt(stick, 24, 18, roll, dx, 0);
    tilt(curl, 24, 18, roll, dx, 0);
    const loose = pulse(t, 10, 22, 31, 48);
    tilt(tip, 24, 18, roll, dx - Math.round(2 * loose), -Math.round(2 * loose));
    return canvas;
  };
})();
return cinnamon_16bit;
},
function(){
const basil_16bit = (() => {
  // バジル　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#142328", Y: "#c9f764", V: "#0c472a", N: "#107334",
    U: "#35ad2f", L: "#86d538"
  };

  const stem = { x: 21, y: 12, rows: [
    ".........K.",
    "........KNK",
    ".......KNNK",
    "......KNNNK",
    ".....KNNNNK",
    ".....KNLNNK",
    ".....KNLNK.",
    ".....KNLNK.",
    "....KNNLNK.",
    "....KNNLNK.",
    "....KNLNNK.",
    "....KNLNNK.",
    "....KNLNNK.",
    "....KNLNNK.",
    "....KNLNNK.",
    "...KNNLNNK.",
    "...KNNLNK..",
    "...KNNLNK..",
    "...KNLNNK..",
    "...KNLNNK..",
    "...KNLNNK..",
    "...KNLNNK..",
    "...KNLNNK..",
    "..KNNLNNK..",
    "..KNNLNNK..",
    "..KNNLNNK..",
    "..KNLNNK...",
    "..KNLNNK...",
    "..KNLNNK...",
    "..KNLNNK...",
    ".KNNLNNK...",
    ".KNNLNNK...",
    ".KNNLNNK...",
    ".KNNLNNK...",
    ".KNLNNNK...",
    ".KNLNNNK...",
    ".KNLNNK....",
    "KNNLNNK....",
    "KNNLNNK....",
    "KNNNNNK....",
    "KNNNNNK....",
    ".KKKKK....."
  ] };

  const top = { x: 16, y: -2, rows: [
    "............KKK........",
    "..........KKKKKK.......",
    ".........KKKKVKKK......",
    ".......KKKKVVUVKKK.....",
    ".....KKKKKVVUUUVKKK....",
    "....KKKKVVUUUUUVVKK....",
    "...KKKVVVUULUUUUVKKK...",
    "...KKVVVUULLUUUUUVKKK..",
    "..KKKVVULLLLLUUUUUVKKK.",
    "..KKVVULYYLULUUUUUVVKK.",
    ".KKKVVLLYYLULUUUUUUVKK.",
    ".KKVVULLYYLULUUUUUUVKK.",
    "KKKVUULLLLLULUUULUNVKK.",
    "KKVVUULLLLUULUULUNNVKKK",
    "KKVVULNLLLUNLULUNNUVVKK",
    "KKVVULLNLUUNLULNNNUVVKK",
    "KKVVULLLNNUNLLUNNNUVVKK",
    "KKVVUULLUUNLLUNNNUUVVKK",
    "KKKVUULUUUULNNNNNUUVVKK",
    ".KKVUUUUUUULNNLNUUVVVKK",
    ".KKVUUUUUUULNLNUUUVVKKK",
    ".KKVVUUUUUULLNUUUUVVKK.",
    ".KKVVVUUUUNLNUUUUVVVKK.",
    ".KKKVVUUUUNLUUUUUVVKKK.",
    "..KKKVVUUUNLUUUUVVVKK..",
    "...KKKVVUUNLUUUUVVKKK..",
    "....KKKVVUUUUUUVVVKK...",
    ".....KKVVUUUUUVVVKKK...",
    ".....KKKVVUUUVVVKKK....",
    "......KKKVVUVVVKKK.....",
    ".......KKKVVVKKKK......",
    "........KKKVKKKK.......",
    ".........KKKKK.........",
    "..........KKK.........."
  ] };

  const upperleft = { x: 1, y: 7, rows: [
    ".KKKKKKK.....................",
    "KKKKKKKKKKKKKK...............",
    "KKVVVVVKKKKKKKKK.............",
    "KKVVVVVVVVVVVKKKKK...........",
    "KKVUULLLVVVVVVVKKKKK.........",
    "KKVNUULLLLLLVVVVVKKKKK.......",
    "KKVNUUUULLLLLLLUVVVKKKK......",
    "KKVVNUUUULYYYLLLUVVVVKKK.....",
    "KKKVNUUVLULLLLNLLUVVVVKK.....",
    ".KKVNNUUVLLULLNLLLUUVVKKK....",
    ".KKVVNUUUUVLLUUNLLLUUVVKK....",
    ".KKVVNNUUUUVVLUNUUUUUUVKKK...",
    ".KKVVNNVVVVVUVLLNUUUUUUVKK...",
    ".KKVVVNNUUUUUUVUNUUUUUUVKKK..",
    ".KKKVVNNUUUUUUUVVLLUUUUVVKK..",
    "..KKVVNNNUUUUUUUUVULLUUVVKKK.",
    "..KKKVVNNNUUUUUNNNVVULUNVVKK.",
    "...KKKVNNNNNNNNUUUUUVUUNVVKK.",
    "....KKKVNNNNNUUUUUUUUVVNVVKK.",
    ".....KKVVVNNNNNNNNNNNNNVNVKKK",
    ".....KKKVVVVNNNNNNNNNNNNNVVKK",
    "......KKKKVVVVNNNNNNVVVVVVVKK",
    ".......KKKKKKVVVVVVVVVVVKKKKK",
    ".........KKKKKKKVVVVKKKKKKKK.",
    "............KKKKKKKKKKKKK....",
    "...............KKKKKK........"
  ] };

  const upperright = { x: 26, y: 9, rows: [
    ".................KKKKKKKKKKKKKKK.",
    ".............KKKKKKKKKKKKKKKKKKKK",
    "..........KKKKKKKKVVVVVVVVVVVVVKK",
    ".........KKKKKVVVVVVVVVVVVNNNNVKK",
    "........KKKVVVVVUUUUUUUUUUUUUNVKK",
    ".......KKKVVVVUUNULLLLLLLLVUNVKKK",
    "......KKKVVVUULLNLLLLLLLVVUUNVKK.",
    ".....KKKVVULLLLLNLLLLLLVUUUNNVKK.",
    "....KKKVVULLYYYNLLLULLVUUUNNVVKK.",
    "....KKVVVULLLLLNLULLVUUUUNNNVVKK.",
    "...KKKVVULLLLLLULLVVUUUUUNNNVVKK.",
    "...KKVVVULLLLUULUVUUUUUUNNNVVKKK.",
    "...KKVVULLLLULLVVUUUUUUNNNNVVKK..",
    "..KKKVULLLULLVVVVVVVVVVNNNNVVKK..",
    "..KKVVULLULUVUUUUUUUUUNNNNVVKKK..",
    ".KKKVULULLVVUUUUUUUUUNNNNNVKKK...",
    ".KKVVULLUVUUUUUUUUUNNNNNNVKKK....",
    ".KKVLLUVVVVVVUUUUNNNNNNVVVKK.....",
    "KKKLNNVNUUUUUVVVVVNNNVVVVKKK.....",
    "KKVNVVNNNNNNNNNNNNNVVVVVKKK......",
    "KKVVVVVVVVNNNNNNNVVVVVVKKK.......",
    "KKKVVVVVVVVVVVVVVVVVVKKKK........",
    ".KKKVVVVVVVVVVVVVVVKKKKK.........",
    "..KKKKKKKVVVVVVVKKKKKK...........",
    "...KKKKKKKKKKKKKKKKK.............",
    "........KKKKKKKKK................"
  ] };

  const left = { x: -2, y: 24, rows: [
    "...........KKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKK.......",
    ".......KKKKKVVVVVVVVVKKK......",
    ".....KKKKKVVVVVVNNNNVVKKKK....",
    "....KKKKVVVNNNNUUUUNNNVKKKK...",
    "...KKKVVVNUULLLUUUUUNNNVVKKK..",
    "...KKVVNNUULYLNLLLLUUUNNNVKKK.",
    "...KKVNNUUYYLLNLLLUUUUUNVNVKKK",
    "..KKKVNNUYLLLLLNLUULUUVVNVVVKK",
    "..KKVNNULLLLLLLNULLUVVUNVVVVKK",
    "..KKVNULLLLUUUULLUVVUNNNVVVKKK",
    "..KKVNUUUUUUULLUVVUNNNNVVVVKK.",
    ".KKKVUUUUUULLUVVUNNNNNVVVVVKK.",
    ".KKVNUUUULLUVVUNNNNNNVVVVVVKK.",
    ".KKVNUUULUVVUVNNNNNNVVVVVVKKK.",
    ".KKVNUUUVVUNNNVVNNNNVVVVVVKK..",
    "KKKVUUVVNNNNNNNNVNNVVVVVVKKK..",
    "KKVNUUNNNNNNNNNNNNVVVVVKKKK...",
    "KKVNNNNNNNNVVVVVVVVVVKKKKK....",
    "KKKKVVVVVVVVVVVVVVVKKKKK......",
    ".KKKKKKKVVVVVVKKKKKKKK........",
    "...KKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKK..............."
  ] };

  const right = { x: 24, y: 25, rows: [
    ".........KKKKKKKK................",
    "......KKKKKKKKKKKKKKKK...........",
    "...KKKKKKKVVVVVVKKKKKKK..........",
    ".KKKKKKVVVVVUUUUVVVVVKKK.........",
    "KKKKVVVVVVUUUUUUUUUUVVKKKK.......",
    "KKVVVLLNUUUUUYYYYUUUUVVKKKK......",
    "KKVVVNULLUUUUUUUUUULUUNVVKKK.....",
    "KKVVNVVUULLLUUUUULLUUUUUVVKKK....",
    "KKKVVNUVVUUULLULLUUUUUUUUVVKK....",
    ".KKVVNNNUVVUUULLUUUUUUUUUUVKKK...",
    ".KKVVVNNNUUVVUUULLLUUUUUUUVVKK...",
    ".KKVVVVNNNNUUVVUUUULLUUUUUUVKKK..",
    ".KKKVVVVNNNNUUVVVUUUULLUUUUVVKK..",
    "..KKVVVVNNNNNNVUUVVUUUUUUUUUVKK..",
    "..KKVVVVVNNNNNVUUUUVVUUUUUUUVKKK.",
    "..KKKVVVVVNNNNVNNUUUUVVUUUUUNVKK.",
    "...KKKVVVVVNNNVNNNNNUVUVVUUUUVKKK",
    "....KKKVVVVNNNNNNNNNNVNNNNUUUNVKK",
    ".....KKKKVVVNNNNNNNNVNNNNNNNVVVKK",
    "......KKKKVVVVVNNNNNVNNNNNVVVVKKK",
    "........KKKVVVVVVVVNNNNVVVVVKKKK.",
    ".........KKKKKVVVVVVVVVVVVKKKKK..",
    "..........KKKKKKKKKKVVVVKKKKK....",
    ".............KKKKKKKKKKKKKK......",
    "...................KKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const a = t * Math.PI / 33;
    tilt(top, 28, 27, .11 * Math.sin(a));
    tilt(upperleft, 26, 28, .14 * Math.sin(a + .4));
    tilt(upperright, 28, 29, .17 * Math.cos(a));
    paint(stem);
    tilt(left, 24, 31, .18 * Math.sin(a - .7));
    tilt(right, 27, 31, -.14 * Math.cos(a - .9));
    const light = pulse(t, 12, 19, 24, 34);
    if (light > .2) span(23, 9, Math.round(light * 3), "Y");
    return canvas;
  };
})();
return basil_16bit;
},
function(){
const maitake_16bit = (() => {
  // マイタケ　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32202b", D: "#482933", H: "#694641", J: "#947061",
    O: "#b58b6a", T: "#ceac85", I: "#ebceaa", F: "#fff0d1"
  };

  const stalks = { x: 5, y: 5, rows: [
    ".....................KKK.........................",
    "....................KKKKK........................",
    "....................KKOKKK.......................",
    "..........KKK.......KKOOKKK......................",
    ".........KKKKK......KKOOOKK......................",
    ".........KKOKKK.....KKOOOKKK.........KKK.........",
    ".........KKOOKK....KKKOOOOKKK.......KKKKK........",
    ".........KKOOKKK...KKOOOOOOKK......KKKOKK........",
    ".........KKKOOKKK..KKOOOOOOKK......KKOOKK........",
    "..........KKOOOKK..KKOOOOOOKKK....KKKOOKK........",
    "..........KKOOOKKK.KKOOOOOOOKK...KKKOOOKK........",
    "..........KKOOOOKKKKKOOOIIIOKK...KKOOOKKK........",
    ".KKK......KKKOOOOKKKKOOOIIIOKK..KKKOOOKK.........",
    "KKKKKK.....KKOOOOOKKKOOOIIIOKKK.KKOOOOKK.....KKK.",
    "KKOKKKKK...KKOOOOOKKKOOOIIIOOKKKKKOOOOKK....KKKKK",
    "KKOOOKKKK..KKOOOOOOKOOOOIIIIOKKKKOOOOOKK...KKKOKK",
    "KKOOOOOKKKKKKKOOOOOOOOOOIIIIOKKKOOOOOOKK..KKKOOKK",
    "KKOOOOOOKKKKKKIOOOOOOOOOIIIIOKKKOOOOOKKK.KKKOOOKK",
    "KKOOOOOOOOKKKKIIOOOOOOOOIIIIOKKOOOOOOKK.KKKOOOKKK",
    "KKOOOOOOOOOKKKIIOOOOOOOOIIIIOOOOOOOOOKKKKKOOOOKK.",
    "KKOOIOOOOOOOOKIIIOOOOOOOIIIIOOOOOIOOOKKKKOOOOOKK.",
    "KKOOIIIOOOOOOOIIIIOOOOOOIIIIOOOOIIOOOKKKOOOIOOKK.",
    "KKOOIIIIIOOOOOOIIIOOOOOOIIIIOOOIIIOOOKKOOOIIOOKK.",
    "KKOOIIIIIIIOOOOIIIIOOOOOIIIIIOOIIIOOKKOOOIIOOKKK.",
    "KKOOIIIIIIIIIOOIIIIIOOOTTIIIIOIIIIOOKOOOIIIOOKK..",
    "KKOOOIIIIIIIIIIIIIIIIOOTTTTIIIIIIIOOOOOIIIOOOKK..",
    "KKOOOIIIIIIIIIIITIIIIIITTTTIIIIIIIOOOOIIIIOOOKK..",
    "KKOOOIIIIIIIIIIITTIIIIIITTTIIIIIIOOOOIIIIIOOOKK..",
    "KKOOOIIIFFIIIIIIITIIIIIITTTIIIIIIOOOIIIIIOOOKKK..",
    "KKOOOIIIIFFFFIIIITTIIIIITTTIIIIIIOOIIIIIIOOOKK...",
    "KKOOOIIIIFFFFFFFFITIIIIITTTTIIIIIOIIIIIIIOOOKK...",
    "KKOOOOIIIIFFFFFFFFTTIIIITTTTIIIIIIIIIIIIOOOKKK...",
    "KKKOOOOIIIIFFFFFFFFTTIIITTTTIIIIIIIIIIIIOOKKK....",
    ".KKKOOOOIIIFFFFFFFFITTIIITTTIIIIFIIIIIIOOKKK.....",
    "..KKKKOOOOIIFFFFFFFFITTIITTTIIIFFIIIIIIOKKK......",
    "...KKKKOOOOIIFFFFFFFITTTTTTIIIFFIIIIIIOKKK.......",
    ".....KKKOOOOIFFFFFFFIITTTTIIIFFFIIIIOOKKK........",
    "......KKKKOOOIFFFFFFIITTTIIIFFFITIIOOKKK.........",
    ".......KKKKOOIIFFFFFFFITIIIFFFFTIOOOKKK..........",
    ".........KKOOOIFFFFFFFFFIIFFFFITIOOOKK...........",
    ".........KKKOOITTFFFFFFFFFFFFFTIOOOKKK...........",
    "..........KKKOOTTFFFFFFFFFFFFTIIOOOKK............",
    "...........KKOOTTFFFFFFFFFFFFIIOOOKKK............",
    "...........KKKOOIIFFFFFFFFFFIIIOOOKK.............",
    "............KKKOIIIIIIIIIIIIIIOOOKKK.............",
    ".............KKOOOOOOOOOOOOOOOOOOKK..............",
    ".............KKKOOOOOOOOOOOOOOOOKKK..............",
    "..............KKKKKKKKKKKKKKKKKKKK...............",
    "...............KKKKKKKKKKKKKKKKKK................"
  ] };

  const back = { x: 3, y: 2, rows: [
    "..............KKKKK............................",
    "............KKKKKKKKK....KKKKK.................",
    "...........KKKKHHHKKKKKKKKKKKKKK......KKKKK....",
    "..........KKKHHJJJJHKKKKKKHHHKKKKK..KKKKKKKKK..",
    "....KKKKK.KKHHHHHHHHHKHHHHHHHHHKKKKKKKKJJJKKKK.",
    "..KKKKKKKKKKDHHHJJHHHHJHHHHHHHJJJKKKKJJOOOOJKKK",
    ".KKKKJJJKKKKDDDHHHJJJHHDOOOHJJJJJJJJJJJJJJJJJKK",
    "KKKJJOOOOJKKKDJJJHHDHJJDDDHJOOJJJOOOHJJJJJJJHKK",
    "KKJJJJJJJJJKJJJJJJJJDDHHDJJHJJOOJJJTTTHJJJHHHKK",
    "KKHJJJJJJJHJJJJJJOOOOJDDJJJHHHHJOOJJJHHHHHHHKKK",
    "KKHHHJOOJJJHJJJJJJJJJJJDHJJJHHHHHJJJJJJHHHKKKK.",
    "KKKHHHJJOOJHHTTTJJJJJJHIHHHJJJHHHHJJJJJJJHHHKK.",
    ".KKKKJJJJJOOHHHHHJJJHHHIIHHHHHHHTHHHJJJHHHHKKK.",
    ".KKHHHJJJJJJJJHHHHHHHHTIIFIHHHIITIHHHHHHHHKKK..",
    ".KKKHHHHHJJJJJJJHHHHHHTIIFIDDHIIITIIHHHHHHKK...",
    "..KKKHHHHHHJJJHHHIHHHIITFIDDDHHIITIIFIHHHKKK...",
    "...KKKHIHHHHHHHHIIHHDDITFDDDKKHHITIIFHHHKKK....",
    "....KKKHIIIHHHIFIHHHKDDIDDDKKKKHIITFIHHKKK.....",
    ".....KKHHIITIIFIHHHKKKDDDDKKKKKKHITFHHHKK......",
    ".....KKKHHITIIFHHHKKKKKKKKKK..KKHHIHHHKKK......",
    "......KKKHIITFIHHKKK.KKKKKK...KKKHHHHKKK.......",
    ".......KKKHITFHHHKK............KKKKKKKK........",
    "........KKHHIHHHKKK.............KKKKKK.........",
    "........KKKHHHHKKK.............................",
    ".........KKKKKKKK..............................",
    "..........KKKKKK..............................."
  ] };

  const left = { x: -1, y: 13, rows: [
    "............KKK...................",
    "..........KKHHHKK....KKK..........",
    ".........KHHJJJJHK.KKHHHKKK.......",
    "........KHHHHHHHHHKHHHHHHHHKK.....",
    "........KDHHHHHHHHHHHHHHJJJJHK....",
    "........KDDDHJJHHHDHHHHHHHHHHHK...",
    "......KKKKDDHHHJJJDDOOOHHHHHHDK...",
    "...KKKJJJKKKDHJOOOODDDDDHHHDDDK...",
    "..KJJJJJJJDDDJJJJJJJJDDDDDDDDK....",
    ".KJOJJJJJJJDJHJJJJJHHHHHDDDDDK....",
    "KJJJOOJJJJHJJHHJJJHHHHHDIIDDK.....",
    "KHJJHHOOJJJTTTHHHHHHHDDDIDDDKK....",
    "KHHJJHHHOOHJJJJHHHDDDDDIDDDHHHKK..",
    ".KHHHHHJJJHHJJJHHHHDDIFIDHHJJJJHK.",
    "..KHHHIHJJJHHHHHHHHHHHHDHHHHHHHHHK",
    "..KHHIIHHJJJHHJJHHHHJJJJDHHHHHHHDK",
    "...KHHIIHHHHHDHHJJJHHHOOODDHHHDDDK",
    "....KHHIIHHHHDDDHDHJJHHHHDDDDDDDK.",
    "....KHHIITDHHHDDDDDDHHHHHHHDDDKK..",
    ".....KHHITDDDHHHDDDDDDHHHHHHHDDDK.",
    "......KHHITDDDDDDDITDDDDHHHDDDDK..",
    ".......KHITFHDDDIIITIIDDDDDDDDK...",
    ".......KHHIHHHKDIIITIIIIDDDDDDK...",
    "........KHHHHK.KDIIITIIFIIDDDK....",
    ".........KKKK..KDDIITIIFIDDDK.....",
    "................KDDITIIFDDDK......",
    ".................KDIITFIDDK.......",
    "..................KDITFDDDK.......",
    "..................KDDIDDDK........",
    "...................KDDDDK.........",
    "....................KKKK.........."
  ] };

  const right = { x: 27, y: 12, rows: [
    ".....................HHH.........",
    ".......HHH.........HHHHHHH.......",
    ".....HHHHHHHH.....HHHJJJJHH......",
    "....HHHJJJHHHHH..HHHHHHHHHHH.....",
    "...HHHHHHHHHHHHHHHDHHHHHHHDH.....",
    "...HDHHHJJHHHHHHHHDDDHHHDDDH.....",
    "...HDDDDHHJJJHHHOOODDDDDDDHHHH...",
    "....HDDDDDHHHJJDHHHHHDDDHHHJJJH..",
    "....HDDDDDDDHHJDDDJJJDDDHHJOOOOH.",
    ".....HDDIIDHHHHJJJJJJJDDDJJJJJJJH",
    "......HDDIIDHHJOJJJJJJJDJHJJJJJHH",
    ".......HDIIDDJJJOOJJJJHJJHHJJJHHH",
    "........HDIIDHJJHHOOJJJTTTHHHHHH.",
    ".........HDIIHHJJHHHOOHJJJJHHHH..",
    "....HHH..HDDIIHHHHHJJJHHJJJHHHH..",
    "..HHJJJHHHHDDITHHHIHJJJHHHHHHHHH.",
    ".HJJOOOOJJJHDIIHJJJJOOOOJHHIHHH..",
    "HJJJJJJJJJJJJDJJJJJJJJJJJJIHHHH..",
    "HHJJJOOJJJJJJJJJJHJJJJJJJHHHHH...",
    "HHHHJHJOOOOJJHTTTHHHJJJHHHHHH....",
    ".HHHHHHHJJJOOHHHJJHHHHHHHHHH.....",
    ".HHHHHHHHHJJOOHHHHHHHHHFHHHH.....",
    "..HHHHIIHJJJJJJJHHHIIHHHHHH......",
    "...HHHHIIHJJJJJJJHIIHHHHHH.......",
    "....HHHHIHHHJJJHHHIHHHHHH........",
    ".....HHHHIHHHHHHHIHHHHH..........",
    "......HHHHIIHHHFIHHHHH...........",
    ".......HHHHIITFIHHHHH............",
    "........HHHHITFHHHH..............",
    "..........HHHIHHHH...............",
    "...........HHHHHH................",
    "............HHHH................."
  ] };

  const front = { x: 17, y: 12, rows: [
    "...................HHH....",
    ".....HHH.........HHJJJHH..",
    "...HHJJJHHH.....HJJOOOOJH.",
    "..HJJOOOJJJHH..HJJJJJJJJJH",
    ".HJJJJJJJJJJJHHHHJJJJJJJHH",
    ".HHJJJOOJJJJJJJJHHHJJJHHHH",
    ".HHHHHJJOOOJJJTTTHHHHHHHH.",
    "..HHHHHHJJJOOHJHHHJHHHHH..",
    "..HHHHHHHHJJOHHJJJJHHHHH..",
    "..HHHHHHHHJJJHHHHHHHHHHHH.",
    ".HHJHHHHHHHJHDHHHHHDHHHH..",
    "HHHHJJHHHHDHHDDHHHDDHHH...",
    "HDHHDDJJHHHOOODDDDDHHH....",
    "HDDHHDDDJJDHHHHDDDHHH.....",
    ".HDDDDDHHHDDHHHDDHHHH.....",
    "..HDDDIDHHHDDDDDDDDH......",
    "..HDDIIDDHHHDDDIDDH.......",
    "...HDDIIDDDDDFIDDDH.......",
    "....HDDIIDDDIFDDDH........",
    "....HDDIITIJJJDDHHHH......",
    "...HHJJJIJJOOOOJHJJJHH....",
    "..HJJOOOJJJJJJJJJOOOOJH...",
    ".HJJJJJJOOJJJTTTJJJJJJJH..",
    ".HHJJJJJHHOOJJHJJJJJJJHH..",
    ".HHHHHJJJHHHJJHHHJJJHHHH..",
    "..HHHHHHJJJHHHJHHHHHHHH...",
    "...HHHHHHHHHHHHHHHHHHH....",
    ".....HHIHHHIIIHHHIHHH.....",
    "......HHIIITIIIFIHHHH.....",
    "......HHHIITIIFIHHHH......",
    ".......HHHITIIFHHHH.......",
    "........HHIITFIHHH........",
    ".........HHITFHHHH........",
    ".........HHHIHHHH.........",
    "..........HHHHHH..........",
    "...........HHHH..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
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
    const t = frame % 66;
    const open = pulse(t, 6, 23, 29, 48);
    paint(stalks);
    stretch(back, 27, 21, 1 + open * .06, 1 + open * .15);
    tilt(left, 24, 40, -.18 * open);
    tilt(right, 34, 40, .18 * open);
    wave(front, x => Math.sin(x * .29 + t * Math.PI / 11) * .85 * open - 2 * open);
    return canvas;
  };
})();
return maitake_16bit;
},
function(){
const salad_16bit = (() => {
  // グリーンサラダ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#78768f", S: "#8393b4", A: "#b2bcd1",
    C: "#dee6ed", W: "#fffef8", M: "#7e1933", E: "#be1833",
    R: "#f53a49", P: "#ff837f", I: "#eeffb8", F: "#fff1ca",
    V: "#15522b", N: "#298129", U: "#66bd22", L: "#b3ed43"
  };

  const back = { x: -1, y: 7, rows: [
    "........................KKKKKKKKKKKKK........................",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKKKKKCCCCCCCCCCCKKKKKKKKKKKKK............",
    ".........KKKKKKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKKKKKK.........",
    ".......KKKKKKCCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCCKKKKKK.......",
    ".....KKKKKCCCCCCCAAAAAAAAVVVVVVVVVVVAAAAAAAACCCCCCCKKKKK.....",
    "....KKKKCCCCCAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVAAAAACCCCCKKKK....",
    "...KKKCCCCAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAAACCCCKKK...",
    "..KKKCCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCCKKK..",
    ".KKKCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCKKK.",
    "KKKCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCKKK",
    "KKCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCKK",
    "KKCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCKK",
    "KKCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCKK",
    "KKBCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCBKK",
    "KKBBCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCBBKK",
    "KKBBBCCCAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAACCCBBBKK",
    "KKKBBBCCCCAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAAACCCCBBBKKK",
    ".KKKBBBBCCCCCAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVAAAAACCCCCBBBBKKK.",
    "..KKKBBBBBCCCCCCCAAAAAAAAVVVVVVVVVVVAAAAAAAACCCCCCCBBBBBKKK..",
    "...KKKBBBBBBBCCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCCBBBBBBBKKK...",
    "....KKKKBBBBBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBBKKKK....",
    ".....KKKKKBBBBBBBBBBBBBBBCCCCCCCCCCCBBBBBBBBBBBBBBBKKKKK.....",
    ".......KKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKK.......",
    ".........KKKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKKK.........",
    "............KKKKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKKKKK............",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "........................KKKKKKKKKKKKK........................"
  ] };

  const lettuce = { x: 0, y: -2, rows: [
    "...........................KKKKKK...........................",
    ".............KKKKKK......KKKKKKKKKKKKKKKK...................",
    "..........KKKKKKKKKKKK..KKKKUUUNKKKKKKKKKKK.................",
    ".........KKKKKUUUNKKKKKKKKULLLUUUNKUUUNNKKKKK...............",
    "........KKKUULLLUUUUNKKKKULLLLLUUULLLUUUUNKKKK..............",
    ".......KKKULLLLLLLUUUNUUULLLLLLULLLLLLLUUUNNKKKKKKK.........",
    ".......KKULLLLLLLLLUULLLULLLLLULLLLLLLLLUUUNNKKKKKKKKK......",
    "......KKKULLLLLLLLULLLLLULLLLULLLLLLLLLLLUUUNKUUUNKKKKK.....",
    "....KKKKKLLLLLLLLULLLLLLUULLLULLLLLLLLLLLUUUULLLUUUNNKKK....",
    "...KKKKUULLLLLLLLULLLLLLNUULLLLLLLLLLLLLLLUULLLLLUUUNNKKK...",
    "..KKKULLULLLLLLLLLLLLLLLLUUUULLLLLLLLLLLLLULLLLLLLUUUNNKK...",
    ".KKKULLLUULLLLLLULLLLLLLLNUUULLLLLLLLLLLLLLLLLLLLLLUUNNKK...",
    ".KKULLLLNULLLLLLULLLLLLLLLNNUULLLLLLLLLLLULLLLLLUUUNUUNKKK..",
    "KKKLLLLLLUULLLLLUULLLLLLLLLNNULLLLLLLLLNLULLLLULLLUUUNNNKK..",
    "KKULLLLLLUUUULLLNULLLLLLLLNUNUULLLLLLLNNNUULLULLLLLUUUNNKKK.",
    "KKULLLLLLNUUUUUUUUULLLLLLNNNUUUULLLLLNNNNNUUULLLLLLLUUUNNKK.",
    "KKUULLLLLLNUUUUUUUUUULLLNNNNNNUUUULLLUNNNUUULLLLLLLLLUUNNKK.",
    "KKNUULLLLLUNNNUUUNUUUUUUUNNNUNNUUUUUUUUNUUNULLLLLLLLLUUUNKKK",
    "KKKUUULLLUNNNNNNNNNUUUUUUUNUNNNNUUUUUUUUUNNULLLLLLLLLUUUNNKK",
    ".KKNUUUUUNNNNNNNNNKNNNUUUNNNNNKNNNNUUUNNNNNUULLLLLLLUUUUNNKK",
    ".KKNNUUUUUNNNNNNKKKKNNNNNNNNNKKKKNNNNNNNNNKNUULLLLLUNUUNNNKK",
    ".KKKNNNUUUNNNNNKKKKKKKKNNNKKKKKKKKKNNNNNKKKKUUULLLUNNNUNNKKK",
    "..KKKNNNNNNNNNKKK..KKKKKKKKKKK..KKKKKKKKKKKKNUUUUUNNNNNNNKK.",
    "...KKKKKNNNKKKKK......KKKKK.......KKKKKKK.KKNNUUUUUNNNNNNKK.",
    "....KKKKKKKKKKK...........................KKKNNNUUUNNNNNKKK.",
    ".......KKKKK...............................KKKNNNNNNNNNKKK..",
    "............................................KKKKKNNNKKKKK...",
    ".............................................KKKKKKKKKKK....",
    "................................................KKKKK......."
  ] };

  const tomato = { x: 7, y: 8, rows: [
    "......KKKKKK.........................KKKKK......",
    "....KKRRRRREKK.....................KKEEEEEKK....",
    "...KRRPPPRRRREK...................KERRRRREEEK...",
    "..KRPPPPPPPRRREK.................KRPPPPPRRREEK..",
    ".KRRPWWWWPPRRRREK...............KRPPWWWPPRRREMK.",
    ".KRPPWWWWPPPRRREEK..............KRPPPPPPPRRREEK.",
    ".KRRPPPPPPPRRRREEK.............KRRPPPPPPPRRRREK.",
    "KRRPPPPPPPPRRRRREK.............KRRRPPPPPRRRRREMK",
    "KMRPPRPPPRRRRRREEMK............KRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRRRREEMK............KMRRRRRRRRRRREEMK",
    "KMRRRRRRRRRRRRREEMK.............KRRRRRRRRRRREMK.",
    ".KERRRRRRRRRRREEEK..............KMRRRRRRRRREEMK.",
    ".KMERRRRRRRRREEEMK..............KMMERRRRREEEMMK.",
    ".KMMEERRRRREEEEMMK...............KMMMEEEEEMMMK..",
    "..KMMEEEEEEEEEMMK.................KMMMMMMMMMK...",
    "...KMMMEEEEEMMMK...................KKKMMMKKK....",
    "....KMMMMMMMMMK.......................KKK.......",
    ".....KKKMMMKKK..................................",
    "........KKK....................................."
  ] };

  const cucumber = { x: 21, y: 2, rows: [
    "........VVVVV........",
    "......VVNNNNNVV......",
    "....VVNNNNNNNNNVV....",
    "...VNNNNNLLLNNNNNV...",
    "..VNNNLLLIIILLLNNNV..",
    "..VNNLLIIIIUIILLNNV..",
    ".VNNLLIFFFUUUIILLNNV.",
    ".VNNLIIFFFUUUIIILNNV.",
    "VNNNLIIIIIUUUIIILNNNV",
    "VNNLIIIIIIIUIIIIILNNV",
    "VNNLIIUUUIIIIUIIILNNV",
    "VNNLIUUUUUIIUUUIILNNV",
    "VNNNLIUUUIIIUUUILNNNV",
    "VVNNLIIIIIIIUUUILNNVV",
    ".VNNLLIIIIIIIUILLNNV.",
    ".VVNNLLIIIIIIILLNNVV.",
    "..VNNNLLLIIILLLNNNV..",
    "..VVNNNNNLLLNNNNNVV..",
    "...VVVNNNNNNNNNVVV...",
    "....VVVVNNNNNVVVV....",
    "......VVVVVVVVV......",
    "........VVVVV........"
  ] };

  const leaves = { x: 3, y: 12, rows: [
    ".....................................VVVVVVV.........",
    ".................................VVVVUUUNNNNV........",
    "................................VNNUUUUUUUNNV........",
    "....................VV.........VNUUUUUUUUNNNV........",
    "..................VVLLVVV......VNUUUULLUNNNNV......V.",
    ".....VVVV........VNLLLLLLV....VNUUUULLLNNNNNVVV..VVNV",
    ".VVVVNLLLVV.....VLLLLLLLLLV...VNUULLLLUNNNNNUUUVVNNNV",
    "VNLLLLLLLLNVV.VVLLLLLLLLLLLV.VNNULLLLUNNNUUUUUUUUUNNV",
    ".VLLLLLLLLLNNVNNLLLLLLLLLLLLVVNUULLUUNNNUULLLLLLUUUV.",
    ".VNLLLLLLLLLLNNNLLLLLLLLLLLLLNNUUUUUNNNUUULLLLLLUUUUV",
    "..VLLLLLLLLLLLNNLLLLLLLUUULLLNNNNNNNNNNUUUUUUUUUUUUUV",
    "...VLLLLLLLLLLLNLLLLLLLUUUUUNNNNNNNNNNNUUUUUUUUUUUUUV",
    "...VLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNNNNNNNUUUUUUUUUUUV.",
    "....VNLLLLLLLLNNUULLLUUUUUUNNNNNNNNNNNNNNUUUUUUUUUV..",
    ".....VNNLLLNNNNNNUUUUUUUUUUNNNUUNNNNNNNNNNNNUUUNNNV..",
    "......VNNNNNNNNNNUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNV..",
    ".......VNNNNNNNNNUUUUUUUUUUUUUUUNNNNNNNNNNNVVVVVVV...",
    ".......VNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVVVV..........",
    "........VNNNNNNNVVVVVVVVVVVVVV.......................",
    ".........VVVVVVV....................................."
  ] };

  const bowl = { x: -1, y: 17, rows: [
    ".KKKK...................................................KKKK.",
    "KKKKKKK...............................................KKKKKKK",
    "KKBBKKKKKK..........................................KKKKKBBKK",
    "KKBBBBKKKKKK......................................KKKKKBBBBKK",
    "KKBBBBBBBKKKKKKK.............................KKKKKKKKBBBBBBKK",
    "KKKACCBBBBBKKKKKKKKKKK.................KKKKKKKKKKKKBBBBBBBBKK",
    ".KKBCWWCBBBBBBBKKKKKKKKKKKKK....KKKKKKKKKKKKKKBBBBBBBWWAABBKK",
    ".KKBACWWWWWBBBBBBBBBBKKKKKKKKKKKKKKKKKKKBBBBBBBBBBAWWCCAABKKK",
    ".KKBBCWWWWWWWWWBBBBBBBBBBBBKKKKKKBBBBBBBBBBBBAAAWWWCCCAAABKK.",
    ".KKKBCCWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAACWWCCCCCCAAABKK.",
    "..KKBCCCCCWWWWWWWWWWWWWWWWWWWWWWAAAAAACCCCWWWWCCCCCCCAAABBKK.",
    "..KKBBCCWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAABKKK.",
    "..KKKBCCWWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWCCCCWCCCCCCCCCAAABKK..",
    "...KKBBCCWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCWWWWCCCCCCCCCAAABKKK..",
    "...KKKBBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAABKK...",
    "....KKBBBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAABKKK...",
    "....KKKBBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAABBKK....",
    ".....KKBBBCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAABBKKK....",
    ".....KKKBBBCCCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAABBKK.....",
    "......KKKBBBCCCCCCCCCWWWWWWWWWWWWWWCCCCCCCCCCCAAAAABBKKK.....",
    ".......KKKBBBCCCCCCCCCCCCCWWWWWCCCCCCCCCCCCCCAAAAABBKKK......",
    "........KKKBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAABKKKK.......",
    ".........KKKBBBBBAACCCCCCCCCCCCCCCCCCCCCCAAAAAABBKKKK........",
    "..........KKKBBBBBBAAAACCCCCCCCCCCCCCCAAAAAAABBKKKK..........",
    "...........KKKBBBBBBBBBBAAACCCCCAAAAAAAAAAABBBKKKK...........",
    "............KKKKBBBBBBBBBBBBBBBBBBAAAAAAABBBKKKK.............",
    ".............KKKKKKBBBBBBBBBBBBBBBBBBBBBBBKKKKK..............",
    "...............KKKKKKSSSSSSSSSSSSSSSSSSSKKKKK................",
    "..................KKKSSSSSSSSSSSSSSSSSSSKKK..................",
    "...................KKKKKKKKKKKKKKKKKKKKKKK...................",
    "....................KKKKKKKKKKKKKKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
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
    const t = frame % 60;
    const rise = pulse(t, 5, 16, 19, 33);
    const settle = pulse(t, 27, 34, 36, 48);
    paint(back);
    stretch(lettuce, 29, 23, 1 + rise * .055, 1 + rise * .17 - settle * .035);
    paint(tomato, 0, -Math.round(rise * 2));
    tilt(cucumber, 31, 13, .31 * rise, 0, -Math.round(rise * 2));
    wave(leaves, x => Math.sin(t * Math.PI / 10 - x * .23) * (rise + settle) - rise);
    paint(bowl);
    return canvas;
  };
})();
return salad_16bit;
},
function(){
const lemonade_16bit = (() => {
  // レモネード　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192f", S: "#6286a4", A: "#acdaf1", C: "#dcf6fb",
    W: "#fffcf5", O: "#e89616", T: "#efce57", G: "#ffcb18",
    Y: "#ffee69", I: "#fff8bb", F: "#fffdd8"
  };

  const drink = { x: 1, y: -2, rows: [
    "................KKKKKKKKKKKKK................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKKKSSSSSSSSSSSKKKKKKKKKKKK.....",
    "...KKKKKKSSSSSSSCCCCCCCCCCCCCSSSSSSSKKKKKK...",
    "..KKKKSSSCCCCCCCCAAAAAAAAAAACCCCCCCCSSSKKKK..",
    ".KKKSSCCCCAAAAAWWWWWWWWWWWAAAAAAAAACCCCSSKKK.",
    "KKKSCCCAAWWWWWWWWWWWWWWWWWWWWWWWAAAAAACCCSKKK",
    "KKSCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAACCCSKK",
    "KKSSCCCAAWWWWWWWWWWWWWWWWWWWWWWWAAAAAACCCSKKK",
    "KKSSSSCCCCAAAAAWWWWWWWWWWWAAAAAAAAACCCCSSSKK.",
    "KKSSCCSSSCCCCCCCCAAAAAAAAAAACCCCCCCCSSSASSKK.",
    "KKSSCCCCCSSSSSSSGGGGGGGGGGGCCSSSSSSSCCAASSKK.",
    "KKSSCCCCCGGGGGGYYYYYYYYYYYGGGGGGGGCCCCAASSKK.",
    "KKSSACGGGYYYYYYYYYYYYYYYYYYYYYYYGGGGGCAASSKK.",
    "KKKSAGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGAASKKK.",
    ".KKSGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGSSKK..",
    ".KKSSGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGOSSKK..",
    ".KKSSOGGGYYYYYYYYYYYYYYYYYYYYYYYGGGGGGOSSKK..",
    ".KKSSOGYYGGGGGGYYYYYYYYYYYGGGGGGGGGGGGOSSKK..",
    ".KKSSOGYYYYYYYYYGGGGGGGGGGGYYYYYYGGGGGOSSKK..",
    ".KKSSOGGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGOSSKK..",
    ".KKSSCGGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK..",
    ".KKSSAOGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK..",
    ".KKSSAOGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK..",
    ".KKSSAOGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK..",
    ".KKSSAOGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK..",
    ".KKKSAOGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOASKKK..",
    "..KKSAOGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOSSKK...",
    "..KKSAOGGYYYYYYYYYYYYYYYYYYYYYYGGGGGGOSSKK...",
    "..KKSAOGGYYYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK...",
    "..KKSAOGGYYYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK...",
    "..KKSSOGGYYYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK...",
    "..KKSSOOGYYYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK...",
    "..KKSSAOGYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK...",
    "..KKSSAOGYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK...",
    "..KKSSAOGYYYYYYYYYYYYYYYYYYYYYYGGGGGOASSKK...",
    "..KKSSAOGGYYYYYYYYYYYYYYYYYYYYGGGGGGOASSKK...",
    "..KKSSAOGGYYYYYYYYYYYYYYYYYYYYGGGGGGOASSKK...",
    "..KKKSAOGGYYYYYYYYYYYYYYYYYYYYGGGGGOOASKKK...",
    "...KKSAOGGYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK....",
    "...KKSAOGGYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK....",
    "...KKSAOGGYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK....",
    "...KKSAOGGYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK....",
    "...KKSAOOGYYYYYYYYYYYYYYYYYYYYGGGGGOOSSKK....",
    "...KKSAOOGGYYYYYYYYYYYYYYYYYYGGGGGGOOSSKK....",
    "...KKSAAOGGYYYYYYYYYYYYYYYYYYGGGGGGOASSKK....",
    "...KKSSAOGGYYYYYYYYYYYYYYYYYYGGGGGOOASSKK....",
    "...KKSSAOGGYYYYYYYYYYYYYYYYYYGGGGGOOASSKK....",
    "...KKSSAOGGYYYYYYYYYYYYYYYYGGGGGGGOOASSKK....",
    "...KKSSAOOGGGGGGGYYYYYYYGGGGGGGGGGOOASSKK....",
    "...KKKSAOOOGGGGGGGGGGGGGGGGGGGGGGGOOASKKK....",
    "....KKSAAOOOGGGGGGGGGGGGGGGGGGGGGOOASSKK.....",
    "....KKSAACOOOGGGGGGGGGGGGGGGGGGOOOAASSKK.....",
    "....KKSAACCOOOOOOOOOOOOOOOOOOOOOCCAASSKK.....",
    "....KKSSACCCOOOOOOOOOOOOOOOOOOOCCCAASSKK.....",
    "....KKSSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSKK.....",
    "....KKSSSAAAIIWWWWWWWIIIIIIAAAAAAAAASSKK.....",
    "....KKKSSSAAAAAAAAAAAAAAAAAAAAAAAASSSKKK.....",
    ".....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK......",
    "......KKKKSSSSSSSSSSSSSSSSSSSSSSSSKKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const lemon = { x: 10, y: 17, rows: [
    "...........OOOOO...........",
    "........OOOGGGGGOOO........",
    "......OOGGGFFFFFGGGOO......",
    ".....OGWFFFFFFFFFFFGGO.....",
    "....OGWFFFFGGFGGFFFFGGO....",
    "...OGWFFFGGGGFGGGGFFFGGO...",
    "..OGWFFGGGYYYFYYYGGGFFGGO..",
    "..OWFFGFGGYYYFYYYGGFGFFGO..",
    ".OWFFFGGFGYYYFYYYGFGGFFFGO.",
    ".OGFFGGGGFGGGFGGGFGGGGFFGO.",
    ".OGFFGYYYGFGGFGGFGYYYGFFGO.",
    "OGFFGGYYYGGFGFGFGGYYYGGFFGO",
    "OGFFGGYYYGGGFFFGGGYYYGGFFGO",
    "OGFFFFFFFFFFFFFFFFFFFFFFFGO",
    "OGFFGGYYYGGGFFFGGGYYYGGFFGO",
    "OGFFGGYYYGGFGFGFGGYYYGGFFGO",
    ".OGFFGYYYGFGGFGGFGYYYGFFGO.",
    ".OGFFGGGGFGGGFGGGFGGGGFFGO.",
    ".OGFFFGGFGYYYFYYYGFGGFFFGO.",
    "..OGFFGFGGYYYFYYYGGFGFFGO..",
    "..OGGFFGGGYYYFYYYGGGFFGGO..",
    "...OGGFFFGGGGFGGGGFFFGGO...",
    "....OGGFFFFGGFGGFFFFGGO....",
    ".....OGGFFFFFFFFFFFGGO.....",
    "......OOGGGFFFFFGGGOO......",
    "........OOOGGGGGOOO........",
    "...........OOOOO..........."
  ] };

  const ice = { x: -5, y: -5, rows: [
    "..CCCCCCCC.",
    ".WWWWWWWWCC",
    "TWWWWWWWCCC",
    "TWWWWWWCCCC",
    "TWWWWWCCCCA",
    "TWWWCCCCCAA",
    "TWFFFFCCAAA",
    "TWFFFFCAAAA",
    "TCCCCCAAAAA",
    ".TCCCAAAAAA",
    "..TTTTTTT.."
  ] };

  const glass = { x: 5, y: 6, rows: [
    "...................................WW",
    "..WWW..........................WWWW..",
    ".....WWWWWWWWWWWWWWWW......WWWW......",
    "W........WWWWWWWWWWWW...WWW..........",
    "W....................................",
    "W....................................",
    "W.................................CW.",
    "W.................................CW.",
    "W.................................CW.",
    ".W................................CW.",
    ".W................................CW.",
    ".W................................CW.",
    ".W................................CW.",
    ".W.WW............................CW..",
    ".W.WW............................CW..",
    ".W.WW............................CW..",
    ".W.WW............................CW..",
    ".W.WW............................CW..",
    ".W.WWW...........................CW..",
    ".W..WW...........................CW..",
    "..W.WW...........................C...",
    "..W.WW...........................C...",
    "..W.WW...........................C...",
    "..W.WW...........................C...",
    "..W.WW...........................C...",
    "..W.WW...........................C...",
    "....WW...........................C...",
    "....WW..........................C....",
    "....WWW.........................C....",
    ".....WW.........................C....",
    ".....WW.........................C....",
    ".....WW.........................C....",
    ".....WW.........................C....",
    ".....WW.........................C....",
    ".....WW..............................",
    ".....................................",
    "....F................................",
    "....F................................",
    "....F................................",
    ".....F...............................",
    ".....F...............................",
    ".....F...............................",
    ".....................................",
    ".......WWWWW........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    paint(drink);
    tilt(ice, 0, 0, .28 + .26 * Math.sin(a), 30, 15 + Math.round(2 * Math.cos(a * 2)));
    tilt(ice, 0, 0, -.32 + .29 * Math.cos(a), 16, 16 + Math.round(1.6 * Math.sin(2 * a)));
    tilt(lemon, 23, 30, .44 * Math.sin(a), Math.round(Math.cos(a)), Math.round(2.1 * Math.sin(a * 2 - .4)));
    paint(glass);
    return canvas;
  };
})();
return lemonade_16bit;
}
]);
