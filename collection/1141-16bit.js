window.pixelBatch("1141-16bit",[
function(){
const tofu_16bit = (() => {
  // 豆腐　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291b2d", B: "#90768b", S: "#ae96a2", A: "#cfbbc0",
    C: "#f2e2d6", W: "#fffefa", I: "#fff1d9", F: "#fffae6"
  };

  const curd = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKK..........................",
    "...................KKKKKKKKKKKKKK........................",
    ".................KKKKKBBBCCCCBKKKKKK.....................",
    "...............KKKKKBCCWWWWWWWCBKKKKKK...................",
    "..............KKKKBCCWWWFFFFFFWWCCBKKKKKK................",
    "............KKKKBCCWWWFFFFFFFFFFWWWCBKKKKKKK.............",
    "..........KKKKKCCWWWFFFFFFFFFFFFFFFWWWCBKKKKKK...........",
    "........KKKKKCCWWWWFFFFFFFFWWWWWWFFFFWWWCCBKKKKKK........",
    "......KKKKKCCWWWWFFFFWWWWWWWWWWWWWWFFFFFWWWCBKKKKKK......",
    ".....KKKKCCWWWWFFFFWWWWWWWWWWWWWWWWWWFFFFFWWWWCBKKKKK....",
    "....KKKCCWWWWFFFFFWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWCBKKKK...",
    "..KKKKCWWWWWFFFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWBKKK..",
    ".KKKKCWWWWFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWKKK.",
    "KKKCWWWWFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWWCKKK",
    "KKCWWWWFFFFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWWWWWCKK",
    "KKBCWWWWWFFFFFFFFWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWWWWWWWCKK",
    "KKBCWWWWWWWFFFFFFFFFWWWWWWWWWWWWWWWWFFFFFFWWWWWWWWWWWCBKK",
    "KKBCCWWWWWWWWFFFFFFFFFWWWWWWWWWWWWFFFFFFFWWWWWWWWWWCCCBKK",
    "KKBCCCCWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFWWWWWWWWWWCCCCABKK",
    "KKBCCIICCWWWWWWWWWFFFFFFFFFFFFFFFFFFFWWWWWWWWWWWCCCCCABKK",
    "KKBCCIIIICCCWWWWWWWWFFFFFFFFFFFFFFFWWWWWWWWWWWCCCCCCAABKK",
    "KKBCCIIIIIIICCCWWWWWWWFFFFFFFFFFFWWWWWWWWWWWCCCCCCAAAABKK",
    "KKBCCIIIIIIIIIICCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAABKK",
    "KKBCCIIIIIIIIIIIICCCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAAAABKK",
    "KKBACIIIIIIIIIIIIIIICCCWWWWWWWWWWWWWWWCCCCCCCCAAAAAAAABKK",
    "KKBACIIIIIIIIIIIIIIIIIICCWWWWWWWWWWWCCCCCCCCAAAAAAAAAABKK",
    "KKBACIIIIIICCIIIIIIIIIIIICCCWWWWCWCCCCCCCCCAAAAAAAAAAABKK",
    "KKBACIIIIIICCIIIIIIIIIIIIIICCCCCCCCCCCCCCAAAAAAAAAAAAABKK",
    "KKBACIIIIIIIWWIIIIIIIIIIIIICCCCAAACCCCCCAAAAAAAAAAAAAABKK",
    "KKBACIIIIIIIIIIIIIIIIIIIIIICCCCAAACCCCAAAAACCAAAAAAAAABKK",
    "KKBACIIIIIIIIIIIIIIIIIIIIIICCCCAAACCCCAAAAAASSAAAAAAAABKK",
    "KKBACIIIIIIIIIIIIIIIIIIIIIICCCCAAACCCAAAAAAASSAAAAAAASBKK",
    "KKBAACIIIIIIIIIIIIIIIIIIIIICCCCAAACCCAAAAAAAAAAAAAAASSBKK",
    "KKBBAACIIIIIIIIIIIIIIICCIIICCCCAAACCAAAAAAAAAAAAAAASSBKKK",
    "KKKBSAACCIIIIIIIIIIIIICCIIIICCCAAACCAAAAAAAAAAAAAASSBBKK.",
    ".KKKBSAACCCIIIIIIIIIIIIIIIIICCCAAACAAAAAAAAAAAAASSSBBKKK.",
    "..KKKBBSAACCCIIIIIIIIIIIIIIICCCAAAAAAAAAAAAAAASSSSBBKKK..",
    "...KKKKBBSAACCCIIIIIIIIIIIIIAACAAAAAAAAAAAAASSSSBBKKKK...",
    "....KKKKKBBSSAACCIIIIIIIIIIIAACAAAAAAAAAAAASSSBBKKKKK....",
    "......KKKKKBBBSAACCIIIIIIIIICCCAAAAAAAAAASSSBBKKKKK......",
    "........KKKKKKBBSAAACIIIIIIICCCAAAAAAAASSSBBKKKKK........",
    "..........KKKKKKBBSSAACCCCCCCCCAAAAAASSSBBBKKKK..........",
    ".............KKKKKKBSSAAACCCCCCAAAASSSBBBKKKK............",
    "...............KKKKKKBBSSAACCCAAASSSBBBKKKKK.............",
    "..................KKKKKBBSSAAAASSSBBBKKKKK...............",
    "....................KKKKKKBSSSSBBBBKKKKK.................",
    "......................KKKKKKBBBBKKKKKK...................",
    ".........................KKKKKKKKKKK.....................",
    "...........................KKKKKK........................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const jiggle = Math.sin(t * Math.PI / 4.5) * pulse(t, 2, 5, 9, 27);
    bend(curd, (j, y) => (43 - y) * jiggle * .07);
    return canvas;
  };
})();
return tofu_16bit;
},
function(){
const greentea_16bit = (() => {
  // 緑茶　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251831", C: "#d6f9eb", W: "#fffef5", Y: "#f1ff83",
    F: "#fff2ce", V: "#3b6220", N: "#628f16", U: "#9aba21",
    L: "#cce83a", Q: "#1c505f", Z: "#328889", X: "#6dbbae",
    z: "#9de3cf"
  };

  const cup = { x: -2, y: -2, rows: [
    "...................KKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKCCCCCCCCCKKKKKKKKKK..........",
    ".......KKKKKKKCCCCCCWWWWWWWWWCCCCCCKKKKKKK.......",
    ".....KKKKKKCCCWWWWWWQQQQQQQQQWWWWWWCCCKKKKKK.....",
    "....KKKKzCCWWWWQQQQQQQQQQQQQQQQQQQWWWWCCzKKKK....",
    "...KKKzCCWWWQQQQQQQQZZZZZZZZZQQQQQQQQWWWCCzKKK...",
    "..KKKzCWWWQQQQQZZZZZZZZZZZZZZZZZZZQQQQQWWWCzKKK..",
    ".KKKzCWWQQQQZZZZZZZZVVVVVVVVVZZZZZZZZQQQQWWCzKKK.",
    ".KKzCWWQQQZZZZVVVVVVNNNNNNNNNVVVVVVZZZZQQQWWCzKK.",
    "KKKzCWQQQZZVVVNNNNNNNNNNNNNNNNNNNNNVVVZZQQQWCzKKK",
    "KKzCWWQQZVVNNNNNNNNUUUUUUUUUNNNNNNNNNNVVZQQWWCzKK",
    "KKzCWQQZVNNNNUUUUUUUUUUUUUUUUUUUUUNNNNNNVZQQWCzKK",
    "KKzCWQZVNNUUUUFFUFFFLLLLUUUUUUUUUUUUUNNNNVZQWCzKK",
    "KKXzCQVNUUUUFFFFLFFFLLLLLLLLLUUUUUUUUUUNNNVQCzXKK",
    "KKQzCWVNUUFFFFFYYYYLLLLLLLLLLLLUUUUUUUUNNNVWCzQKK",
    "KKQXzCVUULFFFYYYYYYYYYYYYYLLLLLLUUUUUUUUNNVCzXQKK",
    "KKKQXzCVLYYYYYYYYYYYYYYLLLLLLLLLLUUUUUUNNVCzXQQKK",
    ".KKQQXzCULYYYYYYYYYLLLLLLLLLLLLLUUUUUUUNVCzXQQQKK",
    ".KKQQQXXzVLLLLLLLLLLLLLLLLLLLLLUUUUUUNVVzXXQQQQKK",
    ".KKQZQQXXXXVLLLLLLLLLLLLLLLLLUUUUUNVVVXXXXQQQQQKK",
    ".KKQQQQQQXXXXXVVVLLLLLLLUUUUNVVVVVVXXXXXQQQQQZQKK",
    ".KKQZQQQQQQXXXXXXXXXVVVVVVVVVXXXXXXXXXQQQQQQQZQKK",
    ".KKKZQQQQQQQQQXXXXXXXXXXXXXXXXXXXXXQQQQQQQQQZZQKK",
    "..KKZZQQQQQQQQQQQQQQXXXXXXXXXQQQQQQQQQQQQQXZZZKKK",
    "..KKQZXzQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXXXZZQKK.",
    "..KKQZXzzCCQQQQQQQQQQQQQQQQQQQQQQQQQQzXXXXXZZQKK.",
    "..KKQZXzzCCWWWCQQQQQQQQQQQQQQQQQQQzZZzXXXXZZZQKK.",
    "..KKQZXzzCCWWWCWWWCCCCzzXXXzzzzzzzzZZzXXXXZZZQKK.",
    "..KKQZXXzzCWWWCCCCCCCzzzXXXzzzzzzzzZZXXXXXZZZKKK.",
    "..KKKQZXzzCCWWWCCCCCCzzzXXXzzzzzzzZZZXXXXXZZQKK..",
    "...KKQZXzzzCWWWCCCCCCzzzXXXzzzzzzzZZzXXXXXZZQKK..",
    "...KKQZXXzzCCWWCCCCCCzzzXXXzzzzzzzZZXXXXXXZZQKK..",
    "...KKQZXXXzzCCCCCCCCCzzzXXXzzzzzzzZZXXXXXZZZQKK..",
    "...KKQQZXXXzCCCCCCCCCzzzXXXzzzzzzZZZXXXXXZZQKKK..",
    "...KKKQZXXXzzCCCCCCCCzzzXXXzzzzzzZZXXXXXXZZQKK...",
    "....KKQZZXXXzzCCCCCCzzzzzzzzzzzzzZZXXXXXZZZQKK...",
    "....KKKQZZXXXzzzCCzzzzzzzzzzzzzzzZZXXXXZZZQKKK...",
    ".....KKQQZXXXXzzzzzzzzzzzzzzzzzzzXXXXXXZZQQKK....",
    ".....KKKQZZXXXXXzzzzzzzzzzzzzzzXXXXXXXZZQQKKK....",
    "......KKQQZZZXXXXXzzzzzzzzzzzzXXXXXXXZZQQQKK.....",
    "......KKKQQZZZZXXXXXXXXXXXXXXXXXXXXZZZQQQKKK.....",
    ".......KKKQQQZZZZZXXXXXXXXXXXXXXZZZZQQQQKKK......",
    "........KKKKQZXZZZZZZZZZZZZZZZZZZZZZQQKKKK.......",
    ".........KKKQZXXXXZZZZZZZZZZZZZZXZZZQKKKK........",
    "..........KKQZXXXCCCCCCCCCXXXXXXXZZZQKK..........",
    "..........KKQQXXXCCCCCCCCCXXXXXXXZZQQKK..........",
    "..........KKQQQXXCCCCCCCCCXXXXXXZZQQQKK..........",
    "..........KKKQQQXXXXXXXXXXXXXXXZZQQQKKK..........",
    "...........KKKKQQQQQQQQQQQQQQQQQQQKKKK...........",
    "............KKKKKQQQQQQQQQQQQQQQKKKKK............",
    "..............KKKKKKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(cup);
    for (const start of [0, 8]) {
      const d = t - start;
      if (d < 2 || d >= 28) continue;
      const r = Math.round(1 + d * .48);
      for (let x = -r; x <= r; x++) {
        const dy = Math.round(Math.sqrt(r * r - x * x) * .33);
        if (x < r * .4 || d < 17) dot(23 + x, 13 - dy, d < 20 ? "Y" : "L");
        if (x > -r * .7) dot(23 + x, 13 + dy, d < 19 ? "F" : "U");
      }
    }
    return canvas;
  };
})();
return greentea_16bit;
},
function(){
const sodacan_16bit = (() => {
  // 飲料缶　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const tin = { x: -1, y: -2, rows: [
    ".........KKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKWWWWWWWWWWWWWWWWWWKKKKKK.....",
    "....KKKKCWWWWWWAAAAAAAAAWWWWWWCKKKK....",
    "...KKKCWWWSAAAAAAAAAAABBBBBASWWWCKKK...",
    "..KKKCWWSAAAAAAAAAAABBSSSSSBBASWWCKKK..",
    "..KKCWWSAAAAAAAAAAABSSSSSSSSSBASWWCKK..",
    "..KKSCWWSAAAAAAAAAAABBSSSSSBBASWWCSKK..",
    "..KKBSCWWWSAAAAAAAAAAABBBBBASWWWCSBKK..",
    "..KKKSSSSWWWWWWAAAAAAAAAWWWWWWSSSSKKK..",
    ".KKKASSSSSSSSSSWWWWWWWWWSSSSSSSSSSAKKK.",
    ".KKBASSSWWSSSSSSSSSSSSSSSSSSSSSSSSABKK.",
    ".KKBAASSWWWWWWWSSSSSSSSSSSSSSSSSSAABKK.",
    ".KKBAabbcdddddddccccddddddddccbbbaABKK.",
    ".KKbbbbcddddddddcccddddddddccccbbbbBKK.",
    "KKKabbnnbdddddddccddddddddcccccbbbbaKKK",
    "KKabbcnnnnbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKabbcnWWWnnbbbbbbbbbbbbbbbbbbbccbbbaKK",
    "KKabbcnWWWnnbbbbbbbbbbbbbbbbbccccbbbaKK",
    "KKabbcnWWWnnddddddddddcccccccccddbbbaKK",
    "KKabbcnWWWnndddddddddccccccccccddbbbaKK",
    "KKabbcnWWWnndnndddddcccccccccccddbbbaKK",
    "KKabbcnWWWnndnnddddccccccccccccddbbbaKK",
    "KKabbcnWWWnndnndddcccccccccccccddbbbaKK",
    "KKabbcnWWWnndnnddccccccccccccccddbbbaKK",
    "KKabbcnWWWnndnndcccccccccccccccddbbbaKK",
    "KKabbcnWWWnnddddcccccccccccccccddbbbaKK",
    "KKabbcnnnnnnddddcccccccccccccccddbbbaKK",
    "KKabbcnnnnnnddddcccccccccccccccddbbbaKK",
    "KKabbcnWWnnnddddccccccccccccccbddbbbaKK",
    "KKabbcnWWnnnddddcccccccccccccbbbbbbbaKK",
    "KKabbcnWWnnnddddccccccccccccbbbbbbbbaKK",
    "KKabbcnWWnnnddddcccccccccccbbbbbbbbbaKK",
    "KKabbcnWWnnnddddccccccccccbbbbbbbbbbaKK",
    "KKabbcnWWnnnddddcccccccccbbbbbbbbbbbaKK",
    "KKabbcnWWnnnddddccccccccbbbbbbbbbbbbaKK",
    "KKabbcnnnnnnddddcccccccbbbbbbbbbbbbbaKK",
    "KKabbcnnnnnnddddccccccbbbbbbbbbbbbbbaKK",
    "KKabbcnnnnnnddddcccccbbbbbbbbbbbbbbbaKK",
    "KKabbcnnnnnnddddccccbbbbbbbbbbbbbbbbaKK",
    "KKabbcnnnnnnddddcccbbbbbbbbbbbbbbbbbaKK",
    "KKabbcnnnnnnddddccbbbbbbbbbbbbbbbbbbaKK",
    "KKabbccnnnnnddddcbbbbbbbbbbbbbbbbbbbaKK",
    "KKabbccnnnnnddddbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaabccdnnnndddbbbbbbbbbbbbbbbbbbbaaaKK",
    "KKaaaacdddnnddbbbbbbbbbbbbbbbbbbaaaaaKK",
    "KKaaaaacccdddbbbbbbbbbbbbbbbbaaaaaaaaKK",
    "KKKaaaaaaaccccaaaaaaaaaaaaaaaaaaaaaaKKK",
    ".KKKaaaaaaaaaacccaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKBSSSAAAAAAAAAAAAAAAAASSSSSBKKK...",
    "....KKKBSSAWWWWWWWWACCCCAAASSSSBKKK....",
    ".....KKKBSAWWWWWWWWACCCCAAASSSBKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const tab = { x: 10, y: 1, rows: [
    "...DDDDDDD...",
    "..DCCCCCCCD..",
    ".DCSSSSCWWCD.",
    "DBCSSSSCWWCBD",
    ".DBCCCCCCCBD.",
    "..DBBBBBBBD..",
    "...DDDDDDD..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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
    const lift = pulse(t, 8, 17, 23, 31);
    paint(tin);
    stretch(tab, 20, 5, 1 - .2 * lift, 1 + .7 * lift);
    if (lift > .2) {
      span(15, 4 - Math.round(3 * lift), 3, "B");
      span(15, 3 - Math.round(3 * lift), 3, "B");
    }
    const light = pulse(t, 21, 26, 27, 33);
    if (light) shine(28, 6, Math.round(2 * light));
    return canvas;
  };
})();
return sodacan_16bit;
},
function(){
const waterbottle_16bit = (() => {
  // ペットボトルの水　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#183783", b: "#1957b7",
    c: "#2b88ce", d: "#58c3f8", n: "#96e9ff"
  };

  const bottle = { x: -2, y: -2, rows: [
    ".........KKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKK........",
    ".......KKKbbbbbbbbbbbbbbbKKK.......",
    "......KKKbcdddddddddcccbbbKKK......",
    "......KKabcWWWddddddcccbbbaKK......",
    "......KKabcWWWcacccacccabbaKK......",
    "......KKabcWWWcacccacccabbaKK......",
    "......KKabcWWWcacccacccabbaKK......",
    "......KKabcccccacccacccabbaKK......",
    "......KKKabbbbbbbbbbbbbbbaKKK......",
    "......KKKSaaaaaaaaaaaaaaaSKKK......",
    "......KKSCCWWWWWWCCCCCCCCCSKK......",
    "......KKSSCWWWWWWCCCCCCCCSSKK......",
    ".....KKKKSSSSSSSSSSSSSSSSSKKK......",
    "....KKKKBBACCCWWWWWWWCCCAABKKKK....",
    "...KKKBBACCCCWWWWWWWWCCCCAABKKKK...",
    "..KKKBBACCCWWWWWWWWWWWWCCCAAABKKK..",
    "..KKBBACCCWWWWWWWWWWWWWWWCCCAABKKK.",
    ".KKKBACCWWWWWWWWWWWWWWWWWWWCCABBKK.",
    ".KKBBACWWWWcccWWWWWWWWWccccCCAABKKK",
    "KKKBACCWWcddCCCCCCCCCCCdddcccAABBKK",
    "KKBBCdWWWCCCCnnnnnnnnnnnCCCCcccABKK",
    "KKBAcCWWWnnnnnnnnnnnnnnnnnnnnCcABKK",
    "KKBAcdWWWCCCCnnnnnnnnnnnCCCCddcABKK",
    "KKBAcdWWWnnnCCCCCCCCCCCnndddddcABKK",
    "KKBAccWWWnnnnnnnnnnnnnnnnCCdddcABKK",
    "KKBAcdWWWnnnnnnnnnnnnnnnnCCddccABKK",
    "KKBcddWWWnnnnnnnnnnnnnnnnCCdddccBKK",
    "KKBccddddddddddddddddddddCCddcccBKK",
    "KKBAcccccccccccccccccccccCCccccABKK",
    "KKKBAcddWWWnnnnnnnnnnnnnnddddcABKKK",
    ".KKBAAcdWWWnnnnnnnnnnnnndddddcABKK.",
    ".KKKBAcdWWWnnnnnnnnnnnnndddddABKKK.",
    "..KKBAcdWWWnnnnnnnnnnnnnnddccABKK..",
    "..KKBcddWWWnnnnnnnnnnnnnndddccBKK..",
    "..KKBccddddddddddddddddddddcccBKK..",
    ".KKKBAcccccccccccccccccccccccABKKK.",
    ".KKBAAcWWWnnnnnnnnnnnnnnddddcABBKK.",
    "KKKBAccWWWnnnnnnnnnnnnnnnddddcABKKK",
    "KKBAAcdWWWnnnnnnnnnnnnnnnddddcABBKK",
    "KKBAcddWWWnnnnnnnnnnnnnnnddddccABKK",
    "KKBcdddWWWnnnnnnnnnnnnnnndddddccBKK",
    "KKBccddWWWdddddddddddddddddddcccBKK",
    "KKBAcccccccccccccccccccccccccccABKK",
    "KKBAccdddnnnnnnnnnnnnnnndddddccABKK",
    "KKBAccWWWnnnnnnnnnnnnnnddddddccABKK",
    "KKBAcdWWWnnnnnnnnnnnnnnnnddddccABKK",
    "KKBccdWWWddddddddddddddddddddcccBKK",
    "KKBAccWWWccccccccccccccccccccccABKK",
    "KKBAcccddddddddddnnndddddddddccABKK",
    "KKBAcccdddddddddccccddddddddcccABKK",
    "KKBAcccccccccccccccccccdddcccccABKK",
    "KKBBAccccccCCCcccccccAAAccccccABKKK",
    "KKKBAAAccAABAAAAcccBBAAAAAccAAABKK.",
    ".KKKBAAAABBKBBAAABBBKBBAAAAAAABKKK.",
    "..KKKBBBBBKKKBBBBBKKKKBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKK.KKKKKKK..KKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(bottle);
    for (const [start, x, r] of [[0, 17, 2], [18, 12, 1], [37, 21, 1]]) {
      const age = (t + 60 - start) % 60;
      if (age >= 40) continue;
      const y = 45 - Math.round(age * .62);
      const u = x + Math.round(Math.sin(age * .21) * 1.2);
      if (age < 5 || age > 35) dot(u, y, "W");
      else {
        disk(u, y, r, "W");
        dot(u, y, "d");
        if (r > 1) dot(u + 1, y + 1, "c");
      }
    }
    return canvas;
  };
})();
return waterbottle_16bit;
},
function(){
const popsicle_16bit = (() => {
  // アイスキャンディー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#2d5b95", S: "#378cd0", A: "#99bce6",
    C: "#cbffff", W: "#fffef9", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", c: "#20ade7",
    d: "#54dbfa", n: "#94f6ff"
  };

  const stick = { x: 11, y: 30, rows: [
    "...KKKKKK...",
    "..KHHHHHHK..",
    ".KHHJJJJHHK.",
    "KHHJJJJJJHHK",
    "KHJJJJJJJJHK",
    "KHJJTTTJJJHK",
    "KHJTTTTTJJHK",
    "KHTTTTTTTJHK",
    "KHTTTTTTTJHK",
    "KHTIIITTTJHK",
    "KHTIIITTTJHK",
    "KHTIIITTTJHK",
    "KHTIIITTTJHK",
    "KHTIIITOTJHK",
    "KHTIIITOTJHK",
    "KHTIIITOTJHK",
    "KHTIIITOTJHK",
    "KHTIIITOTJHK",
    "KHTIIITOTJHK",
    "KHJTTTTTJJHK",
    "KHHJTTTJJHHK",
    ".KHHJJJJHHK.",
    "..KHHHHHHK..",
    "...KKKKKK..."
  ] };

  const drop = { x: 24, y: 33, rows: [
    "....K....",
    "..KKSKK..",
    ".KSAAASK.",
    ".KAAAAAK.",
    ".KACAAAK.",
    "KACCCAAAK",
    "KCCCCCAAK",
    "KCCWCCAAK",
    "KCCWCCAK.",
    ".KCWCAAK.",
    ".KSCAASK.",
    "..KKSKK..",
    "....K...."
  ] };

  const ice = { x: -2, y: -2, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKddddddddddddddddddccKKK......",
    ".....KKKddnCCCCCCCCCCCCCCCCdccKKK.....",
    "....KKKddnCCWWWWWWWWWWCCCCCCdccKKK....",
    "...KKKddnCWWWWWWWWWWWWnnnCCCCdccKKK...",
    "..KKKddnCWWWCCCCCCCnnnnnnnnnnCdccKKK..",
    ".KKKddnCWWWCCCCCCnnnnnnnnnnnCCCdccKKK.",
    "KKKddnCWWWCdSSCnnnnnnnnndSSCCCCCdccKKK",
    "KKSdnnWWWCdSSSSnnnnnnnndSSSSCCCCdccSKK",
    "KKSdnnWWCdSSSdSSnnnnnndSSSdSSCdCCccSKK",
    "KKSdnWWndcSSdddScnnnndcSSCCdScdCCccSKK",
    "KKSdnWWndcSdddddcnnnndcSdCCddcdCCccSKK",
    "KKSdnWWndcSdddddcnnnndcSdCCddcdCCccSKK",
    "KKSdnWWndcSdddddcnWWCdcSdCCddcdCCccSKK",
    "KKSdnWWndcSdCCddcnWWddcSdCCddcdCCccSKK",
    "KKSdnWWndcSdCCddcCWWCdcSdddddcdCCccSKK",
    "KKSdnWWndcSdCCddcCWWCdcSdddddcnCCccSKK",
    "KKSdnnnndcSdCCddcCWWCdcSdddddcnCCccSKK",
    "KKSdnnnndcSdCCddcCWWCdcSdddddcnCCccSKK",
    "KKSdnnnndcSdCCddcCCCCdcSdddddcnCCccSKK",
    "KKSdnnnndcSdddddcCCCCdcSdddddcnCCccSKK",
    "KKSdnnnndcSdddddcCCCCdcSdddddcnCCccSKK",
    "KKSdnnnndcSdddddcCCCCdcSdddddcnCCccSKK",
    "KKSdnnnndcSdddddcCCCCdcSdddddcnCCccSKK",
    "KKSdnnnndccdddddcCCCCdccdddddcnCCccSKK",
    "KKSdnnnndccdddddcCCCCdccdddddcnndccSKK",
    "KKSdnnnddccdddddcCCCCdccdddddcnndccSKK",
    "KKSdnndddccdddddcnnnndccdddddcnndccSKK",
    "KKSddddddccdddddcnnnndccdddddcnddccSKK",
    "KKSdddddddcddddddnnnnddcdddddddddccSKK",
    "KKSdddddWddcddddWnnnnWddcddddWdddccSKK",
    "KKScddddWWddcddWWnnnnWWddcddWWddcccSKK",
    "KKScdddddWWdddWWnnnnnnWWdddWWddccccSKK",
    "KKBSddddddWWWWWnnnnnnnnWWWWWddccccSBKK",
    "KKKBddcddddWWWddddddddddWWWddccccSBKKK",
    ".KKKdSccddddddddddddddddddddccccSBKKK.",
    "..KKKBSccddddddddddddddddddccccSBKKK..",
    "...KKKBSccccccccccccccccccccccSBKKK...",
    "....KKKBSccccccccccccccccccccSBKKK....",
    ".....KKKBSSSSSSSSSSSSSSSSSSSSBKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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
    const drip = pulse(t, 11, 27, 29, 39);
    paint(stick);
    if (drip > .08) stretch(drop, 28, 37, .72 + .28 * drip, drip);
    paint(ice);
    const sweep = pulse(t, 1, 9, 12, 23);
    if (sweep) {
      const x = 10 + Math.round(14 * sweep);
      span(x, 3, 4, "W");
      if (sweep > .8) shine(26, 5, Math.round((sweep - .8) * 11));
    }
    return canvas;
  };
})();
return popsicle_16bit;
},
function(){
const acorn_plain_16bit = (() => {
  // どんぐり　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35172a", W: "#fffefd", H: "#612326",
    J: "#873821", O: "#c65b22", T: "#f69c34", I: "#ffd071",
    F: "#ffe6a9"
  };

  const acorn = { x: -2, y: -2, rows: [
    "........................KKK.................",
    "......................KKKKKK................",
    ".....................KKKKHKKK...............",
    "...................KKKKHHHHKKK..............",
    "..................KKKKHHOOHHKKK.............",
    ".................KKKHHHOOOHHHKK.............",
    ".................KKHHHOOOHHHKKK.............",
    "................KKKHHHOOHHHKKK..............",
    "...........KKKKKKKKHHOOOHKKKKKKKK...........",
    ".........KKKKKKKKDDDDDDDDDKKKKKKKKK.........",
    ".......KKKKKDHHHHJJJJJJJHHHHHDDDKKKKK.......",
    ".....KKKKKDHJJJDHDHOOOOOOODHJJHHHDKKKKK.....",
    "....KKKKDJJJJOTTDHHOOOTTTDHDHJJJHHHHKKKK....",
    "...KKKDHJJJJTTTTHDHOTTTTTHHHDHJJJJHDHDKKK...",
    "...KKDHDHJOTTTTHHHDHTTTDHHOOHDHOJJDHHHDKK...",
    "..KKKHHHDHOTTDHHOOHDHODHHOOOOHDHODHHJHHKKK..",
    ".KKKDHJOHDHDDHHOTTOHDDHHOOOOOOHDDHHJJHHDKKK.",
    ".KKDHJOOOHDHHHTTTTODDDHTTOOOOOODHDHJJJHHDKK.",
    "KKKHJJJOODHDOTTTTODHHHTTTOOOODDHHHDHJJHHHKKK",
    "KKDHJJJJDHHDHTTOODHHOTTTOOOODHHHJJHDHJJHHDKK",
    "KKDHJJJDHHOHDHOODHHOOTTHDOODHHJJJJJHDHHHHDKK",
    "KKDHJJDHHJJOHDODHHOOOOOHHDDHHJJJJJJJHDHHHDKK",
    "KKDHHOTTTTTTTTTTOOOOOOOOOOOOOOHHHHHHHHHHHDKK",
    "KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "..KKKHHOTHHHHHHHHHHHHHHHHHHHHHHHHHOJJJHKKK..",
    "...KKHHOOIIHHHHHHHHHHHHHHHHHHHHHOOJJJJHKK...",
    "...KKHHOOIIWWWFHHHHHHHHHHHHHHHOOOOJJJJHKK...",
    "...KKHHOOTIWWWFFFTTTTTTTTTTTOOOOOJOJJJHKK...",
    "...KKHHHOTIWWWWTTTTTTTTTTTTTTOOTTOOJJJHKK...",
    "...KKHHHOTIWWWWTTTTTTTTTTTTTTOOTTOOJJHHKK...",
    "...KKKHHOTIWWWWTTTTTTTTTTTTTTOOTTOOJJHKKK...",
    "....KKHHOTIWWWWTTTTTTTTTTTTTTOTTTOOJJHKK....",
    "....KKHHOOTIIIIITTTTTTTTTTTTTOTTOOOJJHKK....",
    "....KKHHOOTIIIIITTTTTTTTTTTTOOTTOOOJHHKK....",
    "....KKKHJOTTIIIITTTTTTTTTTTTOOTTOOJJHKKK....",
    ".....KKHJOTTIIIITTTTTTTTTTTTOTTTOOJJHKK.....",
    ".....KKHHJOTTTIITTTTTTTTTTTTOTTOOJJHHKK.....",
    ".....KKKHJOOTTTTTTTTTTTTTTTOOTTOOJJHKKK.....",
    "......KKHHJOOTTTTTTTTTTTTTTOOOOOJJHHKK......",
    "......KKKHJOOOTTTTTTTTTTTTTOOOOOJHHKKK......",
    ".......KKHHJOOOTTTTTTTTTTTOOOOOJJHKKK.......",
    ".......KKKHJJOOOTTTTTTTTTOOOOOJJHHKK........",
    "........KKHHJJJOOOOTTTTOOOOOJJJHHKKK........",
    "........KKKHHJJJJOOOOOOOOOOJJJHHKKK.........",
    ".........KKKHHHJJJJJJOOOOJJJJHHKKK..........",
    "..........KKKKHHHJJJJJJJJJJHHKKKK...........",
    "...........KKKKKHHHJJJJJJHHHKKKK............",
    ".............KKKKKHHHJJJHHKKKK..............",
    "...............KKKKHHJJHHHKKK...............",
    ".................KKKHHJHHKKK................",
    "..................KKHHHHHKK.................",
    "..................KKKHHHKKK.................",
    "...................KKKKKKK..................",
    "....................KKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 9, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean = Math.sin(t * Math.PI / 30);
    bend(acorn, (j, row) => (52 - row) * lean * .072);
    return canvas;
  };
})();
return acorn_plain_16bit;
},
function(){
const seedling_16bit = (() => {
  // 双葉　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#ccfa5b", I: "#edff92", V: "#17492b",
    N: "#187635", U: "#4ab824", L: "#9ce735"
  };

  const stalk = { x: 19, y: 14, rows: [
    ".............K...",
    "....KK......KVK..",
    ".KKKVVK....KVVNK.",
    "KVVVVVVK...KVNNVK",
    ".KVNVVVK..KVNNVK.",
    ".KVVNVVVKKVNNNVK.",
    "..KVNNVVKVVNNVK..",
    "..KVVNNVVVNNNVK..",
    "...KVNNNVNNNVK...",
    "...KVVNNNNNNVK...",
    "....KVNUUUNVK....",
    "....KVNUUUNVK....",
    "....KVNUUUNVK....",
    "....KVVLUUNVK....",
    "....KVVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVLUUNVK....",
    ".....KVUUUNVK....",
    "....KVUUUUNVK....",
    "....KVUUUNNVK....",
    "....KVUUUNNK.....",
    "....KVUUUNVK.....",
    "....KVUUUNVK.....",
    ".....KNNNNVK.....",
    ".....KNNNNVK.....",
    "......KVVVK......",
    "......KVKK.......",
    ".......K........."
  ] };

  const left = { x: -2, y: 2, rows: [
    "......KKKKKKKKKKKKKK...........",
    "...KKKKKKKKKKKKKKKKKKK.........",
    ".KKKKKKVVVVVVVVVVVVKKKKK.......",
    "KKKKVVNNNLLLLLLLNNNVVKKKKK.....",
    "KKVNLLLLIIIIIIIILLLLNVVKKKK....",
    "KKVNNLLLIIIIIIIYYYLLLNNVVKKK...",
    "KKKVNUULLLLLLLLYYYYYYLLNNVKK...",
    ".KKVNNUUUVVLLLLLLYYYYLLLNVKKK..",
    ".KKVVNUUUUVVVVLLLLLLLLLLLNVKK..",
    ".KKKVNNUUUUUVVVVULLLLLLLLUVKKK.",
    "..KKVVNUUUUUUUVVVVULLLLLLUNVKK.",
    "..KKVVNNLLUUUUUUVVVVULLLLLNVKK.",
    "..KKKVVNULLLLUUUUUVVVVULLLNNKK.",
    "...KKVVNNULLLLLUUUUVVVVUULNNKKK",
    "...KKKVVNNULLLLLUUUUVVVVUUNNVKK",
    "....KKKVNNNULLLLLLUUUVVVVUNNVKK",
    ".....KKKVNNNULLLLLLUUUVVVVNNVKK",
    "......KKVNNNNNUULLLLUUUVVVNVVKK",
    "......KKKVNNNNNUUUUUUUUUVVVVVKK",
    ".......KKKVVNNNNNNNNUUUUUVVVVKK",
    "........KKKKVVNNNNNNNNNNNNVVKKK",
    ".........KKKKKVVNNNNNNVVVVVVKK.",
    "...........KKKKKVVVVVVVKKKKKKK.",
    ".............KKKKKKKKKKKKKKKK..",
    "...............KKKKKKKKK......."
  ] };

  const right = { x: 26, y: -2, rows: [
    "..................KKKKKKKKKKKK.",
    "..............KKKKKKKKKKKKKKKKK",
    "...........KKKKKKKKVVVVVVVVVVKK",
    ".........KKKKKKVVVVVVNNUUUUUVKK",
    "........KKKKVVNNNUUULLLLLLLUVKK",
    ".......KKKVVNNNULLLIIILLLLUNVKK",
    ".....KKKKVVNNULLIIILLLLLLUUNVKK",
    "....KKKKVNNULLYYLLLLLLVUUUNNKKK",
    "...KKKVNNULLYYYYLLLLVVUUUUNVKK.",
    "...KKVNNLLYYYYYLLLVVVUUUUUNVKK.",
    "..KKKVNLLYYYYLLLLVVUUUUUUNNVKK.",
    "..KKVNNLLYYLLLLVVVUUUUUUUNNVKK.",
    ".KKKVNLLLLLLLUVVVUUULLLUNNVKKK.",
    ".KKVNULLLLLUVVVVULLLLLUUNNVKK..",
    "KKKVULLLLLVVVVULLLLLLUUNNVKKK..",
    "KKVNULLLUVVVVULLLLLUUUNNVVKK...",
    "KKVNLLLUVVVVULLLLLUUUNNVVKKK...",
    "KKVNLUUVVVVLLLLLUUUNNNNVVKK....",
    "KKVNUUVVVVLLUUUUUUNNNNVVKKK....",
    "KKVNUVVVVVUUUUUUNNNNNVVKKK.....",
    "KKVNVVVVVUUUNNNNNNNVVVKKK......",
    "KKVVVVVVNNNNNNNNNVVVKKKK.......",
    "KKVVVVVNNNNNNNNVVVVKKKK........",
    "KKKVVVNNNNVVVVVVVKKKK..........",
    ".KKKKVVVVVVVVVKKKKKK...........",
    "..KKKKKKKKKKKKKKKK.............",
    "....KKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wind = Math.sin(t * Math.PI / 30);
    const arc = Math.sin((t - 5) * Math.PI / 30);
    const dx = Math.round(2 * wind);
    bend(stalk, (j, y) => (45 - y) * wind * .086);
    stretch(left, 24, 22, 1, 1 + arc * .15, dx);
    stretch(right, 29, 21, 1, 1 - arc * .12, dx);
    return canvas;
  };
})();
return seedling_16bit;
},
function(){
const wheat_16bit = (() => {
  // 小麦　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", F: "#fff8cd",
    V: "#34501e", N: "#76771a", U: "#acb429", L: "#ddea55"
  };

  const wheat = { x: -1, y: -3, rows: [
    "...................K.................",
    "..................KJKK...............",
    ".......K..........KJKK...............",
    "......KTKK........KJKK..........K....",
    "......KTKK........KJKK.........KJK...",
    ".......KTKK......KJJJK.........KJK...",
    ".......KTKK......KJGJKK.......KJK....",
    ".......KTKK.....KJGGGJK.......KJK....",
    ".......KTKKKK...KJGGGJKK......KJK....",
    "........KTHHKKKKJGGGGGJK......KJK....",
    "...K....KTOHHHKKJGGGGGJKK....KJK...K.",
    "..KJKK..KTOYOHHHGYYGGGGJKK.KKKJK..KTK",
    "..KJKK..KHOGYYOHHYYGGGGJKKKHHKJK..KTK",
    "...KJKK.KHOGYFYYHHYGGGGJKHHHOKJK.KTK.",
    "...KJKK.KHOGGYFFYHYGGGGHHHOYOJKK.KTK.",
    "...KJKK..KHHGGYYYGHGGGHHOYYYOHKKKTK..",
    "....KJKK.KOHHHGYYYOHGHHYYFYGOHKKKTK..",
    "....KJKK.KOYOHHHYYOHGHGFFYGGOHKKTK...",
    "....KJKKKHOGYYOHHGOHHGYYYGGHHHKKTK...",
    ".....KJKKHOGYFYYHHOHOGYYGHHHOKKKTK...",
    ".....KJKKHOGGYFFYHOHOYYHHHOYOKKTK....",
    ".....KJKKKHHGGYYYGHHOGHHOYYYOHKTK....",
    ".....KJKKKOHHHGYYYOHOHHYYFYGOHTK...K.",
    "....KJKJKKOYOHHHYYOHOHGFFYGGOHTK..KJK",
    ".....KJJKHOGYYOHHGOHHGYYYGGHHHTK.KJK.",
    ".....KJJKHOGYFYYHHOHOGYYGHHHOTK..KJK.",
    "......KJJHOGGYFFYHOHOYYHHHOYOTK.KJK..",
    "......KJJKHHGGYYYGHHOGHHOYYYOHKKKJK..",
    ".......KJKOHHHGYYYOHOHHYYFYGOHKKJK...",
    ".KKK...KJJOYOHHHYYOHOHGFFYGGOHKKJK...",
    "KNNKKK..KHOGYYOHHGOHHGYYYGGHHHKJK....",
    ".KNNNKKKKHOGYFYYHHOHOGYYGHHHOKKJK....",
    "..KNUNNKKHOGGYFFYHOHOYYHHHOYOKJK.....",
    "..KNULUNNKHOGGYYYGHHOGHHOYYYOHJK.....",
    "...KNULLUNHOGGGYYYOHOHHYYFYGOHK......",
    "...KNUULLUNHOGGGYYOHOHGFFYGGOHK......",
    "....KUULLLLHOGGGGGOHHGYYYGGOOHK......",
    "....KNUULLLLHOGGGGOHOGYYGGGOHK.......",
    "....KNUUULLLLHHOGGOHOYYGGGOOHK.......",
    ".....KNUUVLLLNNHHHHHOGGGGGOHK........",
    ".....KNUUUVLLLNNKHHHOGGGGOHK.........",
    ".....KNUUUUVLLNNKHHHOGGOHHK..........",
    "......KNUUUVLLLNNHHHHHHHKK...........",
    "......KNUUUUVLLNNHHTTTHK.............",
    ".......KNUUUUVLLNNHTTTHK.............",
    "........KNUUUUVLNNHTTTHK.............",
    ".........KNUUUVUUNNTTTHK.............",
    ".........KNNUUUVUNNTTTHK.............",
    "..........KNNUUUUUNTTTHK.............",
    "...........KNNNUUUNTTTHK.............",
    "............KKNNNUUNTTHK.............",
    "..............KKNNNNTTHK.............",
    "................KHNNTTHK.............",
    "................KHHTTTHK.............",
    "................KHHTTTHK.............",
    "................KHHTTHHK.............",
    ".................KHHHHK..............",
    "..................KKHK...............",
    "....................K................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 11, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const gust = Math.sin(t * Math.PI / 32);
    bend(wheat, (j, y) => ((53 - y) / 53) ** 2 * gust * 3.8);
    return canvas;
  };
})();
return wheat_16bit;
},
function(){
const cactus_plain_16bit = (() => {
  // サボテン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", H: "#733828", Y: "#effd87", I: "#ffe998",
    V: "#12482e", N: "#177643", U: "#38af43", L: "#97dd4c"
  };

  const left = { x: -3, y: 12, rows: [
    ".....KKKKKKKK..............",
    "....KKKKKKKKKK.............",
    "...KKKVVVVVVKKKK...........",
    ".KKKKVVNUULNVKKKK..........",
    "KKKKKVNULLLUNVVKKK.........",
    "KKYKVNULLLLLNVVVKK.........",
    "KKKYNUULLLLLUNVVKK.........",
    ".KKVYHULLLLLUNVVKK.........",
    ".KKVNYHLLLLLUNVVKK.........",
    ".KKVNNYHLLLUUNVVKK.........",
    ".KKVNNULLLLUUNVVKK.........",
    ".KKVNNUULLLUUNVVKK.........",
    ".KKVVNUULLLUUINVKK.........",
    ".KKVVNNULLUIINNVKK.........",
    ".KKVVNNULLIUUNNVKKKK.......",
    ".KKVVNNULLUUUNNVKKKKKKKKK..",
    ".KKVVNNNLLUUUNNVVVVKKKKKKK.",
    ".KKVVNNNULLUUUNNNNVVVVVVKK.",
    ".KKKVVNNNLLUUUUNNNNNNNNVKK.",
    "..KKVVNNNULUUUUUUUIUUUUVKK.",
    "..KKKVYYYYUUUUUUUIUUUUUVKK.",
    "...KKVVNNNNNUUUUIUUUUUUVKK.",
    "...KKKVVNNNNNNUUUUUUUUUNKKK",
    "....KKVVVNNNNNNNNNNNNNNNVKK",
    "....KKKVVVNNNNNNNNNNNNNNVKK",
    ".....KKKVVVVNNNNNNNNNNNNVKK",
    "......KKKKVVVNNNNNNNNNNNVKK",
    ".......KKKKVVVVVVVVVVVVVVKK",
    ".........KKKKVVVVVVVVVVVVKK",
    "..........KKKKKKKKKKKKKKKKK",
    "............KKKKKKKKKKKKKK."
  ] };

  const right = { x: 26, y: 6, rows: [
    ".............KKKKKKKK.....",
    "............KKKKKKKKKK....",
    "...........KKKVVVVVVKKK...",
    "..........KKKVVVUNNVVKKK..",
    ".........KKKVNNLUUNNVVKK..",
    "........KKKVVULLUUNNNVKKK.",
    "........KKVVYLLLUUUNNVVKK.",
    "........KKVVUYLLLUUNNNVKKK",
    "........KKVNULYLLUUNNNVIKK",
    "........KKVNULLLLUUNNIIKKK",
    "........KKVNULLLLUUIINVKK.",
    "........KKVNULLLLUINNNVKK.",
    "........KKVNULLLLUUNNNVKK.",
    "........KKVNULLLUUUNNNVKK.",
    "........KKVNULLLUUUNNNVKK.",
    ".KKKKKKKKKVNULLLUUUNNNVKK.",
    "KKKKKKKKKVVNULLLUUUNNNVKK.",
    "KKVVVVVVVVNNULLUUUUNNNVKK.",
    "KKVVVVVVVNNULLLUYYNNNVVKK.",
    "KKVVNNNNUUUULYYYUUNNNVVKK.",
    "KKVVNNUUUUULLUUUUUNNVVKKK.",
    "KKVVNNUUUULUUUUUUNNNVVKK..",
    "KKVVNNUUUUUUUUUUNNNVVKKK..",
    "KKKVVNUUUUUUUUNNNNVVKKK...",
    ".KKVVNUUUUNNNNNNVVVVKK....",
    ".KKVVNNNNNNNNNVVVVVKKK....",
    ".KKVVNNNNNNNVVVVVVKKK.....",
    ".KKVVVVVVVVVVVVVKKKK......",
    ".KKVVVVVVVVVVVKKKKK.......",
    ".KKKKKKKKKKKKKKKK.........",
    "..KKKKKKKKKKKKK..........."
  ] };

  const cactus = { x: 12, y: -2, rows: [
    ".........KKKKKKK.........",
    "........KKKKKKKKK........",
    ".......KKKNNNNNKKK.......",
    "......KKKUUUUUUUKKKK.....",
    ".....KKKUUUULUNUUKKKK....",
    "....KKKUUUNLLLNUUNNKK....",
    "...KKKUUUNNLLLNVUUNKKK...",
    "..KKKNLINNLLLLNNVUNNKKK..",
    ".KKKNLLUILLLLNNNVUUNNKKK.",
    "KKKNULLNILLLLNNNVVUNNNKKK",
    "KKVULLUNNILLLNNNVVUNNNVKK",
    "KKVULLNNNLLLLNNNYYVNNNVKK",
    "KKVLLLNNNLLLLNNYYYVNNNVKK",
    "KKVLLLNNNLLLLNYYYVVNNNVKK",
    "KKVLLNNNNLLLLYYYNVVNNNVKK",
    "KKVLLNNNNLLLLYYNNVVNNNVKK",
    "KKVLLNNNNLLLLNNNNVVNNNVKK",
    "KKVLLNNNNLLLLNNNNVVNNIVKK",
    "KKVYYNNNNLLLLNNNNVVNINVKK",
    "KKVYYYYNNLLLLNNNNVVINNVKK",
    "KKVUYYYYNLLLLNNNNVVNNNVKK",
    "KKVULNYYNLLLLNNNNVVNNNVKK",
    "KKVULNNNNLLLLNNNIIVNNNVKK",
    "KKVULNNNNLLLLNIIIIVNNNVKK",
    "KKVULUNNNLLLLIIIIVVNNNVKK",
    "KKVULUNNNLLLLIINNVVNNNVKK",
    "KKVULUNNNLLLLNNNUVVNNNVKK",
    "KKVUYYNNNLLLLNNNUVVVNNVKK",
    "KKVUYYYYNLLLLNNNUVVVNNVKK",
    "KKVNUYYYYLLLLNNNUVVVNIVKK",
    "KKVNUUNYYLLLLNNNUVVVINVKK",
    "KKVNUUNNNLLLLUNNUVVINNVKK",
    "KKVNUUNNNLLLLUNIIVVVNNVKK",
    "KKVNUUNNNLLLLUIIIVVVNNVKK",
    "KKVNUUNNNLLLLIIIUVVVNNVKK",
    "KKVNUUNNNLLLIIINUVVVNNVKK",
    "KKVNUUNNNLLLIINNUVVVNNVKK",
    "KKVNUUNNNLLLLUNNUVVVNNVKK",
    "KKVNUUNNNLLLLUNNUVVVNNVKK",
    "KKVNYYNNNLLLLUNNUVVVNNVKK",
    "KKVNYYYYNLLLLUNNUVVVNNVKK",
    "KKVNUYYYYLLLLUNNUVVVNNVKK",
    "KKVNUUUYYLLLLUNNUVVVNNVKK",
    "KKVNUUUNNLLLLUNNUYYVNNVKK",
    "KKVNUUUNNLLLLUNYYYYVNVVKK",
    "KKVNUUUNNLLLLUYYYYVVNVVKK",
    "KKVNUUUNNNLLLUYYUVVVNVVKK",
    "KKVNUUUNNNLLLUNUUVVVNVVKK",
    "KKVNNUUNNNLLUUNUUVVVNVVKK",
    "KKVNNNUNNNLLUUNUNVVVNVVKK",
    "KKVVNNUNNNLUUUNUNVVNNVVKK",
    "KKVVVNNNNNUUUUUNNVVNVVVKK",
    "KKKKVNNNNNNNNNNNNVNVVKKKK",
    ".KKKKVNNNNNNNNNNNNVVKKKK.",
    "...KKKVVVVVVVVVVVVVKKK...",
    "....KKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const open = (1 - Math.cos(t * Math.PI / 30)) / 2;
    bend(left, (j, y) => -open * Math.max(0, 36 - y) * .13);
    bend(right, (j, y) => open * Math.max(0, 30 - y) * .13);
    paint(cactus);
    return canvas;
  };
})();
return cactus_plain_16bit;
},
function(){
const diamond_16bit = (() => {
  // ダイヤモンド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181534", C: "#d9fffc", W: "#fffefd", b: "#1545a1",
    c: "#168bea", d: "#4bd7ff", n: "#acf7ff"
  };

  const gem = { x: -2, y: -2, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...........KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK...........",
    "..........KKKbnCCCCCCCCCCCCCCCCCCCCCCCCCCCCbbKKK..........",
    ".........KKKbnnndddddddddWWWWWWWWCCCCccccccdbbKKK.........",
    ".........KKbnnnndbbbbbddWWWWWWWWCCCCCccccccCdbbKK.........",
    "........KKKbnnncnbbbbdddWWWWWWWCCCCCCCcccccCCdbKKK........",
    ".......KKKbnnnccnbbbbddWWWWWWCCCCCCCCCnccccCCCcbKKK.......",
    "......KKKbnnncccnbbbdddWWWWWCCCCCCCCCCCcccccCCCcbKKK......",
    ".....KKKbnnnccccnbbbddWWWWWCCCCCCCCCCCCnccccCCCCcbKKK.....",
    "....KKKbbnnnccccnbbdddWWWWWCCCCCCCCCCCCCncccCCCCCbbKKK....",
    "...KKKbbnnnccccnnbbddWWWWWCCCCCCCCCCCCCCncccCCCCCdbbKKK...",
    "...KKbbnnncccccnnbddCWWWWWCCCCCCCCCCCCCCCnccCCCCCCdbbKK...",
    "..KKKbnnnccccccnnnddWWWWWCCCCCCCCCCCCCCCCnnccCCCCCCcbKKK..",
    ".KKKbdnncccccccnnndCCCCCCCCCCCCCCCCCCCCCCCnccCCCCCCCcbKKK.",
    "KKKbdnWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWcbKKK",
    "KKbdnnWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWWdcbKK",
    "KKKbcCCCCCCCccccWCWWWWWWnnnnndcddddddddddccCbbbbbbbbbbbKKK",
    ".KKKbcCCCCCCddddCWnWWWWWnnnnCCcdddddddddccCbcnnnnncccbKKK.",
    "..KKbbcCCCCCCdddcWCWWWWnnnndddddddddddddccCbcnnnncccbbKK..",
    "..KKKbccCCCCCdddcCWnWWWnnnnddddddddddddccCbcnnnncccbbKKK..",
    "...KKKbccCCCCddddcWnWWWnnnnddddddddddddccCbcnnncccbbKKK...",
    "....KKKbccCCCCdddcCWnWnnnnCCddddddddddccCbcnnncccbbKKK....",
    ".....KKKbcCCCCdddccWnWnnnnCCddddddddddccCbcnncccbbKKK.....",
    "......KKKbcCCCdddccWCnnnnCCCdddddddddccCbcnncccbbbKK......",
    ".......KKbbcCCddddccWnnnnCCCdddddddddccCbcncccbbbKKK......",
    ".......KKKbccCCcddccWnnnCCCCddddddddcccCcncccbbbKKK.......",
    "........KKKbccCccdccCWnnCCCCddddddddccCbcccccbbKKK........",
    ".........KKKbccccccccWnCCCCCCdcddddcccCcccccbbbKK.........",
    "..........KKKbcccccccCWCCCCCCdcddddccCbccccbbbKKK.........",
    "...........KKbbcccccccWCCCCCCdcdddcccCccccbbbKKK..........",
    "...........KKKbbccccccWCCCCCCCcdddccCbcccbbbKKK...........",
    "............KKKbcccccccWCCCCCccddcccCcccbbbKKK............",
    ".............KKKbccccccWCCCCCccddccCbccbbbbKK.............",
    "..............KKKbccccccWCCCCccdcccCccbbbbKKK.............",
    "...............KKKbcccccWCCCCcccccCbcbbbbKKK..............",
    "................KKbbccccWCCCCcccccCbbbbbKKK...............",
    "................KKKbbccccWCCCcccccCbbbbKKK................",
    ".................KKKbccccWCCCccccCbbbbbKK.................",
    "..................KKKbccccWCCccccCbbbbKKK.................",
    "...................KKKbcccWCCcccCbbbbKKK..................",
    "....................KKbbcccWCcccCbbbKKK...................",
    "....................KKKbbccWCccCbbbbKK....................",
    ".....................KKKbbccCccCbbbKKK....................",
    "......................KKKbccCcCbbbKKK.....................",
    ".......................KKKbcccCbbKKK......................",
    "........................KKKbccbbKKK.......................",
    ".........................KKbbcbbKK........................",
    ".........................KKKbbbKKK........................",
    "..........................KKKbKKK.........................",
    "...........................KKKKK..........................",
    "............................KKK..........................."
  ] };

  const left = { x: 3, y: 2, rows: [
    "...........W....",
    "..........WW....",
    ".........WWW....",
    "........WWW.....",
    ".......WWWW.....",
    "......WWWWW.....",
    "......WWWWW.....",
    ".....WWWWWW.....",
    "....WWWWWWW.....",
    "...WWWWWWW......",
    "..WWWWWWWW......",
    ".WWWWWWWWW......",
    "WWWWW...........",
    ".WWWWWWWWCC.....",
    "..WWWWWWWCC.....",
    "...WWWWWWWCC....",
    "....WWWWWWCC....",
    ".....WWWWWCC....",
    ".....CWWWWWCC...",
    "......CWWWWCC...",
    ".......CWWWCC...",
    "........CWWCCC..",
    ".........CWWCC..",
    "..........CWCC..",
    "...........CCC..",
    "............CCC.",
    "............CCC.",
    ".............CC.",
    "..............CC",
    "...............C"
  ] };

  const center = { x: 15, y: 2, rows: [
    ".........WWWWWWWWWW.......",
    "........WWWWWWWWWWWW......",
    "........WWWWWWWWWWWW......",
    ".......WWWWWWWWWWWWWW.....",
    "......WWWWWWWWWWWWWWW.....",
    "......WWWWWWWWWWWWWWWW....",
    ".....WWWWWWWWWWWWWWWWW....",
    ".....WWWWWWWWWWWWWWWWWW...",
    "....WWWWWWWWWWWWWWWWWWW...",
    "...WWWWWWWWWWWWWWWWWWWWW..",
    "...WWWWWWWWWWWWWWWWWWWWW..",
    "..WWWWWWWWWWWWWWWWWWWWWWW.",
    "..........................",
    "CWWWWWWWWWWWCnnnnnnnnnnnnn",
    "CCWWWWWWWWWWCnnnnnnnnnnnn.",
    ".CWWWWWWWWWCCnnnnnnnnnnnn.",
    ".CCWWWWWWWWCCnnnnnnnnnnn..",
    "..CWWWWWWWWCCnnnnnnnnnnn..",
    "..CCWWWWWWCCCnnnnnnnnnn...",
    "...CWWWWWWCCCnnnnnnnnnn...",
    "...CCWWWWWCCCnnnnnnnnn....",
    "....CWWWWCCCCnnnnnnnnn....",
    "....CCWWWCCCCnnnnnnnn.....",
    ".....CWWWCCCCnnnnnnnn.....",
    ".....CCWCCCCCnnnnnnn......",
    "......CWCCCCCnnnnnn.......",
    "......CCCCCCCnnnnnn.......",
    "......CCCCCCCnnnnn........",
    ".......CCCCCCnnnnn........",
    ".......CCCCCCnnnn.........",
    "........CCCCCnnnn.........",
    "........CCCCCnnn..........",
    ".........CCC.nnn..........",
    ".........CCC.nn...........",
    "..........CC.nn...........",
    "..........CC.n............",
    "...........C..............",
    "...........C.............."
  ] };

  const right = { x: 32, y: 2, rows: [
    ".........W..........",
    ".........WW.........",
    ".........WWW........",
    "..........WWW.......",
    "..........WWWW......",
    "..........WWWWW.....",
    "..........WWWWW.....",
    "..........WWWWWW....",
    "..........WWWWWWW...",
    "...........WWWWWWW..",
    "...........WWWWWWWW.",
    "...........WWWWWWWWW",
    "....................",
    "..........WWWWWWWWCC",
    "..........WWWWWWWCC.",
    ".........WWWWWWWCC..",
    ".........WWWWWWCCC..",
    "........CWWWWWCCC...",
    "........WWWWWCCC....",
    ".......CWWWWCCC.....",
    ".......WWWWCCC......",
    ".......WWWCCC.......",
    "......CWWCCCC.......",
    "......WWCCCC........",
    ".....CWCCCC.........",
    ".....CCCCC..........",
    "....CCCCC...........",
    "....CCCC............",
    "...CCCCC............",
    "...CCCC.............",
    "...CCC..............",
    "..CCC...............",
    "..CC................",
    ".CC.................",
    ".CC.................",
    "CC..................",
    "C..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(gem);
    [left, center, right].forEach((facet, i) => {
      const light = pulse(t, 3 + i * 6, 8 + i * 6, 9 + i * 6, 14 + i * 6);
      if (!light) return;
      facet.rows.forEach((row, j) => {
        if (j > light * facet.rows.length) return;
        for (let k = 0; k < row.length; k++) dot(facet.x + k, facet.y + j, row[k]);
      });
    });
    const gleam = pulse(t, 26, 31, 32, 39);
    if (gleam) {
      const r = Math.round(5 * gleam);
      shine(12, 8, r);
      if (r >= 3) disk(12, 8, 2, "W");
    }
    return canvas;
  };
})();
return diamond_16bit;
}
]);
