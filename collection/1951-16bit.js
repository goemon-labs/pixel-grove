window.pixelBatch("1951-16bit",[
function(){
const junglegym_16bit = (() => {
  // ジャングルジム　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", H: "#883b20", J: "#ad531d",
    G: "#ffc523", Y: "#ffed76", V: "#124135", U: "#43b746",
    L: "#b1ed58", a: "#1b2b61", b: "#1a54b2", c: "#198be8",
    d: "#55cdff", s: "#ff9462"
  };

  const far = { x: -26, y: -20, rows: [
    "...........KKKKK.............KKKKK.............KKKKK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KREMK.............KREMK.............KREMK.",
    "...........KKKKK.............KKKKK.............KKKKK.",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..........KKGJHKKcccccccccccKKGJHKKcccccccccccKKGJHKK",
    ".........KKGJJHKKbbbbbbbbbbKKGJJHKKbbbbbbbbbbKKGJJHKK",
    "........KKGJJHHKKaaaaaaaaaKKGJJHHKKaaaaaaaaaKKGJJHHKK",
    ".......KKGJJHHKKKKKKKKKKKKKGJJHHKKKKKKKKKKKKKGJJHHKK.",
    "......KKGJJHHKKK........KKGJJHHKKK........KKGJJHHKKK.",
    ".....KKGJJHHKKVK.......KKGJJHHKKVK.......KKGJJHHKKVK.",
    "....KKGJJHHKKUVK......KKGJJHHKKUVK......KKGJJHHKKUVK.",
    "...KKGJJHHKKLUVK.....KKGJJHHKKLUVK.....KKGJJHHKKLUVK.",
    "..KKKJJHHKKKLUVK....KKKJJHHKKKLUVK....KKKJJHHKKKLUVK.",
    ".KBBBKKKKKKKKKKKKKKKBBBKKKKKKKKKKKKKKKBBBKHHKK.KLUVK.",
    "KCWWAKKYYYYYYYYYYYKCWWAKKYYYYYYYYYYYKCWWAKKKK..KLUVK.",
    "KDAAADKJJJJJJJJJJJKDAAADKJJJJJJJJJJJKDAAADKK...KLUVK.",
    "KKAAAKKHHHHHHHHHHHKKAAAKKHHHHHHHHHHHKKAAAKK....KLUVK.",
    ".KKDKKKKKKKKKKKKKKKKKDKKKKKKKKKKKKKKKKKDKK.....KLUVK.",
    ".KKKKK.....KLUVK...KKKKK.....KLUVK...KKKKK.....KLUVK.",
    ".KsREK.....KLUVK...KsREK.....KLUVK...KsREK.....KLUVK.",
    ".KsREK.....KLUVK...KsREK.....KLUVK...KsREK.....KLUVK.",
    ".KsREK.....KUUVK...KsREK.....KUUVK...KsREK.....KUUVK.",
    ".KsREK.....KVVVK...KsREK.....KVVVK...KsREK.....KVVVK.",
    ".KsREK.....KKKKK...KsREK.....KKKKK...KsREK.....KKKKK.",
    ".KsREK.............KsREK.............KsREK...........",
    ".KsREK.............KsREK.............KsREK...........",
    ".KsREK.............KsREK.............KsREK...........",
    ".KsREK.............KsREK.............KsREK...........",
    ".KsREK.............KsREK.............KsREK...........",
    ".KsREK.............KsREK.............KsREK...........",
    ".KsREK.............KsREK.............KsREK...........",
    ".KsREK.............KsREK.............KsREK...........",
    ".KRREK.............KRREK.............KRREK...........",
    ".KEEEK.............KEEEK.............KEEEK...........",
    ".KKKKK.............KKKKK.............KKKKK..........."
  ] };

  const top = { x: -26, y: -24, rows: [
    "............KKK...............KKK...............KKK..",
    "...........KBBBKKKKKKKKKKKKKKKBBBKKKKKKKKKKKKKKKBBBK.",
    "..........KCWWAKKYYYYYYYYYYYKCWWAKKYYYYYYYYYYYKCWWAKK",
    ".........KKDAAADKJJJJJJJJJJJKDAAADKJJJJJJJJJJJKDAAADK",
    "........KKKKAAAKKHHHHHHHHHHHKKAAAKKHHHHHHHHHHHKKAAAKK",
    ".......KKLUKKDKKKKKKKKKKKKKKKKKDKKKKKKKKKKKKKKKKKDKK.",
    "......KKLUUVKKK.........KKLUUVKKK.........KKLUUKKKKK.",
    ".....KKLUUVVKK.........KKLUUVVKK.........KKLUUVKsREK.",
    "....KKLUUVVKK.........KKLUUVVKK.........KKLUUVVKsREK.",
    "...KKLUUVVKK.........KKLUUVVKK.........KKLUUVVKKsREK.",
    "..KKKUUVVKK.........KKKUUVVKK.........KKKUUVVKKKsREK.",
    ".KBBBKKKKKKKKKKKKKKKBBBKKKKKKKKKKKKKKKBBBKVVKK.KsREK.",
    "KCWWAKKRRRRRRRRRRRKCWWAKKRRRRRRRRRRRKCWWAKKKK..KsREK.",
    "KDAAADKEEEEEEEEEEEKDAAADKEEEEEEEEEEEKDAAADKK...KsREK.",
    "KKAAAKKMMMMMMMMMMMKKAAAKKMMMMMMMMMMMKKAAAKK....KsREK.",
    ".KKDKKKKKKKKKKKKKKKKKDKKKKKKKKKKKKKKKKKDKK.....KsREK.",
    ".KKKKK.............KKKKK.............KKKKK.....KsREK.",
    ".KdcbK.............KdcbK.............KdcbK.....KsREK.",
    ".KdcbK.............KdcbK.............KdcbK.....KRREK.",
    ".KdcbK.............KdcbK.............KdcbK.....KEEEK.",
    ".KdcbK.............KdcbK.............KdcbK.....KKKKK.",
    ".KdcbK.............KdcbK.............KdcbK...........",
    ".KdcbK.............KdcbK.............KdcbK...........",
    ".KdcbK.............KdcbK.............KdcbK...........",
    ".KdcbK.............KdcbK.............KdcbK...........",
    ".KdcbK.............KdcbK.............KdcbK...........",
    ".KdcbK.............KdcbK.............KdcbK...........",
    ".KdcbK.............KdcbK.............KdcbK...........",
    ".KccbK.............KccbK.............KccbK...........",
    ".KbbbK.............KbbbK.............KbbbK...........",
    ".KKKKK.............KKKKK.............KKKKK..........."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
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
    const t = frame % 44;
    const pressure = Math.round(2 * pulse(t, 2, 12, 15, 28));
    paint(far);
    stretch(top, 0, 5, 1, 1 - pressure * .04);
    for (let i = 0; i < 3; i++) {
      const x = i * 18 - 23;
      disk(x, 5, 3, "K");
      disk(x, 5, 2, "S");
      span(x - 1, 4, 2, "W");
    }
    for (let i = 0; i < 3; i++) {
      const flash = pulse(t, 3 + i * 9, 7 + i * 9, 10 + i * 9, 15 + i * 9);
      if (flash > .3) shine(i * 18 - 23, -11 + Math.round(.6 * pressure), Math.round(flash * 2), "Y");
    }
    return canvas;
  };
})();
return junglegym_16bit;
},
function(){
const horizontalbar_16bit = (() => {
  // 鉄棒　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", a: "#1b2b61",
    b: "#1a54b2", c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const post = { x: -26, y: -21, rows: [
    "...KKKKKK....",
    "..KKKKKKKK...",
    ".KKKRRREKKK..",
    "KKKRWWRREKKK.",
    "KKRRWWRRREKKK",
    "KKRRRRRRREEKK",
    "KKRRRRRRREEKK",
    "KKERRRRREEEKK",
    "KKKEabbbbaKKK",
    ".KKadddnnnaKK",
    ".KKanncccbaKK",
    ".KKanncccbaKK",
    ".KKanncccbaKK",
    ".KKannccbbaKK",
    ".KKaabbbbaaKK",
    ".KKKaaaaaaKKK",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMPRRMMKK.",
    "..KKMEEEEMKK.",
    "..KKMEEEEMKK.",
    "..KKMMMMMMKK.",
    "..KKKKKKKKKK.",
    "...KKKKKKKK.."
  ] };

  const other = { x: 14, y: -21, rows: [
    "...KKKKKK....",
    "..KKKKKKKK...",
    ".KKKRRREKKK..",
    "KKKRWWRREKKK.",
    "KKRRWWRRREKKK",
    "KKRRRRRRREEKK",
    "KKRRRRRRREEKK",
    "KKERRRRREEEKK",
    "KKKabbbbaEKKK",
    "KKadddnnnaKK.",
    "KKanncccbaKK.",
    "KKanncccbaKK.",
    "KKanncccbaKK.",
    "KKannccbbaKK.",
    "KKaabbbbaaKK.",
    "KKKaaaaaaKKK.",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMPRRMMKK..",
    ".KKMEEEEMKK..",
    ".KKMEEEEMKK..",
    ".KKMMMMMMKK..",
    ".KKKKKKKKKK..",
    "..KKKKKKKK..."
  ] };

  const rail = { x: -19, y: -13, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    "KDWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCDK",
    "KDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK",
    "KDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(post);
    paint(other);
    const load = 3 * pulse(t, 1, 14, 16, 24) - pulse(t, 24, 27, 28, 34);
    rail.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = rail.x + i;
        const dip = Math.round(load * (1 - x * x / 361));
        const bright = Math.abs(x + 24 - t * 1.25) < 3 && j === 2;
        dot(x, rail.y + j + dip, bright ? "W" : row[i]);
      }
    });
    return canvas;
  };
})();
return horizontalbar_16bit;
},
function(){
const sandbox_16bit = (() => {
  // 砂場　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#f5ac48", Y: "#ffe797",
    I: "#ffd680", F: "#fff1bd"
  };

  const pit = { x: -26, y: -18, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK.........",
    "........KKKTIIIIJJJIIIIIIIIIIIIIIJJJIIIIITKKK........",
    "........KKTTIIIIJJJIIIIIIIIIIIIIIJJJIIIIITTKK........",
    "........KKTOOIIIJJJIIIIIIIIIIIIIIJJJIIIIIITKK........",
    ".......KKKTOOIJJJJJJJJJJJJJJJJJJJJJJJJJIIITKKK.......",
    ".......KKTOOOIJJJJJJJJJJJJJJJJJJJJJJJJJIIIITKK.......",
    "......KKKTOOIJOOOOOOOOOOOOOOOOOOOOOOOOOJIIITKKK......",
    "......KKTOOOIJOOOOOOOOOOOOOOOOOOOOOOOOOJIIITTKK......",
    "......KKTOOIJOOOOOOOOOOOOOOOOOOOOOOOOOOOJTTITKK......",
    ".....KKKTOOIJOGGGGGGGGGGGGGGGGGGGGGGGGGOJTTITKKK.....",
    ".....KKTOOOJOOGGGIIIIIIIIIIIIIIIIIGGGGGGOTTTITKK.....",
    ".....KKTOHHHHIIIIIIIIIIIGIIIIFFFFIIIIIGGOJTTITKK.....",
    "....KKKOOOJOOIIIIIIIIIIIIIIIIIIIIIIGGIIIIOTTTTKKK....",
    "....KKTOOIJOIIIIIIIIIIIIIIIIIIIIIIIGGIIIIHHHHITKK....",
    "....KKTOOIJOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOTTITKK....",
    "...KKKTIIJOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOTTTTKKK...",
    "...KKTIIIJOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIFFIJTTITKK...",
    "...KKTIIJOIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIIIOTTITKK...",
    "..KKKIIIJOFFFIIIIIIIIIIIIYYYIIIIIIIIIITTIIIITTTIKKK..",
    "..KKTIIJOIIIIIIIIIIIIIIIIYYYIIIIIIIIIIIIIIIIOTTITKK..",
    ".KKKTIIJOIIIOOIIIIIIIIIIIIIIIIGGIIFFFFIIIIIIITTTTKKK.",
    ".KKTIIJOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOTTITKK.",
    ".KKTITIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTITKK.",
    "KKKITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIKKK",
    "KKTTTTTTTHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHTTTTTTOKK",
    "KKTTTTTTTHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHTTTTTTTKK",
    "KKOOOOOOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHOOOOOOOKK",
    "KKOOODDTTHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHTTDDOOOKK",
    "KKHOODDOOHHOOJJJJOOOOOOOOOOOOOOOOOOOOOOOOOHHOODDOOHKK",
    "KKHOJJJJJHHJJJJJJJJJJJJJJJJTTTTTTTTJJJJJJJHHJJJJJOHKK",
    "KKHOJJJJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJJJJJOHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const mound = { x: -14, y: -6, rows: [
    "......FFFF.....",
    ".....FFFFFI....",
    "....FFFFFIII...",
    "..GGFFFFFITTG..",
    ".GGFFFFIIIIIIG.",
    "GGFFIIIIIIIIIIG",
    "TFIYYIIIIIIIIIT",
    ".TGYYGGIIIIIII.",
    "..TTTGGGGGTTT..",
    ".....TTTTT....."
  ] };

  const hollow = { x: -1, y: -3, rows: [
    "....TTTTT....",
    "..TTTOOOOOT..",
    ".TTOOOOOOOOO.",
    "TTTTTOOOOOTTT",
    "FGGGTTTTTTTTF",
    ".FTTTTTTTTTF.",
    "..FFTTTTTFF..",
    "....FFFFF...."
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
    const t = frame % 50;
    const fall = pulse(t, 2, 20, 29, 47);
    paint(pit);
    stretch(hollow, 6, 1, 1 - .74 * fall, 1 - .77 * fall);
    stretch(mound, -7, 2, 1 + .24 * fall, 1 - .53 * fall);
    for (let i = 0; i < 4; i++) {
      const shift = (t - 3 * i) / 11;
      if (shift >= 0 && shift < 1) {
        const x = Math.round(-5 + 10 * shift);
        const y = Math.round(-4 + 5 * shift + i % 2);
        span(x, y, 2, "Y");
      }
    }
    return canvas;
  };
})();
return sandbox_16bit;
},
function(){
const streetbin_16bit = (() => {
  // 公共ごみ箱　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", D: "#403048", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", Y: "#fff18b",
    V: "#12433e", N: "#0f7951", U: "#2bbb66", L: "#85e573",
    X: "#2dd1c5"
  };

  const shell = { x: -20, y: -24, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKUUUUUUUUUUUUUUUUUUNNNKKK.......",
    "......KKKUUUUUUUUUUUUUUUUUUUUNNNKKK......",
    ".....KKKULYYYYYYYLLLLLLLLLLLUUNNNKKK.....",
    "....KKKUWWWWYYYYYLLLLLLLLLLLUUUNNNKKK....",
    "...KKKULWWWWLLLLLLLLLLLLLLLLUUUUNNNKKK...",
    "..KKKUULLLUUUUUUUUUUUUUUUUUUUUUUUNNNKKK..",
    ".KKKUUULLLUUUUUUUUUUUUUUUUUUUUUUUUNNNKKK.",
    "KKKNUUULLDDDDDDDDDDDDDDDDDDDDDDDUUNNNNKKK",
    "KKVNUUULDKKKKKKKKKKKKKKKKKKKKKKKDUNNNNVKK",
    "KKVNUUUDKKKKKKKKKKKKKKKKKKKKKKKKKDNNNNVKK",
    "KKVNUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDNNNVKK",
    "KKVNUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDNNNVKK",
    "KKVNUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDNNNVKK",
    "KKVNUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDNNNVKK",
    "KKVNUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDNNNVKK",
    "KKKVUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDNNVKKK",
    ".KKKUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDNVKKK.",
    "..KKUUDKKKKKKKKKKKKKKKKKKKKKKKKKKKDVVKK..",
    "..KKUUUDKKKKKKKKKKKKKKKKKKKKKKKKKDUVVKK..",
    ".KKKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKKK.",
    ".KKVXLLLLLLLLLLLLXXXXXXXXXXXXXXXXXXXXVKK.",
    ".KKVNLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUNNVKK.",
    ".KKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKK.",
    ".KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.",
    "..KKVNNULLLLUUUUUUUUUUUUUUUUUUUUNNNVVKK..",
    "..KKVNNULLLLUUUUUUUUUUUUUUUUUUUUNNNVVKK..",
    "..KKVNNULLVLUUUVUUUUVUUUUVUUUUVUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNUUUVNUUUVNUUUVNUUUVNUNNNVVKK..",
    "..KKVNNULVNNUUVNNUUVNNUUVNNUUVNNNNNVVKK..",
    "..KKVNNULVNNUUVNNUUVNNUUVNNUUVNNNNNVVKK..",
    "..KKVNNNULVUUUUVUUUUVUUUUVUUUUVNNNNVVKK..",
    "..KKVVNNNUUUUUUUUUUUUUUUUUUUUUNNNNVVVKK..",
    "..KKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVKK..",
    "..KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK..",
    "...KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK...",
    "....KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK....",
    ".....KKKVVVVVVVVVVVVVVVVVVVVVVVVVKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const flap = { x: -12, y: -14, rows: [
    "..KKKKKKKKKKKKKKKKKKKKK..",
    ".KDBBBBBBBBBBBBBBBBBBBDK.",
    "KDCACCCCCCCCAAAAAAAAAAADK",
    "KDSACCCCCCCAAAAAAAAAASBDK",
    "KDSAAAAAACAAAAAAAAAAASBDK",
    "KDSAAAAACAAAAAAAAAAAASBDK",
    "KDSSSSSSSSSSSSSSSSSSSSBDK",
    "KDSSSSSSSSSSSSSSSSSSSSBDK",
    "KDBSSSSSSSSSSSSSSSSSSBBDK",
    "KDDBBBBBBBBBBBBBBBBBBBDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const pins = { x: -16, y: -14, rows: [
    ".BBB.........................BBB.",
    "CWWA........................CWWA.",
    "DAAAD.......................DAAAD",
    ".AAA.........................AAA.",
    "..D...........................D.."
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
    const t = frame % 44;
    const push = pulse(t, 3, 13, 19, 28);
    const rebound = pulse(t, 28, 32, 33, 40);
    paint(shell);
    stretch(flap, 0, -13, 1 - .07 * push, 1 - .73 * push - .16 * rebound);
    paint(pins);
    return canvas;
  };
})();
return streetbin_16bit;
},
function(){
const towercrane_16bit = (() => {
  // タワークレーン　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", H: "#883b20", J: "#ad531d",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76",
    a: "#1b2b61", c: "#198be8", d: "#55cdff"
  };

  const structure = { x: -25, y: -26, rows: [
    ".................KKK...............................",
    "................KEEEK..............................",
    "...............KYYYRK..............................",
    "...............KMRRRMK.............................",
    "................KRRRDKK............................",
    "................KYMHSSDKKK.........................",
    "..............KKDYGHDDSSSDKKK......................",
    ".............KDDDYGHKKDDDSSDDKK....................",
    "............KDDDDYGHK.KKKDDSSSDKKK.................",
    "...........KDDDKKYGHK....KKKDDSSDDKKK..............",
    ".KKKKKKKKKKDDDKKKYGHKKKKKKKKKKDDSSSDDKKKKKKKKKKKKK.",
    "KYYYYYYYYYYYYYYYYYGHYYYYYYYYYYYYYYYYYYYYYYYYYYYYGHK",
    "KGGGGGGGGGGGGGGGGYGHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHHHHHHHHHHHHHHHHYGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKKOOODDKOOOKKKOYGHKKOOOKKKOOOKKKOOOKKKOOOSSDOOOK.",
    "...KOODDKKOOK..KOYGHKKOOK..KOOK..KOOK..KOOKKDSOODK.",
    "..KOOODKKOOOKKKOOYGHKOOOK.KOOOK.KOOOK.KOOOJJJOOODK.",
    ".KKOOKKKKOOKYGHOOGGHKOOHKKKOOKKKKOOKKKKOOKKKKOOKKK.",
    "KYYYYYYYYYYYYYYYYHHHYYYYYYYYYYYYYYYYYYYYYYYYYYYYGHK",
    "KGDBBBBBDGGGGGGGGGGGHJJJJJJJHGGGGGGGGGGGGGGGGGGGGHK",
    "KDWWWAAAADHHHHHHHHHHYYaaaaaaGHHHHHHHHHHHHHHHHHHHHHK",
    "KDSAAASSBDKKYGHTTKKHOaWWdcccaHKKKKKKKKKKKKKKKKKKKK.",
    "KDSAAASSBDKKYGHTTTKHOaWWdcccaHK....................",
    "KDSAAASSBDKKYGHKTTTHOadddcccaHK....................",
    "KDBAAASBBDKKYGHKKTTHOaccccccaHK....................",
    "KDDAAABBDDKKYGHK.KTHOaaaaaaaaHK....................",
    ".KDDDDDDDK.KYGHK..KHJOaaaaaaJHK....................",
    "..KKKKKKK..KYGHK..KHHJJJJJJJHHK....................",
    "...........KYGHK...KHHHHHHHHHK.....................",
    "...........KYGHK...KTYGHKKKKK......................",
    "...........KYGHK.KKTTYGHK..........................",
    "...........KYGHKKTTTTYGHK..........................",
    "...........KYGHKTTTTKYGHK..........................",
    "...........KYGHTTTKKKYGHK..........................",
    "...........KYGHTTK..KYGHK..........................",
    "...........KYGHTTK..KYGHK..........................",
    "...........KYGHTTTK.KYGHK..........................",
    "...........KYGHKTTTKKYGHK..........................",
    "...........KYGHKKTTTTYGHK..........................",
    "...........KYGHK.KTTTYGHK..........................",
    "...........KYGHK..KKTYGHK..........................",
    "...........KYGHK....KYGHK..........................",
    "...........KYGHK....KYGHK..........................",
    "...........KYGHK...KTYGHK..........................",
    "...........KYGHK.KKTTYGHK..........................",
    "...........KYGHKKTTTTYGHK..........................",
    "..........KJOOOOOOOOOOOOJK.........................",
    ".........KJYYYYYYYYYYYYYYJK........................",
    ".........KJJOOOOOOOOOOOOJJK........................",
    "..........KJJJJJJJJJJJJJJK.........................",
    "...........KKKKKKKKKKKKKK.........................."
  ] };

  const pulley = { x: -4, y: -10, rows: [
    "..KKKKK..",
    ".KDBBBDK.",
    "KDCCCAADK",
    "KDBSSBBDK",
    "KDDBBBDDK",
    ".KDDDDDK.",
    "..KKKKK.."
  ] };

  const hook = { x: -4, y: -3, rows: [
    "..KKKKK...",
    ".KHJJJHK..",
    "KHYYYGGHK.",
    "KHHJJJHHK.",
    ".KHHHHHK..",
    "..KSSKK...",
    "..KSSK.KK.",
    "..KSSKKAAK",
    "..KSSKKAAK",
    "..KSAAAAAK",
    "...KAAAAAK",
    "....KKKKK."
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
    const t = frame % 52;
    const travel = pulse(t, 2, 18, 27, 47);
    const down = pulse(t, 8, 23, 25, 39);
    const x = 10 + Math.round(10 * travel);
    const y = 5 + Math.round(9 * down);
    const lag = Math.round(1.4 * Math.sin(t * Math.PI / 8) * pulse(t, 2, 12, 42, 51));
    paint(structure);
    stroke(x, -6, x + lag, y, 2, "K");
    stroke(x, -5, x + lag, y, 1, "B");
    paint(pulley, x);
    paint(hook, x + lag, y);
    return canvas;
  };
})();
return towercrane_16bit;
},
function(){
const subwayentrance_16bit = (() => {
  // 地下鉄の入口　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Y: "#fff18b",
    F: "#fff4d0", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  const stairs = { x: -23, y: -23, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK..",
    ".KKKbdddddddddddddddnnnnnnnnnnnnnnnnnnnnnnbKKK.",
    "KKKbddnnnnnnnnnndddddddddddddddddddddddddcbbKKK",
    "KKacddnnnnnnnnnndddddddddddddddddddddddddccbaKK",
    "KKaccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabccccccccccccccccccccccccccccccccccccbbaKKK",
    ".KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.",
    "..KKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKK..",
    "..KKBSSSBBKKKKKKKKKKKKKKKKKKKKKKKKKKKBBSSBBKK..",
    "..KKBSSSBBDDKKKKKKKKKKKKKKKKKKKKKKKDDBBSSBBKK..",
    "..KKBSSSBBDDDKKKKKKKKKKKKKKKKKKKKKDDDBBSSBBKK..",
    "..KKBSSSBBDBBBDKKKKKKKKKKKKKKKKKDBBBDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDKKKKKKKKKKKKKKKDDDDDDBBSSBBKK..",
    "..KKBSSSBBDBBBBBBBBBBBBBBBBBBBBBBBBBDBBSSBBKK..",
    "..KKBSSSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBSSBBKK..",
    "..KKBSSSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBSSBBKK..",
    "..KKBSSSBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBSSBBKK..",
    "..KKBSSSBDSSSSSSSSSSSSSSSSSSSSSSSSSSSDBSSBBKK..",
    "..KKBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSBBKK..",
    "..KKBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSBBKK..",
    "..KKBSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBBKK..",
    "..KKKSSDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDSBKKK..",
    "...KKBBDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBKK...",
    "...KKBDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBKK...",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "...KKDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDKK...",
    "..KKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKK..",
    "..KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKDDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDKK.",
    ".KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK.",
    ".KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const rail = { x: -24, y: -9, rows: [
    ".........KK...",
    "........KCSK..",
    ".......KCSSK..",
    ".......KCSBK..",
    "......KCSSBK..",
    "......KCSBBKK.",
    ".....KCSSBBBBK",
    ".....KCSKBBBBK",
    "....KCSSCBBABK",
    "....KCSKCBBABK",
    "...KCSSCCBBABK",
    "...KCSKCCAAABK",
    "..KCSSCCCAABBK",
    "..KCSKWCAAABBK",
    ".KCSSCWCAABBBK",
    ".KCSBWCAAABBK.",
    "KCSSBWCAAABBK.",
    "KSSBBCAAABBK..",
    ".KKBBCAAABBK..",
    "..KBBAAABBK...",
    ".KCBBAAABBK...",
    ".KCCAAABBBK...",
    "KCCCAAABBK....",
    "KCSSSAABBK....",
    "KBSSSABBK.....",
    "KBSSSABBK.....",
    "KBSSSBBK......",
    "KBSSSBBK......",
    "KBBBBBK.......",
    "KBBBBBK.......",
    ".KKKKK........"
  ] };

  const other = { x: 11, y: -9, rows: [
    "...KK.........",
    "..KSCK........",
    "..KSSCK.......",
    "..KBSCK.......",
    "..KBSSCK......",
    ".KKBBSCK......",
    "KBBBBSSCK.....",
    "KBBBBKSCK.....",
    "KBSBBASSCK....",
    "KBSBBAKSCK....",
    "KBSBBAASSCK...",
    "KBSSSAAKSCK...",
    "KBBSSAAASSCK..",
    "KBBSSSACKSCK..",
    "KBBBSSACASSCK.",
    ".KBBSSSACBSCK.",
    ".KBBSSSACBSSCK",
    "..KBBSSSABBSSK",
    "..KBBSSSABBKK.",
    "...KBBSSSBBK..",
    "...KBBSSSBBAK.",
    "...KBBBSSSAAK.",
    "....KBBSSSAAAK",
    "....KBBSSSSSAK",
    ".....KBBSSSSBK",
    ".....KBBSSSSBK",
    "......KBBSSSBK",
    "......KBBSSSBK",
    ".......KBBBBBK",
    ".......KBBBBBK",
    "........KKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 31, 1, 1);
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
    const t = frame % 52;
    const light = pulse(t, 2, 8, 28, 46);
    paint(stairs);
    span(-11, -12, 23, light > .4 ? "Y" : "S");
    span(-10, -11, 21, light > .6 ? "W" : "B");
    for (let i = 0; i < 5; i++) {
      const stage = pulse(t, 6 + i * 2, 12 + i * 2, 27 + i * 2, 42 + i * 2);
      if (stage > .25) {
        span(-12 - i, i * 4, 25 + i * 2, stage > .7 ? "F" : "C");
        span(-12 - i, i * 4 + 1, 25 + i * 2, "A");
      }
    }
    paint(rail);
    paint(other);
    return canvas;
  };
})();
return subwayentrance_16bit;
},
function(){
const satellitedish_16bit = (() => {
  // パラボラアンテナ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", c: "#148cef",
    d: "#4dcfff"
  };

  const stand = { x: -19, y: -3, rows: [
    "...........KKKKK..............",
    ".........KKKKKKKKKK...........",
    "........KKKKBBBKKKKK..........",
    ".......KKKBBSSSBBDKK..........",
    "......KKKBBSSSSSBBKKK.........",
    "......KKBBSSSDSSSBBKK.........",
    ".....KKKBSSSDDDSSSBKKK........",
    ".....KKBBSSDDDDDSSBBKK........",
    ".....KKBBSSSDDDSSSBBKK........",
    ".....KKBBBSSSDSSSBBBKK........",
    ".....KKKBBBSSSSSBBBKKK........",
    "......KKBBBBSSSBBBBDKK........",
    "......KKKBBBBBBBBBDDKK........",
    ".......KKDBBBBBBBSDDKK........",
    ".......KKDDABBBSSSDDKKK.......",
    ".......KKDSAASSSSSDDDKK.......",
    ".......KKDSAASSSSSSDDKK.......",
    ".......KKDSAASSSSSSDDKK.......",
    "......KKKDSAASSSSSSDDKK.......",
    "...KKKKKDDSAASSSSSSDDKKKKKK...",
    "..KKKKKKDDSAASSSSSSSDDKKKKKK..",
    ".KKKBBBBDDSSSSSSSSSSDDBBBBKKK.",
    "KKKBCCCCDDDDDDDDDDDDDDAAAABKKK",
    "KKDBSSSSDDDDDDDSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const dish = { x: -25, y: -24, rows: [
    "......................................K.......",
    ".......KKKKKKK.......................KDK......",
    "......KKKKKKKKKKK...................KDDcK.....",
    ".....KKCCCCCCCKKKK.................KDDcccKK...",
    "....KKCCCCCCCCCCCKKKK..............KDWcddcDK..",
    "...KKDCCCCSSCCCCCCKKKK......KKKKKKKDccWddccDK.",
    "...KKCCCSSSSAAASCCCCCKKKKKKKSSSSSSDAcddWccccDK",
    "...KKDCCSSSAAAAAACWCCSSSSSSSDDDDDDccAddccccDK.",
    "...KKDCCSSSAAASSSSSSSDDDDDDDDKKKKKDcdAAcccDDK.",
    "..KKSDCCCSSSSSDDDDDDDDCCCCKKK....KSDcccAcDDK..",
    "..KKSDDCSSDDDDDACCCWWWCSCCCKK...KSDDDcccADK...",
    "..KKSADCCCSSAAAAACCCWWWSACCCKK.KSDDKKDcDDK....",
    ".KKDSADDCSSSAAAAACCCCWWWCCCCCKKSDDK.KSDDDK....",
    ".KKSAACCCCSSSAAAAACCCCWWCCCCCSSDDK..KSDDK.....",
    "KKDDSACDCCCSSAAAAAACCCCCCCCCSDDDK...KSDK......",
    ".KKDSAACDDCSSSAAAAAACCCCCCCSDDCCKK.KSDDK......",
    ".KKSSACCCDCCSSSAAAAACCCCCCSDDCCCKK.KSDK.......",
    ".KKDSACCCDCCCSSSAAAAACCCCSDDCCCCCKKKSDK.......",
    ".KKDSAACAADDCCCSSAAAAACCSDDCCCCACCKKSDK.......",
    "..KKDSACCAADDCCSSAAAAAASDDCCCCCCCCCKSDK.......",
    "..KKDSAAAAAADDCSSSAAAASDDCCCCCCCCCCCSDK.......",
    "..KKDSSAAAAAACCCSSSAAADDAACCCCCCCCCSDDK.......",
    "..KKDSSAAAAAADDCCCSSSAAAAAAACCCCCCCSDKK.......",
    "...KKDDSAAAAAADDCCCSSSAAAAAAACCCCCCSDCKK......",
    "...KKDDBSAAAAAADDCCCSSSAAAAAAACCCCCSDCCKK.....",
    "....KKDSSSASAAAADDCCCSSSAAAAAAAACCCSDACKK.....",
    "....KKDDSSSSSASAAADCCCSSSSSAAAAAAAASDCCCKK....",
    ".....KKDDDSSSSSSSSSDCCCCCSSSAAAAAASDDACCKK....",
    "......KKDDBBSSSSSSSSDCDCCCSSSAAAAASDAACCCKK...",
    ".......KKDBBBSSSSSSSSSSDCCCSSSSSAASDAACCCKK...",
    ".......KKDDDBBBBSSSSSSSSDCCCCCSSSSDDAAACKK....",
    "........KKDDDBBBBBBSSSBBBDCDCCCCSSSSSSCCCKK...",
    ".........KKDDDBBBBBBSSSBBBBDDCCCCCCSCCCCCKK...",
    "..........KKDDDDBBBBBSSSBBBBBDCDCCCCCCCCKK....",
    "...........KKDKDDDBBBBSBBBBBBBBDDDCDCCDKK.....",
    "............KKKKDDDBBBBBBBBBBBBBBBBDKKKK......",
    ".............K.KKDDDDBBBBBBBBBBBBBBKKKK.......",
    "................KKKKDDDDBDDBBBBKDKKK..........",
    ".................KKKKKKKKDKDDKKKKKK...........",
    "....................KKKKKKKKKKK.K.............",
    ".........................K.KK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 52;
    const sweep = pulse(t, 2, 16, 20, 41);
    paint(stand);
    tilt(dish, -7, 4, .3 * sweep - .06);
    return canvas;
  };
})();
return satellitedish_16bit;
},
function(){
const elevatordoor_16bit = (() => {
  // エレベーターの扉　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", P: "#ff7f7d", G: "#ffbf24",
    U: "#43b746", L: "#b1ed58", Z: "#008c9a"
  };

  const shaft = { x: -22, y: -25, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBCCCCCCCCCCCCCDDDDDDDDDDAAAAAAAAAAAAAABKKK",
    "KKDSSCCCCCCCCCSSDDDDDZDDDDDDSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSDDDDZZZDDDDDSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSDDDZZZZZDDDDSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSDDZZZZZZZDDDSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSSDDDDDDDDDDSSSSSSSSSSSSSSBDKK",
    "KKDABSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSSSBDKK",
    "KKDABSKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKSSSSBDKK",
    "KKDABSKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKSSASBDKK",
    "KKDABSKKDDDDAAAAAAAAAAAAAAAAAAADDDDKKSSASBDKK",
    "KKDABSKKDDDDAAAAAAAAAAAAAAAAAAADDDDKKSSASBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSASBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSASBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSASBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSASBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSASBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSASBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSDDDDDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSDBBDDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSDGGDDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSDGGDDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSDBBDDKK",
    "KKDABSKKDCCCCCCCCCCCCCCCCCCCCCCCCCDKKSDPPDDKK",
    "KKDABSKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKSDBBDDKK",
    "KKDABSKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKSDDDDDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBSSSSSSSSSSSSSSSSSBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBBBBBBBBBBBBBBBBBBBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDBBBBBBBBBBBBBBBBBBBDDDDKKSSSSBDKK",
    "KKDABSKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKSSSSBDKK",
    "KKDABSKKDSSSSSSSSSSSSSSSSSSSSSSSSSDKKSSSSBDKK",
    "KKDABSKKDSSSSSSSSSSSSSSSSSSSSSSSSSDKKSSSSBDKK",
    "KKDABSKKDSSSSSSSSSSSSSSSSSSSSSSSSSDKKSSSSBDKK",
    "KKDABSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSSBDKK",
    "KKDSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSSBDKK",
    "KKDBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBDKK",
    "KKKDBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const left = { x: -15, y: -15, rows: [
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAACSSSBD",
    "BCCAAAAACCSSSBD",
    "BCCAAAACCCSSSBD",
    "BCCAAACCCCSSSBD",
    "BCCAACCCCCSSSBD",
    "BCCACCCCCCSSSBD",
    "BCCCCCCCCCSSSBD",
    "BCCCCCCCCASSSBD",
    "BCCCCCCCAASSSBD",
    "BCCCCCCAACCSSBD",
    "BCCCCCAACCCSSBD",
    "BCCCCAACCCSSSBD",
    "BCCCAACCCASSSBD",
    "BCCAACCCAASSSBD",
    "BCCACCCAAASSSBD",
    "BCCCCCAAAASSSBD",
    "BCCCCAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BCCAAAAAAASSSBD",
    "BBBBBBBBBBBBBBD"
  ] };

  const right = { x: 0, y: -15, rows: [
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAACBBSB",
    "BCCAAAAACCBBSB",
    "BCCAAAACCCBBSB",
    "BCCAAACCCCBBSB",
    "BCCAACCCCCBBSB",
    "BCCACCCCCCBBSB",
    "BCCCCCCCCCBBSB",
    "BCCCCCCCCABBSB",
    "BCCCCCCCAABBSB",
    "BCCCCCCAACBBSB",
    "BCCCCCAACCBBSB",
    "BCCCCAACCCBBSB",
    "BCCCAACCCABBSB",
    "BCCAACCCAABBSB",
    "BCCACCCAAABBSB",
    "BCCACCAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BCCAAAAAAABBSB",
    "BBBBBBBBBBBBBB"
  ] };

  const lamp = { x: -4, y: -21, rows: [
    "...U...",
    "..UUU..",
    ".ULLLU.",
    "UULLLUU"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 46;
    const gap = Math.round(12 * pulse(t, 7, 18, 26, 37));
    paint(shaft);
    for (const panel of [left, right]) {
      panel.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = panel.x + i + (panel === left ? -gap : gap);
          if (x > -16 && x < 14) dot(x, panel.y + j, row[i]);
        }
      });
    }
    if (t >= 3 && t < 39) paint(lamp);
    return canvas;
  };
})();
return elevatordoor_16bit;
},
function(){
const rubberboat_16bit = (() => {
  // ゴムボート　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    H: "#883b20", J: "#ad531d", O: "#ed5512", T: "#ff8120",
    G: "#ffbb41", I: "#ffe1ab"
  };

  const motor = { x: -27, y: -18, rows: [
    "....KKKKKKKKKK....",
    "...KKKKKKKKKKKK...",
    "..KKKBBBBBBBBKKK..",
    ".KKKBWWWWWAAABKKK.",
    "KKKBSSSSSSSSSBBKKK",
    "KKDSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSBDKK",
    "KKDDDDDDDDDDDDDDKK",
    "KKDDDDDRRRRRRRDDKK",
    "KKKDDDDDDDDDDDDKKK",
    ".KKDDBBBBBBBBDKKK.",
    ".KKDSDDDDDDDDDKK..",
    ".KKDSSSSSSSSBDKK..",
    ".KKDSSSSSSSSBDKK..",
    ".KKDSSSSSSSSBDKK..",
    ".KKBBBBSSSSSBDKK..",
    ".KKBBBBSSSSSBDKK..",
    ".KKBBBBSSSSSBDKK..",
    ".KKBBBBSSSSSBDKK..",
    ".KKBBBBSSSSSBDKK..",
    ".KKBBBBSSSSSBDKK..",
    ".KKBBBBSSSSBBDKK..",
    ".KKBBBBBBBBBDKKK..",
    ".KKBBBBDDDDDKKK...",
    ".KKBBBBKKKKKKK....",
    ".KKKKKKKKKKKK.....",
    "..KKKKKK.........."
  ] };

  const craft = { x: -23, y: -13, rows: [
    "....................................KKKKKK........",
    "............................KKKKKKKKKKKKKKK.......",
    "....................KKKKKKKKKKKKKKKKKJJJJKKKK.....",
    ".........KKKKKKKKKKKKKKKKKKKKJJJTTTTTTTJJJKKKK....",
    ".......KKKKKKKKKKKKKKJJJTTTTTTTTTGGGGGGTTTTJKKK...",
    "......KKKKHHHJJTTTTTTTTTTGGGGGGGGGGGGGGGGTTTJKKK..",
    ".....KKKJJTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGGTTJKKK.",
    "....KKKJTTTGGGGGGGGGGGGGGGGGGGGGGHHHHHGGGGGGTTJKK.",
    "...KKKTTTGGGGGGGGGGGGGGGGHHDDCAAAAHHHHHHGWWWWTTKKK",
    "..KKKJJGGGGGGGGGGHDDHHHHHHHHDCAAAAHHHHHHHWWWWTTOKK",
    "..KKJJJGGGGGHHHDDDAADHHHHHHHDDCAAAAHHHHHIIITTTTOKK",
    "..KKJJJJGGGHHDDACCAAADHHHHHHHDCAAAABBHHIIITTTTOOKK",
    "..KKJJJJGHHHHHDACCCAADHHHHBBBDACAAADHHHIITTTTTOTKK",
    "..KKJJJJHHHHHHDDACCCAADBBBBBBBDCAAADHHBBBTTTTOOJKK",
    "..KKJJJHHHHHBBBDAACCCADDBBBBBBDAAAAADCWWATTTOOOKKK",
    ".KKKJGIIIIIIIIIIIIIIIIIIIIIIIIGGTTAAIDAAADTOOOOKK.",
    ".KKJGGIIICCCCCIIIIIIIIIIIIIIIIGGGTTOIIAAATOOOOJKK.",
    ".KKGGBBBGGGGGGGGGGGGGGBBBGGGGGGGGGOTDDDDTTOOOOKKK.",
    ".KKTCWWAGGGGGGGGGGGGGCWWAGGGGGGGGTTDDDDTTOOOOKKK..",
    "KKKTDAAADGGGGGGGGGGGGDAAADGGGGGGTTDDDTTTOOOOKKK...",
    "KKOOTAAADBBDTTTTTTTTDDAAADDDDDTTDDDDTTTOOOOKKK....",
    "KKOOOTDTDDDBBBDTTDDDDDDDTDDDDDDDDDDTTTOOOOKKK.....",
    "KKKOOOTTTTTDDDBBDDDDDTTTTTTTTDDDDOOOOOOOJKKK......",
    ".KKKOOOOOOOOOODDDDOOOOOOOOOOOOOOOOOOOOOJKKK.......",
    "..KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJKKK........",
    "...KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJKKK.........",
    "....KKKKKKJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK..........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 37, 1, 1);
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
    const t = frame % 44;
    const wave = Math.sin(t * Math.PI / 22);
    const angle = -.1 * wave;
    tilt(motor, 0, 3, angle, 0, t % 4 < 2 ? 0 : -1);
    tilt(craft, 0, 3, angle);
    return canvas;
  };
})();
return rubberboat_16bit;
},
function(){
const rollercoaster_16bit = (() => {
  // ジェットコースター　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#883b20",
    J: "#ad531d", O: "#d97a12", G: "#ffc523", Y: "#ffed76",
    I: "#ffe1ab", a: "#1b2b61", b: "#1a54b2", c: "#198be8"
  };

  const body = { x: -24, y: -23, rows: [
    ".....KKKKK............KKKKK.......................",
    "....KKKKKKK..........KKKKKKK......................",
    "...KKKaaaKKK........KKKaaaKKK.....................",
    "..KKKaCCCaKKK......KKKaCCCaKKK....................",
    "..KKDBBBBaDKK......KKDBBBBaDKK....................",
    "..KKDBBBBaDKK......KKDBBBBaDKK....................",
    "..KKDBBbbbbKK......KKDBBbbbbKK....................",
    "..KKDBBbbbbKK......KKDBBbbbbKK....................",
    "..KKDBBbccbKK......KKDBBbccbKK....................",
    "..KKDBBbccbKK......KKDBBbccbKK....................",
    "..KKDBBbccbKK......KKDBBbccbKK....................",
    "..KKDBBbccbKK......KKDBBbccbKK....................",
    "..KKDBBbccbKK......KKDBBbccbKK....................",
    ".KKKDBBbccbKKKKKKKKKKDBBbccbKKKKKKKKKKKK..........",
    "KKKKDBBbccbKKKKKKKKKKDBBbccbKKKKKKKKKKKKKK........",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK......",
    "KKMRPWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPRRRRMKKKK.....",
    "KKMRPWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPRRRRRMMKKK....",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPMMKKK...",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPMMKKK..",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRGPPPMMKKK.",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRGGGRPPPMMKKK",
    "KKMRGIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGGGGRRPPPMMKK",
    "KKMRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRRRRPPRMKK",
    "KKMRRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRRRRRREMKK",
    "KKMERGGGGGGGGGGGGGGGGGGRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKK",
    "KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMKK",
    "KKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKK",
    "KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK",
    ".KKKMMEEEEKKKEEEEEEEEEEEEEEEEEEEEEKKKEEEEEEMMMMKK.",
    "..KKDMMMMKSSSKMMMMMMMMMMMMMMMMMMMKSSSKMMMMMMMMKKK.",
    "..KKDSKKKAWWSSKKKMMMMMMMMMMMMMKKKAWWSSKKKMMMMKKK..",
    "..KKDBKKDAWWSSDKKSSSSSSSSSSSSSKKDAWWSSDKKBBDKKK...",
    "..KKKDKKDAAASSDKKBBBBBBBBBBBBBKKDAAASSDKKBDKKK....",
    "...KKKKKDDSSSDDKKDDDDDDDDDDDDDKKDDSSSDDKKDKKK.....",
    "....KKKKKDKKKDKKKKKKKKKKKKKKKKKKKDKKKDKKKKKK......",
    ".....KKKKKSSSKKKKKKKKKKKKKKKKKKKKKSSSKKKKKK.......",
    "......KKKAWWSSKKK.............KKKAWWSSKKK.........",
    "......KKDAWWSSDKK.............KKDAWWSSDKK.........",
    ".......KDAAASSDK...............KDAAASSDK..........",
    ".......KDDSSSDDK...............KDDSSSDDK..........",
    "........KDDDDDK.................KDDDDDK...........",
    ".........KDDDK...................KDDDK............",
    "..........KKK.....................KKK............."
  ] };

  const bar = { x: -4, y: -15, rows: [
    ".....KKKKKKKK..",
    "...KKHJJJJJJHK.",
    "..KHHYYYYGGGGHK",
    ".KHGHJOOOOOJJHK",
    ".KHGHHJJJJJJHHK",
    ".KHYGHHHHHHHHHK",
    ".KHYGGHHKKKKKK.",
    ".KHYGGHHK......",
    ".KHYGGHHK......",
    ".KHYGGHHK......",
    ".KHYGGHHK......",
    ".KHYGGHHK......",
    ".KHYGGHHK......",
    ".KHSSSHHK......",
    ".KAWWSSHK......",
    "KDAWWSSDK......",
    "KDAAASSDK......",
    "KDDSSSDDK......",
    ".KDDDDDK.......",
    "..KDDDK........",
    "...KKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 33, 1, 1);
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
    const t = frame % 52;
    const lock = pulse(t, 1, 9, 37, 49);
    const dip = pulse(t, 10, 21, 24, 38);
    const angle = .18 * dip;
    tilt(body, 0, 3, angle);
    for (const x of [-13, 4]) {
      const dx = Math.round(x * Math.cos(angle) - x);
      const dy = Math.round(x * Math.sin(angle));
      tilt(bar, 0, 1, angle + .75 * lock - .22, x + dx, dy);
    }
    return canvas;
  };
})();
return rollercoaster_16bit;
}
]);
