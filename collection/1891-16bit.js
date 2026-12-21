window.pixelBatch("1891-16bit",[
function(){
const usergroup_16bit = (() => {
  // グループ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1e1932", W: "#fffcf5", V: "#0b4b39", N: "#128e51",
    U: "#2dcc7b", L: "#87ed98", a: "#183578", b: "#1f58b1",
    c: "#2389ef", d: "#5acaff", n: "#bffbff", f: "#422067",
    g: "#6933b6", h: "#a275fc", i: "#d8aaff"
  };

  const leftUser = { x: -29, y: -24, rows: [
    ".........KKKKKKK..........",
    "......KKKKKKKKKKKK........",
    ".....KKKKKUUUNNKKKKK......",
    "....KKKUUUUUUUUUNKKKK.....",
    "...KKKUULLLUUUUUUNNKKK....",
    "..KKKULLLLLLLUUUUUNNKKK...",
    "..KKULLWWWLLLLUUUUUNVKK...",
    ".KKKLLLWWWLLLLLUUUUNNKKK..",
    ".KKVLLLLLLLLLLLUUUUNNVKK..",
    "KKKULLLLLLLLLLLUUUUUNNKKK.",
    "KKVUULLLLLLLLLUUUUUUNNVKK.",
    "KKVUUULLLLLLLUUUUUUUNNVKK.",
    "KKVNUUUULLLUUUUUUUUNNNVKK.",
    "KKVNUUUUUUUUUUUUUUUNNNVKK.",
    "KKVVUUUUUUUUUUUUUUUNNVVKK.",
    "KKKVNUUUUUUUUUUUUUNNNVKKK.",
    ".KKVVNUUUUUUUUUUUNNNVVKK..",
    ".KKKVNNUUUUUUUUUNNNNVKKK..",
    "..KKVVNNNNUUUNNNNNNVVKK...",
    "..KKKVVVNNNNNNNNNVVVKKK...",
    "...KKKVVVVNNNNNVVVVKKKK...",
    "...KKKVVVVVVVVVVVNNVVKKK..",
    "..KKKVVNUUVVVVVUUUUNVVKKK.",
    ".KKKVNUUULLUUUUUUUUNNVVKK.",
    ".KKVNUUULLLUUUUUUUUNNVVKK.",
    ".KKVUULLLLUUUUUUUUUNNNVKK.",
    ".KKVULLLLUUUUUUUUUUNNNNKK.",
    "KKKNULLUUUUUUUUUUUUNNNNKKK",
    "KKVNUUUUUUUUUUUUUUUNNNNVKK",
    "KKVNUUUUUUUUUUUNNNNNNNNVKK",
    "KKVVUUUUNNNNNNNNNNNNNNNVKK",
    "KKKVNNNNNNNNNNNNNNNNNNNVKK",
    ".KKVVNNNNNNNNNNNNNNNNNNVKK",
    ".KKKVNNNNNNNNNVVVVVVVVVKKK",
    "..KKVVVVVVVVVVVVVVVVVVVKK.",
    "..KKKVVVVVVVVVVVVVVVVVKKK.",
    "...KKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKK..."
  ] };

  const rightUser = { x: 5, y: -24, rows: [
    ".........KKKKKKK..........",
    "......KKKKKKKKKKKK........",
    ".....KKKKKhhhggKKKKK......",
    "....KKKhhhhhhhhhgKKKK.....",
    "...KKKhhhiiihhhhhggKKK....",
    "..KKKhhiiiiiiihhhhggKKK...",
    "..KKhhiWWWWiiiihhhhgfKK...",
    ".KKKhiiWWWWiiiiihhhggKKK..",
    ".KKfhiiiiiiiiiiihhhggfKK..",
    "KKKhhiiiiiiiiiiihhhhggKKK.",
    "KKfhhhiiiiiiiiihhhhhggfKK.",
    "KKfhhhhiiiiiiihhhhhhggfKK.",
    "KKfghhhhhiiihhhhhhhgggfKK.",
    "KKfghhhhhhhhhhhhhhhgggfKK.",
    "KKffhhhhhhhhhhhhhhhggffKK.",
    "KKKfghhhhhhhhhhhhhgggfKKK.",
    ".KKffghhhhhhhhhhhgggffKK..",
    ".KKKfgghhhhhhhhhggggfKKK..",
    "..KKffgggghhhggggggffKK...",
    "..KKKfffgggggggggfffKKK...",
    "...KKKffffgggggffffKKK....",
    "....KKKffffffffffffKKK....",
    "...KKKfffhfffffhggffKKK...",
    "..KKKffghhiiiiiiigggfKK...",
    "..KKffghhhhhhiiiihhggKKK..",
    ".KKKfgghhhhhhhhhhhhhgfKKK.",
    ".KKffghhhhhhhhhhhhhhhgfKK.",
    "KKKffhhhhhhhhhhhhhhhhgfKK.",
    "KKffhhhhhhhhhhhhhhhhhgfKKK",
    "KKfffhhhhhhhhhhhhhhhhggfKK",
    "KKKffgggggggghhhhhhhhggfKK",
    ".KKffgggggggggggggggggffKK",
    ".KKfffgggggggggggggggfffKK",
    ".KKfffggggggggggggggfffKKK",
    ".KKKffffffffffffffffffKKK.",
    "..KKfffffffffffffffffKKK..",
    "..KKKKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKK...."
  ] };

  const shoulders = { x: -18, y: 2, rows: [
    "............KKKKKKKKKKKKK............",
    ".........KKKKKKKKKKKKKKKKKKK.........",
    ".......KKKKKKaaaaaaaaaaaKKKKKK.......",
    "......KKKKaaaccccccaaaaaaaaKKKK......",
    ".....KKKaaabccdddddddddccaaaaKKK.....",
    "....KKKaabccddddddddddddccbaaaKKK....",
    "...KKKaabcddddddddddddddddcbbaaKKK...",
    "..KKKaabdddddddddddddddddddccbbaKKK..",
    ".KKKabcddnndddddddddddddddddccbbaKKK.",
    ".KKabccdnnnddddddddccccccccccccbaaKK.",
    ".KKabcdnnndddddccccccccccccccccbbaKK.",
    ".KKabcnnndddddcccccccccccccccccbbaKK.",
    "KKKacdnndddddcccccccccccccccccccbaKKK",
    "KKabcdddddddccccccccccccccccccccbbaKK",
    "KKabbcccdddcccccccccccccccccccccbbaKK",
    "KKabbccccccccccccccccccccccccccbbaaKK",
    "KKaabbcccccccccccccccccccccccbbbbaaKK",
    "KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK",
    ".KKKaabbbbbbbbbbbbbbbbbbbbbbbbbaaaKK.",
    "..KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const head = { x: -15, y: -19, rows: [
    "...........KKKKKKKK............",
    "........KKKKKKKKKKKKKK.........",
    ".......KKKKKcccccbKKKKKK.......",
    "......KKKcccccccccccbKKKK......",
    ".....KKKccdddddccccccbbKKK.....",
    "....KKKcdnnndddddcccccbbKKK....",
    "...KKKcnnnnnnnddddcccccbbKKK...",
    "..KKKcnnWWWWnnnddddcccccbbKKK..",
    "..KKcnnnWWWWnnnnddddcccccbaKK..",
    ".KKKcnnnnnnnnnnnddddcccccbbKKK.",
    ".KKadnnnnnnnnnnndddddccccbbaKK.",
    ".KKcddnnnnnnnnnddddddcccccbaKK.",
    "KKKcdddnnnnnnndddddddcccccbbKKK",
    "KKaccddddnnnddddddddccccccbbaKK",
    "KKaccdddddddddddddddccccccbbaKK",
    "KKacccdddddddddddddcccccccbbaKK",
    "KKabcccdddddddddddcccccccbbbaKK",
    "KKaaccccdddddddddccccccccbbaaKK",
    "KKKaccccccdddddccccccccccbbaKKK",
    ".KKabcccccccccccccccccccbbbaKK.",
    ".KKaabcccccccccccccccccbbbaaKK.",
    ".KKKabbcccccccccccccccbbbbaKKK.",
    "..KKaabbcccccccccccccbbbbaaKK..",
    "..KKKaabbcccccccccccbbbbaaKKK..",
    "...KKKaabbbbcccccbbbbbbaaKKK...",
    "....KKKaaabbbbbbbbbbbaaaKKK....",
    ".....KKKaaaaabbbbbaaaaaKKK.....",
    "......KKKKaaaaaaaaaaaKKKK......",
    ".......KKKKKKaaaaaKKKKKK.......",
    ".........KKKKKKKKKKKKK.........",
    "............KKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 43, 1, 1);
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
    const a = pulse(t, 3, 15, 25, 43), b = pulse(t, 10, 22, 32, 50);
    paint(leftUser, -Math.round(3 * a), -Math.round(3 * a));
    paint(rightUser, Math.round(3 * b), -Math.round(3 * b));
    paint(shoulders);
    paint(head, 0, Math.round(Math.sin(t * Math.PI / 30)));
    return canvas;
  };
})();
return usergroup_16bit;
},
function(){
const hashtag_16bit = (() => {
  // ハッシュタグ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1a34", W: "#fffcf5", a: "#182d76", b: "#1c52b5",
    c: "#188afa", d: "#5dd2ff", n: "#beffff"
  };

  const upright = { x: -12, y: -24, rows: [
    ".........KKKKKKKKKK.",
    "........KKKKKKKKKKKK",
    "........KKbbbbbbbaKK",
    "........KKnnnnnbbaKK",
    ".......KKKnnnnnbbaKK",
    ".......KKbddcccbaKKK",
    ".......KKcddccbbaKK.",
    ".......KKdddccbbaKK.",
    ".......KKddcccbbaKK.",
    "......KKKddcccbbaKK.",
    "......KKbddcccbaaKK.",
    "......KKbddcccbaKKK.",
    "......KKdddccbbaKK..",
    "......KKddcccbbaKK..",
    "......KKddcccbbaKK..",
    ".....KKKddcccbbaKK..",
    ".....KKbddcccbaKKK..",
    ".....KKdddccbbaKK...",
    ".....KKddcccbbaKK...",
    ".....KKddcccbbaKK...",
    "....KKKddcccbbaKK...",
    "....KKbddcccbaaKK...",
    "....KKbddcccbaKKK...",
    "....KKdddccbbaKK....",
    "....KKddcccbbaKK....",
    "...KKKddcccbbaKK....",
    "...KKbddcccbaaKK....",
    "...KKbddcccbaKKK....",
    "...KKdddcccbaKK.....",
    "...KKddcccbbaKK.....",
    "..KKKddcccbbaKK.....",
    "..KKbddcccbaaKK.....",
    "..KKbddcccbaaKK.....",
    "..KKdddcccbaKKK.....",
    "..KKddcccbbaKK......",
    "..KKddcccbbaKK......",
    ".KKKddcccbbaKK......",
    ".KKbddcccbaaKK......",
    ".KKdddcccbaKKK......",
    ".KKddccccbaKK.......",
    ".KKddcccbbaKK.......",
    "KKKddcccbbaKK.......",
    "KKbcccccbaaKK.......",
    "KKbbbbbbbaaKK.......",
    "KKbbbbbbbaKKK.......",
    "KKaaaaaaaaKK........",
    "KKaaaaaaaaKK........",
    "KKKKKKKKKKKK........",
    ".KKKKKKKKKK........."
  ] };

  const crossbar = { x: -23, y: -6, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbnnnWWWWWWWnnnnnddddddddddddddddddddddddbKKK",
    "KKaccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKaccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKaccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKaccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const join = { x: -3, y: -3, rows: [
    "dddddd.",
    "ddddddc",
    "ccccccc",
    "ccccccc",
    "ccccccc",
    "ccccccc"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const slide = Math.round(4 * (1 - pulse(t, 3, 14, 26, 42)));
    paint(upright, -5);
    paint(upright, 12);
    paint(crossbar, -slide, -9);
    paint(crossbar, slide, 9);
    for (const [x, y, wait] of [[-6,-9,0], [11,-9,3], [7,9,6], [-10,9,9]]) {
      paint(join, x, y);
      const r = Math.round(3 * pulse(t - wait, 11, 15, 16, 21));
      if (r > 0) shine(x, y - 1, r, "n");
    }
    return canvas;
  };
})();
return hashtag_16bit;
},
function(){
const atsign_16bit = (() => {
  // アットマーク　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b30", W: "#fffcf5", Q: "#0a3c56", Z: "#087b8c",
    X: "#19c8bd", z: "#89fff0"
  };

  const atmark = { x: -27, y: -25, rows: [
    "....................KKKKKKKKKKKKKK.....................",
    "..................KKKKKKKKKKKKKKKKKKKK.................",
    "...............KKKKKKZXXXXXXXXXXZKKKKKKK...............",
    ".............KKKKKKZXXXXXXXXXXXXXXXXZKKKKK.............",
    "............KKKKZXXXXXzzzzzzzzzzzXXXXXZKKKK............",
    "...........KKKZXXXXzzzzXXXXXXXXXzzzzXXXXZKKK...........",
    "..........KKKZXXXzzXXXXXXXXXXXXXXXXzzzXXXZKKK..........",
    ".........KKKZXXzzXXXXXXZZZZZZZZZXXXXXXzXXXZKKK.........",
    "........KKKZXWWzXXXXZZZZZZZZZZZZZZZXXXXXXXXZKKK........",
    ".......KKKZXWWXXXZZZZZZZQQQQQQQZZZZZZZXXXXXXZKKK.......",
    "......KKKZXWWXXXZZZZZQQQQQQQQQQQQQZZZZZXXXXXXZKKK......",
    ".....KKKZXWWXXZZZZQQQQQQKKKKKKKQQQQQQZZZXXXXXXZKKK.....",
    "....KKKZXzWXXZZZZQQQQKKKKKKKKKKKKKQQQQZZZXXXXXXZKKK....",
    "...KKKZXzWXXXZZQQQKKKKKKKKKKKKKKKKKKKQQZZZXXXXXXZKKK...",
    "...KKQZXWWXXZZQQQKKKKKzzzzzzzKKKKKKKZXZQZZZXXXXXZQKK...",
    "..KKKZXzWXXZZZQKKKKKzzzXXXXXzXQKKKKZXXXZQZZZXXXXXZKKK..",
    "..KKQZXWWXXZZQQKKKKzzXXXXXXXXXXZKKZXXXXXZQZZXXXXXZQKK..",
    ".KKKZXzXXXZZQQKKKKzzXXXXZZZXXXXXZQZXXXXXZQQZZXXXXXZKKK.",
    ".KKQZXzXXXZZQKKKKZzXXXZZZZZZZXXXXZZXXXXXZQQZZXXXXXZQKK.",
    ".KKQZXzXXXZQQKKKQzXXXZZZQQQZZZXXXXQXXXXXZQQQZXXXXXZQKK.",
    "KKKZXzzXXZZQKKKKZzXXZZQQKKKQQZZXXXZXXXXXZQKQZZXXXXXZKKK",
    "KKQZXzXXXZZQKKKQzzXXZQKKKKKKKQZXXXZQXXXXZQKQZZXXXXXZQKK",
    "KKQZXzXXXZQQKKKQXXXZZKKKK.KKKKZZXXXQXXXXZQKQQZXXXXXZQKK",
    "KKQZXzXXXZQKKKKZXXXZQKK.....KKQZXXXZXXXXZQKKQZXXXXXZQKK",
    "KKQZXzXXXZQKKKQZXXXZKKK.....KKKZXXXZQXXXZQKKQZXXXXXZQKK",
    "KKQZXzXXXZQKKKQZXXXZKK.......KKZXXXZQXXXZQKKQZXXXXXZQKK",
    "KKQZXzXXXZQKKKQZXXXZKK.......KKZXXXZQXXXZQKKQZXXXXXZQKK",
    "KKQZXXXXXZQKKKQZZXXXKKK.....KKKXXXZZQXXXZQKKQZXXXXXZQKK",
    "KKQZXXXXXZQKKKQQZXXXZKK.....KKZXXXZQQXXXZQKKQZXXXXXZQKK",
    "KKQZZXXXXXZKKKKQZXXXXKKKK.KKKKXXXXZQXXXXZQKKZXXXXXZZQKK",
    "KKQZZXXXXXZQKKKQZZXXXXKKKKKKKXXXXZZQXXXXZQKQZXXXXXZZQKK",
    "KKQQZXXXXXZQKKKQQZZXXXXXKKKXXXXXZZQQXXXXZQZXXXXXXZZQQKK",
    "KKKQZZXXXXXZKKKKQZZZXXXXXXXXXXXZZZQXXXXXXXXXXXXXXZZQKKK",
    ".KKQZZXXXXXZQKKKQQZZZXXXXXXXXXZZZQQZXXXXXXXXXXXXZZQQKK.",
    ".KKQQZZXXXXXZKKKKQQZZZZXXXXXZZZZQQZZZXXXXXXXXXXZZZQKKK.",
    ".KKKQZZXXXXXXZKKKKQQQZZZZZZZZZQQQQQZZZXXXXXXXXZZZQQKK..",
    "..KKQQZZXXXXXZQKKKKQQQQZZZZZQQQQKKQQZZZZXXXZZZZZQQKKK..",
    "..KKKQZZZXXXXXZKKKKKQQQQQQQQQQQKKKKQQZZZZZZZZZZQQKKK...",
    "...KKQQZZZXXXXXXZKKKKKKQQQQQKKKKKKKKQQQZZZZZQQQQKKK....",
    "...KKKQQZZZXXXXXXZKKKKKKKKKKKKKK..KKKQQQQQQQQQQKKK.....",
    "....KKKQQZZZXXXXXXXXZKKKKKKKKKKKK..KKKKQQQQQKKKKK......",
    ".....KKKQQZZZXXXXXXXXXXZKKKKKKKKKK..KKKKKKKKKKKK.......",
    "......KKKQQZZZXXXXXXXXXXXXXXXXXZKKK...KKKKKKK..........",
    ".......KKKQQZZZXXXXXXXXXXXXXXXXXZKKK...................",
    "........KKKQQZZZZXXXXXXXXXXXXXXXXZKKK..................",
    ".........KKKQQZZZZZZXXXXXXXXXXXXZZQKK..................",
    "..........KKKQQQZZZZZZXXXXXXXXXZZZQKK..................",
    "...........KKKQQQQQZZZZZZZZZZZZZZQQKK..................",
    "............KKKKQQQQQZZZZZZZZZZZQQKKK..................",
    ".............KKKKKKQQQQQQQQQQQQQQKKK...................",
    "...............KKKKKKQQQQQQQQQQQKKK....................",
    "..................KKKKKKKKKKKKKKKK.....................",
    "....................KKKKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 33, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const curl = .3 + .7 * Math.sin(phase);
    atmark.rows.forEach((row, j) => {
      const y = atmark.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = atmark.x + i;
        const reach = y >= 15 && x < 10 ? Math.max(0, x + 8) * .26 * curl : 0;
        const u = x + Math.round(reach);
        dot(u, y, row[i]);
        if (reach > 0 && row[i + 1] && row[i + 1] !== ".") dot(u + 1, y, row[i]);
      }
    });
    if (t < 44) {
      const a = 1.56 + t * .114;
      const u = Math.round(21 * Math.cos(a)), v = Math.round(20 * Math.sin(a)) - 1;
      shine(u, v, 2, "z");
      disk(u, v, 1, "W");
    }
    return canvas;
  };
})();
return atsign_16bit;
},
function(){
const subtitles_16bit = (() => {
  // 字幕　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1a1727", D: "#2a2037", B: "#4c5169", S: "#839ac0",
    A: "#bbd5fa", C: "#dfefff", W: "#fffcf5", X: "#24ccb8",
    a: "#1f2653", b: "#2c396d", q: "#374580"
  };

  const display = { x: -28, y: -21, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...",
    "..KKKBSACCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBDKKK..",
    ".KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBDKKK.",
    "KKKBSAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSBDKKK",
    "KKBSSAKKbbbbbbbbqqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaKKSSBDKK",
    "KKBSSKKbbbbbbbbqqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaKKSBDKK",
    "KKBSSKbbbbbbBBqqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbbbbbBBBqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbbbbBBBqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbbbBBBqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbbbBBqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbbqqqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbqqqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKqqqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKqqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKqqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKqqqqqqqqqqqqqqqqqqbbbbaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbbbBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaKSBDKK",
    "KKBSSKbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBSSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBDKK",
    "KKBBSKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKBBDKK",
    "KKBBBKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDBBBKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKBBDDKK",
    "KKDDBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDDDKK",
    "KKKDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDDDKKK",
    ".KKKDDBBBBBBBBBBBBBBBBBBBBXXXXXBBBBBBBBBBBBBBBBBBBDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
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
    const t = frame % 72;
    paint(display);
    function caption(x, y, width) {
      if (width < 1) return;
      width = Math.round(width);
      span(x, y + 3, width, "S");
      span(x, y, width, "C");
      span(x, y + 1, width, "W");
      span(x, y + 2, width, "W");
    }
    const cycle = (t + 24) % 72;
    const progress = cycle % 36;
    const slide = Math.round(pulse(progress, 29, 35, 36, 38) * 7);
    const a = [[-17, 9], [-5, 12], [10, 8]], b = [[-17, 14], [0, 6], [9, 5]];
    const active = cycle < 36 ? a : b;
    const next = cycle < 36 ? b : a;
    for (const [x, w] of active) {
      if (slide < 4) caption(x, 1 - slide, w);
    }
    for (const [x, w] of next) {
      const count = Math.min(w, (progress - 1) * 1.6 - x - 17);
      caption(x, 8 - slide, count);
    }
    return canvas;
  };
})();
return subtitles_16bit;
},
function(){
const accessibility_16bit = (() => {
  // アクセシビリティ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1a33", A: "#cee7f8", C: "#dfefff", W: "#fffcf5",
    a: "#113786", b: "#1457c8", c: "#198ae8", d: "#38a6ff",
    n: "#97eaff"
  };

  const circle = { x: -26, y: -26, rows: [
    ".....................KKKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKcccccccbKKKKKKKK...............",
    ".............KKKKKcccccccccccccccbKKKKKK.............",
    "...........KKKKKccccdnnnnnnnnnnncccbaKKKK............",
    "..........KKKKccddnnnndddddddccccccccbaKKKK..........",
    ".........KKKccddnnnddddddddddddccccccccbKKKK.........",
    "........KKKcddnnnddddddddddddddddcccccccbaKKK........",
    ".......KKKcddWWdddddddddddddddddddcccccccbaKKK.......",
    "......KKKcdWWWdddddddddddddddddddddcccccccbaKKK......",
    ".....KKKcdWWddddddddddddddddddddddddcccccccbaKKK.....",
    ".....KKcdWWddddddddddddddddddddddddddcccccccbaKK.....",
    "....KKKddWddddddddddddddddddddddddddddccccccbbKKK....",
    "...KKKcdWWddddddddddddddddddddddddddddcccccccbaKKK...",
    "...KKadWWddddddddddddddddddddddddddddddccccccbbaKK...",
    "..KKKcdndddddddddddddddddddddddddddddddcccccccbaKKK..",
    "..KKacnndddddddddddddddddddddddddddddddcccccccbbaKK..",
    "..KKcdndddddddddddddddddddddddddddddddddcccccccbaKK..",
    ".KKKcnndddddddddddddddddddddddddddddddddcccccccbbKKK.",
    ".KKacnddddddddddddddddddddddddddddddddddcccccccbbaKK.",
    ".KKacnddddddddddddddddddddddddddddddddddcccccccbbaKK.",
    ".KKccnddddddddddddddddddddddddddddddddddccccccccbaKK.",
    "KKKcccdddddddddddddddddddddddddddddddddcccccccccbbKKK",
    "KKacccdddddddddddddddddddddddddddddddddcccccccccbbaKK",
    "KKacccdddddddddddddddddddddddddddddddddcccccccccbbaKK",
    "KKaccccdddddddddddddddddddddddddddddddccccccccccbbaKK",
    "KKaccccdddddddddddddddddddddddddddddddccccccccccbbaKK",
    "KKacccccdddddddddddddddddddddddddddddcccccccccccbbaKK",
    "KKabcccccdddddddddddddddddddddddddddcccccccccccdbbaKK",
    "KKaaccccccdddddddddddddddddddddddddccccccccccccdbaaKK",
    "KKKacccccccdddddddddddddddddddddddcccccccccccccdbaKKK",
    ".KKaccccccccdddddddddddddddddddddcccccccccccccdbbaKK.",
    ".KKabcccccccccdddddddddddddddddcccccccccccccccdbbaKK.",
    ".KKaacccccccccccdddddddddddddcccccccccccccccccdbaaKK.",
    ".KKKabccccccccccccccdddddccccccccccccccccccccddbaKKK.",
    "..KKaacccccccccccccccccccccccccccccccccccccccdbaaKK..",
    "..KKaabcccccccccccccccccccccccccccccccccccccddbaaKK..",
    "..KKKaacccccccccccccccccccccccccccccccccccccdbaaKKK..",
    "...KKaabcccccccccccccccccccccccccccccccccccddbaaKK...",
    "...KKKaabcccccccccccccccccccccccccccccccccddbaaKKK...",
    "....KKKaabcccccccccccccccccccccccccccccccddbaaKKK....",
    ".....KKaaabcccccccccccccccccccccccccccccddbaaaKK.....",
    ".....KKKaaabcccccccccccccccccccccccccccddbaaaKKK.....",
    "......KKKaaabbcccccccccccccccccccccccbddbaaaKKK......",
    ".......KKKaaabbbcccccccccccccccccccbdddbaaaKKK.......",
    "........KKKaaaabbbcccccccccccccccbdddbaaaaKKK........",
    ".........KKKKaaaabbbbbcccccccbbbbbbbaaaaKKKK.........",
    "..........KKKKaaaaabbbbbbbbbbbbbbbaaaaaKKKK..........",
    "............KKKKaaaaaaabbbbbbbaaaaaaaKKKK............",
    ".............KKKKKKaaaaaaaaaaaaaaaKKKKKK.............",
    "...............KKKKKKKKaaaaaaaKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  const figure = { x: -11, y: -19, rows: [
    "..........aaa..........",
    "........aaWWWaa........",
    ".......aCWWWWWCa.......",
    "......aCWWWWWWWCa......",
    "......aWWWWWWWWWa......",
    ".....aCWWWWWWWWWCa.....",
    ".....aCWWWWWWWWWCa.....",
    ".....aCCWWWWWWWCCa.....",
    "......aCCWWWWWCCa......",
    "......aCCCWWWCCCa......",
    ".......aCCCCCCCa.......",
    "........aaCCCaa........",
    "........aaaaaaa........",
    ".......aWWWWWWWa.......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWAa......",
    "......aAWWWWWWWWa......",
    ".....aAWWWWWWWWWAa.....",
    ".....aAWWWWAWWWWWa.....",
    "....aAWWWWWAWWWWWAa....",
    "....aAWWWWAaAWWWWWa....",
    "...aAWWWWAAaAAWWWWAa...",
    "...aAWWWWAa.aAWWWWWa...",
    "..aAWWWWAa..aAAWWWWAa..",
    "..aAWWWWAa...aAWWWWWa..",
    ".aAWWWWAa.....aAWWWWAa.",
    ".aAWWWAAa.....aAAWWWWa.",
    "aAWWWWAa.......aAWWWWAa",
    "aAAWWAa.........aAWWAAa",
    ".aAAAAa.........aAAAAa.",
    "..aaAa...........aAaa..",
    "....a.............a...."
  ] };

  const arm = { x: -19, y: -8, rows: [
    "..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa..",
    ".aWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWa.",
    "aWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWa",
    "aWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWa",
    "aAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAa",
    "aAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAa",
    ".aAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAa.",
    "..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const stretchOut = pulse(t, 5, 23, 32, 57);
    paint(circle);
    const a = t * Math.PI / 36 - 2;
    for (let j = 0; j < 6; j++) {
      const x = Math.round(22 * Math.cos(a - j * .08)), y = Math.round(22 * Math.sin(a - j * .08));
      disk(x, y, 1, j < 3 ? "W" : "n");
    }
    wave(arm, x => -Math.abs(x) * .174 * stretchOut);
    paint(figure);
    return canvas;
  };
})();
return accessibility_16bit;
},
function(){
const qrcode_16bit = (() => {
  // QRコード　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171629", B: "#495171", A: "#b3c3db", C: "#deeafa",
    W: "#fffdf8", a: "#172043", b: "#1649ab", c: "#108bef",
    d: "#2cb9ff", n: "#91ebff"
  };

  const codeSheet = { x: -26, y: -26, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAKKK..",
    "KKKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAKKK.",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAKKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWaaWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWaaWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWWWaaWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWWWaaWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaaaWWaaWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaaaWWaaWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWaaaaWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWaaaaWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaWWaaWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaWWaaWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWaaaaaaWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWaaaaaaWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWWaaaaWWaaWWaaaaWWWWaaWWaaWWaaaaaaWWaaaaWWWCABKK",
    "KKACWWWaaaaWWaaWWaaaaWWWWaaWWaaWWaaaaaaWWaaaaWWWCABKK",
    "KKACWWWWWaaaaWWWWaaWWWWaaaaWWaaaaWWaaWWaaWWWWWWWCABKK",
    "KKACWWWWWaaaaWWWWaaWWWWaaaaWWaaaaWWaaWWaaWWWWWWWCABKK",
    "KKACWWWaaWWWWaaaaWWaaaaaaWWWWWWaaaaaaWWaaaaaaWWWCABKK",
    "KKACWWWaaWWWWaaaaWWaaaaaaWWWWWWaaaaaaWWaaaaaaWWWCABKK",
    "KKACWWWaaaaaaWWaaWWWWaaWWaaaaaaWWWWWWaaWWWWaaWWWCABKK",
    "KKACWWWaaaaaaWWaaWWWWaaWWaaaaaaWWWWWWaaWWWWaaWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaaaWWWWaaWWaaaaWWaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaaaWWWWaaWWaaaaWWaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWWWaaaaaaaaaaWWWWaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWWWaaaaaaaaaaWWWWaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaWWWWWWaaWWWWaaaaaaaaWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaWWWWWWaaWWWWaaaaaaaaWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWaaWWaaaaaaWWWWaaWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWaaWWaaaaaaWWWWaaWWWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWaaaaWWaaWWaaaaaaaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaWWaaaaWWaaWWaaaaaaaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaaaaaaaWWWWaaWWWWaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaaaaaaaWWWWaaWWWWaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaWWWWWWaaWWaaWWWWaaaaWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWaaWWWWWWaaWWaaWWWWaaaaWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaWWaaWWaaWWaaaaaaaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWaaaaWWaaWWaaWWaaaaaaaaWWWWWCABKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKACWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWCABKK",
    "KKAACWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK",
    "KKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKK",
    "KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const corner = { x: 0, y: 0, rows: [
    "aaaaaaaaaaaa",
    "aaaaaaaaaaaa",
    "aaWWWWWWWWaa",
    "aaWWWWWWWWaa",
    "aaWWaaaaWWaa",
    "aaWWaaaaWWaa",
    "aaWWaaaaWWaa",
    "aaWWaaaaWWaa",
    "aaWWWWWWWWaa",
    "aaWWWWWWWWaa",
    "aaaaaaaaaaaa",
    "aaaaaaaaaaaa"
  ] };

  const active = { x: 0, y: 0, rows: [
    "bccccccccccb",
    "bccccccccccb",
    "bcWWWWWWWWcb",
    "bcWWWWWWWWcb",
    "bcWWnnndWWcb",
    "bcWWnnndWWcb",
    "bcWWddddWWcb",
    "bcWWddddWWcb",
    "bcWWWWWWWWcb",
    "bcWWWWWWWWcb",
    "bbbbbbbbbbbb",
    "bbbbbbbbbbbb"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(codeSheet);
    const cells = [[-19, -20], [7, -20], [-19, 6]];
    cells.forEach(([x, y], j) => {
      const age = t - j * 14;
      paint(age >= 5 && age < 17 ? active : corner, x, y);
      if (age >= 7 && age < 13) span(x + 4, y + 4 + Math.floor((age - 7) / 2), 4, "n");
    });
    return canvas;
  };
})();
return qrcode_16bit;
},
function(){
const edit_16bit = (() => {
  // 編集　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#403047", B: "#565576", A: "#afc3e2",
    W: "#fffcf5", M: "#7e1933", R: "#f7394c", P: "#ff837f",
    H: "#774125", J: "#a84e29", O: "#cf722e", G: "#ffb715",
    Y: "#ffe446", I: "#ffcd89", F: "#fff1ca", a: "#192d61",
    b: "#2453aa", c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
  };

  const pencil = { x: -14, y: -26, rows: [
    "...........................KKKKKKK........",
    "..........................KKKKKKKKK.......",
    "........................KKKKMMMMMKKK......",
    ".......................KKKKMMRRMMMKKK.....",
    "......................KKKHMMRRRPPRMKKK....",
    ".....................KKKHMMRRPPPPRRMKKK...",
    "....................KKKHMBRRPPPPRRRRMKKK..",
    "...................KKKHHBABRPPRRRRRRRMKKK.",
    "..................KKKHHBAAAWWRRRRRRRRRMKKK",
    ".................KKKHHBAAAWWWRRRRRRRRRRMKK",
    "................KKKHHBDAAWWWABRRRRRRRRRMKK",
    "...............KKKHHHGBDWWWAAABRRRRRRRRMKK",
    "..............KKKHHHOGYBDWAAAAABRRRRRRRMKK",
    ".............KKKHHHOGYFFBDAAAAAABRRRRRMMKK",
    "............KKKHHHOGYFFFYBDAAAAAABRRRMMMKK",
    "...........KKKHHHOGYFFFYYYBDAAAAAABRMMMKKK",
    "..........KKKHHHHGYFFFYYYGGBDAAAABBBMMKKK.",
    ".........KKKHHHHGYFFFYYYGGJGBDAABBBMHKKK..",
    "........KKKHHHHGYFFFYYYGGJGGGBDBBBMHKKK...",
    ".......KKKHHHHGYFFFYYYGGJGGGOOBBBHHKKK....",
    "......KKKHHHHGYFFFYYYGGJGGGOOOOBHHKKK.....",
    ".....KKKHHHHGYFFFYYYGGJGGGOOOOOHHKKK......",
    "....KKKHHHHGYFFFYYYGGJGGGOOOOOHHKKK.......",
    "....KKHHHHOYFFFYYYGGJGGGOOOOOHHKKK........",
    "....KKHHHOYFFFYYYGGJGGGOOOOOHHKKK.........",
    "....KKHHOYYFFYYYYGJGGGOOOOOHHKKK..........",
    "...KKKHOYYYYYYYYGJGGGOOOOOHHKKK...........",
    "...KKHFYYYYYYYYGJGGGOOOOOHHKKK............",
    "...KKHFFIYYYYYGJGGGOOOOOHHKKK.............",
    "...KKFFFIIIYYGJGGGOOOOOHHKKK..............",
    "...KKFFFFIIYGJGGGOOOOOHHKKK...............",
    "..KKKFFFFIIIJGGGGOOOOHHKKK................",
    "..KKDFFFIIIIIGGGOOOOHHKKK.................",
    ".KKKBDFFIIIIIIIOOOOHHKKK..................",
    ".KKDBBDFIIIIIIIIOOHHKKK...................",
    ".KKDBBDDIIIIIIIIIHHKKK....................",
    ".KKBBBBDDIIIIIOHHHKKK.....................",
    "KKKBBDDDDDOHHHHHKKKK......................",
    "KKDDDDDDDHHHKKKKKKK.......................",
    "KKDDDDDKKKKKKKKKK.........................",
    "KKKKKKKKKKKKK.............................",
    ".KKKKKKK.................................."
  ] };

  const underline = { x: -24, y: 16, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KcnnnnnnnnddddddddddddddddddddddddddddddddccK..",
    ".KbcnnnnnnnnddddddddddddddddddddddddddddddddccbK.",
    "KabcccccccccccccccccccccccccccccccccccccccccccbaK",
    "KabcccccccccccccccccccccccccccccccccccccccccccbaK",
    "KaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    "..KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 42, 1, 1);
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
    const t = frame % 60;
    const h = (t + 29) % 60;
    const write = pulse(h, 6, 28, 36, 52);
    const raise = 1 - pulse(h, 1, 6, 28, 37);
    const x = 2 + Math.round(14 * write);
    const end = x - 11;
    stretch(underline, -23, 20, (end + 24) / 47, 1);
    tilt(pencil, -11, 12, -.04 + .09 * raise - .10 * write, x, 3 - Math.round(4 * raise));
    return canvas;
  };
})();
return edit_16bit;
},
function(){
const applause_16bit = (() => {
  // 拍手　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#361c2b", H: "#8b3b1d", J: "#c66a1c", O: "#df7021",
    T: "#ff9836", G: "#ffb42e", Y: "#ffdb62", I: "#ffeaa6",
    F: "#fff7c0", o: "#ff6b22"
  };

  const back = { x: -22, y: -23, rows: [
    "...................KKKKKKKKKKKKKK.............",
    "..................KKKKKKKKKKKKKKKK............",
    ".............KKKK.KKHHHHHKKHHHHHKK............",
    "...........KKKKKKKKKHHOHHKHHOOHHKKKKKKK.......",
    "..........KKKKHHKKKHHOOOHHHOOOOOHKKKKKKK......",
    ".........KKKHHOHHKKHHIIOOHHOOOOOHKKHHHKKK.....",
    ".........KKHOOOOHKHHIIIOOHOOOOOTHHHHHHHKK.....",
    "........KKKHOOOOHHHOIIOOHOOOOTTTHHHOOHHKKK....",
    "........KKHOIITOOHOIIIOOHOOTTTTHHHOOOOOHKK....",
    ".......KKKHTIITOOHOIIOOHOTTTTTTHHOOOOOOHKK....",
    ".......KKHOIIIOOHOIIIOOTTTTTTTHHOOOOOOHHKK....",
    "......KKKHTIITOOOOIIOTTTTTTTTTHOOOOOOOHKKK....",
    "......KKHOIIIOOOOIIITTTTTTTTTHOOOOOOOHHKK.....",
    ".....KKKHTIITOOOOIITTTTTTTTTHHOOOOOOHHKKKK....",
    ".....KKHOIIIOOOOIIITTTTTTTTTHOOOOOOOHHKKKKKK..",
    "....KKKHTIITOOOTIITTTTTTTTTHOOOOOOOHHKKKHKKKK.",
    "....KKHOIIIOOTTTTTTTTTTTTTTOOOOOOOHHKKHHHOHKKK",
    "...KKKHTIITOTTTTTTTTTTTTTTOOOOOOOOHHHHHOOOHHKK",
    "...KKHHTTTTTTTTTTTTTTTTTTTOOOOOOOHHHHOOOOOOHKK",
    "..KKKHTTTTTTTTTTTTTTTTTTTOOOOOOOHHHHOOOOOOOHKK",
    "..KKHHTTTTTTTTTTTTTTTTTTTOOOOOOOHHOOOOOOOOHKKK",
    "..KKHTTTTTTTTTTTTTTTTTTTOOOOOOOHHOOOOOOOOHHKK.",
    ".KKKHTTTTTTTTTTTTTTTTTTTOOOOOOHOOOOOOOOOOHKKK.",
    ".KKHTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOHKKK..",
    "KKKHTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOHHKK...",
    "KKHOOTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOHHKKK...",
    "KKHHOTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOHHKKK....",
    "KKKHOTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOHKKK.....",
    ".KKHHOTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOHHKK......",
    ".KKKHOTTTTTTTTTTTTTTTOOOOOOOOOOOOOOHHKKK......",
    "..KKHHTTTTTTTTTTTTTTOOOOOOOOOOOOOOHHKKK.......",
    "..KKKHOTTTTTTTTTTTTTOOOOOOOOOOOOOHHKKK........",
    "...KKKHTTTTTTTTTTTTOOOOOOOOOOOOOOHKKK.........",
    "....KKHOOTTTTTTTTTTOOOOOOOOOOOOOHHKK..........",
    "....KKKHOOOOTTTTTTOOOOOOOOOOOOOHHKKK..........",
    ".....KKHOOOOOOOOTTOOOOOOOOOOOHHHKKK...........",
    ".....KKKHHOOOOOOOOOOOOOOOOHHHHHKKK............",
    "......KKHHHHHOOOOOOOOOOHHHHHHKKKK.............",
    "......KKKHHHHHHHHOOOHHHHHHHKKKKK..............",
    ".......KKKKHHHHHHHHHHHHHHKKKKK................",
    "........KKKKKKKHHHHHHHHKKKKK..................",
    "..........KKKKKKKKKHHKKKKK....................",
    "..............KKKKKKKKKK......................",
    "..................KKKK........................"
  ] };

  const front = { x: -19, y: -19, rows: [
    "...........KKKK................................",
    "..........KKKKKKKK..........KKKKKKK............",
    ".........KKKHHKKKKK........KKKKKKKKK...........",
    "........KKKHHGHHHKK......KKKKHHHHHKKKKKKK......",
    ".......KKKHOGYGOHKKK....KKKKHHGGOOHKKKKKKK.....",
    ".......KKHOYFYYGOHKK...KKKHHHGGGGGHKKKHHKKK....",
    "......KKKHYYFYYGOHKK..KKKHHGGGGYGOJJHOGGHKKK...",
    "......KKHOYFIYYGOHKKKKKKHHGGGYYYYJJJGGGGOHKKK..",
    "......KKHGYFIYGOHHKKKKKHHGGGYYYYJJJGGIIGGOHKK..",
    ".....KKKHYFIIYGOHKKKKHHGGGGYYYYJJJGGIIIGGHHKK..",
    ".....KKHOYIIYYGOHKKKHHGGGGYYYYJJJGGIIIGGOHKKK..",
    ".....KKHOYIIYGGOHKKHHGGGGYYYYJJJGIIIIGGHJJKKKK.",
    "....KKKHGIIIYGOHHHHOGGGGYYYYJJJGIIIIYYJJJJHHKKK",
    "....KKHHYIIYYGOHHHGGGGGYYYYJJJGIIIYYYJJJJGGOHKK",
    "....KKHOYIIYYGOHHGGGGGYYYYHJJGYIIYYYJJJGGIIOHKK",
    "...KKKHOYYYYGGOOGGGGYYYYYHYGGYYYYYJJJJGGIIIOHKK",
    "...KKHHGYYYYGOGGGGGYYYYYHYGYYYYYYJJJJGGIIIOOHKK",
    "...KKHOYYYYYGGHGGGYYYYYYYYYYYYYYHJJGGGIIIOOHHKK",
    "..KKKHOYYYYGGGGHGYYYYYYYYYYYYYYHGGGGGIIIOOHHKKK",
    "..KKHHOYYYYGGGGGHYOYYYYYYYYYYYHGGGGGIIIOOHHKKK.",
    "..KKHOGYYYYGGGGYHOYYYYYYYYYYYHGGGGGGIIOOHHKKK..",
    "..KKHOYYYYYYGGYYOHYYYYYYYYYYHGGGGGGGGOHHKKKK...",
    ".KKKHOYYYYYYGYYOYYYYYYYYYYYGGGGGGGGGHHHKKKK....",
    ".KKHHOYYYYYYYYYOYYYYYYYYYYGGGGGGGGGHJJHHHKK....",
    ".KKHOOGYYYYYYYOYYYYYYYYYYGGGGGGGGGJJJJOOHKK....",
    ".KKHOOGYYYYYYOYYYYYYYYYYGGGGGGGGHJJJJOOOHKK....",
    ".KKHOOOGYYYYOYYYYYYYYYGGGGGGGGGHGJJOOOOOHKK....",
    "KKKHOOOGYYYOYYYYYYYYYGGGGGGGGGHGGGOOOOOHHKK....",
    "KKHOOOOGGYYYYYYYYYYGGGGGGGGGGHGGGOOOOHHHKKK....",
    "KKHOOOOOGYYYYYYYYYGGGGGGGGGGGGGOOOOOHHHKKK.....",
    "KKHHOOOGOOGGYYYYGGGGGGGGGGGGGGOOOOHHHKKKK......",
    "KKKHHOOOGGOGGGGGGGGGGGGGGGGGGOOOOHHHKKKK.......",
    ".KKKHHOOOGGOOGGGGGGGGGGGGGGOOOOOHHHKKK.........",
    "..KKKHHHOOOGGOGGGGGGGGGGGOOOOOHHHKKKK..........",
    "...KKHHHHOOOGGGGGGGGGGOOOOOOOHHHKKKK...........",
    "...KKKHHHHOOOGGGGGGGOOOOOOOHHHHKKK.............",
    "....KKKHHHHHOOOGGOOOOOOOOHHHHKKKK..............",
    ".....KKKHHHHHHOOOOOOOOOHHHHKKKKK...............",
    "......KKKKHHHHHHHOOOHHHHKKKKKK.................",
    ".......KKKKKHHHHHHHHHKKKKKKK...................",
    ".........KKKKKKHHHKKKKKKK......................",
    "...........KKKKKKKKKKK.........................",
    "..............KKKKK............................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 46, 1, 1);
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
    const t = frame % 54;
    const clap = Math.max(pulse(t, 2, 8, 10, 16), pulse(t, 16, 21, 23, 32));
    const space = 1 - clap;
    tilt(back, -10, 11, -.23 * space, -Math.round(6 * space), -4);
    tilt(front, -8, 14, .16 * space, Math.round(2 * space), Math.round(2 * space));
    const pop = Math.max(pulse(t, 7, 9, 10, 14), pulse(t, 20, 22, 23, 28));
    if (pop > 0) {
      for (const [x, y, dx, dy] of [[-19,-21,-4,-5], [-2,-30,0,-6], [19,-23,5,-5]]) {
        const u = x + Math.round(dx * pop), v = y + Math.round(dy * pop);
        stroke(x, y, u, v, 4, "H");
        stroke(x, y, u, v, 2, "o");
      }
    }
    return canvas;
  };
})();
return applause_16bit;
},
function(){
const quotation_16bit = (() => {
  // 引用　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281636", W: "#fffcf5", f: "#462064", g: "#6e32b5",
    h: "#9753ef", i: "#d0a5ff"
  };

  const quote = { x: -12, y: -17, rows: [
    ".........KKKKKK...........",
    "......KKKKKKKKKKKKK.......",
    "....KKKKKKffffKKKKKK......",
    "...KKKKffffggggfffKKK.....",
    "...KKffghhhhhhhhgffKKK....",
    "..KKKfghiiiiiiihhhgfKKK...",
    "..KKffhiiWWiiiiihhhhgKKK..",
    ".KKKfhiiWWWiiiiiiihhhfKKK.",
    ".KKfhhiWWWiiiiiiiiihhgfKK.",
    "KKKhhiWWWiiiiiiihhhhhgfKK.",
    "KKfhiiWWiiiiihhhhhhhhhfKK.",
    "KKfhhiiiiiiihhhhhhhhhhgKKK",
    "KKfghiiiiihhhhhhhhhhhhgfKK",
    "KKfghhiiihhhhhhhhhhhhhgfKK",
    "KKfghhiiihhhhhhhhhhhhhgfKK",
    "KKfgghhihhhhhhhhhhhhhhgfKK",
    "KKffgghhhhhhhhghhhhhhhgfKK",
    "KKKffggghhgggggghhhhhgffKK",
    ".KKKffgggggggggghhhhhgfKKK",
    "..KKKKfggggfffgghhhhhgfKK.",
    "...KKKKfffffffgghiihhgfKK.",
    ".....KKKKKKKffghhiihggfKK.",
    "......KKKKKKfgghhiihgfKKK.",
    ".........KKKfghhhhhggfKK..",
    ".......KKKKffghhhhhgffKK..",
    "......KKKKffghhhhhggfKKK..",
    ".....KKKfffghhhhhggfKKK...",
    "....KKKffgghhhhgggffKK....",
    "....KKffggghhhggfffKKK....",
    "....KKfggghhgggfffKKK.....",
    "....KKfgghhgggfffKKK......",
    "....KKfghgggfffKKKK.......",
    "....KKfgggffffKKKK........",
    "....KKffffffKKKK..........",
    "....KKfffKKKKKK...........",
    "....KKKKKKKKK.............",
    ".....KKKKK................"
  ] };

  const gloss = { x: -4, y: -11, rows: [
    "..WWWWW",
    "..WWWWW",
    ".......",
    "iiiii..",
    "iiiii.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 35, 1, 1);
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
    const t = frame % 48;
    for (let j = 0; j < 2; j++) {
      const h = t - j * 7;
      const up = pulse(h, 1, 9, 10, 18);
      const y = -Math.round(Math.sin(up * Math.PI / 2) * 5);
      const squash = pulse(h, 17, 19, 20, 24);
      const x = j ? 14 : -14;
      stretch(quote, 0, 17, 1 + .045 * squash, 1 - squash * .094, x, y);
      if (h >= 23 && h <= 33) paint(gloss, x + Math.round((h - 27) * .72), y);
    }
    return canvas;
  };
})();
return quotation_16bit;
},
function(){
const speedometer_16bit = (() => {
  // 速度計　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181426", D: "#26243c", B: "#434968", S: "#798ba4",
    A: "#a9c3d8", C: "#daecff", W: "#fffcf5", M: "#7e1933",
    R: "#fa3441", P: "#ff837f", G: "#ffb113", Y: "#fff38b",
    U: "#19c56a", L: "#92f488", a: "#203663"
  };

  const dial = { x: -29, y: -22, rows: [
    "........................KKKKKKKKKKK........................",
    "....................KKKKKKKKKKKKKKKKKKK....................",
    "..................KKKKKKKKKKKKKKKKKKKKKKK..................",
    "................KKKKKKKKBSSSSSSSSSBKKKKKKKK................",
    "..............KKKKKKBSSSCCCCCCCCCCSSSSBKKKKKK..............",
    "............KKKKKKBSSCCCCSSSSSSSSSCCCCSSBKKKKKK............",
    "...........KKKKKBSCCCSSSSSSSSSSSSSSSSSCCCSBKKKKK...........",
    "..........KKKKBBCCCSSSSSSSaaaaaaaSSSSSSSCCCBBKKKK..........",
    ".........KKKKBSCCSSSSSaaaaaaaaaaaaaaaSSSSSCCSBKKKK.........",
    "........KKKKBSCCSSSSaaaaaaGGGGGaGGaaaaaSSSSSCSBKKKK........",
    ".......KKKKBCCSSSSaaaaGGaGYYYYGaYYGGaaaaaSSSSCCBKKKK.......",
    "......KKKKBCCSSSaaaaGGYYGaGGGGGaGYYYGaGaaaaSSSCCBKKKK......",
    ".....KKKKBCCSSSaaaUaYYYGGaGGGGaGGGGGaYYGGaaaSSSCSBKKKK.....",
    ".....KKKBSCSSSaaaUGaGGGGGGaGGGaGGGGGaGYYYGaaaSSSSSBKKK.....",
    "....KKKBSCSSSaaaULLGaGGGGaaaaaaaaGGaGGGGYRaaaaSSSSSBKKK....",
    "....KKKSCSSSaaaULLUUaGGaaaaaCaaaaaaaaGGGRaPRaaaKSSSSKKK....",
    "...KKKBCCSSaaaaLLUUUaaaaaaaaCaaaaaaaaaGRRaPPRaaaKSSSBKKK...",
    "...KKKSCSSaaaUUaaUUaaaaaaaaaCaaaaaaaCaaaaRRPPRaaaSSSSKKK...",
    "..KKKBCCSSaaULLUUaaaCaaaaaaaaaaaaaaaCaaaaRRRPRRaaKSSSBKKK..",
    "..KKKSCSSaaaULUUUaaaaCaaaaaaaaaaaaaCaaaaaaRRRaaaaaSSSSKKK..",
    ".KKKBSCSSaaULLUUUaaaaCaaaaaaaaaaaaaaaaaaaaaaaRPRaaKSSSBKKK.",
    ".KKKSCSSSaaaLUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPRaaKSSSSKKK.",
    ".KKKSCSSaaaUaaUaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPPRaaKSSSKKK.",
    ".KKKSCSSaaULUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPRaaKSSSKKK.",
    "KKKBSCSKaaULUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaCaRRRRaaaKKSSBKKK",
    "KKKSCSSaaULLUUUaaaaaaaaaaaaaaaaaaaaaaaaaCCaaaRaaRaaaKSSSKKK",
    "KKKSCSKaaULUUUaCCCaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRPRaaKSSSKKK",
    "KKKSCSKaaaaUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPRaaKSSSKKK",
    "KKKSCSKaaUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPRaaKSSSKKK",
    "KKKSCSKaaULUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPRaaKSSSKKK",
    "KKKSCSKaaULUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRaaKSSSKKK",
    "KKKSCSKaaULUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRaaaaaKSSSKKK",
    "KKKSCSKaaULUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaCCCaRRRPRaaKSSSKKK",
    "KKKSCSKaaaUaaUaaaaCaaaaaaaaaaaaaaaaaaaaaaaaaRRRPPRaaKSSSKKK",
    "KKKSCCKaaaaUUUUaCCaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPRaaaKSSSKKK",
    ".KKKSCKaaaULUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRPRaaaKSSKKK.",
    ".KKKSSKaaaULLUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRaaaaKSSKKK.",
    ".KKKSSKaaaaULUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRaaaaaKSSKKK.",
    ".KKKBSKaaaaULUUUaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKSBKKK.",
    "..KKKSKKaaBBUUUSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBaKKKSKKK..",
    "..KKKBKKKKBBBUBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKSBKKK..",
    "...KKKSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSKKK...",
    "...KKKBSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBSSSKKKK...",
    "....KKKBSBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBSKKKK....",
    "....KKKKBBBKKKK..............................KKKKKKKKK.....",
    ".....KKKKKKKKK................................KKKKKKK......",
    "......KKKKKKK...................................KKK........",
    "........KKK................................................"
  ] };

  const needle = { x: -3, y: -14, rows: [
    "...K....",
    "..KMK...",
    "..KMK...",
    ".KMRMK..",
    ".KMRMK..",
    ".KMRMK..",
    ".KMPRMK.",
    ".KMPRMK.",
    ".KRPRMK.",
    ".KRPRMK.",
    ".KRPRMK.",
    ".KRPRMK.",
    ".KRPRMK.",
    ".KPRRMK.",
    ".KPRRMK.",
    "KMPRRMK.",
    "KMPRRMMK",
    "KMPRRMMK",
    "KRPRRMMK",
    "KRRRRMMK",
    "KRRRRMMK",
    "KRRRRMMK",
    "KRRRRMMK",
    "KMMMMMMK",
    "KMMMMMMK",
    ".KKKKKK."
  ] };

  const hub = { x: -6, y: 1, rows: [
    ".....KKK.....",
    "..KKKBBBKK...",
    ".KSSSSSSSBK..",
    ".KSACDDDSBBK.",
    "KSSADWWWDSBK.",
    "KSSDDWWWDDBDK",
    "KSSDDDDDDDBDK",
    "KDSDDDDDDDBDK",
    ".KSSDDDDDBDK.",
    ".KDDDDDDDDDK.",
    "..KDDDDDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 35, 1, 1);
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
    const t = frame % 72;
    const rate = pulse(t, 4, 27, 39, 64);
    const settle = pulse(t, 26, 29, 30, 33) - .6 * pulse(t, 33, 36, 37, 40);
    const a = -1.67 + 3.15 * (rate * rate * (3 - 2 * rate)) + .18 * settle;
    paint(dial);
    tilt(needle, 0, 7, a);
    paint(hub);
    return canvas;
  };
})();
return speedometer_16bit;
}
]);
