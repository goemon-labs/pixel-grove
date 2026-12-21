window.pixelBatch("1641-16bit",[
function(){
const foldingscreen_16bit = (() => {
  // 屏風　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#df8127", T: "#ec9345", G: "#ffc23f", Y: "#ffe47b",
    I: "#ffe6a4", F: "#fff1c0"
  };

  const paper = { x: -1, y: -22, rows: [
    ".KK...........",
    "KjjKKK........",
    "KTTjjjKK......",
    "KjTHHHjjKKK...",
    "KjOYHHHHjjjKK.",
    "KjFOOOHHHHHjjK",
    "KjFFYYOOHHYTTK",
    "KjFFYYYYOOOTjK",
    "KjFFYYYYYYYOjK",
    "KjFFYYYYYYYYjK",
    "KjFFYYYYYYYYjK",
    "KjFFYYYYYYYYjK",
    "KjFFYYYYYYYYjK",
    "KjFFYYYYYYYYjK",
    "KjFFYYYYYYYYjK",
    "KjFFYYYYYYYYjK",
    "KjYFYYYYYYYYjK",
    "KjYYYYYYYYYYjK",
    "KjIYYYYYYYYYjK",
    "KjIIYYYYYYYYjK",
    "KjIIYYYYYYYGjK",
    "KjIIYYYYYYGGjK",
    "KjIIYYYYGGGGjK",
    "KjIIYYGGGGGGjK",
    "KjIIYGGGGGGGjK",
    "KjIIGGGGGGGGjK",
    "KjIIGGGGGGGGjK",
    "KjIIGGGGGGGGjK",
    "KjIIGGGGGGGGjK",
    "KjIIGGGGGGGGjK",
    "KjIIIIIIIIIIjK",
    "KjGIGGGGGGGGjK",
    "KjGGGGGGGGGGjK",
    "KjGGGGGGGGGGjK",
    "KjGGGGGGGGGGjK",
    "KjOGGGGGGGGGjK",
    "KjTOOOGGGGGGjK",
    "KTTYOOOOGGGGjK",
    "KjHHHHOOOOOGjK",
    "KjjHHHHHOOYOjK",
    ".KKjjjHHHHHTjK",
    "...KKKjjHHHTTK",
    "......KKjjjHjK",
    "........KKKjjK",
    "...........KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const fold = Math.round(3 * pulse(t, 4, 21, 25, 44));
    const width = 12 - fold;
    const turn = pulse(t, 12, 22, 24, 40);
    const dark = { O: "J", G: "O", Y: "G", I: "T", F: "I" };
    for (let panel = 0; panel < 4; panel++) {
      const reverse = panel % 2 === 1;
      const dim = turn > .5 ? !reverse : reverse;
      const edge = (panel - 2) * width;
      paper.rows.forEach((row, j) => {
        for (let i = -1; i <= width; i++) {
          const u = Math.round(i * 11 / (width - 1));
          const src = reverse ? 11 - u : u;
          const y = j + paper.y + Math.round((src - 5) * fold / 10);
          const c = row[src - paper.x];
          dot(edge + i, y, dim && dark[c] ? dark[c] : c);
        }
      });
    }
    return canvas;
  };
})();
return foldingscreen_16bit;
},
function(){
const coatrack_16bit = (() => {
  // コート掛け　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", Y: "#fff393", I: "#ffd588"
  };

  const pole = { x: -19, y: -27, rows: [
    ".................KKKKK.................",
    "................KKKKKKK................",
    "...............KKKOOOKKK...............",
    "..............KKKTTTOOKKK..............",
    ".............KKKTIITTOOKKK.............",
    ".............KKHOTTTOOOHKK.............",
    ".............KKHOOOOOOOHKK.............",
    ".............KKHHOOOOOHHKK.............",
    ".............KKKHHOOOHHKKK.............",
    ".............KKKHJJJJJHKKK.............",
    ".............KKHTTTTTTTHKK.............",
    ".............KKHHJJJJJHHKK.............",
    ".............KKKHHHHHHHKKK.............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    ".............KKKHJJJJJHKKK.............",
    ".............KKHYYYYYYYHKK.............",
    ".............KKHHJJJJJHHKK.............",
    ".............KKKHHHHHHHKKK.............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    "..............KKHOTOJJHKK..............",
    ".............KKKHHHHHHHKKK.............",
    "............KKKHHHHHHHHHKKK............",
    "........KKKKKKKHHHJJJHHHHKKKKKK........",
    "......KKKKKKKHHHJJJJJJJHHHKKKKKKKKK....",
    "....KKKKKHHHTTJJJJJJJOOOJJHHHHKKKKKK...",
    "..KKKKKHHHTTJJJJJJTTJJJJOOOOJJHHHHKKK..",
    ".KKKKHJTTTJJJJJJJJTTJJJJJJJJOOOJJHHKKK.",
    ".KKHHTTJJJJJJHHHJJTTJHHHHJJJJJJJJJHHKK.",
    ".KKHHJJJJHHHHKKHHJTTJHHKKKHHHHHJJJHHKKK",
    "KKKHJJJHHHKKKKKKHJTTJHHKKKKKKKHHHJJHHKK",
    "KKHJJHHHHKKKKKKKHHTTJHKKKKKKKKHHHHHHHKK",
    "KKHHHHHKKKK...KKKHJJJHKK....KKKHHHHHHKK",
    "KKKKKKKKKK.....KKHHHHHKK.....KKKKKKKKKK",
    ".KKKKKKK.......KKKKKKKKK......KKKKKKKK.",
    "................KKKKKKK................"
  ] };

  const front = { x: -21, y: -21, rows: [
    "...KKK.................",
    "..KOOOK................",
    ".KTIIOOK...............",
    "KHTIIOOHK..............",
    "KHTTTOOHK..............",
    "KHHOOOHHK..............",
    ".KHHHHHK......KKKKKK...",
    "..KHHHHHK....KHHHHHHK..",
    "..KHOOOHK...KHHOOOOHKK.",
    "..KHHOOHK...KHOOOOOOOOK",
    "...KHOOOHKKKHOOOHHOOOOK",
    "...KHHOOHHHHOOOHHHHHHK.",
    "....KHOOOOOOOOHHKKKKK..",
    "....KHHOOOOOOHHK.......",
    ".....KHHHHHHHKK........",
    "......KKHHHKK..........",
    "........KKK............"
  ] };

  const rear = { x: -19, y: -14, rows: [
    "...KKK.................",
    "..KOOOK................",
    ".KTIIOOK...............",
    "KHTIIOOHK.......K......",
    "KHTTTOOHK......KHKK....",
    "KHHOOOHHK....KKHHHHKK..",
    ".KHHHHHK....KHHHHHHHHK.",
    "..KHHHOOKKKKHHHHHHHHHHK",
    "...KHHOOHHHHHHHHHHHHKK.",
    "....KHOTTTTTHHHHHKKK...",
    "....KHHOOHHHHHHKK......",
    ".....KHHHHHHHHK........",
    "......KKKHHHKK.........",
    ".........KKK..........."
  ] };

  const shortHook = { x: -15, y: -3, rows: [
    "..KKK............",
    ".KJJJK.......K...",
    "KTIIOK......KHK..",
    "KHOOOHK...KKHTHK.",
    "KHOOOHK..KHTTHHHK",
    ".KHHTHHKKHTHHHHK.",
    ".KHHTHHHTTHHHHK..",
    "..KHHTTTHHHHHK...",
    "..KHHHHHHHHHK....",
    "...KHHHHHHKK.....",
    "....KHHHHK.......",
    ".....KKKK........"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const swing = Math.sin(t * Math.PI / 28);
    function hook(part, side, scale, y) {
      const w = Math.max(1, Math.round(part.rows[0].length * scale));
      part.rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const src = Math.round(i * (row.length - 1) / (w - 1));
          dot(side * (i - w + 1), part.y + j + y, row[src]);
        }
      });
    }
    hook(rear, 1, .59 + .1 * swing, -10);
    hook(rear, -1, .59 - .1 * swing, -10);
    paint(pole);
    hook(front, 1, .87 - .12 * swing, 1);
    hook(front, -1, .87 + .12 * swing, 1);
    hook(shortHook, 1, .76 + .21 * swing, -1);
    hook(shortHook, -1, .76 - .21 * swing, -1);
    return canvas;
  };
})();
return coatrack_16bit;
},
function(){
const umbrellastand_16bit = (() => {
  // 傘立て　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#344779", S: "#5674a8",
    A: "#a7c7e7", C: "#daeefe", W: "#fffefb", Q: "#104967",
    a: "#161834"
  };

  const basket = { x: -17, y: -24, rows: [
    "............KKKKKKKKKK.............",
    ".......KKKKKAAAAAAAASSKKKKKK.......",
    ".....KKAAAWWAABBBBBBBAAASSSSKK.....",
    "...KKAAAWWBBBBBBCCSBBBBBBBBSSSKK...",
    "..KAAAWWBBBBBKKKCCSKKKBBBBBBBSSSK..",
    ".KSAABBKKKKKKKKKCCSKKKKKKKKKBBSSSK.",
    "KSAABAAAAAAAAAAAWWWAAAAAAAAAASBSSSK",
    "KDSAASSSSSSSSSSSWWWSSSSSSSSSSSSSSDK",
    "KDDAAKKKKKKKKKKKCCSKKKKKKKKKKSSSDDK",
    "KDDDDACCCCCCKKKKCCSKKKKKKKKKSSDDDDK",
    ".KDDDDCCCCCCAKKKCCSKKKAASSSSDDDDDK.",
    ".KDSDDDDDDDDAAAAAAAASSDDDDDDDDDBDK.",
    ".KKDSKDDDDDDDDDDDDDDDDDDDDDDDKBDKK.",
    ".KKDSKKDDDDDDDDDDDDDDDDDDDDDKKBDKK.",
    ".KKDSK.KKKaSaDDDDDDDDDaBaKKK.KBDKK.",
    "..KDSK..KaSaSaKKKKKKKaBaBaK..KBDK..",
    "..KDSK..KaSaSaK.....KaBaBaK..KBDK..",
    "..KDSK.KaSaKaSaK...KaBaKaBaK.KBDK..",
    "..KDSKKaSaK.KaSaK.KaBaK.KaBaKKBDK..",
    "..KDSKKaSaK.KaSaK.KaBaK.KaBaKKBDK..",
    "..KDSKaSaK...KaSaKaBaK...KaBaKBDK..",
    "..KDSKaSaK...KaSaKaBaK...KaBaKBDK..",
    "..KDSSSaK.....KaBaBaK.....KaBBBDK..",
    "..KDSSSaK.....KaBaBaK.....KaBBBDK..",
    "..KDSSaK.......KaBaK.......KaaBDK..",
    "..KDSSSaK.....KaBaBaK.....KaBBBDK..",
    "..KDSSSaK.....KaBaBaK.....KaBBBDK..",
    "..KDSSaSaK...KaSaKaBaK...KaBaBBDK..",
    "..KDSSaSaK...KaSaKaBaK...KaBaBBDK..",
    "..KDSSKaSaK.KaSaK.KaBaK.KaBaKBBDK..",
    "..KDSSKaSaK.KaSaK.KaBaK.KaBaKBBDK..",
    "..KDSS.KaSaKaSaK...KaBaKaBaK.BBDK..",
    "..KDSS..KaSaSaK.....KaBaBaK..BBDK..",
    "..KDSS..KaSaSaKKKKKKKaBaBaK..BBDK..",
    "..KDSS.KKKaSaBBBBBBBBBaBaKKK.BBDK..",
    "..KDSSKBBBaSaQQQQQQQQQaBaBBBKBBDK..",
    "..KDSDSBBQaSaaKKKKKKKBaBaQBBBDBDK..",
    "..KDSSSQQaSaKSaKKKKKaaKaBaQQBDBDK..",
    "..KDSSSKKaSaKSaKKKKKaaKaBaQQBDBDK..",
    "..KDSSSKaSaKKaSaKKKaBKKKaBaQBDBDK..",
    "..KDSSSKaSaKKaSaKKKaBKKKaBaQBDBDK..",
    "..KDBSSaSaKKKKaSaKaBaKKKQaBaBDBDK..",
    "..KDDBBBBQQQQKKKKKKKKQQQQQBBBDDDK..",
    "...KDDSAAABBBQQQQQQQQBBBBBBDDDDK...",
    "....KDDDSSAAABBBBBBBBDDDDDDDDDK....",
    ".....KDDDDDDSSDDDDDDDDDDDDDDDK.....",
    "......KKKDDDDDDDDDDDDDDDDDKKK......",
    ".........KKKKKDDDDDDDKKKKK.........",
    ".............KKKKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(basket);
    const light = t * 1.7 - 34;
    basket.rows.forEach((row, j) => {
      const y = j + basket.y;
      for (let i = 0; i < row.length; i++) {
        const x = i + basket.x;
        const c = row[i];
        if ("BSA".includes(c) && Math.abs(x + y * .87 - light) < 2) dot(x, y, c === "B" ? "A" : "W");
      }
    });
    return canvas;
  };
})();
return umbrellastand_16bit;
},
function(){
const chinacabinet_16bit = (() => {
  // 食器棚　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", A: "#acbfdf", W: "#fffefa",
    j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", G: "#ffbf55", Y: "#fff393", I: "#ffd588",
    Q: "#104967", Z: "#235f7e", c: "#4290b4", d: "#79ccea",
    n: "#bdffff"
  };

  const cupboard = { x: -23, y: -26, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHIIIIIIIIIIIIIIIOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    ".KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.",
    ".KKjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjKK.",
    ".KKjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDOOIIIIIIIIIIIIIIIIIIIIIIIIIIOOODDJHjKK.",
    ".KKjJJDDOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOODDJHjKK.",
    ".KKjJJDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDOOIIIIIIIIIIIIIIIIIIIIIIIIIIOOODDJHjKK.",
    ".KKjJJDDOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOODDJHjKK.",
    ".KKjJJDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHDDJHjKK.",
    ".KKjJJDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDJHjKK.",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    "KKjTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOjKK",
    "KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKK",
    "KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK",
    ".KKjJJjHHHHHHHHHHHHHHjJJJjHHHHHHHHHHHHHHjJHjKK.",
    ".KKjJjOOOOOOOOOOOOOOOOjJjOOOOOOOOOOOOOOOOjHjKK.",
    ".KKjJjJJJjHHHHHHHOOOJHjJjJJOOOHHHHHHHjJJHjHjKK.",
    ".KKjJjJJjHJJJJJJYYYGJHjJjJYYYGJJJJJJHHjJHjHjKK.",
    ".KKjJjJJjJJJJJJJHGGGHHjJjJHGGGHJJJJJJHjJHjHjKK.",
    ".KKjJjJJjJOJJJJJJGGGJHjJjJJGGGJJJJJJJHjJHjHjKK.",
    ".KKjJjJJjJOJJJJJJJHjJHjJjJJjHOJJJJJJJHjJHjHjKK.",
    ".KKjJjJJjJOJJJJJJJHjJHjJjJJjJOJJJJJJJHjJHjHjKK.",
    ".KKjJjJJjJOJJJJJJJHjJHjJjJJjJOJJJJJJJHjJHjHjKK.",
    ".KKjJjJJjHOJJJJJJHHjJHjJjJJjHOJJJJJJHHjJHjHjKK.",
    ".KKjJjJJjjHHHHHHHHjjJHjJjJJjjHHHHHHHHjjJHjHjKK.",
    ".KKjJjHJJjjjjjjjjjjJHHjJjHJJjjjjjjjjjjJHHjHjKK.",
    ".KKjJjjHHHHHHHHHHHHHHjjJjjHHHHHHHHHHHHHHjjHjKK.",
    ".KKjHJjjjjjjjjjjjjjjjjJJJjjjjjjjjjjjjjjjjHHjKK.",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHKK..",
    "..KKHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHKK..",
    "..KKHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHKK..",
    "..KKKKKKKKKK.......................KKKKKKKKKK..",
    "...KKKKKKKK.........................KKKKKKKK..."
  ] };

  const pane = { x: 0, y: -20, rows: [
    ".jHHHHHHHHHHHHHHj.",
    "jOOOOOOOOOOOOOOOOj",
    "jJJQQQQQQQQQQQQJHj",
    "jJQnnnnnnddddAdQHj",
    "jJQnWWWnddddAdcQHj",
    "jJQnWWWddddAdccQHj",
    "jJQnnnddddAdcccQHj",
    "jJQnnddddAdccccQHj",
    "jJQnddddAdcccccQHj",
    "jJQZZZZZZZZZZZZQHj",
    "jJQZZZZZZZZZZZZQHj",
    "jJQddAddcccccccQHj",
    "jJQdAddccccccccQHj",
    "jJQAddcccccccccQHj",
    "jJGDdccccccccccQHj",
    "jJGDcccccccccccQHj",
    "jJGDZZZZZZZZZZZQHj",
    "jJGDZZZZZZZZZZZQHj",
    "jJDDcccccccccccQHj",
    "jJQccccccccccccQHj",
    "jJJQQQQQQQQQQQQJHj",
    "jHJJJJJJJJJJJJJHHj",
    "jjHHHHHHHHHHHHHHjj",
    ".jjjjjjjjjjjjjjjj."
  ] };

  const leftDoor = { x: -17, y: -20, rows: [
    ".jHHHHHHHHHHHHHj.",
    "jOOOOOOOOOOOOOOOj",
    "jJJQQQQQQQQQQQJHj",
    "jJQnnnnnndddddQHj",
    "jJQnWWWnddddAcQHj",
    "jJQnWWWddddAccQHj",
    "jJQnnnddddAdccQHj",
    "jJQnnddddAdcccQHj",
    "jJQnddddAdccccQHj",
    "jJQZZZZZZZZZZZQHj",
    "jJQZZZZZZZZZZZQHj",
    "jJQddAddccccccQHj",
    "jJQdAddcccccccQHj",
    "jJQAddccccccccQHj",
    "jJQdddcccccccDGHj",
    "jJQddccccccccDGHj",
    "jJQZZZZZZZZZZDGHj",
    "jJQZZZZZZZZZZDGHj",
    "jJQccccccccccDDHj",
    "jJQcccccccccccQHj",
    "jJJQQQQQQQQQQQJHj",
    "jHJJJJJJJJJJJJHHj",
    "jjHHHHHHHHHHHHHjj",
    ".jjjjjjjjjjjjjjj."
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
    const t = frame % 68;
    const open = pulse(t, 8, 25, 32, 52);
    paint(cupboard);
    paint(leftDoor);
    stretch(pane, 17, 3, 1 - open * .78, 1 + open * .08, 0, Math.round(open * 2));
    return canvas;
  };
})();
return chinacabinet_16bit;
},
function(){
const futon_16bit = (() => {
  // 布団　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#2f4476", S: "#4a7fc6", A: "#83bdef",
    C: "#c7e4fd", W: "#fffefb", I: "#ffdab1", F: "#fff1d9"
  };

  const bedding = { x: -26, y: -18, rows: [
    "....................................KKKKKKKK.........",
    "..................................KKKKKKKKKKKK.......",
    "................................KKKKKAAAAABKKKKK.....",
    "...............................KKKKAAAFFFAAABKKKK....",
    "..............................KKKAAFFFFWWWFFAABKKK...",
    "..............................KKAAFFFWWWWWWWFAABKKK..",
    ".............................KKKAFFFWWWWWWWWWFASBKK..",
    ".............................KKAFFFWWWWWWWWWWWFABKKK.",
    "............................KKKAFFFWWWWWWWWWWWFASBKK.",
    "............................KKAAFFFWWWWWWWWWWWFAABKKK",
    "..........KKKKKKK...........KKAFFFWWWWWWWWWWWWWFASBKK",
    ".......KKKKKKKKKKKKKKKKKKKKKKKAFFFWWWWWWWWWWWWWFASBKK",
    "......KKKKKSSSSSKKKKKKKKKKKKKKAFFFWWWWWWWWWWWWWFASBKK",
    "....KKKKSSSFFFAAAAAAAAAAAAAAAAAAFFFWWWWWWWWWWWFAASBKK",
    "...KKKKSAFFFWWAAAAAAAAAAAAAAAABAFFFWWWWWWWWWWWFASSBKK",
    "..KKKSSFFFWWWWAAAAAAAAAAAAAAAAAAFFFWWWWWWWWWWWAASBKKK",
    "..KKSSFFFWWWWFFWWWWWWWWWWWWWWWWBAFFFWWWWWWWWWAAASBKK.",
    ".KKKSFFFWWWWFFWWWWWWWWWWWWWWWWWWAAFFFWWWWWWWAAASBKKK.",
    ".KKSAFFWWWWFFFWWWWWWWWWWWWWWWWWWBAAFFWWWWWFFAABSBKK..",
    "KKKSAFFWWWWWFFFWWWWWWWWWWWWWWWWWWBAAAAAAAAAAABSBKKK..",
    "KKSSFFWWWWWWWFFFWWWWWWWWWWWWWWWWWWAAAAAAAAAABBBKKK...",
    "KKSAFFWWWWWWAAAAAAAAAAAAAAAAAAAAAAAABBSSSSABBKKKK....",
    "KKSAFWWWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBSSAKKK....",
    "KKSAAWWWWSSWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSFAAKKK...",
    "KKSSAFCWWWCCWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIFFAAKKK..",
    "KKKSAFFCWWWWCCWWWWWWWFASWWWWWWWWWWWWWWWWWWWWFFFAAKK..",
    ".KKSAAFWCWWWWWWWWWWWFAASWWWWWWWWWWWWWWWWWWWWFFFAAKKK.",
    ".KKKSAAFWCCWWWWWWWWFAASWWWWWWWWWWWWWWWWWWWWWFFAAASKK.",
    "..KKSSAAAFFCCWWWWFAAASSFFFFFFFFFFFFFFFFFFFFFIIIASSKK.",
    "..KKKSSAAAAFFCCFAAAASSCCCCCCCCCCCCCCCCCCCIIIIIISSKKK.",
    "...KKKKSAAAAAAAAAAASCCCCCCCCCCCCCCCCCCCCCIIIIASSKKK..",
    "....KKKKSSSAAAAASSSCCCCCCCCCCCCCCCCCCCCCCCCCASSKKK...",
    "......KKKAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSASSKKK....",
    ".......KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.....",
    "........KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const top = { x: -24, y: -19, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "......KKKWWWWWWWWWWWWWWWWWWWWWWWWWKKKKK......",
    ".....KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFCK.....",
    "....KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFCK....",
    "...KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFCK...",
    "..KCCFWWWWWCCCCWWWWWWWWWWWWCCCCWWWWWWFFFFCK..",
    ".KCCFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCK.",
    "KACCFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCAK",
    "KACCFFWWWWWWWWWWWWWIIIIWWWWWWWWWWIIIIFFFFFCAK",
    "KACCCFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCAK",
    "KAACCCCFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCAAK",
    ".KAACCCIIIIIIIIIIIIIIIIIIIIIIIIIIIIFFFFCAAAK.",
    "..KAACCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFAAAAK..",
    "...KAACSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSACAAK...",
    "....KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK....",
    ".....KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK.....",
    "......KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 56;
    const press = pulse(t, 4, 17, 19, 32) - .25 * pulse(t, 31, 36, 37, 45);
    stretch(bedding, 0, 16, 1 + .03 * press, 1 - .1 * press);
    stretch(top, 0, -3, 1 + .05 * press, 1 - .18 * press, 0, Math.round(2 * press));
    return canvas;
  };
})();
return futon_16bit;
},
function(){
const dryingrack_16bit = (() => {
  // 物干しスタンド　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", a: "#1b2b61",
    b: "#1a54b2", c: "#198be8"
  };

  const rack = { x: -17, y: -7, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKK..",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "....KBSSSSSSSSSSSSSSSSSSSSSSSK..",
    "...KBSSWWWWWWWWWWWWWWWWWWWSSBK..",
    "..KBSSSSSSSSSSSSSSSSSSSSSSSBBK..",
    ".KBAAAAAAAAAAAAAAAAAAAAAASBBBK..",
    "KBBAWWWWWWWWWWWWWWWWWWWWABBBK...",
    ".KKAACAKKBSSSBBBBBBBBBBBBABK....",
    "..KAAACAKKBSSSKKKKKKKWAAAABK....",
    "...KAACAKKBBSSSK....KWAAABK.....",
    "....KAACAKKBBSSSK..KWAAABK......",
    "....KAAACAKKBBSSSKKWAAAAK.......",
    ".....KAAACAKKBBSSSWAAAABK.......",
    "......KAAACAKKBBSWAAAABK........",
    ".......KAAACAKKBWAAAABK.........",
    "........KAACcccKWAAABK..........",
    ".........KAWWWccAAASSK..........",
    ".........KaWWWccaAASSSK.........",
    ".........KaWWWccaABBSSSK........",
    ".........KaacccaaBKBBSSSK.......",
    "..........KaaaaaCAKKBBSSSK......",
    "..........KWaaaACAKDKBBSSSK.....",
    "......KKKKWAAABAACAKKKBBSSBK....",
    ".....KBBBWAAAABAAACABBBBBBBBKK..",
    "....KabbbaAAABBBAAACABBBBBabbaK.",
    "...KabccbbaABKKKKAAACAKKBabcbbaK",
    "...KaabbbaaBBK...KAAACAKKaabbaaK",
    "..KKKaaaaaBBK.....KAACAKKKaaaaK.",
    ".KabbbaAABBK.......KAabbbaKBBBK.",
    "KabccbbaAKK........KabccbbaKKK..",
    "KaabbbaaK..........KaabbbaaK....",
    ".KaaaaaK............KaaaaaK.....",
    "..KKKKK..............KKKKK......"
  ] };

  const clips = { x: -15, y: -2, rows: [
    ".abbba..............abba.",
    "aWWWWWa............aWWWWa",
    "abccbba............abcbba",
    "aabbbaa............aabbaa",
    ".aaaaa..............aaaa."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 25, 1, 1);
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
    const t = frame % 62;
    const a = pulse(t, 2, 15, 23, 39);
    const b = pulse(t, 9, 22, 30, 46);
    paint(rack);
    function panel(x, dir, angle) {
      const u = x + dir * Math.round(12 * Math.cos(angle));
      const v = -Math.round(12 * Math.sin(angle));
      for (let k = 6; k >= 0; k -= 6) {
        stroke(x + k, -k, u + k, v - k, 3, "K");
        stroke(x + k, -k, u + k, v - k, 1, k === 0 ? "C" : "S");
      }
      stroke(x + 3, -3, u + 3, v - 3, 1, "S");
      stroke(u, v, u + 6, v - 6, 3, "D");
      stroke(u, v, u + 6, v - 6, 1, "A");
    }
    panel(-11, -1, .06 + .40 * a);
    panel(6, 1, .06 + .40 * b);
    paint(clips);
    return canvas;
  };
})();
return dryingrack_16bit;
},
function(){
const gardenparasol_16bit = (() => {
  // ガーデンパラソル　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e", j: "#492134", H: "#773520",
    J: "#af5126", O: "#e67926", T: "#f6a454", G: "#ffbf24",
    Y: "#fff18b", F: "#fff4d0"
  };

  const shaft = { x: -4, y: -18, rows: [
    "..KKKKK..",
    ".KKKKKKK.",
    "KKKjHjKKK",
    "KKjTTOjKK",
    "KKjJJHjKK",
    "KKjJJHjKK",
    "KKjJJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKDDDDDKK",
    "KKAAAADKK",
    "KKDDDDDKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjTJHjKK",
    "KKjHHHjKK",
    "KKjjHjjKK",
    "KKKjjjKKK",
    ".KKKKKKK.",
    "..KKKKK.."
  ] };

  const canopy = { x: -26, y: -26, rows: [
    "........................KKKKK........................",
    ".......................KKKKKKK.......................",
    "......................KKKOOOKKK......................",
    ".....................KKKGYYOOKKK.....................",
    ".....................KKHGYYOOHKK.....................",
    "...................KKKKHGGGOOHKKK....................",
    ".................KKKKKMHHOOOHHKKKKK..................",
    "................KKKKRRCWHHHHHRRRKKKKK................",
    "..............KKKKRRCWWWWHHHFCCRRRKKKKK..............",
    ".............KKKKRPCWWWWRPPRRFFCRERRKKKK.............",
    "...........KKKKRPPCWWWWWRPPRRFFFCEEERMKKK............",
    "..........KKKKRPPCWWWWWRPPPRRRFFFCEEERRKKKK..........",
    ".........KKKMRPPRWWWWWRRPPRRRRFFFFFEEEERKKKK.........",
    "........KKKRPPPEWWWWWWRPPPRRRRRFFFFFEEEEERKKK........",
    ".......KKKRPPPECWWWWWRRPPRRRRRRFFFFFFEEEEERKKK.......",
    ".......KKRPPPECWWWWWWRPPPRRRRRRFFFFFFCEEEEERKKK......",
    "......KKKEPPECWWWWWWWRPPRRRRRRRRFFFFFFCEEEEEMKKK.....",
    ".....KKKEPPEECWWWWWWWRRRRRRRRRRRFFFFFFCCEEEERMKK.....",
    "....KKKEPEEECWWWWWWWWRPPRRRRRRRRFFFFFFFCEEEEERKKK....",
    "....KKEEEEEECWWWWWWWCRPPRRRRRRRRFFFFFFFCCEEEEEMKKK...",
    "...KKKEEEEECWWWWWWWWRRPPRRRRRRRRFFFFFFFFCEEEEEEMKK...",
    "...KKEEEEEECWWWWWWWCRRPPRRRRRRRRFFFFFFFFCCEEEEERKKK..",
    "..KKKEEEEEEWWWWWWWWCRRPPRRRRRRRRRFFFFFFFFCEEEEEEMKKK.",
    ".KKKEEEEEECWWWWWWCCCRRRRRRRRRRRRRFFFFCCCCCCEEEEEEMKK.",
    ".KKEEEEEEEWWWCCCCCCCRRRRRRRRRRRRRCCCCCCCCCCEEEEEEEKKK",
    "KKKEEEEEECCCCCCCCCCCRRRRRRRRRRRRRCCCCCCCCCCCEEEEEEMKK",
    "KKEHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHEKK",
    "KKMHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHMKK",
    "KKMHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHMKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const west = { x: -25, y: -2, rows: [
    "..KKKKK..",
    ".KRRRRRK.",
    "KRPPRRRRK",
    "KRRRRRRRK",
    "KERRRRREK",
    "KMEEEEEMK",
    ".KMEEEMK.",
    "..KMMMK..",
    "...KKK..."
  ] };

  const ivory = { x: -17, y: -2, rows: [
    "..KKKKKKK..",
    ".KFFFFFFFK.",
    "KFWWWFFFFFK",
    "KFFFFFFFFFK",
    "KAFFFFFFFAK",
    "KBAAAAAAABK",
    ".KBAAAAABK.",
    "..KBBBBBK..",
    "...KKKKK..."
  ] };

  const middle = { x: -7, y: -2, rows: [
    "..KKKKKKKKKKK..",
    ".KRRRRRRRRRRRK.",
    "KRPPPPPRRRRRRRK",
    "KRRRRRRRRRRRRRK",
    "KERRRRRRRRRRREK",
    "KMEEEEEEEEEEEMK",
    ".KMEEEEEEEEEMK.",
    "..KMMMMMMMMMK..",
    "...KKKKKKKKK..."
  ] };

  const cream = { x: 7, y: -2, rows: [
    "..KKKKKKK..",
    ".KFFFFFFFK.",
    "KFWWWFFFFFK",
    "KFFFFFFFFFK",
    "KAFFFFFFFAK",
    "KBAAAAAAABK",
    ".KBAAAAABK.",
    "..KBBBBBK..",
    "...KKKKK..."
  ] };

  const east = { x: 17, y: -2, rows: [
    "..KKKKK..",
    ".KRRRRRK.",
    "KRPPRRRRK",
    "KRRRRRRRK",
    "KERRRRREK",
    "KMEEEEEMK",
    ".KMEEEMK.",
    "..KMMMK..",
    "...KKK..."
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
    const t = frame % 58;
    const wind = t * Math.PI / 29;
    const lift = pulse(t, 2, 15, 18, 37);
    paint(shaft);
    stretch(canopy, 0, -21, 1, 1 - .075 * lift);
    [west, ivory, middle, cream, east].forEach((section, i) => {
      const flutter = Math.sin(wind - i * .85);
      paint(section, 0, Math.round(flutter - lift));
    });
    return canvas;
  };
})();
return gardenparasol_16bit;
},
function(){
const ventfan_16bit = (() => {
  // 換気扇　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Q: "#18213d"
  };

  const housing = { x: -24, y: -24, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK...",
    "..KKKSCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWSKKK..",
    ".KKKSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSKKK.",
    "KKKSAACBCCCCCCCCCCCCCCSSSSSCCCCCCCCCCCCCCBAASSKKK",
    "KKBAACWWBCCCCCCCCCSSSSSSSSSSSSSCCCCCCCCCWWBAASBKK",
    "KKBACBAAABCCCCCCSSSSSSKKKKKSSSSSSCCCCCCBAAABASBKK",
    "KKBACCBABCCCCCSSSSKKKKKKKKKKKKKSSSSCCCCCBABCASBKK",
    "KKBACCCBCCCCSSSSKKKKKKKKKKKKKKKKKSSSSCCCCBCCASBKK",
    "KKBACCCCCCCSSSKKKKKKKKKKKKKKKKKKKKKSSSCCCCCCASBKK",
    "KKBACCCCCCSSSKKKKKKKKKQQQQQKKKKKKKKKSSSCCCCCASBKK",
    "KKBACCCCCSSSKKKKKKQQQQQQQQQQQQQKKKKKKSSSCCCCASBKK",
    "KKBACCCCCSSKKKKKQQQQQQQQQQQQQQQQQKKKKKSSCCCCASBKK",
    "KKBACCCCSSKKKKKQQQQQQQQQQQQQQQQQQQKKKKKSSCCCASBKK",
    "KKBACCCSSDKKKQQQQQQQQQQQQQQQQQQQQQQQKKKDSSCCASBKK",
    "KKBACCCSSKKKQQQQQQQQQQQQQQQQQQQQQQQQQKKKSSCCASBKK",
    "KKBACCCSDKKQQQQQQQQQQQQQQQQQQQQQQQQQQQKKDSCCASBKK",
    "KKBACCSSKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKSSCASBKK",
    "KKBACCSDKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKDSCASBKK",
    "KKBACCSDKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKDSCASBKK",
    "KKBACSSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSSASBKK",
    "KKBACSSKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKSSASBKK",
    "KKBACSDKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKDSASBKK",
    "KKBACSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSASBKK",
    "KKBACSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSASBKK",
    "KKBACSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSASBKK",
    "KKBACSDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDSASBKK",
    "KKBACCSDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDSCASBKK",
    "KKBACCSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSCASBKK",
    "KKBACCSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSCASBKK",
    "KKBACCCDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDCCASBKK",
    "KKBACCCSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSCCASBKK",
    "KKBACCCSDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDSCCASBKK",
    "KKBACCCCSDKQQQQQQQQQQQQQQQQQQQQQQQQQQQKDSCCCASBKK",
    "KKBACCCCCDDQQQQQQQQQQQQQQQQQQQQQQQQQQQDDCCCCASBKK",
    "KKBACCCCCSDDQQQQQQQQQQQQQQQQQQQQQQQQQDDSCCCCASBKK",
    "KKBACCCCCCSDDQQQQQQQQQQQQQQQQQQQQQQQDDSCCCCCASBKK",
    "KKBACCCCCCCSDDKQQQQQQQQQQQQQQQQQQQKDDSCCCCCCASBKK",
    "KKBACCCBCCCCSDDDQQQQQQQQQQQQQQQQQDDDSCCCCBCCASBKK",
    "KKBACCWWBCCCCCDDDDQQQQQQQQQQQQQDDDDCCCCCWWBCASBKK",
    "KKBAABAAABCCCCCCDDDDDDQQQQQDDDDDDCCCCCCBAAABASBKK",
    "KKBSAABABCCCCCCCCCDDDDDDDDDDDDDCCCCCCCCCBABASSBKK",
    "KKKBSAABCCCCCCCCCCCCCCDDDDDCCCCCCCCCCCCCCBASSBKKK",
    ".KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK.",
    "..KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const blade = { x: -8, y: -17, rows: [
    ".......KKKK.......",
    "....KKKBBBBKK.....",
    "...KBBBAAABBBKK...",
    "..KBBCWWWWWAAABK..",
    ".KBACCCAAAAAAAABK.",
    "KBBCCCAAAAAAAAABK.",
    "KBCCCAAAASSSSSSBBK",
    "KBCCAAASSSSSSSSBBK",
    "KBAAAASSSSSSBBBBBK",
    "KBBAASSSSSBBBBKKK.",
    ".KBSASSSSSBBKK....",
    ".KBBSSSSSSBK......",
    "..KBSSSSSBBK......",
    "..KBBSSSSBBK......",
    "...KBBBSSBBK......",
    "...KBBBBBBK.......",
    "....KBBBBBK.......",
    ".....KKKKK........"
  ] };

  const hub = { x: -6, y: -6, rows: [
    ".....SSS.....",
    "..AAAAAAAS...",
    "..ACWWCCASS..",
    ".AACWWBCAASD.",
    ".AACCSSSAASB.",
    "DAAABSSSBASBD",
    "DBAAABBBASSBD",
    "DDAAAABAASBDD",
    ".DBBBSSSBBBD.",
    ".DDBBBBBBBDD.",
    "..DDDBBBDDD..",
    "...DDDDDDD...",
    ".....DDD....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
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
    const t = frame % 56;
    const phase = t / 56;
    const turn = 2 * Math.PI * (phase - Math.sin(phase * Math.PI * 2) / (2 * Math.PI));
    paint(housing);
    for (let i = 0; i < 4; i++) tilt(blade, 0, 0, turn + i * Math.PI / 2);
    paint(hub);
    return canvas;
  };
})();
return ventfan_16bit;
},
function(){
const dishwasher_16bit = (() => {
  // 食器洗い機　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    L: "#b1ed58", Q: "#104967", Z: "#098d9d", X: "#2dd1c5",
    z: "#9dffeb", d: "#55cdff"
  };

  const casing = { x: -22, y: -26, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAABKKK",
    "KKDSSSSCBSSSSSSSSSSSSSSSSSDDDDDDDDDDDDDSSBDKK",
    "KKDSSSCCCBSSSSSSSSSSSSSSSDDZXXXXDDAADGGDSBDKK",
    "KKDSSSBCBBBSSSSSSSSSSSSSSDDZZZZZDDAADGGDSBDKK",
    "KKDSSSSBBBSSSSSSSSSSSSSSSDDZZZZZDDAADGGDSBDKK",
    "KKDBSSSSBSSSSSSSSSSSSSSSSSDDDDDDDDDDDDDSBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKDSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKBBDKK",
    "KKDSBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDKK",
    "KKDSBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDKK",
    "KKDSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDSBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDSBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK",
    "KKDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK",
    "KKKDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKK.......................KKKKKKKK..."
  ] };

  const basket = { x: -16, y: -14, rows: [
    "...KK..KK..KK..KK..KK..KK..KK....",
    "..KAAKKAAKKAAKKAAKKAAKKAAKKAAK...",
    "..KCAKKCAKKCAKKCAKKCAKKCAKKCAKK..",
    ".KBCASSCASSCASSCASSCASSCASSCASBK.",
    "KBQCAQQCAQQCAQQCAQQCAQQCAQQCAQQBK",
    "KBQCAQQCAQQCAQQCAQQCAQQCAQQCAQQBK",
    "KAAAAAWWWWWWWWWWWWWWAAAAAAAAAAAAK",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK",
    "KBQAAQQAAQQAAQQAAQQAAQQAAQQAAQQBK",
    "KBBBCCCCCCCCCCCCCCCCCCCCCCCBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const panel = { x: -21, y: -16, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    "KDCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADK",
    "KDSAWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBDK",
    "KDSAWCCCABCWWWWWWWCCCCCCCCCCCCCCCBAAASSSBDK",
    "KDSAWCCCBSSSSSSSSSSSSSSSSSSSSSSSSSBAASSSBDK",
    "KDSAWCCBBDSSSSSSSSSSSSSSSSSSSSSSSDBBASSSBDK",
    "KDSAWCCBBDDDDDDDDDDDDDDDDDDDDDDDDDBBASSSBDK",
    "KDSAWCCBBBDDDDDDDDDDDDDDDDDDDDDDDBBBASSSBDK",
    "KDSAWCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBCASSSBDK",
    "KDSAWCCCABBBBBBBBBBBBBBBBBBBBBBBBBCCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAAAAAAAAAAAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAAAAAAAAAAAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAAAAAAACCCCAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAAAAAACCCCAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAAAAACCCCAAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAAAACCCCAAAACAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAAACCCCCAAACCAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAAACCCCCAAACCCAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAAACCCCCAAACCCAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAACCCCCAAACCCAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAAACCCCAAACCCAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAAACCCCAAACCCAAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAAACCCCAAACCCAAAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAAACCCCAAACCCAAAAAAAACCASSSBDK",
    "KDSAWCCCAAAAAAACCCCCAACCCAAAAAAAAACCASSSBDK",
    "KDSACCCCAAAAAACCCCCAACCCAAAAAAAAAACCASSSBDK",
    "KDSACCCCAAAAACCCCCAACCAAAAAAAAAAAACCASSSBDK",
    "KDSACCCCAAACCCCCCAAAAAAAAAAAAAAAAACCASSSBDK",
    "KDSACCCCACCCCCCCAAAAAAAAAAAAAAAAAACCASSSBDK",
    "KDSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSBDK",
    "KDSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBDK",
    "KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    "KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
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
    const t = frame % 72;
    const open = pulse(t, 17, 28, 39, 56);
    paint(casing);
    paint(basket, 0, -Math.round(open));
    stretch(panel, 0, 18, 1 + .07 * open, 1 - .4 * open);
    if (t < 19 && t % 6 < 4) {
      span(5, -20, 5, "z");
      span(5, -19, 5, "d");
    } else if (t >= 19 && t < 56) {
      span(5, -20, 5, "L");
    }
    return canvas;
  };
})();
return dishwasher_16bit;
},
function(){
const wallshelf_16bit = (() => {
  // 壁掛け棚　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#1f1936", B: "#333672", S: "#656da1",
    A: "#afc5ec", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", I: "#ffd588", F: "#fff1c0",
    Q: "#104967"
  };

  const plank = { x: -26, y: -18, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKK...",
    "....KKKIFFIFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIKK...",
    "...KKKFFTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHIKKK..",
    "..KKKIITTTTTTTTOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTHHTIKKK.",
    ".KKKIITTJJJJJJJJIIIIIIIIIIIIIIIIIIIIIIITTTTTTHHTTIKK.",
    "KKKIITTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOTTTHHTTIKKK",
    "KKIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIKK",
    "KKOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOKK",
    "KKOOOOOOOOOOOOIIIIIIIIIIIIIIIIIIIOOOOOOOOJJTTJJJTJJKK",
    "KKOHHHHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHJJJTJJKK",
    "KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJTTJJJTJJKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const brackets = { x: -20, y: -5, rows: [
    "..KKKKKKKKKKK.................KKKKKKKKKKK..",
    ".KDDDDDDDDDDDK...............KDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDK.............KDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDK.............KDDDDDDDDDDDDDK",
    "KDSSSSSQQQQQQDK.............KDSSSSSQQQQQQDK",
    "KBDDDDDDDDDDDK..............KBDDDDDDDDDDDK.",
    "KDBABBDDSBBBDK..............KDBABBDDSBBBDK.",
    ".KBABBDDSBBBDK...............KBABBDDSBBBDK.",
    ".KDBABBDSBBBDK...............KDBABBDSBBBDK.",
    "..KBABBDSBBBDK................KBABBDSBBBDK.",
    "..KDBABBSBBBDK................KDBABBSBBBDK.",
    "...KBABBDBBBDK.................KBABBDBBBDK.",
    "...KDBABBBBBDK.................KDBABBBBBDK.",
    "...KDBABBDBBDK.................KDBABBDBBDK.",
    "....KDBABBBBDK..................KDBABBBBDK.",
    "....KDBABKDBDK..................KDBABKDBDK.",
    ".....KDBKAKBDK...................KDBKAKBDK.",
    ".....KDKAAAKDK...................KDKAAAKDK.",
    "......KDKAKBDK....................KDKAKBDK.",
    "......KDDKDBDK....................KDDKDBDK.",
    "......KDBBBBDK....................KDBBBBDK.",
    ".......KDDDDK......................KDDDDK..",
    "........KKKK........................KKKK..."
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
    const load = pulse(t, 8, 22, 27, 43);
    paint(brackets);
    paint(plank, 0, Math.round(1.6 * load));
    for (const [x, start] of [[-11, 0], [17, 13]]) {
      const f = pulse(t, start + 1, start + 12, start + 17, start + 29);
      const angle = Math.PI * f;
      const a = Math.round(Math.cos(angle)), b = Math.round(Math.sin(angle));
      disk(x, 12, 2, "A");
      stroke(x - a, 12 - b, x + a, 12 + b, 1, "D");
      dot(x - 1, 11, "W");
    }
    return canvas;
  };
})();
return wallshelf_16bit;
}
]);
