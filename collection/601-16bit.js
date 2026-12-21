window.pixelBatch("601-16bit",[
function(){
const pitcher_16bit = (() => {
  // マウンドの投手　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce", s: "#f39964",
    t: "#ffdab3"
  };

  const groundleg = { x: 9, y: 34, rows: [
    "....KKKKKKKK.....",
    "...KSSSSSSSSK....",
    "..KSWWWWWWWWSK...",
    ".KBAAAAAAAAASBK..",
    ".KBAAAAAAAAASBK..",
    ".KBAAAAAAAAASBK..",
    ".KBAAAAAAAAASBK..",
    ".KBAAAAAAAAASBK..",
    ".KBSAAAAAAASSBK..",
    "..KBSSSSSSSSBK...",
    "...KMEEEEEMBK....",
    "..KMERRRREEMK....",
    "..KMRRRRRREMK....",
    "..KMERRRREEMKK...",
    "..KDDDDDDDDDDDK..",
    ".KDBBBBBBBBBBDDK.",
    "KKDBBBBBBBBBBDDKK",
    ".KKCCCCCCCCCCCCK.",
    "..KKKKKKKKKKKKK..",
    "...KKKKKKKKKKK..."
  ] };

  const stride = { x: 21, y: 35, rows: [
    "...KKKKKKKK.......",
    "..KSSSSSSSSK......",
    ".KSCCCCCCCCSK.....",
    "KBARRAAAAAASBK....",
    "KBARRAAAAAASBK....",
    "KBARRAAAAAASBK....",
    "KBARRAAAAAASBK....",
    "KBSRRAAAAASSBK....",
    ".KBRRSSSSSSBK.....",
    "..KRMEEEEMBK......",
    "..KMERRREEMK......",
    "..KMRRRRREMK......",
    "..KMERRREEMKKKK...",
    "..KMDDDDDDDDDDDK..",
    "..KDBBBBWWWBBBDDK.",
    ".KKDBBBBBBBBBBDDKK",
    "..KCCCCCCCCCCCCCK.",
    "...KKKKKKKKKKKKK..",
    "....KKKKKKKKKKK..."
  ] };

  const player = { x: 1, y: -2, rows: [
    "..............KKKKKKK......................",
    "...........KKKKKKKKKKKKKK..................",
    ".........KKKKKKEEEEEKKKKKKK................",
    ".......KKKKKBBMPPPRRMABBKKKKK..............",
    ".....KKKKKBBBAWWMMMWWWWWBBKKKKK............",
    "....KKKKBAAAWWWWSWWWWWWWWWBBKKKK...........",
    "...KKKBBAAWWWWWSWWWWWWWRRRWABBKKK..........",
    "..KKKBBAWWWWWWSWWWWWWWRRRRRWWABKK..........",
    "..KKBBAWWWWWWSWWWWWWWRRRWRRRWWBKKK.........",
    ".KKKBAAWWWWWWSWWWWWWWRRWWWRRWWWBKK.........",
    "KKKBAAAWWWWWWSWWWWWWWRRRWRRRWWWBKKKKKK.....",
    "KKBAAAAWWWWWWSWWWWWWWWRRRRRWWWWWBKKKKKKK...",
    "KKBAAAWWWWWWSWWWWWWWWWWRRRMMMMMMMMMMMKKKKK.",
    "KKBAAAWWWWWWSWWMMMRRRRRRRRRRRRRRRRRRRRMKKKK",
    "KKBAAAWWWWWASAMRRRRPPPPPPPPPPPPRRRRRRRRRMKK",
    "KKBAAAAAAAAAMRRRRRRPPPPPPPPPPPPRRRRRRRRMMKK",
    "KKBAAABBBBBMMMMMRRRRRRRRRRRRRRRRRRRRRMMMMKK",
    "KKBBBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMMKKKK",
    "KKBBBBBBBBBBjtttKKKKKttttMMMMMMMMMMMKKKKKK.",
    "KKDHHHttjjjjjttKKWKKKtttttttKWWKttKKKKKK...",
    "KKKHHttttjjjjttKKWWKttttttttKWWKttKKK......",
    ".KKHtttstjjjjttKKKKKttttttttKKKKttKK.......",
    ".KKtttsssjjjjttKKKKKttttttttKHHKtKKK.......",
    ".KKttssssjjjtttKHHHKtttttttttKKttKK........",
    ".KKtttsssjjjttttKKKttttttttttttttKK........",
    ".KKKtttsttjjtPPPPtttttttttttttPPPKK........",
    "..KKKtttttsstPPPPtttttHHHHtttttKKKK........",
    "...KKKtttDHssstttttttttttttttsKKKK.........",
    "....KKKKKDDDDsstttttttttttttSSKKK..........",
    ".....KKKKSADDDssssstttttsssWASSKKK.........",
    "......KKBAAAAAADDDsssssWWWWWWWSBKK.........",
    "......KKBAAAAAAWWWAAAAAWWWWWWWSBKK.........",
    "......KKBAAAAAAWWWWAAAMWWWWWWWSBKK.........",
    "......KKBAAAAAAWWWWWAWMWWWWWWWSBKK.........",
    "......KKBSAAAAAWWWWWWWMWWWWWWWSBKK.........",
    "......KKKBSAAAAWWWWWWWMWWWWWWSBKKK.........",
    ".......KKKBSAAAWWWWWWWMWWWWWWBKKK..........",
    "........KKKBSAAWWWWWWWMWWWWWWKKK...........",
    "........KKKKKKKKKKKGGGGGKKKKKKKK...........",
    "........KKKKKKKKKKKGDDDGKKKKKKKK...........",
    "........KKKKKKKKKKKGGGGGKKKKKKKK...........",
    "........KKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const mitt = { x: 24, y: 20, rows: [
    "...............KK.......",
    "..............KJJK......",
    "...........KKKJTTJKKK...",
    "..........KJJHOOOJHJJK..",
    ".....KKKKKJTTHOOOJJTTJK.",
    "...KKSSSSHOOOHOOOHOOOJHK",
    "..KAAAAAOOOOHIHHHIHHHHHK",
    ".KACCCCTTTOOHIHHHIHHHHHK",
    "KACCCCTTTTTOOOOOOOOJOJHK",
    "KAACCHOTTTOOOHOOOOOOJJHK",
    "KAAAAHOOOOOOOHOOOOOOOJHK",
    "KBAAAHHOOOOOHHOOOOOOOJHK",
    ".KBAAAHHOOOHHOOOOOOOOJHK",
    ".KBBBSSHHHHHOOOOOOOOJHHK",
    "..KBBBBBHHHOOOOOOOOJHHK.",
    "...KKKBBBKHHHJJJJJHHHK..",
    "......KKK.KHHHHHHHHHK...",
    "...........KKHHHHHKK....",
    ".............KKKKK......"
  ] };

  const hand = { x: -5, y: 20, rows: [
    "....KKK....",
    "...KtttK...",
    "..KFFFttK..",
    ".KFFFFFttK.",
    "KHtFFFtttHK",
    "KHtttttttHK",
    "KHHtttttHHK",
    ".KHHtttHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  const ball = { x: -5, y: 16, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCEWCRRAK.",
    "KBEEECAAABK",
    "KBAEAAAEEBK",
    "KBBARRAEEBK",
    ".KBBAAABBK.",
    "..KBBBBBK..",
    "...KBBBK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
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
    const windup = pulse(t, 4, 13, 17, 24);
    const pitch = pulse(t, 17, 24, 32, 47);
    const dx = Math.round(5 * pitch - 2 * windup);
    const dy = Math.round(2 * pitch - windup);
    paint(groundleg);
    tilt(stride, 26, 39, -.79 * windup, Math.round(7 * pitch), -Math.round(8 * windup));
    paint(player, dx, dy);
    paint(mitt, dx - Math.round(12 * pitch + 7 * windup), dy + Math.round(4 * pitch - 2 * windup));
    const cock = pulse(t, 3, 13, 19, 23);
    const cast = pulse(t, 18, 23, 26, 44);
    const x = Math.round(6 - 5 * cock + 32 * cast), y = Math.round(34 - 14 * cock - 9 * cast + 3 * pitch);
    stroke(14 + dx, 29 + dy, x, y, 8, "K");
    stroke(14 + dx, 29 + dy, x, y, 6, "E");
    stroke(14 + dx, 28 + dy, x, y - 1, 3, "R");
    disk(14 + dx, 29 + dy, 5, "S");
    disk(15 + dx, 28 + dy, 4, "W");
    paint(hand, x, y - 25);
    if (t < 23 || t >= 47) paint(ball, x + 1, y - 25);
    else if (t < 27) paint(ball, 41 + 3 * (t - 23), 3 - (t - 23));
    return canvas;
  };
})();
return pitcher_16bit;
},
function(){
const puffcastle_16bit = (() => {
  // 雲上のくじら城　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", p: "#ff90b5"
  };

  const tail = { x: -1, y: 14, rows: [
    "...................K.....",
    ".................KKSK....",
    "...............KKSSSK....",
    ".............KKSSSCSK....",
    "............KSSSCCCSK....",
    "............KSCCCCSSK....",
    ".KKKKKKK...KSSCCCCSK.....",
    "KSSSSWWWK..KSCCCCCSK.....",
    ".KCCWWWWWKKKSCCCCSSK.....",
    ".KSWWWWWWWSSSCCCCSSK.....",
    "..KSWWWWWCCSSCCCSSK......",
    "..KSCWWWCCCCCCCCSK.......",
    "...KSCCCCCCCCCCSK........",
    "...KSSSCCCCCCCSK.........",
    "....KKSSSCCCCCSSK........",
    "......KKSSCCCCSSKKKK.....",
    "........KSCCCCSSSSSSKKKK.",
    "........KSSCCCCSSSSSSSSSK",
    ".........KSCCCCSSSSSSSSK.",
    ".........KSCCCCSSSSSSKK..",
    ".........KSSSCCSSSSKK....",
    "..........KKKKKKKKK......"
  ] };

  const city = { x: 13, y: -3, rows: [
    "..............KKK...............",
    ".............KOOOK..............",
    "............KYYYGK..............",
    "............KHGGGHK.............",
    ".............KGGGaK.............",
    "............KabHbaK.............",
    ".......K...KabdndbaK............",
    "......KaK..KabnddbbaK..K........",
    ".....KacaKKabdndddbbaKKaK.......",
    ".....KcddKabbnddddbbaKKcaK......",
    "....KacddaabdnddddbbbaaddK......",
    "....KcdddabbnddddddbbbaddaK.....",
    "...KacddaabddddddddbbbaadcaK....",
    "..KacdddabbbbbbbbbbbbbbacccaK...",
    "..KacddaaaaaaaaaaaaaaaaaacccK...",
    ".KacdddcccBAAAAAAAAASBdcccccaK..",
    ".KaaddaaaaBAAAAAAAAASBdccccccaK.",
    "KaaaaaaaaaBAAAAQAAAASBaaaaaaaaK.",
    ".KKBAAAAAABAAAQJQAAASBaaaaaaaaaK",
    "..KBAAAAAABAAQYJYQAASBAAAASBKKK.",
    "..KBAAQQQABAAQYJYQAASBAAAASBK...",
    "..KBAAQQQABAAQYJYQAASBAQQQSBK...",
    "..KBAAQQQABAAQYJYQAASBAQQQSBK...",
    "..KBAAQQQABAAAYJYAAASBAQQQSBK...",
    "..KBAAQQQABAAAAQAAAASBAQQQSBK...",
    "..KBAAAAAABAAAAAAAAASBAQQQSBK...",
    "..KBAAAAAABAAAAAAAAASBAAAASBK...",
    "..KBAAAAAABAAAAAAAAASBAAAASBK...",
    "..KBAAAAAABAAAAAAAAASBAAAASBK...",
    "..KBSAAAAABSAAAAAAASSBAAASSBK...",
    "...KBSSSSSSBSSSSSSSSBBSSSSBBK...",
    "....KBBBBBBKBBBBBBBBKBBBBBBK....",
    ".....KKKKKK.KKKKKKKK.KKKKKK....."
  ] };

  const whale = { x: 9, y: 16, rows: [
    ".....................KKKKKKK...................",
    "..................KKKKKKKKKKKKK................",
    ".................KKKKKAAAAAKKKKKKKKKKK.........",
    "..........KKKKKKKKKAAAAAAAAAAAKKKKKKKKKK.......",
    ".......KKKKKKKKKKKAWWWWWAAAAAAAKAAAAAKKKKK.....",
    "......KKKKKAAAAAWWWWWWWWWWWAAAAAAAAAAAAKKKK....",
    ".....KKKAAAAAAWWWWWWWWWWWWWWWAWWWWWAAAAAAKKK...",
    "....KKKAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAKK...",
    "...KKKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAKKK..",
    "...KKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAKK..",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAKKK.",
    "..KKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAKK.",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAKK.",
    ".KKSWWWWWWWWWWWWWWWWWCCCCWWWWWWKKKKWWWWWWWAAKK.",
    "KKKSWWWWWWWWWWWWWCCCCCCCCCCCCCKKKWWKWWWWWWWAKK.",
    "KKSSCWWWWWWWWCCCCCCCCCCCCCCCCCKKKWWKWWWWWWWAKK.",
    "KKSCCWWWWCCCCCCCCCCCCCCCCCCCCCKKKKKKWWWWWWWWKKK",
    "KKSCCCWCCCCCCCCCCCCCCCCCCCCCCCKKKKKKCWWWWWWWBKK",
    "KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCKZZZZKCCWWWWWWBKK",
    "KKBSCCCCCCCCCCCCCCCCCCCCCCCpppCKKKKCCCWWWWWDBKK",
    "KKKBCCCCCCCCCCCCCCCCCCCCCpppppppCCCCCDDWWDDBKKK",
    ".KKBBCCCCCCCCCCCCCCCCCCCCWWpppCCCCCCCWWDDWBBKK.",
    ".KKBBBCCCCCCCCCCCCCCCWWWWWWWWWWWSWWWWWWWWWBBKK.",
    ".KKKBBBCCCCCCCCCCCWWWWWWWWWSWWWWSWWWWWWWWBBKKK.",
    "..KKKBBBBCCCCCCCCCCWWWWWWWWSWWWWWSWWWWWWBBKKK..",
    "...KKKBBBBBCCCCCCCCCWWWWWWWWSWWWWSWWWWWBBKKK...",
    "....KKKBBBBBBBCCCCCCWWWWWWWWSWWWWSWWWBBBKKK....",
    ".....KKKKBBBBBBBBBBCCWWWWWWWSWWWWWWBBBKKKK.....",
    "......KKKKKBBBBBBBBBBBWWWWWWBBBBBBBBKKKKK......",
    "........KKKKKKBBBBBBBBBBBBBBBBBBBKKKKKK........",
    "..........KKKKKKKKKBBBBBBBBBKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKK.............",
    "..................KKKKKKKKKKK.................."
  ] };

  const fin = { x: 17, y: 35, rows: [
    ".......KKKKKKKK.",
    "......KSSSWWWSSK",
    "......KWWWCCSSSK",
    ".....KWWWWCCSSK.",
    ".....KWWWCCCSSK.",
    "....KWWWWCCSSK..",
    "....KWWWWWSSSK..",
    "...KWWWWWSSSK...",
    "..KSWWWSSSSK....",
    ".KSWWSSSSKK.....",
    "KSSSSSSKK.......",
    ".KKKKKK........."
  ] };

  const jet = { x: 38, y: 6, rows: [
    "..............Q.....",
    "...Q........QQnQ....",
    "..QnQQQ....QZnnnQ...",
    ".QnnnZZQ..QZnnnnnQ..",
    "QnnnnnZZQ.QZZnnnZZQ.",
    ".QnnnZZZZQZZZZnZZZQ.",
    "QZZnQZZZZZZZZZQZZZZQ",
    "QZQQ.QZZZXXZZQ.QQZZQ",
    ".Q...QZZZzXZQ....QQ.",
    "......QZZzXZQ.......",
    "......QZZzXZQ.......",
    "......QZZzXQ........",
    "......QZzXXQ........",
    "......QZzXZQ........",
    ".....QZZzXZQ........",
    ".....QZZzXQ.........",
    ".....QZZXXQ.........",
    ".....QZZZZQ.........",
    "......QQQQ.........."
  ] };

  const crown = { x: 38, y: -1, rows: [
    ".........K.........",
    "........KYK........",
    ".K.....KYYYK.....K.",
    "KJKK...KGYGK...KKJK",
    "KJGJKKKJGGGJKKKJGJK",
    ".KGGJJKGEEEGKJJGGJK",
    ".KJGGGJPPPRGJGGGJK.",
    ".KJGGGGMRRRMGGGGJK.",
    ".KJJGGGGRRRGGGGJJK.",
    "..KJYYYYYMYYYYGJJK.",
    "..KJJJJJJJJJJJJJK..",
    "..KJJJJJJJJJJJJJK..",
    "...KKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const bob = Math.round(1.4 * Math.sin(phase));
    const spout = pulse(t, 6, 18, 36, 50);
    const lift = Math.round(11 * spout);
    tilt(tail, 17, 33, .32 * Math.sin(phase * 2), 0, bob);
    paint(city, 0, bob);
    paint(whale, 0, bob);
    tilt(fin, 28, 37, -.22 * Math.sin(phase * 2 + .5), 0, bob);
    if (spout > 0) stretch(jet, 46, 23, 1, spout, 0, bob);
    paint(crown, 0, bob + 12 - lift - Math.round(3 * pulse(t, 17, 20, 22, 27)));
    if (t > 18 && t < 39) {
      const y = 12 + Math.round((t - 19) * .56) + bob;
      disk(54, y, 2, "c");
      disk(54, y - 1, 1, "n");
      if (t < 26) shine(45, 3 + bob, 2);
    }
    return canvas;
  };
})();
return puffcastle_16bit;
},
function(){
const alligator_16bit = (() => {
  // 大あくびのワニ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    T: "#ea9647", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", p: "#ff90b5"
  };

  const gator = { x: -2, y: 10, rows: [
    "..........................KKK...............",
    ".........................KKKKK..............",
    "..................KKK...KKKVKKK.............",
    ".................KKKKK..KKVVVKK.............",
    ".................KKVKKKKKKVVVKKK............",
    "................KKKVVKKKKVVNVVKK............",
    "................KKVVVVKKVVNNVVKKK...........",
    ".KKK............KKVNVVVKVVNNNVVKK...........",
    "KKKKK......KKK.KKKVNNVVVVNUNNVVKKK..........",
    "KKUKKK....KKKKKKKVNNNNVVUUUUUNVVKKK.........",
    "KKUUKKK..KKKVKKKKVNNNNNUUUUUUUUVVKKK........",
    "KKUUUKKK.KKVVVVKVNNNNUUUUUUUNUUUUVKKKK......",
    "KKULUUKKKKKVNVVVVNNUUUUNUUUUUUUUNUUKKKK.....",
    "KKKULLKKKKNNNNVVNUUUUUNNNUUUUUUUUUNUUKK.....",
    ".KKULLLVNNNNNNNVUUUUUNNNNNUUUUUUUUUNUKK.....",
    ".KKUULLLLUNNNNUUNNNNNUNNNUUUUUUUUUUUNKKK....",
    ".KKUUULLLLLLUULLLLNNNNNNUUUUUUUUUUUUUNKK....",
    ".KKKUULLLLLLLLLLLLLNUUNNUUUUUUUUUUUUUNKKK...",
    "..KKKUULLLLLULLLLLLLUUUNNUUUUUUUUUUUUNNKK...",
    "...KKUUUULLUULLLLLLLUUUUNUUUUUYYYYYUNNNKKK..",
    "...KKKUUUUUUUULLLLLUUUUUNVYYYYYYYYYYYYYKKKK.",
    "....KKKUUUUUUUUUUUUUUUUUNVYYYYYYUUUUUNYYYKK.",
    ".....KKKKUUVUUUUUUUUUUUNNVYYTYULLLLLUUUNYKKK",
    "......KKKKKUVUUUUUUUUUUUNYYYTULLLLLLLUUUNYKK",
    "........KKKKVVUUULLLLLUUUNNYTUULLLLLUUFUNVKK",
    "..........KKKVVULLLLLFLUFUNYTUUUUUUFUFFFNVKK",
    "...........KKKVVULLLFFFFFFNVTVUUUUFFFFFFVVKK",
    "............KKKKVUUUFFFFFFVNNKVVUUFFFFFFVKKK",
    ".............KKKKVVVFFFFFFKKKKKVVVFFFVFVKKK.",
    "...............KKKKVVFVVFKKKKKKKKKVFVKKKKK..",
    "................KKKKKKKKKKK...KKKKKKKKKKK...",
    "..................KKKKKKKK.......KKKKK......"
  ] };

  const lower = { x: 25, y: 20, rows: [
    ".........K.........K.........",
    "........KWKKKKKKKKKWK....K...",
    "....KKKKKWMMMMMMMMMWKKKKKWKK.",
    ".KKKMMMMMWWMMMppppWWpMMMWWNNK",
    "KNMMMMMMWWWpppppppWWWpppWWWNK",
    "KMMMMMMMWWWWpppppWWWWppWWWWMK",
    "KNMMMMMMWWWWpppppWWWWppppMMK.",
    "KNNYMMMMMMMMMMpppppppMMMMYK..",
    "KNNNYYYYYYMMMMMMMMMYYYYYYNK..",
    "KNNNNYYYYYYYYYYYYYYYYYYYNK...",
    ".KNNNNYYYYYYYYYYYYYYYYYNK....",
    "..KKNNNYYYYYYYYYYYYYYNKK.....",
    "....KKNNNNNNNNNNNNNNKK.......",
    "......KKKKKKKKKKKKKK........."
  ] };

  const upper = { x: 20, y: 5, rows: [
    "......KKKKKK.........................",
    ".....KUUUUUNK........................",
    "....KULLLUUUNK....KKK................",
    "...KULLLLLUUUNK.KKNNNKK..............",
    "..KULLLLLLLUUUNKUUUUUNNK.............",
    "..KULLLLLLLUUUNNLLLLUUNNK............",
    ".KUULLLLLLLUUUUNLLLLUUUNNK...........",
    ".KUUULLLLLUUUUUNVLLLLUUNNK...........",
    ".KUUUULLLUUUUUUNVLLLUUUUNK...........",
    ".KVUUUUUUUUUUUNNVLLLUUUUNVK..KKKKK...",
    ".KVUUUUUUUUUUUNNVUUUUUUUNVK.KNNNNNK..",
    ".KVNUUUUUUUUUNNNNNNUUUUNNVKKNNUUVUNK.",
    ".KUVNUUUUUUNNNNUUUUUNNNNNKKKNUUVVVNK.",
    "KUUVVNUNNUUUULLLLLLLLLLLLLNNNUUVVVUNK",
    "KUUUVUUUUUUUUUULLLLLLLLLLLLLUUUVVVUNK",
    "KUUUUVPPPUUUUUUUUULLLLLLLLLLLLUUVUUNK",
    "KVUUPPPPPPPUUUUUUUUUUUUUUUUUUUUUUUUNK",
    "KVUUUUPPPUUUUUUUUUUUUUUUUUUUUUUUUUNK.",
    ".KUUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNK.",
    ".KVUUUUUNNNNNNNWWWWWNNNNNWWWWNNNNNNK.",
    "..KVUUUUUUUUUUUUWWWWKKKKKWWWKKKKKKK..",
    "..KVVVUUUUUUUUUVWWWK.....KWWK........",
    "...KVVVVUUUUUVVVVWWK.....KWK.........",
    "....KKVVVVVVVVVKKWK.......K..........",
    "......KKVVVVVKK..K...................",
    "........KKKKK........................"
  ] };

  const eyes = { x: 27, y: 10, rows: [
    ".KKKK..........",
    "KKKWWK.........",
    "KKKWWK......KK.",
    "KKKKKK.....KWWK",
    "KKKKKK.....KWWK",
    "KKKKKK.....KNNK",
    "KNNNNK......KK.",
    ".KKKK.........."
  ] };

  const lids = { x: 26, y: 14, rows: [
    "VV....VV.........",
    "VVVVVVVV....VVVVV",
    ".VVVVVV.....VVVVV",
    "...VV............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const open = pulse(t, 11, 24, 38, 54);
    const hinge = -.67 * open;
    paint(gator);
    tilt(lower, 29, 25, .13 * open);
    tilt(upper, 28, 24, hinge);
    tilt(t < 6 || t > 54 ? lids : eyes, 28, 24, hinge);
    return canvas;
  };
})();
return alligator_16bit;
},
function(){
const tonfa_16bit = (() => {
  // 雷光のトンファー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", Q: "#0b5263", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const weapon = { x: -2, y: -1, rows: [
    ".........................................K............",
    "........................................KaK...........",
    ".......................................KabaK..........",
    "......................................KabcbaK.........",
    ".....................................KabcddbaK........",
    "....................................KaacdddnbaK.......",
    "...................................KaacdddnccbaK......",
    "..................................KaacdddnccccbaK.....",
    ".................................KaacdddnccccccbaK....",
    ".................................KKaaddnccccccccbaK...",
    "................................KKDGGacccccccccbbbaK..",
    "...............................KKDBGGGacccccccbbbbbaK.",
    "..............................KKDBBAGGGacccccbbbbbbbaK",
    ".............................KKDBBABBGGGacccbbbbbbbaK.",
    "............................KKDBBABBBBGGGacbbbbbbbaK..",
    "...........................KKDBBABBBBBBGGGabbbbbbaK...",
    "..........................KKDBBABBBBBBDDGGGabbbaaK....",
    ".........................KKDBBABBBBBBDDDDGGGabaaK.....",
    "........................KKDBBABBBBBBDDDDDKGGGaaK......",
    ".......................KKDBBABBBBBBDDDDDKKKGGaK.......",
    "......................KKDBBABBBBBBDDDDDKKKDKKK........",
    ".....................KKDBBABBBBBBDDDDDKKKDKK..........",
    "....................KKDBBABBBBBBDDDDDKKKDKK...........",
    "...................KKDBBABBBBBBDDDDDKKKDKK............",
    "..................KKDBBAOOOBBBDDDDDKKKDKK.............",
    ".................KKDBGGGGGGGODDDDDKKKDKK..............",
    "................KKHGGGYYdddGOODDDKKKDKK...............",
    "...............KKDHGGGYWWWddGODDKKKDKK................",
    "..............KKDBHHGGQWWWddQOHKKKDKK.................",
    ".............KKDBBHHGGQWWWddQOHKKDKK..................",
    "............KKDBBABHHGQQdddQQOHKDKK...................",
    "...........KKDBBABBBHGGQQQQQOHKDKK....................",
    "........K.KKDBBABBBBBHHHQQQHHHDKOHK...................",
    ".......KaKGGBBABBBBBBDHHHHHHHDKOOOHK..................",
    "......KabaGGGABBBBBBDDDHHHHGGHGGOHOHK.................",
    ".....KabcbaGGGBBBBBDDDDDHHHGGGHGHOOHHK................",
    "....KabcddbaGGGBBBDDDDDKKHHHGGHHGOOOHHK...............",
    "...KabcdddcbaGGGBDDDDDKKKDHHHHHYYGOHHHHK..............",
    "..KabcdddcnnbaGGGDDDDKKKDKHHHHHYYYHHHOHK..............",
    ".KabcdddcnnncbaGGGDDKKKDKKKHOGGGYHHHOOHHKK............",
    "KabcdddcnnncccbaGGGKKKDKK..KHOGGHHHYGOOOOOKK..........",
    ".KabddcnnncccccbaGGGKDKK...KHHOHHHYGGGGGGGOOK.........",
    "..KabcnnncccccccbaGGGKK.....KHHHHGGYFFFYGGGOOK........",
    "...KabnncccccccbbbaGGK.......KHHOGYYFFFYYGGGOK........",
    "....KabcccccccbbbbbaK.........KHOGGYYYYYGGGGOHK.......",
    ".....KabcccccbbbbbaaaK.........KHGGGGGGGGGGGOHK.......",
    "......KabcccbbbbbaaaK...........KHGGGGGGGGGOOHK.......",
    ".......KabcbbbbbaaaK............KHHGGGGGGGOOHK........",
    "........KabbbbbaaaK..............KHHHOOOOOHHHK........",
    ".........KabbbaaaK................KHHHHHHHHHK.........",
    "..........KabaaaK..................KKKHHHKKK..........",
    "...........KaaaK......................KKK.............",
    "............KaK.......................................",
    ".............K........................................"
  ] };

  const arc = { x: 4, y: 2, rows: [
    "...................................H.",
    ".................................HHGH",
    "...............................HHGGH.",
    "..............................HGGYYH.",
    "............................HHGYYYYH.",
    "..........................HHGGYYYYH..",
    "..............H..........HGGYYYYHH...",
    ".............HGHH......HHGGYYYYH.....",
    ".............HGGGHH..HHGGGYYYHH......",
    ".............HGGGGGHHGGGYYYYH........",
    ".............HGYYYGGGGGYYYYH.........",
    ".............HGYYYYYGYYYYGH..........",
    ".............HGYYYYYYYYYGH...........",
    ".............HGWYGGYYYGGH............",
    ".............HGWYGGGGGGH.............",
    "............HGGWYGHGGGH..............",
    "............HGGWYGHHGH...............",
    "............HGYWYGH.H................",
    "............HGYWGGH..................",
    ".....HHHH...HGYYGGH..................",
    "....HGGGGHHHHGYYGGH..................",
    "....HGGWGGGGGGYYGH...................",
    "....HGGWYYYYGGYYGH...................",
    "...HGGGWYYYYYYYYGH...................",
    "...HGGWYYGGYYYYYGH...................",
    "...HGGWYGHHGGGGGGH...................",
    "...HGYYYGH.HHGGGGH...................",
    "..HGGYYGH....HHGGH...................",
    "..HGGYYH.......HH....................",
    "..HGYYYH.............................",
    "..HGYYH..............................",
    ".HGYYYH..............................",
    ".HGYYH...............................",
    ".HYYYH...............................",
    ".HYYH................................",
    "HGYYH................................",
    "HGHH.................................",
    ".H..................................."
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const spin = pulse(t, 18, 32, 48, 49);
    const angle = spin * Math.PI * 2;
    tilt(weapon, 24, 26, angle);
    if ((t <= 14 || t > 42) && t !== 5 && t !== 11) {
      paint(arc, t % 3 - 1, t % 2);
      shine(37, 6, t % 4 + 1);
      shine(6, 37, 3, "Y");
    } else if (t > 32 && t < 40) shine(23, 27, 3);
    return canvas;
  };
})();
return tonfa_16bit;
},
function(){
const kakuni_16bit = (() => {
  // 豚の角煮　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    N: "#237942", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", t: "#ffdab3"
  };

  const bowl = { x: -1, y: 14, rows: [
    ".....................KKKKKKKKKKKKK.....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKWWWWWWWWWWWKKKKKKKKKKKKK.........",
    "......KKKKKKKKCWWWWWWWjjjjjjjjjjjWWWWWWWCKKKKKKKK......",
    "....KKKKKKCWWWjjjjjjjjjjjjjjjjjjjjjjjjjjjWWWCKKKKKK....",
    "...KKKKCWWjjjjjjjjjjjjHHHHHHHHHHHjjjjjjjjjjjjWWCKKKK...",
    "..KKKCWWjjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjWWCKKK..",
    ".KKKCWjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjWCKKK.",
    "KKKCWWjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjWWCKKK",
    "KKCCWjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjWCCKK",
    "KKCCWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWCCKK",
    "KKCCCWjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjWCCCKK",
    "KKQCCCWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWCCCQKK",
    "KKKQCCCCWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWCCCCQKKK",
    ".KKKQCCCCCCWWWHHHHHHHHHHHHHHHHHHHHHHHHHHHWWWCCCCCCQKKK.",
    "..KKQQQCCCCCCCCWWWWWWWHHHHHHHHHHHWWWWWWWCCCCCCCCQQKKK..",
    "..KKKQQQQQCCCCCCCCCCCCWWWWWWWWWWWCCCCCCCCCCCCQQQQQKK...",
    "...KKQZWQQQQQQCCCCCCCCCCCCCCCCCCCCCCCCCCCQQQQQQZQKKK...",
    "...KKKQZWWXQQQQQQQQQQQCCCCCCCCCCCQQQQQQQQQQQZZWWQKK....",
    "....KKQQZWWWXXXQQQQQQQQQQQQQQQQQQQQQQQQQZZZZWWWQKKK....",
    "....KKKQQZWWWWXXXXXXXXQQQQQQQQQQQXXXXXZZZWWWWWWQKK.....",
    ".....KKKQQXWWWWWWWWWXXXXXXXXXXXXWWWWWWWWWWWWWWQKKK.....",
    "......KKKQZXWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWQKKK......",
    ".......KKKQZXWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWZQKKK.......",
    "........KKKQZZXWWWWWWWWWWWWWWWWWWWWWWWWWWZQQKKK........",
    ".........KKKQQZZXXXWWWWWWWWWWWWWWWWWWWZZZQQKKK.........",
    "..........KKKQQQZZZZZZZZXXXXXXXXZZZZZZZZQQKKK..........",
    "...........KKKKQQQZZZZZZZZZZZZQQQQQQQQQQQKKK...........",
    "............KKKKQQQQQQQQQQQQQQQQQQQQQQQKKKK............",
    "..............KKQZXQQQQQQQQQQQQQQQQZZQKKKK.............",
    "..............KKKQZZZZZZZZZZZZZZZZZZQKKK...............",
    "...............KKKQQQQQQQQQQQQQQQQQQKKK................",
    "................KKKKKKKKKKKKKKKKKKKKKK.................",
    ".................KKKKKKKKKKKKKKKKKKKK.................."
  ] };

  const braise = { x: 3, y: 0, rows: [
    ".............................KK............",
    ".........................KKKKjjKK..........",
    ".....................KKKKjjJJJjjjK.........",
    ".................KKKKjjJJOOOOJJJjjKK.......",
    ".............KKKKjjJJOIIIOOOOOOJJJjjK......",
    "...........KKjjJJOOFFIIIIOOOOOOOOJJJjKK....",
    "..........KjJJOOOFFIIIIOOOOOOOOJJJJJJJjK...",
    "..........KjjJJOOIIIOOOOOOOOJJJJJJJJJJJjK..",
    "..........KjjHHJJOOOOOOOOJJJJJJJJJJJJHHHK..",
    ".........KKjTIHHJJJOOOJJJJJJJJJJJHHHHHTTK..",
    ".......KKjjjTIIIHHJJJJJJJJJJJJHHHHTTTTTTjK.",
    ".....KKjjjJjjIIIIHHJJJJJJJJHHHHTTTTTTTTTjK.",
    "...KKjjJJJJOjIIIIIIHHJJHHHHTTTTTTTTTTTTTjK.",
    ".KKjjJJJJOOOjHIIIIIIIHHTTTTTTTTTTTTTTTHHHK.",
    "KjHJJJJOOOOOjHHHIIIIIITTTTTTTTTTTTHHHHHHHK.",
    "KjHHJJJOOOJJjHHHHTIIIITTTTTTTTTHHHHHOOOHHK.",
    "KjIIHHJJJJJJjHHHHHHTIITTTTTHHHHHHOOOOOOHHjK",
    "KjIIFFFHJJJJjHHHHHHHHTTHHHHHHOOOOOOOOHHHHjK",
    "KjIIFFFFFHJJjHHHHHHHHHHHHHOOOOOOOOHHHHHHHjK",
    "KjIIIIFFFFFHJjHHHHHHHHHHOOOOOOHHHHHHHHHjjjK",
    "KjHHIIIIFFFIHHjjHHHHHHHHOOOHHHHHHHHjjjjjKK.",
    "KjHHHHIIIIIIITTTjHHHHHHHHHHHHHHjjjjjKKKK...",
    "KjHHHHHHIIIIITTTTTjHHHHHHHHjjjjjKKKK.......",
    "KjHHHHHHHHIIITTTTjjjjHHjjjjjKKKK...........",
    ".KjjHHHHHHHHITTjjjjjjjjjjjjK...............",
    "..KKjjHHHHHHHHjjjjjjjjjjjKK................",
    "....KKjjHHHHHHjjjjjjjjjKK..................",
    "......KKjjHHHHjjjjjjKKK....................",
    "........KKjjHHjjjKKK.......................",
    "..........KKjjjKK..........................",
    "............KKK............................"
  ] };

  const front = { x: 3, y: 13, rows: [
    "..............................KKK............",
    "............................KKjjjKKK.........",
    "........K................KKKjjOOOjjjKKK......",
    ".......KGK............KKKjjOOOJJJOOOOjjKKK...",
    ".....KKGGK..........KKjjOOIIIJJJttttJOOOOjKK.",
    "...KKOGGGOKK.....KKKjOIIIIIIIJJJJJJJJJJOOOOjK",
    "..KGGGGGGGOOK..KKjOOIIIIIIIJJJJJJJJJJOOOOHHjK",
    ".KGYFGGGGGGOOKKjOOOOIIIJJJJJJJJJJJOOOOOHHHHjK",
    "KGYYGGGGGGGGOKKjJJOOOOJJJJJJJJJJOOOOHHHHHTTjK",
    "KGGGGGGYGGGGOHKjJJJJJOOOOOJJJOOOOOHHHHTTTTTjK",
    "KGGGGGGGGGGGOHKjFFJJJJJOOOOOOOOHHHHTTTTTTTTjK",
    "KHGGGGGGGGGOOHKjFFFFFFJJJJOOOHHHTTTTTTTTTTTjK",
    ".KHGGGGGGGOOHKKjFFFFFFFFFFJHHTTTTTTTTTTTTHHjK",
    ".KHHHOOOOOHHHKKjTTFFFFFFFFFFTTTTTTTTTTHHHHHjK",
    "..KHHHHHHHHHK.KjJJTTTTFFFFFFTTTTTTTHHHHHHHHjK",
    "...KKKHHHKKK..KjjjJJJJTTTTFFTTTTHHHHHHHHHjjjK",
    "......KKK......KKjjjjJJJJJTTTHHHHHHHHjjjjKKK.",
    ".................KKKjjjJJJJHHHHHHjjjjKKKK....",
    "....................KKjjjjJHHjjjjKKKK........",
    "......................KKKjjjjKKKK............",
    ".........................KKKK................"
  ] };

  const onion = { x: 12, y: -2, rows: [
    "...................HH.......",
    ".................HHWWH......",
    "................HWWWWH......",
    "......HH.......HWWWWCH..HH..",
    ".....HWWHH...HHWWWCCH.HHFFH.",
    ".HHHHHWWWWHHHWWWWCCHHHFFFFH.",
    "HNLLLHHWWWWWWWWWCHHHFLFFFH..",
    "HNLLLLLLHWWWWWCCHHHFLFFHH...",
    "HNNNLLLLLWWWWWWHHFFLFHH.....",
    ".HHNNNNLWWWWWWWFFFLFH.......",
    "...HHHNWWWCCLLFFFLHH........",
    "....HWWWWCCNFFFFLWWWHH......",
    "...HWWWWCCFFFFFLLWWWWWHHH...",
    "...HWWCCHFFFFHLNNNLWWWWLNHH.",
    "....HCCHHFFHHLHHHNNNLWWLLLNH",
    ".....HH..HH..H...HHHNNNLLLNH",
    "....................HHHNNNNH",
    ".......................HHHH."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const jiggle = Math.sin(t * .73) * pulse(t, 0, 6, 13, 26);
    paint(bowl);
    stretch(braise, 25, 25, 1, 1 + .085 * jiggle);
    paint(onion, Math.round(jiggle), Math.round(-2 * jiggle));
    bend(front, (j, y) => (30 - y) * .08 * jiggle);
    if (t >= 19 && t < 42) {
      const y = 23 + Math.round(Math.min(1, (t - 19) / 17) ** 2 * 10);
      if (t < 35) stroke(36, 23, 36, y, 2, "H");
      const radius = t > 38 ? 1 : 2;
      disk(36, y, radius, "j");
      disk(36, y - 1, 1, "O");
    }
    if (t >= 7 && t <= 13) shine(26, 18, 2);
    return canvas;
  };
})();
return kakuni_16bit;
},
function(){
const taxi_16bit = (() => {
  // 街のタクシー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const cab = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKKKK..........................",
    "...................KKKKKKKKKKKKKKK.........................",
    "..................KKKHOOOOOOOOOHKKK........................",
    "..................KKHYYYYYYYYYYYHKK........................",
    ".................KKKHOGGGGGGGGOOHKKK.......................",
    "...............KKKKKHHOOOOOOOOOHHKKKKK.....................",
    ".............KKKKKVVVHHHHHHHHHHHVVVKKKKK...................",
    "............KKKKVVVUUUUUUUUUUUUUUUUVVKKKK..................",
    "...........KKKVVVUUUaaKKKKKaaaaaaaaUUVVKKK.................",
    "...........KKVVUKKKKKKKKKKKaccdddddaaUUVKKK................",
    "..........KKKVUKKKKKKKKKKKKaccddddnncaaUVKKK...............",
    "..........KKVVUKKKKKKKKKKKKaccdddnnndcaaVVKK...............",
    ".........KKKVUKKKKKKKKKKKKKaccddnnndddcaUVKKK..............",
    "........KKKVUUKKKKKKKKKKKKKaccdnnndddddcaUVKKK.............",
    ".......KKKVUUKKKKKKKKKKKKKKaccnnndddddccaaVVKKK............",
    "....KKKKKKVUaKKKKKKKKKKKKKKaccnnddddddNNNNNVVKKK...........",
    "..KKKKKKVUULKKKKKKKKKKKKKKKaccdddddddLLLLLUUVKKKKKKK.......",
    ".KKKKVVUULLaKKKKKKKKKKKKKKKaaaaaaaaaVUUUUUUUVLVKKKKKKKKK...",
    ".KKVVULLLLLLKKDDDDDDDDDDDDKVLLLLLLLLLUUUUUUULLLLLVVKKKKKK..",
    "KKKMEEMLLLLLKKBBBBBBBBBDDDKVLLVVVVVLLLLVVVLLLLLLLLYYYYYKKK.",
    "KKMPPPPMLLLLKKBBBBBBBBBDDDKVLLVVVVVLLLLLVLLLLLLLLYFFFYYYKKK",
    "KKMEREEMLLLLKKBBBBBBBBBDDDKVLLLLLLLLLLLLVLLLLLLLJFFFFFYYJKK",
    "KKMMEEMMLLLLKKDDDDDDDDDDDDKVLLLLLLLLLLLLVLLLLLLLJYFFFYYYJKK",
    "KKKMMMMWWWWWKKDDDDDDDDDDDDKVWWWWWWWWWWWWWVWWWWWWJJYYYYYJJKK",
    ".KKWWWWWWWWDDDDDDDDDDDDDDDKVWWWWWWWWWWWWWVWDDDDDWJJJJJJJVKK",
    ".KKWWWWWWBBBBBBBDDDDDDDDDDKVWWWWWWWWWWWWWBBBBBBBDWWJJJWWVKK",
    "KKKUUUUUBBBBBBBBBDDDDDDDDDKVUUUUUUUUUUUUBBBBBBBBBDUUUUUUVKK",
    "KKNNSSSSBBBBAAABBDDKKKKKKKKVSSSSSSSSSSSSBBBBAAABBDDSSSSBVKK",
    "KKNNCCCBBBBCWWAABBDCCCCCCCCVCCCCCCCCCCCBBBBCWWAABBDCCCCCBKK",
    "KKBBSSSBBBBCWWAABBDKSSSSSSSSSSSSSSSSSSSBBBBCWWAABBDKSSSBBKK",
    "KKKBBBBBBBBCCCAABBDKBBBBBBBBBBBBBBBBBBBBBBBCCCAABBDKBBBBVKK",
    ".KKKKKKKBBBBAAABBDDKKKKKKKKKKKKKKKKKKKKKBBBBAAABBDDKKKKKKKK",
    "..KKKKKKBBBBBBBBBDKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBBDKKKKKKKK.",
    "......KKKBBBBBBBDKKKK.................KKKBBBBBBBDKKKK......",
    "......KKKKKDDDDDKKKKK.................KKKKKDDDDDKKKKK......",
    ".......KKKKKKKKKKKKK...................KKKKKKKKKKKKK.......",
    "........KKKKKKKKKKK.....................KKKKKKKKKKK........",
    ".........KKKKKKKKK.......................KKKKKKKKK.........",
    "...........KKKKK...........................KKKKK..........."
  ] };

  const door = { x: 8, y: 5, rows: [
    ".........KKKKKKKK.",
    "......KKKVVVVVVVVK",
    ".....KVVVaaaaaaaVK",
    "....KVVacdddddcaVK",
    "....KVacdddndccaVK",
    "...KVVacddndcccaVK",
    "...KVacddnddcccaVK",
    "..KVacddnddccccaVK",
    ".KVaacdnddcccccaVK",
    ".KVacddddccccccaVK",
    "KVaaaaaaaaaaaaaaVK",
    "KVLLLLLLLLLLLLLLVK",
    "KVLLVVVVVLLLLLLLVK",
    "KVLLVVVVVLLLLLLLVK",
    "KVLLLLLLLLLLLLLLVK",
    "KVLLLLLLLLLLLLLLVK",
    "KVVVVUWWWWWWWWWWVK",
    ".KKKVVWWWWWWWWWWVK",
    "....KKWWWWWWWWWWVK",
    "......KKKUUUUUUUVK",
    "........KVUUUUUUVK",
    ".........KVVVVVVVK",
    "..........KKKKKKK."
  ] };

  const lit = { x: 18, y: 0, rows: [
    ".YYYYYYYYYYY.",
    "YYWWWWWWWWWYY",
    "YYWWWWWWWWWYY",
    "YYYYYYYYYYYYY",
    ".YYYYYYYYYYY."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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
    const t = frame % 60;
    const brake = Math.round(pulse(t, 4, 12, 15, 19) * 2);
    const open = pulse(t, 19, 29, 43, 52);
    const y = t < 10 || t > 55 ? t % 4 === 0 ? 1 : 0 : 0;
    paint(cab, brake, y);
    if (t >= 12 && t < 54) {
      paint(lit, brake, y);
      if (t < 20) shine(20 + brake, y, 3);
    }
    door.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = door.x + i, drop = Math.round((24 - x) * open * .48);
        const u = x + Math.round((24 - x) * open * .39);
        dot(u + brake, door.y + j + drop + y, row[i]);
      }
    });
    return canvas;
  };
})();
return taxi_16bit;
},
function(){
const physalis_16bit = (() => {
  // ほおずきの実　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    o: "#ff6b22"
  };

  const vine = { x: -2, y: -2, rows: [
    "..........KKKKKKK........................KKKKKKKK.......",
    ".........KKKKKKKKKK...............KKKKKKKKKKKKKKKKK.....",
    ".........KKVVVVVKKKKK............KKKKKKKKKVVVVVVKKKKK...",
    ".........KKVUUVVVVKKKKK........KKKKVVVVVVVVVVVVVVVKKKKK.",
    ".........KKVUUUUVVVVKKKKK.....KKKKVVVUUUUULLLLLLUUUVKKKK",
    ".........KKVVUUUUUVVVVKKKKK..KKKVVVULLLLLLLLLLUUUUVVVVKK",
    ".........KKKKVVUUUUUVVVVKKKKKKKVVULLLLLLLLLLNNNUUUVVVKKK",
    "..........KKKKKVVUUUUUVVVVKKKKVVLLLLLLLLNNNNUUUUUVVVKKK.",
    "............KKKKKVVUNNNUVVVVVVLLLLLNNNNNUUUUUUUUVVVKKK..",
    "..............KKKKKNNNNUUUVVULLNNNNUUUUUUUUUUUUVVVKKK...",
    "................KKKNNNNUUUVUNNNUUUUUUUUUUUUUUUUVVKKK....",
    ".............KKKKKNNNNKVVUUVUUUUUUUUUUUUUUUUUUVVKKK.....",
    "...........KKKKKKNNNNNKKKVVVUVUUUUUUUUUUUUUUVVVKKK......",
    "........KKKKKKNNNNNNNKKKKKKVVUVVUUUUUUUUVVVVVKKKK.......",
    "......KKKKKKNLLLNNNNNNKKKKKKVUUUVVUUVVVVVKKKKKKK........",
    ".....KKKKNNLLLLLLLNNNNNNNKKKVVUUUVVVVKKKKKKKKK..........",
    ".....KKNNNNNNLLLNNNNNNNHKKKKKVVUUUVVKKKKKK..............",
    "...KKKKKHooGGNNNNNNJJJJHKKKKKKVVUUUVKKK.................",
    "..KKKKHooGGGGoNNNooJJJJJHKKKKKKVVUUVVKKK................",
    "..KKHJJoGGYYooNNNoooJJJJJHKKKKKKVUUUVVKKK...............",
    "..KKHJoGGYYYoooNTTooooJJJHHKK.KKVVUUUVVKKK..............",
    ".KKKHJoGYYYoooooTToooooJJJHKKKKKKVVUUUVVKK..............",
    ".KKHJoGYYYooooooTTTooooJJJJHKK.KKKVVUUVVKKK.............",
    ".KKHJoGYYGoooooooTTooooJJJJHKK..KKKVUUUVVKKK............",
    ".KKHoGGGGGoooooooTTToooJJJHHKK...KKKVUUUVVKK............",
    "KKKHoGGGGGooooooooTToooJJJHKKK....KKVVUUVVKK............",
    "KKHJJoGGGGGoooooooTToooJJJHKK.....KKKVVVVVKK............",
    "KKHJJoGGGGGoooooooToooJJJHHKK......KKKVVVVKK............",
    "KKKHJJGGGGGoooooooToooJJJHHKK.......KKKKKKKK............",
    ".KKKJJoGGGGoooooooToooJJJHKKK........KKKKKK.............",
    "..KKHJJGGGGGooooooToooJJHHKK............................",
    "..KKKHJoGGGGoooooTooooJJHHKK............................",
    "...KKKHJoGGGGooooTooooJHHKKK............................",
    "....KKKJJooGGGoooToooJJHKKK.............................",
    ".....KKHJJJoGGGooTooJJHKKK..............................",
    ".....KKKHJJJJGGooTooJHKKK...............................",
    "......KKKHHJJJJGoooJHHKK................................",
    ".......KKKKHHJJJJoJJHKKK................................",
    "........KKKKKHHJJJJHKKK.................................",
    "..........KKKKKHHJHKKK..................................",
    "............KKKKKHKKK...................................",
    "..............KKKKKK....................................",
    "................KKK....................................."
  ] };

  const berry = { x: 23, y: 23, rows: [
    ".........KKKKK.........",
    ".......KKEEEEEKK.......",
    ".....KKRRRRRRREEKK.....",
    "....KRPPPPPRRRRREEK....",
    "...KRPPPPPPPRRRRREEK...",
    "..KRPPPWPPPPPRRRRREMK..",
    "..KPPPWWWPPPPPRRRREEK..",
    ".KRPPWWWWWPPPPRRRRREMK.",
    ".KRPPPWWWPPPPPRRRRREEK.",
    ".KRRPPPWPPPPPRRRRRREEK.",
    "KMRRRPPPPPPPRRRRRRREEMK",
    "KMRRRRPPPPPRRRRRRRREEMK",
    "KMRRRRRRRRRRRRRRRRREEMK",
    "KMRRRRRRRRRRRRRRRRREEMK",
    "KMERRRRRRRRRRRRRRREEEMK",
    ".KMRRRRRRRRRRRRRPPPEMK.",
    ".KMERRRRRRRRRRRPPPPPMK.",
    ".KMMERRRRRRRRRRRPPPMMK.",
    "..KMEEERRRRRRREEEEEMK..",
    "..KMMEEEEEEEEEEEEEMMK..",
    "...KMMMEEEEEEEEEMMMK...",
    "....KMMMMEEEEEMMMMK....",
    ".....KKMMMMMMMMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
  ] };

  const huskLeft = { x: 18, y: 20, rows: [
    "........KKKKKKKKKK.",
    ".......KHHHHHHHHHHK",
    "......KHJoooooGGJHK",
    ".....KHJooooGGGoJHK",
    "....KHJJooGGGGGoJHK",
    "...KHJJoYYGGGGooJHK",
    "..KHHJoYYYGGGGooJHK",
    ".KHHJooYYGGGGoooJHK",
    "KHHJJoYYYGGGooooJHK",
    "KHJJoYYYGGGGooooJHK",
    "KHJooYYGGGGoooooJHK",
    "KHJoooGGGGGoooooJHK",
    ".KHJIIGGGGooooooJHK",
    ".KHJIIIGGGooooooJHK",
    ".KHJoIIGGGGoooooJHK",
    ".KHJoIIGGGGooooJJHK",
    ".KHHJooGGGGooooJJHK",
    "..KHJoooGGGooooJJHK",
    "..KHHJooGGGGoooJJHK",
    "...KHHJoGGGGoooJJHK",
    "....KHHJoGGGoooJJHK",
    "....KHHJJoGGoooJJHK",
    ".....KHHJJGGGooJJHK",
    "......KHHJJGGooJJHK",
    "......KHHJJJGooJJHK",
    ".......KHHJJJooJJHK",
    "........KHHJJJoJJHK",
    ".........KHHJJJJJHK",
    "..........KKHJJJJHK",
    "............KHHJJHK",
    ".............KHHJHK",
    "..............KKHHK",
    "................KHK",
    ".................K."
  ] };

  const huskRight = { x: 33, y: 20, rows: [
    ".KKK..............",
    "KHHHKKKK..........",
    "KHJJHHHHKKK.......",
    "KHoooJJJHHHK......",
    "KHoTTooooJJHK.....",
    "KHoTTTooooJJHK....",
    "KHooTTTooooJJHK...",
    "KHoooTTToooJJJHK..",
    "KHooooTTooooJJJHK.",
    "KHooooTTTooooJJJHK",
    "KHoooooTTToooJJJHK",
    "KHooooooTTTooJJJHK",
    "KHoooooooTToJJJJHK",
    "KHoooooooTToJJJHHK",
    "KHooooooTTToJJJHHK",
    "KHooooooTTooJJJHHK",
    "KHooooooTTooJJJHHK",
    ".KooooooTToJJJHHK.",
    ".KoooooTTToJJJHHK.",
    ".KoooooTTooJJHHK..",
    ".KoooooTToJJJHK...",
    ".KooooTTTJJJHHK...",
    ".KooooTTJJJHHK....",
    ".KooooTTJJJHK.....",
    ".KoooooJJJHHK.....",
    ".KooooJJJHHK......",
    ".KoooJJJHHK.......",
    ".KooJJJHHK........",
    ".KoJJHHHK.........",
    ".KJJHHHK..........",
    ".KJHHKK...........",
    ".KHHK.............",
    ".KHK..............",
    "..K..............."
  ] };

  const calyx = { x: 25, y: 18, rows: [
    "........KKKK..........",
    ".....KKKVVVVKKK.......",
    "....KVVVLLLUVVVKKKK...",
    "...KVVVLLLLLUUUVVVVKK.",
    "..KVVVUULLLUUUUUUVVVVK",
    ".KVVUUUUUUUUUUUVVVVKK.",
    "KVVVVVVVVUUUVVVVKKK...",
    ".KKKKKKKVUUUVVKK......",
    "........KVUVVK........",
    "........KVVVK.........",
    ".........KVK..........",
    "..........K..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const open = pulse(t, 9, 27, 49, 67);
    paint(vine);
    paint(berry);
    tilt(huskLeft, 34, 22, .63 * open);
    tilt(huskRight, 35, 22, -.61 * open);
    paint(calyx);
    if (t > 28 && t < 39) shine(31, 30, Math.round(3 * Math.sin((t - 28) * Math.PI / 11)));
    return canvas;
  };
})();
return physalis_16bit;
},
function(){
const approvalstamp_16bit = (() => {
  // 承認のスタンプ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const paper = { x: -2, y: 22, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK......",
    "......KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKKK.....",
    "......KKSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSKK.....",
    "......KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK.....",
    "......KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKKK....",
    ".....KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKK....",
    ".....KKSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKK....",
    ".....KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKKK...",
    ".....KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKK...",
    "....KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSKKK..",
    "....KKSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKK..",
    "....KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKK..",
    "....KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKKK.",
    "...KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKK.",
    "...KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKK.",
    "...KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCKKK",
    "...KKSCCWWWCCCCCCWWWWWWWWWWWWWWWWWWWWWWBBBBBBBBBBBBBKK",
    "..KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBAAAAAAAAABSKK",
    "..KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBAWWWWWAABSKKK",
    "..KKSSCWWWAAAAAAWWWWWWWWWWWWWWWWWWWWWWWBBAAAAAAABSKKK.",
    "..KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBAAAAAABSKKK..",
    ".KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBAAAAABSKKK...",
    ".KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBAAAABSSKK....",
    ".KKSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBAAASSSKKK....",
    ".KKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBAASSSKKK.....",
    "KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBASSSKKK......",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBSSSKKK.......",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBSSSKKK........",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const seal = { x: 12, y: 29, rows: [
    ".........RRRRRRR.........",
    "......RRRRRRRRRRRRR......",
    "....RRRRR.......RRRRR....",
    "...RRR....EEEEE....RRR...",
    "..RRR..EEEEEEEEEEE..RRR..",
    ".RR...EEEE.....EEEE...RR.",
    ".RR..EE...........EE..RR.",
    "RR..EE.............EE..RR",
    "RR..EE.............EE..RR",
    "RR..EE.............EE..RR",
    ".RR..EE...........EE..RR.",
    ".RR...EEEE.....EEEE...RR.",
    "..RRR..EEEEEEEEEEE..RRR..",
    "...RRR....EEEEE....RRR...",
    "....RRRRR.......RRRRR....",
    "......RRRRRRRRRRRRR......",
    ".........RRRRRRR........."
  ] };

  const stamp = { x: 5, y: -4, rows: [
    "..............KKKKKKKKKK...............",
    "...........KKKKKKKKKKKKKKKK............",
    "..........KKKKKRRRRRRREKKKKK...........",
    ".........KKKRRPPPPPRRRRRREKKK..........",
    "........KKKRPPPPPPPPPRRRRREKKK.........",
    ".......KKKRPPPWWWPPPPPRRRRREKKK........",
    ".......KKRRPPWWWWWPPPPRRRRRREKKK.......",
    ".......KKRRPWWWWWWWPPPRRRRRREEKK.......",
    "......KKKRRRPWWWWWPPPRRRRRRREEKKK......",
    "......KKMRRRRRWWWPPRRRRRRRRREEMKK......",
    "......KKMRRWWRRRRRRRRRRRRRRREEMKK......",
    "......KKMERWWRRRRRRRRRRRRRREEEMKK......",
    "......KKKMERRRRRRRRRRRRRRREEEMKKK......",
    ".......KKMMERRRRRRRRRRRRREEEMMKK.......",
    ".......KKKMMEEERRRRRRREEEEEMMKKK.......",
    "........KKKMMEEEEEEEEEEEEEMMKKK........",
    ".........KKKMMMMEEEEEEEMMMMKKK.........",
    "....KKKKKKKKKKMMMMMMMMMMMMKKKKKKKKK....",
    "...KKKKKKKKHOOOOOMMMMMOOOOOHKKKKKKKK...",
    "..KKKJJJJJHYYYYYYYYYYYYYYYYYHJJJJJKKK..",
    ".KKKJIIIIIHHOOOOOOOOOOOOOOOHHIIIIIJKKK.",
    "KKKJOOOOOOOHHHHHHHHHHHHHHHHHOOOOOOJJKKK",
    "KKHOGGGFFFFFFFFGGGGGGGGGGGGGGGGGGGGGHKK",
    "KKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHMMRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMHKK",
    "KKKMMRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMKKK",
    ".KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 48;
    const down = pulse(t, 8, 14, 17, 25);
    const impact = t >= 14 && t <= 16;
    const slide = Math.round(4 * (1 - down));
    paint(paper, 0, impact ? 1 : 0);
    if (t >= 14 && t < 45) paint(seal, 0, impact ? 1 : 0);
    paint(stamp, slide, Math.round(16 * down) + (impact ? 1 : 0));
    if (impact) {
      stroke(1, 33, 4, 35, 2, "G");
      stroke(48, 33, 45, 35, 2, "G");
    }
    return canvas;
  };
})();
return approvalstamp_16bit;
},
function(){
const expbook_16bit = (() => {
  // 経験値を受け取る　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    H: "#733828", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const book = { x: -3, y: 14, rows: [
    "............KKKKKKKK..................KKKKKKKK.............",
    "......KKKKKKKKKKKKKKKK..............KKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKFFFFFFKKKKK..........KKKKKIIIIIIKKKKKKKK......",
    "....KKKIFFFFFFWWWWWFFKKKKKK.....KKKKKIIFFFFFIIIIIIIKKK.....",
    "...KKKHIFWWWWWWWWWWWWFFKKKKKK.KKKKKIIFFFFFFFFFFFFFIHKKK....",
    "..KKKKHIFWWWWWWWWWWWWWWFFIKKKKKKKIIFFFFFFFFFFFFFFFIHKKKK...",
    "..KKMMHIFWWWWWWWWWWWWWWWWFFIKKKIIFFFFFFFFFFFFFFFFFIHMMKK...",
    "..KKMMHIFWWWWWWWWWWWWWWWWFFIIIIFFFFFFFFFFFFFFFFFFFIHMMKK...",
    "..KKMRHIFWWWWWWWWWWWWWWWWFFIITIFFFFFFFFFFFFFFFFFFFIIRMKK...",
    "..KKMRHIFWWTTTTTWWWWWWWWWFFIITIFFFFFFFFFFFFFTTTFFFFIRMKKK..",
    "..KKMRHIFWWWWWWWTTTTTTWWWFFIITIFFFFFFFFTTTTTFFFFFFFIHMMKK..",
    ".KKKMRHIFFWWWWWWWWWWWWWWWFFIITIFFFFFTTTFFFFFFFFFFFFIHMMKK..",
    ".KKMMRHIFFWWWWWWWWWWWWWWWFFIITIFFFFFFFFFFFFFFFFFFFFIHRMKK..",
    ".KKMMRIFFFWTTTTTWWWWWWWWWFFIITIFFFFFFFFFFFFFTTTFFFFIHRMKK..",
    ".KKMRRIFFFWWWWWWTTTTTTWFFFFIITIFFFFFFFFTTTTTFFFFFFFIHRMKK..",
    ".KKMRRIFFFWWWWWWWWWFFFFFFFFFITIFFFFFTTTFFFFFFFFFFFFIHRMKK..",
    ".KKMRHIFFFWWWWWWFFFFFFFFFFFFITIIFFFFFFFFFFFFFFFFFFFIHRMKK..",
    ".KKMRHIFFFWTTTFFFFFFFFFFFFFFITIIFFFFFFFFFFFFFFFFFFFFHRMKKK.",
    ".KKMRHIFFFFFFFTTTTFFFFFFFFFFITIIFFFFFFFFTTTFFFFFFFFFIRRMKK.",
    ".KKMRHIFFFFFFFFFFFFFFFFFFFFFITIIFFFFFTTTFFFFFFFFFFFFIRRMKK.",
    ".KKMRHIFFFFFFFFFFFFFFFFFFFFFITIIFFFFFFFFFFFFFEEEFFFFIRRMKK.",
    ".KKMRHIFFFFFFFFFFFFFFFFFFFFFITIIFFFFFFFFFEEEEEEEFFFFIHRMKK.",
    ".KKMRHIIIIIIIIIIIIIFFFFFFFFFITIIFFFFFFFFIEEEEEEEIIIIIHRMKK.",
    "KKKMRHTTTIIIIIIIIIIIIIFFFFFFITIIFFFFFFIIIEEEEEEEITTTTHRMKK.",
    "KKMRRHTTTTTTTTTIIIIIIIIIIIFFITIIFFFFIIIIIEEEEEEETTTTTHRRKK.",
    "KKMRRHTTTTTTTTTTTTTTIIIIIIIIITIIFFIIITTTTEEEEEEETTTTTHRRKKK",
    "KKMRRHHHHHHHTTTTTTTTTTTIIIIIITIIIIITTTTTTEEEEEEEEHHHHHRRMKK",
    "KKMRRRRRRRRRHHHHHHHHTTTTTIIIITIIITTTTHHHHHEEEEEEERRRRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRHHTTTTTIIITTTTHHRRRRREEEEEEERRRRMMMMKK",
    "KKMMMMMRRRRRRRRRRRRRRRRHHTTTTTTTTHHRRRRRRREEEEEEEMMMMMMMMKK",
    "KKKKKKMMMMMMMRRRRRRRRRRRRRHHTTTHHRRRRRRRRREEEEEEEMMMMKKKKKK",
    ".KKKKKKKKKKKMMMMMMMRRRRRRRRRHHHRRRRRMMMMMMEEEMEEEKKKKKKKKK.",
    ".....KKKKKKKKKKKKKKMMMMRRRRRRRRRRMMMMMMMKKEEKKKKEKKKKK.....",
    "...........KKKKKKKKKKKKMRRRRRRRRMMMMKKKKKKEKKKKKKKK........",
    "..................KKKKKKMMRRRRRMMMMKKKKKKKKKK..KKK.........",
    "......................KKKMMMMMMMMMKKK....KKK...............",
    ".......................KKKKKKKKKKKKK.......................",
    "........................KKKKKKKKKKK........................"
  ] };

  const star = { x: -2, y: -1, rows: [
    "..........K..........",
    ".........KHK.........",
    "........KHGHK........",
    "........KHYGK........",
    ".......KHGYGHK.......",
    ".....KKKHYYGGKKK.....",
    ".KKKKHHHGWWGGHHHKKKK.",
    "KHGGGGGGYWWGGGGGGGGHK",
    ".KHGYYYYWWWGGGGGGGHK.",
    "..KHGYYYWWYGGGGGGHK..",
    "..KHHGGYYYYGGGGGHHK..",
    "...KHHGYYYGGGGGHHK...",
    "....KHGYYGGGGGGHK....",
    "....KHYYGGGGGGGHK....",
    "....KGYGGGHGGGGGK....",
    "....KGGGHHHHHGGGHK...",
    "...KHGHHHHKHHHHGHK...",
    "...KHHHHKK.KKHHHHK...",
    "...KHHKK.....KKHHK...",
    "....KK.........KK...."
  ] };

  const empty = { x: -2, y: -1, rows: [
    "..........K..........",
    ".........KBK.........",
    "........KBBBK........",
    "........KBABK........",
    ".......KBBABBK.......",
    ".....KKKBACABKKK.....",
    ".KKKKBBBBCAABBBBKKKK.",
    "KBBBBBBBACAAABBBBBBBK",
    ".KBBAAAACAAAAAAAABBK.",
    "..KBBAAAAAAAAAAABBK..",
    "..KBBBAAAAAAAAABBBK..",
    "...KBBBAAAAAAABBBK...",
    "....KBBAAAAAAABBK....",
    "....KBBAAAAAAAABK....",
    "....KBAAAABAAAABK....",
    "....KBAABBBBBAABBK...",
    "...KBBBBBBKBBBBBBK...",
    "...KBBBBKK.KKBBBBK...",
    "...KBBKK.....KKBBK...",
    "....KK.........KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const t = frame % 66;
    const k = (t + 46) % 66;
    paint(book);
    for (let i = 0; i < 3; i++) {
      const age = k - i * 14;
      const x = 18 * i;
      const y = i === 1 ? -4 : 0;
      const bounce = Math.round(3 * pulse(age, 10, 13, 14, 18));
      paint(age < 10 || k > 61 ? empty : star, x, y - bounce);
      if (age > 0 && age < 11) {
        for (const side of [-1, 1]) {
          const u = 26 + side * Math.round((10 - age) * 1.55);
          shine(u, 31 - age, age < 7 ? 2 : 3, "G");
          dot(u, 31 - age, "W");
        }
      }
      if (age >= 11 && age <= 16) shine(x + 6, y + 6 - bounce, 3);
    }
    return canvas;
  };
})();
return expbook_16bit;
},
function(){
const zipfile_16bit = (() => {
  // ファイルを圧縮　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const page = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBVBKKK..............",
    ".KKKBCWWWWWWWWWWWWWWWWWWWWWWWWWCVVBKKK.............",
    "KKKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWVNVBKKK............",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNNVBKKK...........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNUNVBKKK..........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNUUNVBKKK.........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNULUNVBKKK........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNULLUNVBKKK.......",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNULLLUNVBKKK......",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNNLLLLUNVBKKK.....",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNNLLLLLUNVBKKK....",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNNLLLLLLUNVBKKK...",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNNUUUUUUUUNVBKKK..",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNNUUUUUUUUUNVBKKK.",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNUUUUUUUUUUNVBKKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVNNNNNNNNNNNNVBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVVVVVVVVVVVVVKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWAAAAAAWWWWWWWWWWWWWWWWWWWWWAAAAAAAWWCCCSBKK",
    "KKBCCWWWAAAAAAWWWWWWWWWWWWWWWWWWWWWAAAAAAAWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSBKK",
    "KKBCCWWWWWWWWWWWWWWDBBBBBBBBDWWWWWWWWWWWWWCCCCCSBKK",
    "KKBCCWWWWWWWWWWWWWDCCCCCCCCCCDWWWWWWWWWWWCCCCCCSBKK",
    "KKBCCCCCCCCCCCCCCCDBAAAAAAABBDCCCCCCCCCCCCCCCCCSBKK",
    "KKBSCCCCCCCCCCCCCCDDBBBBBBBBDDCCCCCCCCCCCCCCCCSSBKK",
    "KKBSSCCCCCCCCCCCCCCDDDDDDDDDDCCCCCCCCCCCCCCCCSSBBKK",
    "KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const pull = { x: 14, y: -1, rows: [
    "...KKKKKKKKKK...",
    "..KBBBBBBBBBBK..",
    ".KBWWWWWCCCCCBK.",
    "KDAAAAAAAAAAABDK",
    "KDAAAAAAAAAAABDK",
    "KDAAAAAAAAAAABDK",
    "KDAAABBBBBBAABDK",
    "KDBABWWWWCCBBBDK",
    ".KDDADDDDDDBDDK.",
    "..KDADSSSSDBDK..",
    "..KDADSSSSDBDK..",
    "..KDADSSSSDBDK..",
    "..KDADDDDDDBDK..",
    "..KDAAAAAAABDK..",
    "..KDAAAAAAABDK..",
    "..KDAWWWWWABDK..",
    "..KDBAAAAABBDK..",
    "...KDBBBBBBDK...",
    "....KDDDDDDK....",
    ".....KKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const close = pulse(t, 5, 26, 38, 53);
    const y = 29 - Math.round(28 * close);
    paint(page);
    for (let i = 1; i <= 44; i++) {
      const gap = Math.round(4 * Math.min(1, Math.max(0, (y + 3 - i) / 11)));
      for (const dir of [-1, 1]) {
        const x = dir === -1 ? 16 - gap : 24 + gap;
        span(x, i, 4, "N");
        span(x + 1, i, 2, "U");
        const tooth = (i % 6 < 3) === (dir === -1);
        const start = dir === -1 ? x + 1 : x - (tooth ? 4 : 0);
        span(start, i, tooth ? 7 : 3, ["A", "S", "D"][i % 3]);
      }
    }
    paint(pull, 0, y);
    if (t > 26 && t < 36) shine(19, 5, 3);
    return canvas;
  };
})();
return zipfile_16bit;
}
]);
