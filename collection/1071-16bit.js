window.pixelBatch("1071-16bit",[
function(){
const monitor_16bit = (() => {
  // パソコンモニター　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#231f30", B: "#39364d", S: "#635e79",
    A: "#919aba", C: "#dbf1ff", W: "#fffef9", X: "#24cab9",
    z: "#92ffdc", a: "#14215e", b: "#1543a8", c: "#1a6edf",
    d: "#359af5", n: "#5cc8ff"
  };

  const screen = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    ".KKKDBAAAAAAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSBDKKK.",
    "KKKDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKKK",
    "KKDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBDKK",
    "KKDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDBBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKDBBBBBBBBBBBDKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKDBBBBBBBBBBBDKKKKKKKKKKKKKKKKKK....",
    "....................KKDSACCCAAAASSDKK....................",
    "...................KKKDSACCCAAAASSDKKK...................",
    ".................KKKKKDSACCCAAAASSDKKKKK.................",
    "...............KKKKKBBBBBBBBBBBBBBBBBKKKKK...............",
    ".............KKKKKBBACCCCCCCCCCCAAAAABBKKKKK.............",
    "...........KKKKKBAACCCCCCCCCCCCCCAAAAAAABKKKKK...........",
    "..........KKKKAAACCCCCCCCCCCCCCCCCCAAAAAAAAKKKK..........",
    "..........KKAAACCWWWWWWWWWWWWWWWCCCCAAAAAAAAAKK..........",
    "..........KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK..........",
    "..........KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK..........",
    "..........KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const glass = { x: 4, y: 4, rows: [
    "cccccccnnnnnnnnnddddddddddcddccccccccccccbbbb",
    "cWccccnnnnnnnnnddddddddddcdddcccccccccccbbbbb",
    "cWcnnnnnnnnnnnddddddddddcdddcccccccccccbbbbbb",
    "cWcnnnnnnnnnnddddddddddcdddcccccccccccbbbbbbb",
    "cWnnnnnnnnnnddddddddddcdddcccccccccccbbbbbbbb",
    "cWnnnnnnnnnddddddddddcdddcccccccccccbbbbbbbcc",
    "nWnnnnnnnnddddddddddcdddcccccccccccbbbbbbbccc",
    "nnnnnnnnndddddddddccdddcccccccccccbbbbbbbcccb",
    "nnnnnnnddddddddddccdddcccccccccccbbbbbbbcccbb",
    "nnnnnnddddddddddcccddcccccccccccbbbbbbccccbbb",
    "nnnnnddddddddddccccccccccccccccbbbbbbccccbbbb",
    "nnnnddddddddddccccccccccccccccbbbbbbcccbbbbbb",
    "nnnddddddddddccccccccccccccccbbbbbbcccbbbbbbb",
    "nnddddddddddcccccccccccccccccbbbbbcccbbbbbbbb",
    "nddddddddddcccccccccccccccccbbbbbcccbbbbbbbbb",
    "ddddddddddcccccccccccccccccbbbbbcccbbbbbbbbbb",
    "dddddddddcccccccccccccccccbbbbccccbbbbbbbbbbb",
    "ddddddddcccccccccccccccccbbbbccccbbbbbbbbbbbb",
    "ddddddccccccccccccccccccbbbbcccbbbbbbbbbbbbbb",
    "dddddccccccccccccccccccbbbbcccbbbbbbbbbbbbbba",
    "ddddccccccccccccccccccbbbbbccbbbbbbbbbbbbbbaa",
    "dddccccccccccccccccccbbbbbbbbbbbbbbbbbbbbccca",
    "ddccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbccca",
    "dccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbaaaaa",
    "ccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbaaaaaa",
    "cccccccccccccccccbbbbbbbbbbbbbbbbbbbbbaaaaaaa"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(screen);
    paint(glass);
    if (t >= 4 && t < 35) reflect(glass, (t - 4) * 2 + 4);
    if (t >= 13 && t < 54) {
      span(45, 32, 3, "X");
      dot(46, 32, "z");
    }
    return canvas;
  };
})();
return monitor_16bit;
},
function(){
const keyboard_16bit = (() => {
  // キーボード　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#433f68", S: "#716b92",
    A: "#979dba", C: "#d2dbef", W: "#fffef9", G: "#ffbf2f",
    X: "#3bd7bf", a: "#232039"
  };

  const deck = { x: -2, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSXXXGGSKKK....",
    "....KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK....",
    "....KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK...",
    "...KKKSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSDKK...",
    "...KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK...",
    "...KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK...",
    "...KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK..",
    "..KKKSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK..",
    "..KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK..",
    "..KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK..",
    "..KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK.",
    ".KKKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK.",
    ".KKDSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSDKK.",
    ".KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK.",
    ".KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK",
    "KKKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSDKK",
    "KKDSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSDKK",
    "KKDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const key = { x: 0, y: 0, rows: [
    "WWWA",
    "CCCA",
    "CCCA",
    "SSSS",
    "DDDD"
  ] };

  const tab = { x: 0, y: 0, rows: [
    "WWWWWA",
    "CCCCCA",
    "CCCCCA",
    "SSSSSS",
    "DDDDDD"
  ] };

  const space = { x: 0, y: 0, rows: [
    "WWWWWWWWWWWWWWWWWWWWWA",
    "CCCCCCCCCCCCCCCCCCCCCA",
    "CCCCCCCCCCCCCCCCCCCCCA",
    "SSSSSSSSSSSSSSSSSSSSSS",
    "DDDDDDDDDDDDDDDDDDDDDD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 23, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(deck);
    let index = 0;
    const taps = [[2, 6], [16, 12], [12, 17], [25, 22], [18, 29], [29, 36], [9, 43]];
    function cap(part, x, y) {
      const down = taps.some(([id, at]) => id === index && t >= at && t < at + 3);
      if (down) stretch(part, 0, 0, 1, .75, x, y + 1);
      else paint(part, x, y);
      index++;
    }
    for (let i = 0; i < 9; i++) cap(key, 5 + 5 * i, 3);
    cap(tab, 4, 8);
    for (let i = 0; i < 8; i++) cap(key, 11 + 5 * i, 8);
    cap(tab, 3, 13);
    for (let i = 0; i < 7; i++) cap(key, 10 + 5 * i, 13);
    cap(tab, 45, 13);
    cap(tab, 2, 18);
    cap(key, 9, 18);
    cap(space, 14, 18);
    cap(key, 37, 18);
    cap(key, 42, 18);
    cap(key, 47, 18);
    return canvas;
  };
})();
return keyboard_16bit;
},
function(){
const handheld_16bit = (() => {
  // 携帯ゲーム機　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#211f33", B: "#494b60", S: "#6888b9",
    C: "#dbf1ff", W: "#fffef9", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b4050", Z: "#027b83", X: "#08c5b3", z: "#70ebc6",
    a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc",
    n: "#9afaff"
  };

  const console = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKK.....................KKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKK...................KKKKKKKKKKKKKKK....",
    "...KKKBBBBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBBBBKKK...",
    "..KKKDBBBBBBBBBBBDKKKKKKKKKKKKKKKKKKKKKDBBBBBBBBBBBDKKK..",
    "..KKDDDDQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQDDDDKK..",
    "..KKKDDQXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzXZQDDKKK..",
    "...KKKQXzzWWWzWWWWWWWWWWWWWWzzzzzzzzzzzzzzzzzzzzzZQKKK...",
    "..KKKQXzWWWWWzzzDDDDDDDDDDDDDDDDDDDDDDDDDzzzzzzzzzzQKKK..",
    ".KKKQXzzWWWXXXXDDSSSSSSSSSSSSSSSBBBBBBBBDDXXXXXXXzzzQKKK.",
    "KKKQXzzzzzXXXXDDBKKKKKKKKKKKKKKKKKKKKKKKBDDXXXXXXXXXZQKKK",
    "KKQXzzzzXXXXXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXXXXXXXXXZQKK",
    "KKQXzzzzXXXXXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXXXXXXXXXZQKK",
    "KKQXzzzDDDDDXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXXXXXXXZXZQKK",
    "KKQXzzzDSSSDXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXXXXXQQQXZQKK",
    "KKQXzzXDBBBDXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXXXXQQQQQZQKK",
    "KKQXDDDDBBBDDDDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXXXQQQQQQQQKK",
    "KKQXDSSSBKBBBBDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXXXQQQQQQQQKK",
    "KKQXDBBBKKKBBBDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXQQQQQQQQQQQKK",
    "KKQXDBBBBKBBBBDBKKKKKKKKKKKKKKKKKKKKKKKKKBDQQQQQQQQQQZQKK",
    "KKQXDDDDBBBDDDDBKKKKKKKKKKKKKKKKKKKKKKKKKBQQQQQQQQQQZZQKK",
    "KKQXQQQDBBBDQQQBKKKKKKKKKKKKKKKKKKKKKKKKKBQQQQQQQXZZZZQKK",
    "KKQXXXXDBBBDXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBQQQQQQQXZZZZQKK",
    "KKQXXXXDDDDDXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDQQQQQXXZZZZQKK",
    "KKQXXXXQQQQQXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXQQQXXZZZZZQKK",
    "KKQXXXXXXXXXXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXDDDDQZZZZQKK",
    "KKQXXXXXXXXXXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXQQQQQZZZZQKK",
    "KKQZXXXDDDDQXXDBKKKKKKKKKKKKKKKKKKKKKKKKKBDXXZZZZZZZZZQKK",
    "KKQQZXXQQQQQXXDDBKKKKKKKKKKKKKKKKKKKKKKKBDDXZZZZZZZZZQQKK",
    "KKKQQZXXXXXXXXXDDBBBBBBBBBBBBBBBBBBBBBBBDDZZZZZZZZZZQQKKK",
    ".KKKQQZXXXXXXXXXDDDDDDDDDDDDDDDDDDDDDDDDDZZZZZZZZZZQQKKK.",
    "..KKKQQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZZZZQQKKK..",
    "...KKKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKKK...",
    "....KKKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKKK....",
    ".....KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const lcd = { x: 15, y: 8, rows: [
    "aaaaaaaaaaaaaaaaaaaaaaa",
    "adddddddddddcccccccbbba",
    "adnnnndddddcccccccbbbba",
    "adnnnnddddcccccccbbbbba",
    "addddddddcccccccbbbbbba",
    "adddddddcccccccbbbbbbba",
    "addddddcccccccbbbbbbbcc",
    "adddddcccccccbbbbbbbccc",
    "addddccccccccbbbbbbccca",
    "adddccccccccbbbbbbcccba",
    "addccccccccbbbbbbcccbba",
    "adccccccccbbbbbbcccbbba",
    "accccccccbbbbbbcccbbbba",
    "acccccccbbbbbbcccbbbbba",
    "accccccbbbbbbcccbbbbbba",
    "acccccbbbbbbcccbbbbbbba",
    "aaaaaaaaaaaaccaaaaaaaaa"
  ] };

  const red = { x: 45, y: 10, rows: [
    "..RRR..",
    ".PWWRR.",
    "MPWWRRM",
    "MPPPRRM",
    "MMRRRMM",
    ".MMMMM.",
    "..MMM.."
  ] };

  const gold = { x: 40, y: 14, rows: [
    "..GGG..",
    ".YWWGG.",
    "HYWWGGH",
    "HYYYGGH",
    "HHGGGHH",
    ".HHHHH.",
    "..HHH.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 20, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(console);
    paint(lcd);
    const first = pulse(t, 4, 6, 10, 13), second = pulse(t, 16, 18, 21, 24);
    paint(red, 0, Math.round(2 * first));
    paint(gold, 0, Math.round(2 * second));
    if (t >= 23 && t <= 40) reflect(lcd, 16 + 2 * (t - 23));
    return canvas;
  };
})();
return handheld_16bit;
},
function(){
const usbdrive_16bit = (() => {
  // USBメモリ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", U: "#4db349",
    L: "#adec55", a: "#183783", b: "#1957b7", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };

  const plug = { x: 22, y: -2, rows: [
    "..............KKK...............",
    ".............KKKKK..............",
    "............KKKBKKK.............",
    "...........KKKDCBKKK............",
    "..........KKKDCWWBKKK...........",
    ".........KKKDCWWWCBKKK..........",
    "........KKKDCWWWCCCBKKK.........",
    ".......KKKDCWWDCCCCCBKKK........",
    "......KKKDCWWDDDCCCCCBKKK.......",
    ".....KKKDCWWDDDBDCCCCCBKKK......",
    "....KKKDCWWDDDBDDDCCCCCBKKK.....",
    "...KKKDCWWWCDBDDDCCCCCAABKKK....",
    "..KKKDCWWWCCCDDDCCCCCAAAABKKK...",
    ".KKKDCWWWCCCCCDCCCCCAAAAAABKKK..",
    "KKKDCCWWCCCCCCCCCCCAADAAACABKKK.",
    "KKDAACCCCCCCCCCCCCAADDDACAAABKKK",
    "KKKDAACCCCCCCCCCCAADDDBCAAASBDKK",
    ".KKKBAACCCCCCCCCAADDDBDDDASSSDKK",
    "..KKDBAACCCCCCCAAAADBDDDASSSBDKK",
    "..KKKDBAACCCCCAAAAAADDDASSSBBDKK",
    "...KKKDBAACCCAAAAAAAADASSSBBDDKK",
    "....KKKBBAACAAAAAAAAAASSSBBDDKKK",
    ".....KKDBBAAAAAAAAAAASSSBBDDKKK.",
    ".....KKKDBBAAAAAAAAASSSBBDDKKK..",
    "......KKKBBBAAAAAAASSSBBDDKKK...",
    ".......KKKBBBAAAAASSSBBDDKKK....",
    "........KKKBBSAAASSSBBDDKKK.....",
    ".........KKBBBSASSSBBDDKKK......",
    ".........KKKBBBSSSBBDDKKK.......",
    "..........KKKBBBSBBDDKKK........",
    "...........KKKBBBBDDKKK.........",
    "............KKBBBDDKKK..........",
    "............KKKBDDKKK...........",
    ".............KKKDKKK............",
    "..............KKKKK.............",
    "...............KKK.............."
  ] };

  const shell = { x: -1, y: 10, rows: [
    "........................KKK...................",
    ".......................KKKKKKK................",
    "......................KKKCKKKKK...............",
    ".....................KKKCWWaaKKK..............",
    "....................KKKCWWWCaaKKK.............",
    "...................KKKCWWWCCCaaKKK............",
    "..................KKKSSWWCCCCCaaKKK...........",
    ".................KKKdnSSCCCCCCCaaKKK..........",
    "................KKKdnnnSSCCCCCCCaaKKK.........",
    "...............KKKdnnnndSSCCCCCCCaaKKK........",
    "..............KKKdnnnndddSSCACCCCCaaKKK.......",
    ".............KKKdnnnndddddSSCACCCCCbaKKK......",
    "............KKKdnnnndddddddSSCACCCCCbaKKK.....",
    "...........KKKdnWWndddddddddSSCACCCCCbaKKK....",
    "..........KKKdnWWWddddddddaddSSCACCCCCbaKKK...",
    ".........KKKdnWWWddddddddaBaccSSCACCCCCbaKKK..",
    "........KKKdnWWWddddddddaBSBaccSSCACCCCCbaKKK.",
    ".......KKKdnWWWddddddddaBSBBBaccSSCACCCCCbaKK.",
    "......KKKdnWWWddddddddaBSBBBBBaccSSCACCCCCaKK.",
    ".....KKKdnWWWddddddddddaBBBBBBBaccSSCACCCSSKKK",
    "....KKKdnWWWdddddddddddcaBBBBBaccccSSCACSSSSKK",
    "...KKKdnWWWddaddddddddcccaBBBaccccccSSCSSSSKKK",
    "..KKKdnWWWddaaadddddddccccaBaccccccdcSSSSSaKK.",
    ".KKKdnnWWddaabaadddddccccccaccccccdcbbSSSaaKK.",
    "KKKdnnnnddaabbbaadddcccccccccccccdcbbbbSaaKKK.",
    "KKcnnnnddaabb.bbaadcccccccccccccdcbbbbbaaKKK..",
    "KKcdnnddaabb...bbaaccccccccccccdcbbbbbaaKKK...",
    "KKcdnddaabb.....bbaaccccccccccdcbbbbbaaKKK....",
    "KKcddddaaabb.....bbaaccccccccdcbbbbbaaKKK.....",
    "KKccdddaaaabb.....bbaaccccccdcbbbbbaaKKK......",
    "KKbccddaaaabbb.....bbaaccccdcbbbbbaaKKK.......",
    "KKabccddaaaabbb.....bbaaccdcbbbbbaaKKK........",
    "KKKabbcddaaaabbb...bbaaccdcbbbbbaaKKK.........",
    ".KKKabbcddaaaabbb.bbaaccdcbbbbbaaKKK..........",
    "..KKKaabcdcaaabbbbbaaccdcbbbbbaKKKK...........",
    "...KKKaabcccaaabbbaaccdcbbbbbaKKKK............",
    "....KKKaabbccaaabaaccdcbbbbbaKKK..............",
    ".....KKKaabbccaaaaccdcbbbbbaKKK...............",
    "......KKKKabbccccccdcbbbbbaKKK................",
    ".......KKKKabbbcccccbbbbbaKKK.................",
    ".........KKKaabbccbbbbbbaKKK..................",
    "..........KKKaabbbbbbbbaKKK...................",
    "...........KKKaabbbbbbaKKK....................",
    "............KKKaaaaaaaKKK.....................",
    ".............KKKKKKKKKKK......................",
    "..............KKKKKKKKK......................."
  ] };

  const led = { x: 22, y: 25, rows: [
    "...U....",
    "..ULL...",
    ".UWLLU..",
    "ULLWUUU.",
    ".LLUWUUU",
    "..UUUUU.",
    "...UUU..",
    "....U..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 64;
    const slide = Math.round(8 * pulse(t, 18, 29, 38, 50));
    paint(plug, -slide, slide);
    paint(shell);
    if (slide === 0 && (t < 10 || t > 50)) paint(led);
    return canvas;
  };
})();
return usbdrive_16bit;
},
function(){
const headset_16bit = (() => {
  // ヘッドホン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#201c2b", B: "#39384f", S: "#595e7a",
    A: "#828eae", C: "#bfcfe4"
  };

  const band = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKDDDDDDDDKKKKKKKK................",
    "............KKKKKKDDDDDDDDDDDDDDDDDDKKKKK..............",
    "..........KKKKKKDDDDBBBBBBBBBBBBBBDDDDKKKKK............",
    ".........KKKKDDDBBBBSSSCCSSSSSSSSSBBBBDDKKKKK..........",
    "........KKKDDDBBBBSSCCCSSSSSSSSSSSSSBBBBBDKKKK.........",
    ".......KKKDDDBBSSACCSSSSSBBBBBSSSSSSSSSBBBDDKKK........",
    "......KKKDDDBSSAAAADDDDDDDDDDDDDDDDDSSSSSBBDDKKK.......",
    "......KKDDBBSAAAADDDDDDDDDDDDDDDDDDDDDSSSSBBBDKKK......",
    ".....KKKDBBAAAADDDDDDDDDDDDDDDDDDDBDDDDDSSSSBBDKK......",
    "....KKKDBBAAAABDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSBBKKK.....",
    "...KKKDBBSAABBBBDDDDDDDDDKKKKKKDDDDDDDDDDDBBSSBBKKK....",
    "...KKDDBSSSSBBDDDDDDDKKKKKKKKKKKKKKKDDDDBBBBBBBBDKKK...",
    "..KKKDBSSSSBBDDDDDKKKKKKKK....KKKKKKKKDDDDBBBBBBBDKK...",
    "..KKDDSSSSSBBDDDDKKKKK.............KKKKKDDDBBBBBBDKKK..",
    ".KKKDBSSSSBBDDDKKKK..................KKKKDDBBBBBBBDKK..",
    ".KKDDBSSSSBDDDKKKK.....................KKKDDBBBBBBDKKK.",
    "KKKDBBSSSBBDDDKK........................KKDDDBBBBBBDKK.",
    "KKDDBSSSBBDDDKKK........................KKKDDBBBBBBDKK.",
    "KKDBBSSSBBDDDKK..........................KKKDDBBBBBBKKK",
    "KKDBBSSBBBDDKKK...........................KKDDBBBBBBDKK",
    "KKDBBSBBBDDDKK............................KKDDBBBBBBDKK",
    "KKDDDDDDDDDKKK............................KKDDDDDDDDDKK",
    "KKDDDDDDDDDKK.............................KKKDDDDDDDDKK",
    "KKDBCAABBDDKK..............................KKDBBCAABDKK",
    "KKDBCAABBDDKK..............................KKDDBCAABDKK",
    "KKDBCAABBDDKK..............................KKDDBCAABDKK",
    "KKDBCAABDDDKK..............................KKDDBCAABDKK",
    "KKDBCAABDDDKK..............................KKDDBCAABDKK",
    "KKDBAAABDDKKK..............................KKDDBAAABDKK",
    "KKDBAAADDDKK...............................KKDDBAAABDKK",
    "KKDDAAADDDKK...............................KKKDBAAADDKK",
    "KKDDAAADDDKK................................KKDDAAADDKK",
    "KKKKAAADDDKK................................KKDDAAAKKKK",
    ".KKKKKKKDDKK................................KKDDKKKKKK.",
    "...KKKKKKKKK................................KKKKKKKK...",
    ".......KKKK..................................KKKK......"
  ] };

  const left = { x: -2, y: 22, rows: [
    "............KKKKK.....",
    "...........KKKKKKK....",
    "......KKKKKKKDDDKKK...",
    ".....KKKKKKKDDBDDKKK..",
    "....KKKDDDDDDBSBDDKKK.",
    "...KKKDBBBDDBSASBDDKKK",
    "..KKKDBBSDDBSCCASBDDKK",
    ".KKKDBBAADBSACCAASBDKK",
    "KKKDBBSAADBSACCAASBDKK",
    "KKDBBSAAADBSACCAASBDKK",
    "KKDBSSAASDBSACCAASBDKK",
    "KKDBSAAASDBSACCAASBDKK",
    "KKDBSAASSDBSACCAASBDKK",
    "KKDBSSSSSDBSACCAASBDKK",
    "KKDBSSSSSDBSACCAASBDKK",
    "KKDBBSSSSDBSACCAASBDKK",
    "KKDBBSSSSDDSAAAAASBDKK",
    "KKDBBSSSSDDSAAAAASBDKK",
    "KKDBBSSSSDDDAAAAASBDKK",
    "KKDBBSSSSDDDSAAASSBDKK",
    "KKDBBSSSSDDDSSASSSBDKK",
    "KKKDBBBSSDDDSSSSSSBDKK",
    ".KKKDBBBBDDDDSSSSSBDKK",
    "..KKKDBBBDBDDSSSSBBDKK",
    "...KKKDBBDDDDSSSBBDDKK",
    "....KKKDDDDDDBSBBDDKKK",
    ".....KKKKKKDDBBBDDKKK.",
    "......KKKKKKDDBDDKKK..",
    "..........KKKDDDKKK...",
    "...........KKKKKKK....",
    "............KKKKK....."
  ] };

  const right = { x: 31, y: 22, rows: [
    ".....KKKKK............",
    "....KKKKKKK...........",
    "...KKKDDDKKKKKKK......",
    "..KKKDDBDDKKKKKKK.....",
    ".KKKDDBSBDDDDDDKKK....",
    "KKKDDBASSBDDBBBDKKK...",
    "KKDDBCCASSBDDBBSDKKK..",
    "KKDBACCAASSBDBAASDKKK.",
    "KKDBACCAASSBDBAAABDKKK",
    "KKDBACCAASSBDSSAASBDKK",
    "KKDBACCAASSBDSSAAABDKK",
    "KKDBACCAASSBDSSSAABDKK",
    "KKDBACCAASSBDSSSSSBDKK",
    "KKDBACCAASSBDSSSSSBDKK",
    "KKDBACCAASSBDSSSSSBDKK",
    "KKDBACCAASSBDSSSSSBDKK",
    "KKDBAAAAASSDDSSSSSBDKK",
    "KKDBAAAAASSDDSSSSSBDKK",
    "KKDBAAAAASSDDSSSSBBDKK",
    "KKDBSAAASSDDDSSSBBBDKK",
    "KKDBSSASSSDDDSSBBBBDKK",
    "KKDBSSSSSSDDDSBBBBDKKK",
    "KKDBSSSSSSDDDBBBBDKKK.",
    "KKDBBSSSSDDDDBBBDKKK..",
    "KKDDBBSSSDDDDBBDKKK...",
    "KKKDDBBSBDDDDDDKKK....",
    ".KKKDDBBBDDKKKKKK.....",
    "..KKKDDBDDKKKKKK......",
    "...KKKDDDKKK..........",
    "....KKKKKKK...........",
    ".....KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const fold = pulse(t, 5, 16, 20, 34) + .4 * pulse(t, 34, 39, 41, 49);
    paint(band);
    bend(left, (i, y) => (y - 26) * .15 * fold);
    bend(right, (i, y) => (26 - y) * .15 * fold);
    return canvas;
  };
})();
return headset_16bit;
},
function(){
const pen_16bit = (() => {
  // ボールペン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const click = { x: -2, y: -2, rows: [
    "......KKK........",
    ".....KKKKK.......",
    "....KKKBKKK......",
    "...KKKBABKKK.....",
    "..KKKBAAABKKK....",
    ".KKKBWAAAABKKK...",
    "KKKBCCWAAAABKKK..",
    "KKBACCCWAAAABKKK.",
    "KKKBACCCWAAAABKKK",
    ".KKKBACCCWAAAABKK",
    "..KKKBACCCWAABKKK",
    "...KKKBACCCABKKK.",
    "....KKKBACCCKKK..",
    ".....KKKBACCKK...",
    "......KKKBKKKK...",
    ".......KKKKKK....",
    "........KKK......"
  ] };

  const tip = { x: 45, y: 45, rows: [
    ".KK.......",
    "KSDK......",
    "KDSDK.....",
    ".KDSDK....",
    "..KDSDK...",
    "...KDSDK..",
    "....KDSDK.",
    ".....KDDDK",
    "......KDDK",
    ".......KK."
  ] };

  const pen = { x: 2, y: 2, rows: [
    "........KKKKK.....................................",
    ".......KKKKKKKKK..................................",
    "......KKKaaaKKKKK.................................",
    ".....KKKaabbaaaKKK................................",
    "....KKKaabccCCDaKKK...............................",
    "...KKKaabdcWCCDbaKKK..............................",
    "..KKKabbddWCCDccbaKKK.............................",
    ".KKKabbddWCCDccccbaKKK............................",
    "KKKabbddWCCDdcccccbaKKK...........................",
    "KKabbccWCCDWndcccccbaKKK..........................",
    "KKabccCCCDdnWndcccccbaKKK.........................",
    "KKabcCCCDdddnWndcccccbaKKK........................",
    "KKKaCCCDccdddnWndcccccbaKKK.......................",
    ".KKaCCDccccdddnWndcccccbaKKK......................",
    ".KKaDDccccccdddnWndcccccbaKKK.....................",
    ".KKKabcccccccdddnWndcccccbaKKK....................",
    "..KKKabcccccccdddnWndcccccbaKKK...................",
    "...KKKabcccccccdddnnndcccccbaKKK..................",
    "....KKKabcccccccdddnnndccccbbaKKK.................",
    ".....KKKabcccccccdddnnndccccbbaKKK................",
    "......KKKabcccccccdddnnndccccbbaKKK...............",
    ".......KKKabcccccccdddnnndccccbbaKKK..............",
    "........KKKabcccccccdddnnndccccbbaKKK.............",
    ".........KKKabcccccccdddnnndccccbbaKKK............",
    "..........KKKabcccccccdddnnndccccbbaKKK...........",
    "...........KKKabcccccccdddnnndccccbDaKKK..........",
    "............KKKabcccccccdddnnndcccDDDaKKK.........",
    ".............KKKabbccccccdddnnndcDDaDDaKKK........",
    "..............KKKabbccccccdddnnnDDabaDDaKKK.......",
    "...............KKKabbccccccdddnDDaddbaDDaKKK......",
    "................KKKabbccccccddDDadddbbaDDaKK......",
    ".................KKKabbccccccDDadddbbbbaDDKKK.....",
    "..................KKKabbccccDDadddbbbcaaaDaKK.....",
    "...................KKKabbccDDadddbbbcaaaaaBKK.....",
    "....................KKKabbDDadddbbbcaaaaaBSKKK....",
    ".....................KKKaDDaaddbbbcaaaaaBASBKK....",
    "......................KKKaDDaaabbcaaaaaBAAASKKK...",
    ".......................KKKaDDaaacaaaaaBAAAASBKK...",
    "........................KKKaDDaaaaaaaBAWAAAASKKK..",
    ".........................KKKaDDaaaaaBAAAWAAASBKK..",
    "..........................KKKaDDaaaBAAAAAWAAABKK..",
    "...........................KKKaDDaBSSAAAAAWAASKKK.",
    "............................KKKaaBSSSSSAAAAWAABKK.",
    ".............................KKKKaaBSSSSSAAAWASKKK",
    "..............................KKKKKKaBBSSSSAAAABKK",
    "................................KKKKKKKBBSSSSAABKK",
    "...................................KKKKKKaBBSSBaKK",
    "......................................KKKKKKBBaKKK",
    "........................................KKKKKKKKK.",
    "...........................................KKKKK.."
  ] };

  const clip = { x: 9, y: 2, rows: [
    "....KKKKKKK...............",
    "...KKKKKKKKK..............",
    "..KKKBBBBBKKK.............",
    "..KKBBAACCBKKK............",
    ".KKKBSAACWCBKKK...........",
    "KKKBSSSSSCWCBKKK..........",
    "KKBSSSSSSSCWCBKKK.........",
    "KKKBBBBBSSSCWCBKKK........",
    ".KKKBBKKBSSSCWCBKKK.......",
    "..KKKKKKKBSSSCWCBKKK......",
    "...KKKKKKKBSSSCWCBKKK.....",
    "........KKKBSSSCCCBKKK....",
    ".........KKKBSSSCCCBKKK...",
    "..........KKKBBSSCCCBKKK..",
    "...........KKKBBSSCCCBKKK.",
    "............KKKBBSSCCCBKKK",
    ".............KKKBBSSCCCBKK",
    "..............KKKBBSSCCBKK",
    "...............KKKBBSSBKKK",
    "................KKKBBBBKK.",
    ".................KKKKKKKK.",
    "..................KKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const knock = pulse(t, 4, 7, 9, 14) + pulse(t, 33, 36, 38, 43);
    const push = Math.round(3 * knock);
    const out = t >= 7 && t < 36;
    paint(click, push, push);
    if (out) paint(tip);
    paint(pen);
    paint(clip);
    return canvas;
  };
})();
return pen_16bit;
},
function(){
const eraser_16bit = (() => {
  // 消しゴム　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const rubber = { x: -2, y: -2, rows: [
    ".................................KKKKKKKKKK...........",
    "...............................KKKKKKKKKKKKK..........",
    "...........................KKKKKKKBBBBBBBBKKK.........",
    ".........................KKKKKKKBBBSWWWAAABKKK........",
    ".......................KKKKKDKBBBSWWWWWWWWABKKK.......",
    ".....................KKKKKDDcDBSWWWWWWWWWWWABKKKK.....",
    "...................KKKKKDDcdncDWWWWWWWWWWWWWABKKKK....",
    ".................KKKKKDDcdnnddcDWWWWWWWWWWWWWABBKKK...",
    "...............KKKKKDDcdnndddddcDWWWWWWWWWWWWWABBKKK..",
    ".............KKKKKDDcdnnddddddddcDWWWWWWWWWWWWWABBKKK.",
    "...........KKKKKDDcdnnddddddddccccDWWWWWWWWWWWWWABBKKK",
    ".........KKKKKDDcdnWWdddddddcccccccaDWWWWWWWWWWWWABBKK",
    ".......KKKKKDDcdnWWdddddddccccccccccaDWWWWWWWWWWWCABKK",
    "......KKKKDDcdnWWdddddddcccccccccccccaDWWWWWWWWCWCABKK",
    ".....KKKDDcdnWWdddddddccccccccccccccccaDWWWWWCCAACABKK",
    "....KKKDcdnWWdddddddcccccccccccccccccccaDWWCCAAAAAABKK",
    "..KKKKKDacddddddddcccccccccccccccccccccdbDCAAAAACAABKK",
    ".KKKKBBDaacdddddcccccccccccccccccccccddbbbDAAACCCASBKK",
    "KKKBBSWDaaacddcccccccccccccccccccccddbbbbbDACCCCCASBKK",
    "KKBSWWWDaaaacccccccccccccccccccccddbbbbbcbDCCCCCAASBKK",
    "KKBACWWDaaaaaccccccccccccccccccddbbbbbcccbDCCCCCAASBKK",
    "KKBACWWDaaaaaacccccccccccccccddbbbbbcccccbDCCCCCAASBKK",
    "KKBACCWDaaaaaaaccccccccccccddbbbbbcccccccbDCCCCAASSBKK",
    "KKBAWWCDaaaaaaaacccccccccddbbbbbcccccccccbDCCAAAASSBKK",
    "KKBAWWWDaaaaaaaaaccccccddbbbbbcccccccccccbDAAAAASSBKKK",
    "KKBACWWDaaaaaaaaaacccddbbbbbccccccccccccbbDAAAASSBBKK.",
    "KKBACCWDaaaaaaaaaaabdbbbbbccccccccccccbbbbDAAASSBBKKK.",
    "KKBACCCDaaaaaaaaaaaabbbbccccccccccccbbbbbbDASSSBBKKK..",
    "KKBACCCDaaaaaaaaaaaabbccccccccccccbbbbbbbbDSSBBBKKK...",
    "KKBACCCDDaaaaaaaaaaabcccccccccccbbbbbbbbbaDBBBKKKK....",
    "KKBACCCCDDaaaaaaaaaabcccccccccbbbbbbbbbaaDDBKKKKK.....",
    "KKBACCCCCDDaaaaaaaaabcccccccbbbbbbbbbaaDDDKKKKK.......",
    "KKBACCCCCCDDaaaaaaaabcccccbbbbbbbbbaaDDDKKKKK.........",
    "KKBAACCCCCCDDaaaaaaabcccbbbbbbbbbaaDDDKKKKK...........",
    "KKBSAACCCCCCDDaaaaaabcbbbbbbbbbaaaDDBKKKK.............",
    "KKBBSAACCCCCCDaaaaaabbbbbbbbbaaaDDBKKKK...............",
    "KKKBBSSACCCCCADaaaaabbbbbbbaaaDDBKKKKK................",
    ".KKKBBSSAACCCAADaaaabbbbbaaaDDDKKKKK..................",
    "..KKKBBSSAACCAACDaaabbbaaaaDDKKKKK....................",
    "...KKKBBBSAACAACADaabaaaaDDBKKKK......................",
    "....KKKBBBSAAAAAAADaaaaDDBKKKK........................",
    ".....KKKKBBSSAAAASSDaDDBKKKKK.........................",
    "......KKKKBBSSASSSSBDBKKKKK...........................",
    "........KKKBBBSSSBBBKKKKK.............................",
    ".........KKKBBBBBBKKKKK...............................",
    "..........KKKKKKKKKKK.................................",
    "...........KKKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const scrub = pulse(t, 3, 7, 8, 13) + pulse(t, 14, 18, 19, 24);
    const dx = Math.round(4 * scrub);
    paint(rubber, dx, -Math.round(2 * scrub));
    return canvas;
  };
})();
return eraser_16bit;
},
function(){
const ruler_16bit = (() => {
  // 定規　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#ef9516", G: "#ffbd19", Y: "#ffeb67",
    I: "#fff0a1", F: "#fff8cd"
  };

  const rule = { x: -2, y: -2, rows: [
    "........................................KKKK............",
    ".......................................KKKKKK...........",
    "......................................KKKHJKKK..........",
    ".....................................KKKHYHJKKK.........",
    "....................................KKKHYFFHJKKK........",
    "...................................KKKHYFFFFHJKKK.......",
    "..................................KKKHYHFFFFYHJKK.......",
    ".................................KKKHYFFHFFYYYHKKK......",
    "................................KKKHYFFFFFYYYYYHKKK.....",
    "..............................KKKKHYHFFFFYYYYYYYHKKK....",
    ".............................KKKKHYFFHFFYYYYYYYYYHKKK...",
    "............................KKKHHYFFFFHYYYYYYYYYYIHKKK..",
    "...........................KKKHYFHFFFFYYYYYYYYYYIGGHKKK.",
    "..........................KKKHYFFFHFFYYYYYYYYYYIGGGGHKKK",
    ".........................KKKHHJFFFFFYYYYYYYYYYIGGGGTTHKK",
    "........................KKKHYFHJFFYYYYYYYYYYYIGGGGTHJHKK",
    ".......................KKKHYFFFHJYYYYYYYYYYYIGGGGTHJJHKK",
    "......................KKKHHFFFFFHJYYYYYYYYYIGGGGTHJJHHKK",
    ".....................KKKHYFHFFFYYHJYYYYYYYIGGGGTHJJHHKKK",
    "....................KKKHYFFFHFYYYYHYYYYYYIGGGGTHJJHHKKK.",
    "...................KKKHHFFFFFYYYYYYYYYYIIGGGGTHJJHHKKK..",
    "..................KKKHYFHFFFYYYYYYYYYYIGGGGGTHJJHHKKK...",
    ".................KKKHYFFFHFYYYYYYYYYYIGGGGGTHJJHHKKK....",
    "................KKKHHFFFFFHYYYYYYYYYIGGGGTTHJHHHKKK.....",
    "...............KKKHYFHFFFYYYYYYYYYYIGGGGTHHJHHKKKK......",
    "..............KKKHYFFFHFYYYYYYYYYYIGGGGTHJJHHKKKK.......",
    ".............KKKHHJFFFFYYYYYYYYYYIGGGGTHJJHHKKK.........",
    "............KKKHYFHJFFYYYYYYYYYYIGGGGTHJJHHKKK..........",
    "..........KKKKHYFFFHJYYYYYYYYYYIGGGGTHJJHHKKK...........",
    ".........KKKKHHFFFFFHJYYYYYYYYIGGGGTHJJHHKKK............",
    "........KKKHYFFHFFFYYHJYYYYYYIGGGGTHJJHHKKK.............",
    ".......KKKHYFFFFHFYYYYHYYYYYIGGGGTHJJHHKKK..............",
    "......KKKHYHFFFFFYYYYYYYYYYIGGGGTHJJHHKKK...............",
    ".....KKKHYFFHFFYYYYYYYYYYYIGGGGTHJJHHKKK................",
    "....KKKHYFFFFHYYYYYYYYYYYIGGGGTHJJHHKKK.................",
    "...KKKHYFFFFFYHYYYYYYYYYIGGGGTHJHHHKKK..................",
    "..KKKHYFFFFFYYYYYYYYYYYIGGGGTHJHHKKKK...................",
    ".KKKHYFFFFFHHHYYYYYYYYIGGGGTHJHHKKKK....................",
    "KKKHYFFFFFHOOOHYYYYYIIGGGGTHJHHKKK......................",
    "KKHYFFFFFHOO.OOHYYYIGGGGGTHJHHKKK.......................",
    "KKHJYFFFHOO...OOHYIGGGGGTHJHHKKK........................",
    "KKHJJYFYHO.....OHIGGGGTHHJHHKKK.........................",
    "KKHJJJYYHOO...OOHGGGGTHOJHHKKK..........................",
    "KKHHJJJYYHOO.OOHGGGGTHJJHHKKK...........................",
    "KKKHHJJJYYHOOOHGGGGTHJJHHKKK............................",
    ".KKKHHJJJYYHHHGGGGTHJJHHKKK.............................",
    "..KKKHHJJOYYIGGGGTHJJHHKKK..............................",
    "...KKKHHJJOIGGGGTHJHHHKKK...............................",
    "....KKKHHJJOGGGTHJHHKKKK................................",
    ".....KKKHHJJOGTHJHHKKKK.................................",
    "......KKKHHJOOHJHHKKK...................................",
    ".......KKKHHJOJHHKKK....................................",
    "........KKKHHJHHKKK.....................................",
    ".........KKKHHHKKK......................................",
    "..........KKKKKKK.......................................",
    "...........KKKKK........................................"
  ] };

  const shineEdge = { x: 14, y: 10, rows: [
    "................................II",
    "...............................III",
    "..............................IIY.",
    ".............................IIY..",
    "............................IIY...",
    "...........................IIY....",
    "..........................IIY.....",
    ".........................IIY......",
    ".......................IIIY.......",
    "......................IIIY........",
    ".....................IIYY.........",
    "....................IIY...........",
    "...................IIY............",
    "..................IIY.............",
    ".................IIY..............",
    "................IIY...............",
    "...............IIY................",
    "..............IIY.................",
    ".............IIY..................",
    "............IIY...................",
    "...........IIY....................",
    "..........IIY.....................",
    ".........IIY......................",
    ".......IIIY.......................",
    "......IWIY........................",
    ".....IWYY.........................",
    "....IWY...........................",
    "...IWY............................",
    "..IWY.............................",
    ".IWY..............................",
    "IWY...............................",
    "WY................................",
    "Y................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const slope = .088 * Math.sin(t * Math.PI / 30);
    for (const part of [rule, shineEdge]) {
      part.rows.forEach((row, i) => {
        const y = part.y + i;
        for (let j = 0; j < row.length; j++) {
          const x = part.x + j;
          const flash = part === shineEdge && t <= 28 && Math.abs(x - 8 - t * 1.5) < 3;
          dot(x, y + Math.round((x - 25) * slope), flash && row[j] !== "." ? "W" : row[j]);
        }
      });
    }
    return canvas;
  };
})();
return ruler_16bit;
},
function(){
const tape_16bit = (() => {
  // 粘着テープ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2c1f2e", B: "#756071", S: "#958697", A: "#acacbd",
    C: "#dddfe7", W: "#fffefd", H: "#673322", J: "#98602a",
    O: "#b8803e", T: "#c99246", G: "#dfad53", Y: "#f6cc78",
    I: "#ffdd92", F: "#fff4c6"
  };

  const roll = { x: -2, y: -2, rows: [
    "...................KKKKKKKKK....................",
    "..............KKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKGGGGGGGKKKKKKKKK............",
    ".........KKKKKKGGGGFFFFFFFFFGGGGKKKKKK..........",
    ".......KKKKKGGYFFFFYYYYYYYYYFFFFGGGKKKKK........",
    "......KKKKGYFFFYYYYYYYYYYYYYYYYYFFFGGKKKK.......",
    "....KKKKGYYFFYYYYYYYHHHHHHHYYYYYYYFFGGGKKKK.....",
    "...KKKKIYFFYYYYYHHHHHCCCCCHHHHHYYYYYFFGGKKKK....",
    "...KKOIYFYYYYYHHHCCCCWWWWWCCCCHHHYYYYYFGGOKK....",
    "..KKKIYFYYYYYHHCCWWWWWWWWWWWWWCCHHYYYYYFGGKKK...",
    ".KKKGYFFYYYYHCAWWWWWWWWWWWWWWWWSCCHYYYYFFGGKKK..",
    ".KKOIYFYYYYHCAAWWWWWWWWWWWWWWWWSSCCHYYYYFGGOKK..",
    ".KKOYFFYYYHHAAAWWWWWWWWWWWWWWWWSSSSHHYYYFFGOKK..",
    "KKKIYFYYYYHAAAAWWWWWBBBBBBBWWWWSSSSSHYYYYFGGKKK.",
    "KKOIYFYYYHAAAAAWBBBB.......BBBBSSSSSSHYYYFGGOKK.",
    "KKOIIFYYYHAAAABB...............BBSSSSHYYIFGGOKK.",
    "KKOTIFFYYHAAAB...................BSSSHYYFFGTOKKK",
    "KKHTIIFYYYCABB...................BBSCYYIFGGTHHKK",
    "KKHOGIFFYYHBB.....................BBHYIFFGGOHHKK",
    "KKHOTIIFYYYBBB...................BBBYIIFGGTOJHKK",
    "KKHHOTIIFYYBBB...................BBBIIFGGTOHJHKK",
    "KKHOHTTIIFFYBBBB...............BBBBIFFGGTTHJJHKK",
    "KKHOHOTTGIIFFBBBBBBB.......BBBBBBBFFGGGTTOHJJHKK",
    "KKHOGHHTTTGIFFBBBBBBBBBBBBBBBBBBBFFGGTTTHHOJJHKK",
    "KKHOTGHHOTTTGGIFBBBBBBBBBBBBBBBFGGGTTTOHHOOJJHKK",
    "KKHOTGGHHHTTTTTGGGGFBBBBBBBFGGGGTTTTTHHHOOOJJHKK",
    "KKHOTGGIHHHHTTTTTTTTGGGGGGGTTTTTTTTHHHHOOOOJJHKK",
    "KKHOTGGIIIHHHHHTTTTTTTTTTTTTTTTTHHHHHTOOOOOJJHKK",
    "KKHHOGGIIIIIHHHHHHHHTTTTTTTHHHHHHHHTTTOOOOOJJHKK",
    "KKHHOGGIIIIIIIIHHHHHHHHHHHHHHHHHTTTTTTOOOOOJJHKK",
    "KKHHOGGIIFFIIIIIGYYYHHHHHHHGGGGTTTTTTTOOOOOJJHKK",
    "KKHHOGGIIFFIIIIIGYYYYYGGGGGGGGGTTTTTTTOOOOOJJHKK",
    "KKHHOTGGIFFIIIIIGYYYYYGGGGGGGGGTTTTTTTOOOOOJJHKK",
    "KKHHOTGGIFFIIIIIGYYYYYGGGGGGGGGTTTTTTTOOOOOJJHKK",
    "KKHHOTGGIFFIIIIIGYYYYYGGGGGGGGTTTTTTTTOOOOOJJHKK",
    "KKHHOTGGIFFIIIIIGYYYYYGGGGGGGGTTTTTTTTOOOOOJJKKK",
    "KKKHOOGGIFFIIIIGGYYYYYGGGGGGGGTTTTTTTTOOOOJJHKK.",
    ".KKHHOTGIIIIIIIGGYYYYYGGGGGGGGTTTTTTTTOOOOJJKKK.",
    ".KKKHJOTIIIIIIIGGYYYYYGGGGGGGGTTTTTTTOOOOJJHKK..",
    "..KKHHJOTIIIIIIGGYYYYYGGGGYGGGTTTTTTOOOOOJJKKK..",
    "..KKKHHOTTGIIIIGGYYYYYGGGGYGGGTTTTTTOOOOJJHKK...",
    "...KKKHJOTTGIIIGGYYYYYGGGGYGGGTTTTTOOOJJJHKKK...",
    "....KKKHJOTTGGIGGYYYYYGGGGYGGGTTTTOOJJJHKKKK....",
    ".....KKKHHJOTTGGGGGYYYGGGGGGGGTTOOJJJHHKKKK.....",
    "......KKKHHHJOTTGGGGGGGGTTTTTOOOJJJHHHKKK.......",
    ".......KKKKHHHJJOOOOTTTTTTJJJJJJJHHHKKKK........",
    "........KKKKKHHHJJJJJJJJJJJJJHHHHKKKKKK.........",
    "..........KKKKKKHHHHHHHHHHHHHKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKK.................."
  ] };

  const tail = { x: 29, y: 13, rows: [
    "..............KKK.......",
    ".............KKKKKK.....",
    "............KKKHKKKK....",
    "...........KKKHJHHKKKK..",
    "...........KKHJTJHHKKKK.",
    "..........KKKJITTTJHHKKK",
    ".........KKKTTIIITTTHHKK",
    ".......KKKKTTGIIFIITTHKK",
    "......KKKKTGGGIIIFFITHKK",
    "....KKKKTTGGGGIIIIIFTHKK",
    "..KKKKKTTGGGGGIIIIIITHKK",
    ".KKKKHTGGGGGGGIIIIIITHKK",
    "KKKHTTGGGGGGGGTIIIIITHKK",
    "KKHTTGGGGGGGGGTIIIIITHKK",
    "KKHTGGGGGGGGGGTIIIIIJHKK",
    "KKHTGGGGGGGGGGTIIIIIJHKK",
    "KKHTGGGGGGGGGGTIIIIIJHKK",
    "KKHTGGGGGGGGGGTIIIIIJHKK",
    "KKHTGGGGGGGGGGTIIIIIJHKK",
    "KKHTGGGGGGGGGGTTTIIIJHKK",
    "KKHTGGGGGGGGGTTTTTTTJHKK",
    "KKHTGGGGGGGGTTJJJJJJJHKK",
    "KKHTGGGGGGTTJJJHHHHHHHKK",
    "KKHTGGGGGTJJJHKKKKKKKKKK",
    "KKHTGGGTTJJHKKKKKKKKKKK.",
    "KKHTGTTJJHKKKKK.........",
    "KKHTTTJHHKKKK...........",
    "KKHTJJHKKKK.............",
    "KKHJHKKKKK..............",
    "KKHKKKKK................",
    "KKKKKK..................",
    ".KKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    paint(roll);
    const peel = pulse(t, 6, 19, 22, 36) + .38 * pulse(t, 36, 41, 42, 50);
    tail.rows.forEach((row, j) => {
      const y = tail.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = tail.x + i;
        const lift = Math.round(6 * peel * Math.max(0, x - 35) / 15);
        dot(x, y - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return tape_16bit;
},
function(){
const briefcase_16bit = (() => {
  // ブリーフケース　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", W: "#fffefd", j: "#49212b",
    H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147",
    G: "#ffbe24", Y: "#ffed6f", I: "#ffc779"
  };

  const caseBody = { x: -2, y: -5, rows: [
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "................KKKDDDDDDDDDDDDDDDDDKKK................",
    "...............KKKDOTTTTTTTTTTTOOOOODKKK...............",
    "..............KKKDJOTTTTTTTTTTTOOOOOJDKKK..............",
    ".............KKKDJJOOOOOOOOOOOOOOOOOJJDKKK.............",
    ".............KKDHJJJJJJJJJJJJJJJJJJJJJHDKK.............",
    ".............KKDHJJJJJJJJJJJJJJJJJJJJJHDKK.............",
    ".............KKDHJJJJJJKKKKKKKKKJJJJJJHDKK.............",
    ".............KKDHJJJJJK.........KJJJJJHDKK.............",
    ".............KKDHJJJJK...........KJJJJHDKK.............",
    ".............KKDHJJJJK...........KJJJJHDKK.............",
    ".............KKDHJJJJK...........KJJJJHDKK.............",
    "............KKKYYYYYGG...........YYYYYGGKKK............",
    "....KKKKKKKKKKGYYYYYGGG.........GYYYYYGGGKKKKKKKKKK....",
    "...KKKKKKKKKKHGGGGGGGGGHKKKKKKKHGGGGGGGGGHKKKKKKKKKK...",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK..",
    "..KKjjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjjKKK.",
    ".KKKjJJJJJJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOHHHjKKK",
    "KKKjJOOTIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTOOOJJHHjKK",
    "KKjHJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHjKK",
    "KKjHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHjKK",
    "KKjHJJJJJJjjjjjjjJJJJJJJJJJJJJJJJJJJJJjjjjjjjJOOJJJHjKK",
    "KKjHJJOTTHjjjjjjjHTTTTTTTTTTTTTTTTTTTHjjjjjjjHOJJJHHjKK",
    "KKjjHJJOHHjjjjjjjHHOOOOOOOOOOOOOOOOOHHjjjjjjjHHJJHHjjKK",
    "KKjjjHJJHHjjjjjjjHHJJJJJJJJJJJJJJJJJHHjjjjjjjHHJHHjjjKK",
    "KKjHjjHJHHjjjjjjjHHJJJJJJJJJJJJJJJJJHHjjjjjjjHHHHjjHjKK",
    "KKjHJjjHHHjjjjjjjHHHHHHHHHHHHHHHHHHHHHjjjjjjjHHHjjHHjKK",
    "KKjHJOjjHHjjjjjjjHHjjjjjjjjjjjjjjjjjHHjjjjjjjHHjjJHHjKK",
    "KKjHHHHHHHjjjjjjjHHHHHHHHHHHHHHHHHHHHHjjjjjjjHHHHHHHjKK",
    "KKjHHHHHHHjjjjjjjHHHHHHHHHHHHHHHHHHHHHjjjjjjjHHHHHHHjKK",
    "KKjHHHJJHHHHHHHHHHHJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHjKK",
    "KKjHJOOOJHTTTTTTTHJJJJJJJJJJJJJJJJJJJHTTTTTTTHHHHJHHjKK",
    "KKjHJOOOJjHHHHHHHjJJJJJJJJJJJJJJJJJJJjHHHHHHHjHHHJHHjKK",
    "KKjHJOOOJjOTTOOOjjJJJJJJJJJJJJJJJJJJJjOTTOOOjjHHHJHHjKK",
    "KKjHJOOOJjOTTOOOjjJJJJJJJJJJJJJJJJJJJjOTTOOOjjHHHJHHjKK",
    "KKjHJOOOJjOTTOOOjjJJJJJJJJJJJJJJJJJJJjOTTOOOjjHHHJHHjKK",
    "KKjHJOOOJjOTTOOOjjJJJJJJJJJJJJJJJJJJJjOTTOOOjjHHHJHHjKK",
    "KKjHHJOJJjOOOOOOjjJJJJJJJJJJJJJJJJJJJjOOOOOOjjHHHHHHjKK",
    "KKjHHHJOOjOOOOOOjjJJJJJJJJJJJJJJJJJJJjOOOOOOjjHHHHHHjKK",
    "KKKjHHHJJjjjjjjjjjJJJJJJJJJJJJJJJJJJJjjjjjjjjjJHHHHjKKK",
    ".KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK.",
    "..KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK..",
    "...KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const lock = { x: 5, y: 20, rows: [
    "...KKKKKKK...",
    "..KJJJJJJJK..",
    ".KJGWWWGGGJK.",
    "KHOGWWWYYGJHK",
    "KHOGYYYYYGJHK",
    "KHOGGGGGGGJHK",
    "KHOHHHHHHHJHK",
    "KHOHHHHHHHJHK",
    "KHOGGYYJGGJHK",
    "KHOGGYYJGGJHK",
    "KHJGGJJJGGJHK",
    ".KHJJJJJJJHK.",
    "..KHHHHHHHK..",
    "...KKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 54;
    paint(caseBody);
    const left = pulse(t, 5, 10, 14, 20), right = pulse(t, 22, 27, 31, 37);
    paint(lock, 0, -Math.round(4 * left));
    paint(lock, 28, -Math.round(4 * right));
    if (left === 1) shine(9, 19, 2);
    if (right === 1) shine(37, 19, 2);
    return canvas;
  };
})();
return briefcase_16bit;
}
]);
