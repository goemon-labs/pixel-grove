window.pixelBatch("1081-16bit",[
function(){
const dpad_16bit = (() => {
  // 十字キー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#262235", B: "#3d3a55", S: "#535873",
    A: "#abbede", C: "#e3efff"
  };

  const base = { x: -2, y: 1, rows: [
    "...................KKKKKKKKKKKKKKKKK...................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".................KKKDDDDDDDDDDDDDDDKKK.................",
    "................KKKDDDDDDDDDDDDDDDDDKKK................",
    "...............KKKDDDDDDDDDDDDDDDDDDDKKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDDDKK...............",
    "....KKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKK...",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBDDKK",
    "KKDDBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBDDKK",
    "KKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "...KKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDBDKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDBDKKKKKKKKKKKKK....",
    "...............KKDDDDDDDDDDDDDDDDDDDBDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDBDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDBDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDBDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDBDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDBDKK...............",
    "...............KKDDDDDDDDDDDDDDDDDDDBDKK...............",
    "...............KKDDBBBBBBBBBBBBBBBBBBDKK...............",
    "...............KKDDBBBBBBBBBBBBBBBBBDDKK...............",
    "...............KKDDBBBBBBBBBBBBBBBBBDDKK...............",
    "...............KKKDBBBBBBBBBBBBBBBBBDKKK...............",
    "................KKKDDDDDDDDDDDDDDDDDKKK................",
    ".................KKKDDDDDDDDDDDDDDDKKK.................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "...................KKKKKKKKKKKKKKKKK..................."
  ] };

  const pad = { x: -1, y: -1, rows: [
    "...................KKKKKKKKKKKKKKK...................",
    "..................KDDDDDDDDDDDDDDDK..................",
    ".................KDBBBBBBBBBBBBBBBDK.................",
    "................KDBACCCCCCAAAAAASBBDK................",
    "...............KDBBACCCCCCAAAAAASSBBDK...............",
    "...............KDBSAAAAAAAAAAAAABBSBDK...............",
    "...............KDBSSSSSSSSDSSSBBBBSBDK...............",
    "...............KDBSAASSSSDDDSSBBBBSBDK...............",
    "...............KDBSAASSSSDADDSBBBBSBDK...............",
    "...............KDBSAASSSDAAADSBBBBSBDK...............",
    "...............KDBSAASSDAAAAADBBBBSBDK...............",
    "...............KDBSAASDDAAAAAADBBBSBDK...............",
    "...............KDBSAASDAAAAAAADDBBSBDK...............",
    "...............KDBSAADAAAAAAAAADBBSBDK...............",
    "...............KDBSADAACCCCCCCAADBSBDK...............",
    "....KKKKKKKKKKKKDBSAASSSSSSSSSSBBBSBDKKKKKKKKKKKK....",
    "...KDDDDDDDDDDDDDBSAASSSSSSSSSSBBBSBDDDDDDDDDDDDDK...",
    "..KDBBBBBBBBBBBBBBSAASSSSSSSSSSBBBSBBBBBBBBBBBBBBDK..",
    ".KDBACCCCCCAAAAAAASSSSSSSSSSDSSBBBBAAAAAAAAAAABBBBDK.",
    "KDBBACCCCCCAADAAAASSSSSSSBBBSSDBBBBAAAADAAAAAABBBBBDK",
    "KDBSAAAAAAAADDAAAASSSSSBBBBBBBSDBBBBBBBDDBBBBBBBBBBDK",
    "KDBSAASSSSDDDASSSSSSSSBBBBBBBBBSDBBBBBBADDDBBBBBBBBDK",
    "KDBSAASSSDDAAASSSSSSSBBBBBBBBBBBDDSSSSSAAADDSSBBBBBDK",
    "KDBSAASSDDAAAASSSSSSSBBBBBBBBBBBDDSSSSSAAAADDSBBBBBDK",
    "KDBSAADDAAAAAASSSSSSBBBBBBBBBBBBBDSSSSSAAAAAADDBBBBDK",
    "KDBSADDAAAAAAASSSSBSBBBBBBBBBBBBBDBSSSSAAAAAAADDBBBDK",
    "KDBSAADDCAAAAASSSSBSBBBBBBBBBBBBBDBSSSSAAAAACDDBBBBDK",
    "KDBSAASDDCAAAASSSSBSSBBBBBBBBBBBDDBSSSSAAAACDDSBBBBDK",
    "KDBSAASSSDCCAASSSSSDSBSSBBBBBBSSDDSSSSSAACCDSSSBBBBDK",
    "KDBBBBBBBBDDCABBBBSBDSSSSSBBSSSSDBSSSSSACDDSSSSBBBBDK",
    "KDBBBBBBBBBDDABBBBBBBDDSSSSSSSSDBBSSSSSADDSSSSSBBBBDK",
    "KDBBBBBBBBBBBDBBBBBBBBDDDSSSSDDBBSSSSSSDSSSSSSSBBBBDK",
    "KDDBBBBBBBBBBBBBBBBBBBBBDDDDDBBBSSSBBBBBBBBBBBBBBBDDK",
    ".KDDBBBBBBBBBBBBBBBAABBBBBBBBBBSSSSBBBBBBBBBBBBBBDDK.",
    "..KDDDDDDDDDDDDDDBBAABSSSBBBSSSSSSSBDDDDDDDDDDDDDDK..",
    "...KDDDDDDDDDDDDDBBAABSSSSSSSSSSSSSBDDDDDDDDDDDDDK...",
    "....KKKKKKKKKKKKDBBAABSSSSSSSSSSSSSBDKKKKKKKKKKKK....",
    "...............KDBBADDDDDDDDDDDDDSSBDK...............",
    "...............KDBBAAACCCCCCCCAASSSBDK...............",
    "...............KDBBAABAAAAAAAAADSSSBDK...............",
    "...............KDBBAABDAAAAAAADSSSSBDK...............",
    "...............KDBBAABSDAAAAAASSSSSBDK...............",
    "...............KDBBAABSSAAAAASSSSSSBDK...............",
    "...............KDBBAABSSSAAADSSSSSSBDK...............",
    "...............KDBBBBBSSSDADSSSSSSBBDK...............",
    "...............KDBBBBBSSSSDSSSSSSBBBDK...............",
    "...............KDBBBBBBBBBBBBBBBBBBBDK...............",
    "...............KDDBBBBBSSSSSSSBBBBBDDK...............",
    "................KDDBBBBBBBBBBBBBBBDDK................",
    ".................KDDDDDDDDDDDDDDDDDK.................",
    "..................KDDDDDDDDDDDDDDDK..................",
    "...................KKKKKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(base);
    const side = Math.floor(t / 18), u = t % 18;
    const depth = pulse(u, 1, 5, 10, 15);
    // 押した方向だけ奥へ傾け、縁の厚みを変える。
    for (let j = 0; j < pad.rows.length + 3; j++) {
      const y = pad.y + j;
      for (let i = 0; i < pad.rows[0].length; i++) {
        const x = pad.x + i;
        const reach = [25 - y, x - 25, y - 25, 25 - x][side];
        const amount = depth * Math.max(0, reach - 4) / 21;
        const dx = Math.round(amount * [0, -2, 0, 2][side]);
        const dy = Math.round(amount * (side === 2 ? 2 : 3));
        const color = pad.rows[j - dy]?.[i - dx];
        if (color) dot(x, y, amount > .55 && color === "S" ? "B" : color);
      }
    }
    return canvas;
  };
})();
return dpad_16bit;
},
function(){
const jump_16bit = (() => {
  // ジャンプ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#ef9516", G: "#ffbd19", Y: "#ffeb67",
    I: "#fff49a", F: "#fff8cd"
  };

  const arrow = { x: -2, y: -2, rows: [
    ".......................KKKKK.......................",
    ".....................KKKKKKKKK.....................",
    "....................KKKKHHHKKKK....................",
    "...................KKKHYYYYYHKKK...................",
    "..................KKKHYIIIIYYHKKK..................",
    ".................KKKHYIIIIIIYYHKKK.................",
    "................KKKHYIIIIIIIIYYHKKK................",
    "...............KKKHYIWWWIIIIIIYYHKKK...............",
    "..............KKKHYIWWWWIIIIIIIYYHKKK..............",
    ".............KKKHYIWWWWWIIIIIIIIIIHKKK.............",
    "............KKKHYIWWWWWIYYIIIIIIIIIHKKK............",
    "...........KKKHYIWWWWWIYYYYYYIIIIIIIHKKK...........",
    "..........KKKHYIWWWWWIYYYYYYYYYIIIIIIHKKK..........",
    ".........KKKHYYWWWWWIYYYYYYYYYYYYYIIIIHKKK.........",
    "........KKKHYYWWWWWIYYYYYYYYYYYYYYYYIIIHKKK........",
    ".......KKKHYYWWWWWIYYYYYYYYYYYYYYYYYYIIIHKKK.......",
    "......KKKHYYWWWWWIYYYYYYYYYYYYYYYYYYYYIIIHKKK......",
    ".....KKKHYYWWWWWIYYYYYYYYYYGGGGGGGGYYYYIIYHKKK.....",
    "....KKKHYYIWFFWIYYYYGGGGGGGGGGGGGGGGGGGGYYYHKKK....",
    "...KKKHYYIFFFFIYYYYGGGGGGGGGGGGGGGGGGGGGGGGGHKKK...",
    "..KKKHYYIFFFFIYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGHKKK..",
    ".KKKHYYIIFFIIYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHKKK.",
    "KKKHYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHKKK",
    "KKHGGYYYYYYYYYGGGGGGYYGGGGGGGGGGGGGGGGGGGGGGGGOOHKK",
    "KKHJGGYYYYYYYGGGGGGGYYGGGGGGGGGGGGGTTTTTTTTTTTTOHKK",
    "KKHJOOGGGGGGGGGGGGGGYYGGGGGGGGGGGGGTTTTTTTTTTTTJHKK",
    "KKHJJOOOOOOOOOOOOOGGYYGGTTGGGGGGGOOOOOOOOOOOOOOJHKK",
    "KKKHJOOOOOOOOOOOOOGGYYTTTTGGGGGGOOOOOOOOOOOOOOJHKKK",
    ".KKKHJJJJJJJJJJJJJGGYYTTTTGGGGGGOJJJJJJJJJJJJJHKKK.",
    "..KKKHHHHHHHHHHHHJGGYYTTTTGGGGGGOJHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKHJGGYYTTTTGGGGGGOJHKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKHJGGYYTTTTGGGGGGOJHKKKKKKKKKKKK....",
    "..............KKHJGGYYTTTTGGGGGGOJHKK..............",
    "..............KKHJGGYYTTTTGGGGGGOJHKK..............",
    "..............KKHJGTYYTTTTGGGGGGOJHKK..............",
    "..............KKHJGTYYTTTTGGGGGGOJHKK..............",
    "..............KKHJGTYYTTTTGGGGGGOJHKK..............",
    "..............KKHJGTTTYYYYYYGGGGOJHKK..............",
    "..............KKHJGTTTTTGGGGGGGGOJHKK..............",
    "..............KKHJOGGTTGGGGGGGGOOJHKK..............",
    "..............KKHJOOGGGGGGGGGGOOOJHKK..............",
    "..............KKHJJOOOOOOOOOOOOOJJHKK..............",
    "..............KKKHJJOOOOOOOOOOOJJHKKK..............",
    "...............KKKHJJJJJJJJJJJJJHKKK...............",
    "................KKKHHHHHHHHHHHHHKKK................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKKKKKKK.................."
  ] };

  const line = { x: 2, y: 48, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK..",
    ".KJYYWWWWWWWWWWWYYYYYYYYYYYYYYYYYYYYYYGGJK.",
    "KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJHK",
    "KHJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJHK",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 14, 1, 1);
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
    paint(line);
    const crouch = pulse(t, 1, 4, 5, 8) + pulse(t, 17, 20, 21, 26);
    const jump = Math.max(0, 1 - ((t - 12) / 6) ** 2);
    stretch(arrow, 23, 42, 1 + .065 * crouch, 1 - .14 * crouch, 0, -Math.round(5 * jump));
    return canvas;
  };
})();
return jump_16bit;
},
function(){
const healthbar_16bit = (() => {
  // 体力バー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#82132f",
    E: "#be1332", R: "#fc3537", P: "#ff7666", Y: "#c8ff96",
    I: "#ffaf8a", V: "#0a4533", N: "#0b753c", U: "#0faf4a",
    L: "#80f36b", X: "#31d65c"
  };

  const rail = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "...KKKDACCWWWWWWWCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAADKKK...",
    "..KKKDBACCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAADDKKK..",
    ".KKKDBCSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSDDKKK.",
    "KKKDBCSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSDDKKK",
    "KKKBCSDKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKDSSDKKK",
    "KKKBSDKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKDSDKKK",
    "KKKBSDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDSDKKK",
    "KKKBSDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDSDKKK",
    "KKKBSDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDSDKKK",
    "KKKBSDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDSDKKK",
    "KKKBSDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDSDKKK",
    "KKKBSDKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKDSDKKK",
    "KKKBBDKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKDBDKKK",
    "KKKDBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBADKKK",
    "KKKKDBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBADKKKK",
    ".KKKKDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDDKKKK.",
    "..KKKKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKKK..",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const green = { x: 5, y: 5, rows: [
    "..LYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYLL..",
    ".ULWWWWWWWWWYYWWYLLLLLLLLLLLLLLLLLLLLLLLLU.",
    "UXLWWWWWWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXU",
    "UXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXU",
    "UXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXU",
    "UUXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXUU",
    "NUUXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXUUN",
    "VUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNV",
    ".VNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNV.",
    "..VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV.."
  ] };

  const red = { x: 5, y: 5, rows: [
    "..IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII..",
    ".RIWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIR.",
    "RRPWWWWWPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRR",
    "RRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRR",
    "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
    "ERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRE",
    "MERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREM",
    ".MEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEM.",
    "..MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 26, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const loss = pulse(t, 7, 26, 37, 59);
    const length = 43 - Math.round(34 * loss);
    paint(rail);
    const fill = length < 15 ? red : green;
    fill.rows.forEach((row, j) => {
      for (let x = 0; x < length; x++) {
        const col = x >= length - 2 ? x + 43 - length : x;
        dot(fill.x + x, fill.y + j, row[col]);
      }
    });
    if (length < 43) {
      const x = 3 + length;
      stroke(x, 7, x, 12, 1, length < 15 ? "E" : "N");
      dot(x - 1, 6, "W");
    }
    return canvas;
  };
})();
return healthbar_16bit;
},
function(){
const dialogue_16bit = (() => {
  // 会話　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#505681", S: "#7d95be", A: "#a7c4e7",
    C: "#dfedff", W: "#fffefc"
  };

  const bubble = { x: -2, y: -2, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKK........",
    ".......KKKKBBBCWWWWWWWWWWWWWWWWWWWWWWWWCCBBBKKKK.......",
    "......KKKBBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBBKKK......",
    ".....KKKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKKK.....",
    "....KKKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBKKK....",
    "...KKKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBKKK...",
    "..KKKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBKKK..",
    "..KKBACWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK..",
    ".KKKBACWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBKKK.",
    ".KKBACWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK.",
    ".KKBACWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBKK.",
    "KKKBCCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBKKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCABKK",
    "KKBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCABKK",
    "KKBAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASBKK",
    "KKBSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASBKK",
    "KKKBAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASBKKK",
    ".KKBSAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASBKK.",
    ".KKBSAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASBBKK.",
    ".KKKBSAACCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASBKKK.",
    "..KKBSSAACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAASBBKK..",
    "..KKKBSSAAACCCCCCCCWWWWWWWWWWWWWWWWWWWWCCCCCAASSBBKKK..",
    "...KKKBSSAAACCCCCCCCCCCCCCCCCCCCWWWWWWWWCCAASSSBBKKK...",
    "....KKKBSSSAAACCCCCCCCCCCCCCCCCCCWWWWWWWCASSSSBBKKK....",
    ".....KKKBSSSSSAAAAAAAAAAAAAAAAAACCCWWWWWCASSBBBKKK.....",
    "......KKKBBSSSSSSSSSSSSSSSSSSSSAACCCWWWWCCSBBKKKK......",
    ".......KKKKBBBSSSSSSSSSSSSSSSSSSAACCCWWWWCABKKKK.......",
    "........KKKKKKBBBBBBBBBBBBBBBBSSSSAACCCWWCASKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKBSSSSAACCCWCASBKK........",
    ".............KKKKKKKKKKKKKKKKKKBSSSSAACCCCCSBKK........",
    ".............................KKKBSSSSSAACCCABKKK.......",
    "..............................KKKBSSSSSAAACCABKKK......",
    "...............................KKKBBSSSSSAAAABBKK......",
    "................................KKKKBBSSSSSSAABKKK.....",
    ".................................KKKKKBBSSSSSSBBKKK....",
    "...................................KKKKKBBBBSSSBBKK....",
    ".....................................KKKKKKKBBBBKKK....",
    ".......................................KKKKKKKKKKK.....",
    "...........................................KKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const air = pulse(t, 2, 10, 11, 20) + .6 * pulse(t, 20, 26, 27, 35);
    const sway = Math.sin(t * Math.PI / 24 - .86);
    const width = bubble.rows[0].length, height = bubble.rows.length;
    const w = width + 2 * Math.round(2 * air), h = height + Math.round(3 * air);
    for (let j = 0; j < h; j++) {
      const y = Math.round(j * (height - 1) / (h - 1));
      const row = bubble.rows[y];
      const dx = Math.round(Math.max(0, y - 38) * .2 * sway);
      for (let i = 0; i < w; i++) {
        const x = Math.round(i * (width - 1) / (w - 1));
        dot(bubble.x + (width - w) / 2 + i + dx, bubble.y + j - Math.round(air * 2), row[x]);
      }
    }
    return canvas;
  };
})();
return dialogue_16bit;
},
function(){
const move_16bit = (() => {
  // 移動　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const joint = { x: 1, y: 1, rows: [
    "...................KKKKKKKKKKK...................",
    "..................KKKKKKKKKKKKK..................",
    ".................KKKaaaaaaaaaKKK.................",
    "................KKKabbbbbbbbbaKKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "...KKKKKKKKKKKKKKKadddccccccbbaKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKadddccccccbbaKKKKKKKKKKKKKKKK..",
    ".KKKaaaaaaaaaaaaaaadddccccccbbaaaaaaaaaaaaaaaKKK.",
    "KKKadddddddddddddddddddddddddddddddddddddddddaKKK",
    "KKabddddddddddddddddnndddddddddddddddddddddddbaKK",
    "KKabddddddddddddddddnndddddddddddddddddddddddbaKK",
    "KKabcccccccccccccccdddddcccccccccccccccccccccbaKK",
    "KKabcccccccccccccccdddddcccccccccccccccccccccbaKK",
    "KKabcccccccccccccccdddcccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccdddcccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccdddcccccccccccccccccccccccbaKK",
    "KKabbbbbbbbbbbbbbbbdddccccccbbbbbbbbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbbbdddccccccbbbbbbbbbbbbbbbbbbaKK",
    "KKKabbbbbbbbbbbbbbbdddccccccbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaadddccccccbbaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKadddccccccbbaKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKadddccccccbbaKKKKKKKKKKKKKKK...",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKadddccccccbbaKK................",
    "................KKKabbbbbbbbbaKKK................",
    ".................KKKaaaaaaaaaKKK.................",
    "..................KKKKKKKKKKKKK..................",
    "...................KKKKKKKKKKK..................."
  ] };

  const up = { x: 14, y: -2, rows: [
    "........KKKKKKK........",
    ".......KKKKKKKKK.......",
    "......KKKabcbaKKK......",
    ".....KKKabcdcbaKKK.....",
    "....KKKabcnnncbaKKK....",
    "....KKabcWWddddbaKKK...",
    "...KKKccWWWdddddcaKK...",
    "..KKKcddWWcccddddcKKK..",
    ".KKKcddWWWcccccccccKKK.",
    "KKKcddWWWcccccccccccKKK",
    "KKcdddWWcccccccccccccKK",
    "KKbbbbbbbbbbbbbbbbbbbKK",
    "KKbbbbbbbbbbbbbbbbbbbKK",
    "KKaaaaaaaaaaaaaaaaaaaKK",
    "KKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKK."
  ] };

  const down = { x: 14, y: 37, rows: [
    ".KKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKK",
    "KKaaaaaaaaaaaaaaaaaaaKK",
    "KKcdnWWWnnndddcccccccKK",
    "KKbcnnnnnnnddcccccccbKK",
    "KKbbcdddddddcccccccbbKK",
    "KKKbbcddddddccccccbbKKK",
    ".KKKbbccdddccccccbbKKK.",
    "..KKKbbbcdcccccbbbKKK..",
    "...KKKbbbcccccbbbaKK...",
    "....KKaabbcccbbaaKKK...",
    "....KKKaabbbbbaaKKK....",
    ".....KKKaabbbaaKKK.....",
    "......KKKaaaaaKKK......",
    ".......KKKKKKKKK.......",
    "........KKKKKKK........"
  ] };

  const left = { x: -2, y: 14, rows: [
    ".........KKKKKK.",
    "........KKKKKKKK",
    ".......KKKccbaKK",
    "......KKKcdcbaKK",
    "....KKKKbddcbaKK",
    "...KKKKbdWWcbaKK",
    "..KKKabdWWWcbaKK",
    ".KKKabbWWWdcbaKK",
    "KKKabbWWWddcbaKK",
    "KKabbWWWddccbaKK",
    "KKabdWWddcccbaKK",
    "KKabnddcccccbaKK",
    "KKabndccccccbaKK",
    "KKabbbccccccbaKK",
    "KKKabbbcccccbaKK",
    ".KKKabbbbcccbaKK",
    "..KKKabbbbccbaKK",
    "...KKKabbbbcbaKK",
    "....KKKKbbbbbaKK",
    ".....KKKKbbbbaKK",
    ".......KKKbbbaKK",
    "........KKKKKKKK",
    ".........KKKKKK."
  ] };

  const right = { x: 37, y: 14, rows: [
    ".KKKKKK.........",
    "KKKKKKKK........",
    "KKacccKKK.......",
    "KKacdccKKK......",
    "KKacWWccKKKK....",
    "KKacWWWccKKKK...",
    "KKaccWWWdcaKKK..",
    "KKaccdWWWdbaKKK.",
    "KKaccddWWddbaKKK",
    "KKacccccddddbaKK",
    "KKabcccccccccaKK",
    "KKabccccccccbaKK",
    "KKabcccccccbbaKK",
    "KKabccccccbbbaKK",
    "KKabcccccbbbaKKK",
    "KKabccccbbbaKKK.",
    "KKabcccbbbaKKK..",
    "KKabccbbbaKKK...",
    "KKabcbbbKKKK....",
    "KKabbbbKKKK.....",
    "KKabbbKKK.......",
    "KKKKKKKK........",
    ".KKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const reach = Math.round(2 * pulse(t, 4, 12, 15, 23) + pulse(t, 24, 29, 31, 39));
    paint(joint);
    paint(up, 0, -reach);
    paint(right, reach);
    paint(down, 0, reach);
    paint(left, -reach);
    for (let i = 0; i < 10; i++) {
      const face = i < 2 ? "d" : i >= 8 ? "b" : "c";
      span(20, 10 + i - reach, 10, "c");
      span(20, 31 + i + reach, 10, "c");
      span(10 - reach, 20 + i, 10, face);
      span(31 + reach, 20 + i, 10, face);
    }
    stroke(21, 10 - reach, 21, 19, 2, "d");
    stroke(21, 29, 21, 40 + reach, 2, "d");
    return canvas;
  };
})();
return move_16bit;
},
function(){
const power_16bit = (() => {
  // 電源　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", W: "#fffefd", Y: "#c8ff96", V: "#0a4533",
    N: "#0b753c", U: "#0faf4a", L: "#80f36b", X: "#31d65c"
  };

  const stem = { x: 18, y: -2, rows: [
    ".....KKKKK.....",
    "....KKKKKKK....",
    "...KKKNNNKKK...",
    "..KKKNLLLLKKK..",
    ".KKKXXYYXXXKKK.",
    "KKKNLWWWYXXNKKK",
    "KKVUYWWWYYXNVKK",
    "KKVULWWWYXXNVKK",
    "KKVULWWWXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULWWXXXXNVKK",
    "KKVULWWXXXXNVKK",
    "KKVULWWXXXXNVKK",
    "KKVULWWXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVULLLXXXXNVKK",
    "KKVUXXXXXXXNVKK",
    "KKVUXXXXXXXNVKK",
    "KKVNUUUUUUNNVKK",
    "KKKVNUUUUNNVKKK",
    ".KKKVNUUNNVKKK.",
    "..KKKVNNNVKKK..",
    "...KKKVVVKKK...",
    "....KKKKKKK....",
    ".....KKKKK....."
  ] };

  const idle = { x: -2, y: 4, rows: [
    "..............KKK.....................KKK..............",
    "............KKKKKK...................KKKKKK............",
    "...........KKKKVKK...................KKVKKKK...........",
    "..........KKKVVXKK...................KKUVVKKK..........",
    ".........KKKVXLLKK...................KKUUUVKKK.........",
    "........KKKUUULLKK...................KKUUUUUKKK........",
    ".......KKKUUUUULKK...................KKUULLUUKKK.......",
    "......KKKVUULLLXKK...................KKUULLLUVKKK......",
    ".....KKKVUULWWLUKK...................KKUUULLLUVKKK.....",
    "....KKKVXUUWWWLUKK...................KKUUUULLUNVKKK....",
    "....KKVXLUWWWLUUKK...................KKUUUULLLNNVKK....",
    "...KKKVLLLWWLLUUKK...................KKUUUUULLUNVKKK...",
    "...KKVXLLWWWLUUNKK...................KKUUUUUUUUNNVKK...",
    "..KKKVLLWWWLUUUNKK...................KKUUUUUUUUUNVKKK..",
    "..KKVXLLWWLUUUNVKK...................KKVUUUUUUUUNNVKK..",
    ".KKKVLLLLLLUUNNVKK...................KKVUUUUUUUUNNVKKK.",
    ".KKVXLLLLLUUUNVKKK...................KKKVUUUUUUUUNVVKK.",
    ".KKVXLLLXUUUUVKKK.....................KKKVUUUUUUUNNVKK.",
    ".KKVLLLWUUUUNVKK.......................KKVUUUUUUUNNVKK.",
    ".KKVLLWWWUUUNVKK.......................KKVUUUUUUUNNVKK.",
    "KKKXLLWWWUUUVKKK.......................KKKVUUUUUUNNVKKK",
    "KKVXLLLWUUUUVKK.........................KKVUUUUUUNNVVKK",
    "KKVXLLLXUUUUVKK.........................KKVUUUUUUNNVVKK",
    "KKVXLLLXUUUUVKK.........................KKVUUUUUUNNVVKK",
    "KKVXXXXUUUUUNKK.........................KKUUUUUUUNNVVKK",
    "KKVXXXXXUUUUNKK.........................KKUUUUUUUNNVVKK",
    "KKVXXXXXUUUUUKK.........................KKUUUUUUUNVVVKK",
    "KKVXXXXXUUUUUKK.........................KKUUUUUUUNVVVKK",
    "KKKUUUUUUUUUUKKK.......................KKKUUUUUUNNVVKKK",
    ".KKVUUUUUUUUUUKK.......................KKUUUUUUUNNVVKK.",
    ".KKVUUUUUUUUUUKK.......................KKUUUUUUUNVVVKK.",
    ".KKVNUUUUUUUUUKKK.....................KKKUUUUUUNNVVVKK.",
    ".KKVNUUUUUUUUUUKKK...................KKKUUUUUUUNVVVVKK.",
    ".KKKVNUUUUUUUUUUKKK.................KKKUUUUUUUNNVVVKKK.",
    "..KKVNUUUUUUUUUUUKKK...............KKKUUUUUUUUNVVVVKK..",
    "..KKKVNUUUUUUUUUUUKKK.............KKKUUUUUUUUNNVVVKKK..",
    "...KKVNNUUUUUUUUUUUKKKKK.......KKKKKUUUUUUUUNNVVVVKK...",
    "...KKKVNNUUUUUUUUUUUKKKKKKKKKKKKKKKUUUUUXLLXNVVVVKKK...",
    "....KKVNNNUUUUUUUUUUUUUKKKKKKKKKUUUUUUUXLLLNNVVVVKK....",
    "....KKKVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUXLLLLNNVVVVKKK....",
    ".....KKKVNNNUUUUUUUUUUUUUUUUUUUUUUUUXLLLLNVVVVVKKK.....",
    "......KKKVVNNUUUUUUUUUUUUUUUUUUUUXXXXLLXNVVVVVKKK......",
    ".......KKKVVNNNUUUUUUUUUUUUUUUUUUXXXXXNNVVVVVKKK.......",
    "........KKKVVNNNNUUUUUUUUUUUUUUUUXXXNNVVVVVVKKK........",
    ".........KKKVVVNNNNNUUUUUUUUUUUUNXNNVVVVVVVKKK.........",
    "..........KKKVVVVVNNNNNNNNNNNNNNNNVVVVVVVVKKK..........",
    "...........KKKKVVVVVVVNNNNNNNNVVVVVVVVVVKKKK...........",
    "............KKKKKVVVVVVVVVVVVVVVVVVVVVKKKKK............",
    "..............KKKKKVVVVVVVVVVVVVVVVVKKKKK..............",
    "................KKKKKKKKVVVVVVVKKKKKKKK................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKK......................."
  ] };

  const live = { x: -2, y: 4, rows: [
    "..............KKK.....................KKK..............",
    "............KKKKKK...................KKKKKK............",
    "...........KKKKNKK...................KKNKKKK...........",
    "..........KKKNNLKK...................KKXNNKKK..........",
    ".........KKKNLYYKK...................KKXXXNKKK.........",
    "........KKKXXXYYKK...................KKXXXXXKKK........",
    ".......KKKXXXXXYKK...................KKXXYYXXKKK.......",
    "......KKKNXXYYYLKK...................KKXXYYYXNKKK......",
    ".....KKKNXXYWWYXKK...................KKXXXYYYXNKKK.....",
    "....KKKNLXXWWWYXKK...................KKXXXXYYXUNKKK....",
    "....KKNLYXWWWYXXKK...................KKXXXXYYYUUNKK....",
    "...KKKNYYYWWYYXXKK...................KKXXXXXYYXUNKKK...",
    "...KKNLYYWWWYXXUKK...................KKXXXXXXXXUUNKK...",
    "..KKKNYYWWWYXXXUKK...................KKXXXXXXXXXUNKKK..",
    "..KKNLYYWWYXXXUNKK...................KKNXXXXXXXXUUNKK..",
    ".KKKNYYYYYYXXUUNKK...................KKNXXXXXXXXUUNKKK.",
    ".KKNLYYYYYXXXUNKKK...................KKKNXXXXXXXXUNNKK.",
    ".KKNLYYYLXXXXNKKK.....................KKKNXXXXXXXUUNKK.",
    ".KKNYYYWXXXXUNKK.......................KKNXXXXXXXUUNKK.",
    ".KKNYYWWWXXXUNKK.......................KKNXXXXXXXUUNKK.",
    "KKKLYYWWWXXXNKKK.......................KKKNXXXXXXUUNKKK",
    "KKNLYYYWXXXXNKK.........................KKNXXXXXXUUNNKK",
    "KKNLYYYLXXXXNKK.........................KKNXXXXXXUUNNKK",
    "KKNLYYYLXXXXNKK.........................KKNXXXXXXUUNNKK",
    "KKNLLLLXXXXXUKK.........................KKXXXXXXXUUNNKK",
    "KKNLLLLLXXXXUKK.........................KKXXXXXXXUUNNKK",
    "KKNLLLLLXXXXXKK.........................KKXXXXXXXUNNNKK",
    "KKNLLLLLXXXXXKK.........................KKXXXXXXXUNNNKK",
    "KKKXXXXXXXXXXKKK.......................KKKXXXXXXUUNNKKK",
    ".KKNXXXXXXXXXXKK.......................KKXXXXXXXUUNNKK.",
    ".KKNXXXXXXXXXXKK.......................KKXXXXXXXUNNNKK.",
    ".KKNUXXXXXXXXXKKK.....................KKKXXXXXXUUNNNKK.",
    ".KKNUXXXXXXXXXXKKK...................KKKXXXXXXXUNNNNKK.",
    ".KKKNUXXXXXXXXXXKKK.................KKKXXXXXXXUUNNNKKK.",
    "..KKNUXXXXXXXXXXXKKK...............KKKXXXXXXXXUNNNNKK..",
    "..KKKNUXXXXXXXXXXXKKK.............KKKXXXXXXXXUUNNNKKK..",
    "...KKNUUXXXXXXXXXXXKKKKK.......KKKKKXXXXXXXXUUNNNNKK...",
    "...KKKNUUXXXXXXXXXXXKKKKKKKKKKKKKKKXXXXXLYYLUNNNNKKK...",
    "....KKNUUUXXXXXXXXXXXXXKKKKKKKKKXXXXXXXLYYYUUNNNNKK....",
    "....KKKNUUUXXXXXXXXXXXXXXXXXXXXXXXXXXLYYYYUUNNNNKKK....",
    ".....KKKNUUUXXXXXXXXXXXXXXXXXXXXXXXXLYYYYUNNNNNKKK.....",
    "......KKKNNUUXXXXXXXXXXXXXXXXXXXXLLLLYYLUNNNNNKKK......",
    ".......KKKNNUUUXXXXXXXXXXXXXXXXXXLLLLLUUNNNNNKKK.......",
    "........KKKNNUUUUXXXXXXXXXXXXXXXXLLLUUNNNNNNKKK........",
    ".........KKKNNNUUUUUXXXXXXXXXXXXULUUNNNNNNNKKK.........",
    "..........KKKNNNNNUUUUUUUUUUUUUUUUNNNNNNNNKKK..........",
    "...........KKKKNNNNNNNUUUUUUUUNNNNNNNNNNKKKK...........",
    "............KKKKKNNNNNNNNNNNNNNNNNNNNNKKKKK............",
    "..............KKKKKNNNNNNNNNNNNNNNNNKKKKK..............",
    "................KKKKKKKKNNNNNNNKKKKKKKK................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const press = pulse(t, 5, 10, 14, 21);
    paint(t >= 10 && t < 44 ? live : idle);
    paint(stem, 0, Math.round(3 * press));
    return canvas;
  };
})();
return power_16bit;
},
function(){
const cursor_16bit = (() => {
  // 矢印カーソル　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#17223d", B: "#313a63", S: "#637eae",
    A: "#9fbdea", C: "#daeafe", W: "#fffffc"
  };

  const pointer = { x: -2, y: -2, rows: [
    ".......................................KKKKKKKK.",
    ".....................................KKKKKKKKKKK",
    "...................................KKKKKDDDDDDKK",
    "................................KKKKKKDDBAASSDKK",
    "..............................KKKKKKDDBAWWCASDKK",
    "............................KKKKKDDDBAWWWWCASDKK",
    "..........................KKKKKDDDAAWWWWWCCASDKK",
    ".......................KKKKKKDDBAAWWWWWWCCCASDKK",
    ".....................KKKKKKDDBAWWWWWWWWWCCCASDKK",
    "...................KKKKKDDDBAWWWWWWWWWWCCCCASDKK",
    "................KKKKKKDDDAAWWWWWWWWWWWWCCCCASDKK",
    "..............KKKKKKDDDAAWWWWWWWWWWWWWCCCCCASDKK",
    "............KKKKKDDDBAWWWWWWWWWWWWWWWWCCWCCASDKK",
    "..........KKKKKDDDAAWWWWWWWWWWWWWWWWWCCCWCCASDKK",
    ".......KKKKKKDDDAAWWWWWWWWWWWWWWWWWWWCCWWCCASDKK",
    ".....KKKKKKDDDACWWWWWWWWWWWWWWWWWWWWCCCWWCCASDKK",
    "...KKKKKDDDBAWWWWWWWWWWWWWWWWWWWWWWWCCWWWCCASDKK",
    ".KKKKKDDDACWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWCCASDKK",
    "KKKKDDDACWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWCCASDKK",
    "KKDDDACWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWWCCASDKK",
    "KKDACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWCCASDKK",
    "KKDBBACCWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWWWCCASDKK",
    "KKDBBBBBAAACCCWWWWWWWWWWWWWWWWWWWCCWWWWWWCCASDKK",
    "KKDDDBBBAAAAAAACCCCCWWWWWWWWWWWWCCCWWWWWWCCSSDKK",
    "KKKKDDDDBBAAAAAAAAACCWWWWWWWWWWWCCWWWWWWWCCSSDKK",
    ".KKKKKKDDDDBBBAAAAAAAWWWWWWWWCWCCCWWWWWWWCCSSDKK",
    "...KKKKKKKDDDDDBBBAAAWWWWWWWWCCCCWWWWWWWWCCSSDKK",
    "......KKKKKKKDDDDDBAWWWWWWWWCCCCCCWWWWWWWCCSSDKK",
    ".........KKKKKKKDDCAWWWWWWWWCCACCCCWWWWWWCCSSDKK",
    "............KKKKKDAWWWWWWWWCCCAACCCCWWWWWCCSSDKK",
    "..............KKDCAWWWWWWWWCCASAACCCCCWWWCCSSDKK",
    ".............KKKDAWWWWCCWWCCCASSAAACCCCWWCCSSDKK",
    ".............KKDCAWWWCCCWWCCASSSSAAACCCCWCCSSDKK",
    "............KKKDAWWWWCCWWCCAASBBSSAAACCCCCCSSDKK",
    "............KKDCAWWWCCCWWCCASSBBBSSAAACCCCCSSDKK",
    "...........KKKDAWWWWCCWWCCAASBDDBBSSAAACCCCSSDKK",
    "...........KKDCAWWWCCCWWCCASSBDDDBBSSSAAACCSSDKK",
    "..........KKKAAWWWWCCWWCCAASBDDKKDBBSSSAAACSSDKK",
    "..........KKDCAWWWCCCWWCAASSBDDKKKDBBBSSAAASSDKK",
    ".........KKKAAWWWWCCWWCCAASBDDKKKKKDBBBSSAASSDKK",
    ".........KKDCAWWWCCCWWCAASSBDDKK.KKKDDBBSSASSDKK",
    "........KKKAAWWWWCCWWCCASSBDDKKK..KKKKDBBSSSSDKK",
    "........KKDCAWWWCCCWWCAASSBDDKK....KKKKDBBSSBDKK",
    ".......KKKAACWWWCCWWCAASSBDDKKK......KKKDBBBBDKK",
    ".......KKDCACCCWWWWWCAASSBDDKK........KKKDBBDDKK",
    "......KKKAAACCCCCWWCAASSBDDKKK.........KKKDDKKKK",
    "......KKDSSAAACCCCCCAASSBDDKK...........KKKKKKK.",
    ".....KKKBBBSSAAAACCAASSBDDKKK............KKKK...",
    ".....KKDDBBBBSSSAAAAASSBDDKK....................",
    ".....KKKDDDBBBBSSSAASSBDDKKK....................",
    "......KKKKDDDBBBBSSSSSBDDKK.....................",
    ".......KKKKKDDBBBBBSSBDDKKK.....................",
    ".........KKKKKDDBBBBBBDDKK......................",
    "...........KKKKKDDBBDDDKKK......................",
    ".............KKKKKDDDKKKK.......................",
    "...............KKKKKKKKK........................",
    ".................KKKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const move = pulse(t, 2, 11, 21, 34);
    const click = pulse(t, 12, 15, 17, 21);
    stretch(pointer, 42, 1, 1 - .08 * click, 1 - .08 * click,
      Math.round(4 * move - click), -Math.round(3 * move) + Math.round(2 * click));
    return canvas;
  };
})();
return cursor_16bit;
},
function(){
const handpointer_16bit = (() => {
  // 指カーソル　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#191934", B: "#41436b", S: "#6479aa",
    A: "#9cb8dd", C: "#daeafe", W: "#fffffb"
  };

  const palm = { x: -2, y: 11, rows: [
    "...................KKKKKKKK.........................",
    "..................KKKKKKKKKK........................",
    ".................KKKDDDDDDKKK.......................",
    ".................KKDBCCBBBDKKK......................",
    "...........KKKKKKKKDCWWWWWBDKKK.....................",
    "..........KKKKKKKKDBWWWWWWWDDKKKK...................",
    ".........KKKDDDDDDDWWWWWWWWWDDKKKK..................",
    ".........KKDBBBBWWSSWWWWWWWWBDDDKKK.................",
    "......KKKKKDWWWWWWSSWWWWWWWWWBBDDKK......KKKKKKK....",
    "...KKKKKKKDWWWWWWASSWWWWWWWWWWBBDKK.....KKKKKKKKK...",
    "..KKKKKDDDDWWWWWWASSWWWWWWWWWWBBBKKK...KKKDDDDDKKK..",
    ".KKKDDDDBBBBWWWWWASSWWWWWWWWWWCBBDKK..KKKDBBBABDKKK.",
    ".KKDDBBBAABBWWWWWASSWWWWWWWWWWCBBDKK.KKKDBWWWWCBDKKK",
    "KKKDBBAWWABBWWWWWASSWWWWWWWWWWCBBDKKKKKDBWWWWCCABDKK",
    "KKDBAWWWWABBWWWWWASSWWWWWWWWWWCBBDKKKKDBWWWWWCCABDKK",
    "KKDBAWWWWABBWWWWWWSSWWWWWWWWWWCBBDKKKDBWWWWWCCABBDKK",
    "KKDBACWWWABBWWWWWWSSWWWWWWWWWWCABBKKKBWWWWWWCCABDKKK",
    "KKDBAAWWWWBBWWWWWWWWWWWWWWWWWWWCBBDKBWWWWWWCCABBDKK.",
    "KKDBAACWWWBBWWWWWWWWWWWWWWWWWWWCBBDDWWWWWWCCAABBDKK.",
    "KKDBAACWWWBBWWWWWWWWWWWWWWWWWWWCBBDCWWWWWCCCABBDKKK.",
    "KKDBAAACWWWWWWWWWWWWWWWWWWWWWWWCABCWWWWWCCCABBDKKK..",
    "KKDBAAACWWWWWWWWWWWWWWWWWWWWWWWCACWWWCCCCCABBDDKK...",
    "KKDDBAACCWWWWWWWWWWWWWWWWWWWWWWCCWWWCCCCCAABBDKKK...",
    "KKKDBAACCWWWWWWWWWWWWWWWWWWWWWWCWWWCCCCCAABBDKKK....",
    ".KKDDBAACCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCABBDKKK.....",
    ".KKKDBAACCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCABBDKKK......",
    "..KKDDBAACCWWWWWWWWWWWWWWWWWWWWWWCCCCCABBDDKK.......",
    "..KKKDBAACCCWWWWWWWWWWWWWWWWWWWWCCCCCABBDDKKK.......",
    "...KKDDBAACCCWWWWWWWWWWWWWWWWWWWCCCAABBDDKKK........",
    "...KKKDBBAACCCWWWWWWWWWWWWWWWWCCCCAABBDDKKK.........",
    "....KKKDBBAACCCWWWWWWWWWWWWWCCCCAAABBDDDKK..........",
    ".....KKKDBBACCCCWWWWWWWWWWCCCCCAABBBDDDKKK..........",
    "......KKKDBAACCCWWWWWWWWWWCCCAAABBBDDDKKK...........",
    ".......KKDBBACCCWWWWWWWWWWCCCAABBBDDDKKK............",
    ".......KKKDBBACCWWWWWWWWWWWCCAABBDDDKKK.............",
    "........KKKDBACCWWWWWWWWWWWCCAABBDKKKK..............",
    ".........KKDBACCWWWWWWWWWWWCCAABBDKKK...............",
    ".........KKDBAAAAAAAAAAAAAAAAAABBDKK................",
    ".........KKDBAAAAAAAAAAAAAAAAAABBDKK................",
    ".........KKDBBBBBBBBBBBBBBBBBBBBBDKK................",
    ".........KKDDDDDDDDDDDDDDDDDDDDDDDKK................",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  const index = { x: 22, y: -1, rows: [
    "....KKKKK....",
    "...KDDDDDK...",
    "..KDBCABBDK..",
    ".KDBCWCABBDK.",
    "KDBCWWWCABBDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDCWWWWWCABDK",
    "KDBWWWWWABBDK",
    ".KBBWWWABBBK.",
    "..KBBWABBBK..",
    "...KBBBBBK...",
    "....KKKKK...."
  ] };

  const join = { x: 20, y: 20, rows: [
    ".......WWW...",
    "...WWWWWWW...",
    "..WWWWWWWW...",
    "..WWWWWWWWCC.",
    ".WWWWWWWWWCC.",
    ".WWWWWWWWWCCA",
    "WWWWWWWWWWCCA",
    "WWWWWWWWWWCCA",
    ".WWWWWWWWWCCA",
    ".WWWWWWWWWCC.",
    "..WWWWWWWWCC.",
    "..WWWWWWWWCC.",
    "...WWWWWWWCC.",
    "...WWWWWWW...",
    "....WWWWWW...",
    "....WWWWW....",
    ".....WWW.....",
    ".....W......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const click = pulse(t, 5, 10, 13, 19) + .8 * pulse(t, 20, 24, 26, 32);
    paint(palm);
    stretch(index, 28, 26, 1, 1 - .29 * click);
    paint(join);
    return canvas;
  };
})();
return handpointer_16bit;
},
function(){
const more_16bit = (() => {
  // その他　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const dotMark = { x: -9, y: -9, rows: [
    ".....KKKKKKKKK.....",
    "....KKKKKKKKKKK....",
    "...KKKbbbbbbbKKK...",
    "..KKKccnnndcbbKKK..",
    ".KKKcnWWWnnnddbKKK.",
    "KKKcnWWWWWnnnddbKK.",
    "KKcdnnWWWnnnndddKKK",
    "KKcdWWnnnnnnndddaKK",
    "KKcdWWnnnnnnddddaKK",
    "KKccdddnnndddddbaKK",
    "KKcccdddddddddcbaKK",
    "KKacccccdddccdbbaKK",
    "KKKaccccccccdbbaKKK",
    ".KKaaccccccdbbaaKK.",
    ".KKKaabbbbbbbaaKKK.",
    "..KKKaaaaaaaaaKKK..",
    "...KKKKaaaaaKKKK...",
    "....KKKKKKKKKKK....",
    "......KKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 39, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    for (let i = 0; i < 3; i++) {
      const bounce = pulse(t, 2 + 7 * i, 7 + 7 * i, 8 + 7 * i, 15 + 7 * i);
      paint(dotMark, i * 20, -Math.round(5 * bounce));
    }
    return canvas;
  };
})();
return more_16bit;
},
function(){
const visibility_16bit = (() => {
  // 表示　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#202040", B: "#2b4073", S: "#5577ab",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", a: "#152e64",
    b: "#134cae", c: "#167ee7", d: "#3abaff", n: "#80ebff"
  };

  const eye = { x: -2, y: -2, rows: [
    ".........................KKKKKKKK........................",
    "....................KKKKKKKKKKKKKKKKKK...................",
    "..................KKKKKKKKBBBBBBKKKKKKKK.................",
    "................KKKKKBBBBDDDDDDDDDDDBKKKKK...............",
    "..............KKKKKBBBDDDDDDDDDDDDDDDDBKKKKK.............",
    "............KKKKKBDDDDDDDDDBBBBBBDDDDDDDBKKKK............",
    "...........KKKKBDDDDBBBBBBBBBBBBBDDDDDDDDDBKKK...........",
    "..........KKKBDDDDBSSBBBBBBBDDDDDDDDDDDDDDDDKKKK.........",
    "........KKKKBDDDBSSBBDDDDDDDDDDDDDDDDDDDDDDDDKKKK........",
    ".......KKKKDDDDSSBBDDDDDDDKKKDDDDDDDDDDDDDDDDDBKKK.......",
    "......KKKDDDDSSBBDDDDWWWWWKKKKKKDDDDDDDDDDDDDDDBKKK......",
    ".....KKKDDDBBBBBDDccWWWWWWWKKKKKKDDaacDDDDDDDDDDDKKK.....",
    "....KKKDDDBBBBDDcccWWWWWWWWWKKKKKKDaacccDDDDDDDDDDKKK....",
    "...KKKBDDDBBDDcccccWWWWWWWWWKKKKKKDDaaccbbDDDDDDDDDKKK...",
    "...KKBDDDDDDWWcccccWWWWWWWWWKKKKKKDDaacccbbWDDDDDDDDKKK..",
    "..KKKDDDDDWWWWcccccaWWWWWWWKKKKKKKKDDacccbbWWDDDDDDDDKK..",
    ".KKKDDDDDWWWWWccccaaKWWWWWKKKKKKKKKDDaaccbbWWWWDDDDDDKKK.",
    "KKKBDDDDDWWWWacccdaaKKWWWKKKKKKKKKKDDaadccbaWWWWDDDDDDKKK",
    "KKBDDDDDWWWWWacccdaaDKKKKKKKKKKKKKDDDaadccbaWWWWWDDDDDBKK",
    "KKDDDDDWWWWWWaccddaaDKKKKKKKKKKKKKDDDaaddcbaWWWWWWWDDDDKK",
    "KKBBDDWWWWWWWaccddaaaKKKKKKKKKKKKKDDaaaddcbaWWWWWWCASBBKK",
    "KKBBBSCWWWWWWabcdddaaDKKKKKKKKKKKDCDaadddcbaWWWWWCASSBBKK",
    "KKKBBSACWWWWWWbcdddaaaDKKKKKKKKKDWWCaadddbbWWWWWCAASBBKKK",
    ".KKKBBSAACWWWWabdddaaaDDDDKKKDDDCWWCCadddbaWWWWCAASBBKKK.",
    "..KKBBSSAACWWWabcddnaaaDDDDDDDDDDCCCadddcbaWWCCAAABBBKK..",
    "..KKKBBSSAACWWaabddnaaaaDDDDDDDDDaCaadddbaaWCCAAASBBKKK..",
    "...KKKBBSSAACCWabcdnnaaaaaaDDDaaaaaadddcbaWCCAAASBBKKK...",
    "....KKKBBSSAAACCabcdnnaaaaaaaaaaaaadddcbaCCAAAASBBKKK....",
    ".....KKKBBSSAAACaabcdnnnaaaaaaaaandddcbaaCAAASSBBKKK.....",
    "......KKKBBSSAAAAaabcdnnnnaaaaanndddcbaaCAAASBBBKKK......",
    ".......KKKKBBSAAAAaabccddnnnnnddddccbaaAAAASBBBKKK.......",
    "........KKKKBBSSAAAaaabcccdddddcccbaaaAAASSBBKKKK........",
    "..........KKKBBSSSAAAaaaabcccccbaaaaAAASSBBBKKKK.........",
    "...........KKKKBBSSSSAAaaaaaaaaaaaAASSSBBBBKKK...........",
    "............KKKKKBBSSSSAAAaaaaaAASSSSBBBBKKKK............",
    "..............KKKKKBBBSSSSSSSSSSSSSBBBBKKKKK.............",
    "................KKKKKBBBBBBBBBBBBBBBBKKKKK...............",
    "..................KKKKKKKBBBBBBBKKKKKKKK.................",
    "....................KKKKKKKKKKKKKKKKKK...................",
    "........................KKKKKKKKK........................"
  ] };

  const lid = { x: -1, y: 15, rows: [
    ".....................................................K.",
    ".K.................................................KKDK",
    "KDKK.............................................KKDDDK",
    "KDDDKK........................................KKKDDDDDK",
    "KDDDDDKKKK.................................KKKDDDDDDDDK",
    "KDDDDBBBDDKKKK.........................KKKKDDDDDDDDDDK.",
    ".KDDDBBBBBBDDDKKKKKKK...........KKKKKKKDDDDDDDDDDDDKK..",
    "..KKDDDBBBBBBDDDDDDDDKKKKKKKKKKKDDDDDDDDDDDDDDDDDDK....",
    "....KKDDDDBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "......KKDDDDBBBBBSSSSSSDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    "........KKDDDDDBBBDDDDDSSSSSSDDDDDDDDDDDDDDDKK.........",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...........",
    "............KKDDDDDDDDDDDDDDDDDDDDDDDKKKK..............",
    "..............KKKKKKDDDDDDDDDDKKKKKKK..................",
    "....................KKKKKKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const blink = pulse(t, 14, 18, 20, 25);
    if (blink === 1) paint(lid);
    else if (blink === 0) paint(eye);
    else {
      // 虹彩は動かさず、上下のまぶたで隠す。
      for (let x = -1; x <= 53; x++) {
        const arch = 1 - ((x - 26) / 27) ** 2;
        const low = 17 + Math.round((-18 + 23 * blink) * arch);
        const high = 20 + Math.round((17 - 8 * blink) * arch);
        for (let y = low; y <= high; y++) {
          const c = eye.rows[y - eye.y]?.[x - eye.x];
          const rim = y - low < 2 || high - y < 2;
          const inner = y - low < 5 || high - y < 3;
          dot(x, y, rim ? "K" : inner || !c || c === "." ? "D" : c);
        }
      }
    }
    return canvas;
  };
})();
return visibility_16bit;
}
]);
