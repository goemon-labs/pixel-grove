window.pixelBatch("1701-16bit",[
function(){
const dressshirt_16bit = (() => {
  // ワイシャツ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb"
  };

  const shirt = { x: -25, y: -24, rows: [
    "..................KKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "................KKKCBBBBBBBBBBBCKKK................",
    "..............KKKKKCCSSSSSSSSSCCCKKKK..............",
    "............KKKKKSCCCSSSSSSSSSCWCSKKKKK............",
    "..........KKKKKSSBCCCCBBBBBBBCWCCCSSKKKKK..........",
    ".........KKKKSSAWCWWCCCBBBBBCCWCCCASSSKKKK.........",
    "........KKKSSWWWWCWWWCCCBBBCCWCCCCCAASSSKKK........",
    ".......KKKSWWWWWWBCWWCCCBBBCWCCCCBCCCAASSKKK.......",
    ".......KKSAWWWWWWBCWWWCCCBCCCCCCCBBWCCCAASKK.......",
    "......KKKSWWWWWWWBCCWWCCBBBCCCCCCBBWCCCCASKKK......",
    ".....KKKSCWWWWWWWBBCWWBBBABBBCCCBBBWCCCCCSSKKK.....",
    "....KKKSAWWWWWWWWBBCBBBBBBBBBBBCBBBWCCCCCASSKK.....",
    "....KKSSCWWWWWWWWBBBBBBAWBAWBBBBBBWCCCCCCCSSKK.....",
    "....KKSAWWWWWWWWWWWBBWWAWWAWWWBBWWWCCCCCCCSSKKK....",
    "....KKSAWWWWWWWWWWWWWWWAWWAWWWWWWWWCCCCCCCCSSKK....",
    "...KKKSAWWWWWWWWWWWWWWWAWWAWWWWWWWWCCCCCCCCSSKK....",
    "...KKSSCWWWWWWWWWWWWWWWAWAAWWSSSSSSSCACCCCCSSKK....",
    "...KKSSCWWWWWKCWWWWWWWWABBBWWCCCCCCSCKCCCCCSSKK....",
    "...KKSACWWWWWKCWWWWWWWWAWBAWWWWWWWCSCKACCCCSSKKK...",
    "...KKSACWWWWAKCCWWWWWWWAWWAWWCCCCCCSCKACCCCCSSKK...",
    "...KKSCWWWWAAKCCCWWWWWWAWWAWWCCCCCCSCKACCCCCSSKK...",
    "..KKKSCWWWWAAKCCCWWWWWWAWWAWWCCCCCCSCKACCCCCSSKK...",
    "..KKSSCWWWAAAKCCCWWWWWWAWAAWWSCCCCCSAKAACCCCSSKK...",
    "..KKSSCWWCAAAKCCCWWWWWWABBBWWWSSCCSCASKACCCCSSKKK..",
    "..KKSCCWWCAAKSCCWWWWWWWAWBAWWWWWSWCCASKACCCCSSSKK..",
    "..KKSCCWCCAAKSCCWWWWWWWAWWAWWWWWWWCCASKACCCCASSKK..",
    "..KKSCCCCCAAKSACWWWWWWWAWWAWWWWWWWCCASKSCCCCCSSKK..",
    ".KKKSCCCCCASKSACWWWWWWWAWWAWWWWWWWCCASKSACCCCSSKK..",
    ".KKSCCCCCAASKSACWWWWCCWAWAAWWWWWWWCAASKSACCCCSSKK..",
    ".KKSCCCCCAASKSACWWCCCWWABBBWWWWWWWWAAAKSACCCCASKKK.",
    ".KKSCCCCCAASSSAWWCCCCWWAWBAWWWWWWWWAAASSACCCCASSKK.",
    ".KKSCCCCCAASSAAWCCCCWWWAWWAWWWWWWWWAAASSSCCCCCSSKK.",
    ".KKCCCCCAASSSAACCCWWWWWAWWAWWWWWWWWCAASSSACCCCSSKK.",
    "KKKCCCCCAASSSAACCWWAAWWAWWAWWWWWWWWCAASSSACCCCSSKK.",
    "KKSBBBCCAASKSAACAAAAWWWAWAAWWWWWWWWAAASKSACCABBBKKK",
    "KKSSAABBBBSKSACAAAAAWWWABBBWWWWWWWAAAASKSBBBBAASSKK",
    "KKSSWWWWASSKSACAAAAWWWWAWBAWWWWWWAAAAASKSSCCCCASSKK",
    "KKSSWWWWASSKSAAAAAWWWWWAWWAWWWWWAAAAAASKSSCCCCASSKK",
    "KKKSAAAAASKKSAAAWWWWWWWAWWAWWWWWCCCAAASKKSAAAAASKKK",
    ".KKSSSSSSSKKSACCCWWWWWWAWWAWWWWCCCCCAASKKSSSSSSSKK.",
    ".KKKSSSSSSKKSACCCCWWWWWAWAAWWWCCCCCAAASKKSSSSSSKKK.",
    "..KKKKKKKKKKSAACCCCCWWWABBBCCCCCCAAAASSKKKKKKKKKK..",
    "...KKKKKKKKKSSSAACCCCCCAWBACCCCCAAAASSSKKKKKKKKK...",
    "..........KKKSSSSAACCCCAAAAAAAAAAASSSSKKK..........",
    "...........KKKKSSSSAAAAAAAASSSSSSSSSKKKK...........",
    "............KKKKKSSSSSSSSSSSSSSSSSKKKKK............",
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const puff = pulse(t, 2, 15, 18, 40);
    shirt.rows.forEach((row, j) => {
      const y = shirt.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = shirt.x + i;
        const lift = Math.round(puff * Math.sin(x / 5 - t / 6) * (Math.abs(x) < 15 ? 2 : 1.5));
        if (y <= 2 || (lift < 0 && y <= 2 - lift)) dot(x, y, row[i]);
        if (y > 2) dot(x, y - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return dressshirt_16bit;
},
function(){
const hoodie_16bit = (() => {
  // パーカー　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", G: "#ffbf24", Y: "#fff18b",
    F: "#fff4d0", Q: "#123957", Z: "#117c84", X: "#1dc8af",
    z: "#95ffe0", a: "#1b2b61"
  };

  const jersey = { x: -25, y: -17, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...........KKKKQQQQQQQQQQQQQQQQQQQQQKKKK...........",
    "........KKKKKQQQQQQQQQQQQQQQQQQQQQQQQQKKKK.........",
    ".......KKKKKQQQQQQQQQQQQZZZZZZZZZZZZZZZKKKKK.......",
    "......KKKZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQKKKK......",
    ".....KKKQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQKKK.....",
    ".....KKQZXXzzXXXXXXXXXXXXXXXXXXXXXXXXXXzzXXQKK.....",
    "....KKKQzzzzzXXXXXXXXXXXXXXXXXXXXXXXXXXXzzzZKKK....",
    "....KKQXzzzzzXXXXXXXXXXXXXXXXXXXXXXXXXXXzzzZZKK....",
    "....KKQzzzzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXzzzZKK....",
    "....KKZzzzzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXzzzZKK....",
    "...KKKzzzzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXzzZKKK...",
    "...KKZzzzXXQXXXXXXXXXXXXXXXXXXXXXXXXXXXQXXzzzZKK...",
    "...KKzzzzXXQXXXXXXXXXXXXXXXXXXXXXXXXXZZQXXXzzZKK...",
    "..KKKzzzXXXQZXXXXXXXXXXXXXXXXXXXXXXXXZZQXXXXXZKKK..",
    "..KKZzzzXXXQZXXXXXXXXXXXXXXXXXXXXXXXXZZQXXXXXZQKK..",
    "..KKZzzzXXXQZXXXXXXXXXXXXXXXXXXXXXXXZZQQXXXXXZQKK..",
    ".KKKZzzXXXXQZZXXXXXXXXXXXXXXXXXXXXXXZZQQXXXXXZQKKK.",
    ".KKQZzzXXXZQZZXXXXXXXXXXXXXXXXXXXXXXZZQQXXXXXXQQKK.",
    ".KKQZzXXXXZQZZXXXXXXXXXXXXXXXXXXXXXXZZQQXXXXXXQQKK.",
    ".KKQZzXXXXZQQZXXXXXQQQQQQQQQQQQQXXXZZZQQZXXXXXZQKK.",
    "KKKZXXXXXXZQQZXXXXQZXXXXXXXXXXXZQXXZZZQQZXXXXXZQKKK",
    "KKQZXXXXXZZQQZXXXXZXzXXXXXXXXXXZZXXZZZQQZZXXXXZQQKK",
    "KKQZXXXXXZZQQZXXXQZzXXXXXXXXXXXXZQXZZZQQZZZXXZZQQKK",
    "KKQZZXXXXZZQQZXXQZXzXXXXXXXXXXXXZZQZZZQQZZZXXZZQQKK",
    "KKQZZZXXZZZQQZZXQZzXXXXXXXXXXXXXZZQZZZQQZZZZXZZQQKK",
    "KKKQZZZXZZZQQZZQZzXXXXXXXXXXXXXXXZZQZZQQZZZZZZZQKKK",
    ".KKQZZZZZZZQQZZQZXXXXXXXXXXXXXXXXZZQZZQQZZZZZZQQKK.",
    ".KKQQQQZZZQQQZZQZXXXXXXXXXXXXXZZZZZQZZQQQZZZQQQQKK.",
    ".KKQZZZQQQQQQZZQZZZZXXXXXZZZZZZZZZZQZZQQQQQQZZQQKK.",
    ".KKQQXXXZZQQQZZQQQZZZZZZZZZZZZZZZQQQZZQQQZZZZZQQKK.",
    ".KKQQXXXQQQQQZZZQQQQQQQQQQQQQQQQQQQXZZQQQZZZQQQQKK.",
    ".KKKQQQQQQQQQZZZXXQQQQQQQQQQQQQQQXXXZZQQQQQQQQQKKK.",
    "..KKQQQQQQQKQQQQQQQQQQQQQQQQQQQQQQQQQQQKQQQQQQQKK..",
    "..KKQQQQQQQKQZZZZZZZZZZZZZZZZZZZZZZZZZQKQQQQQQQKK..",
    "..KKKKKKKKKKQQZXXXXXXXXXXXXXXXXXZZZZZQQKKKKKKKKKK..",
    "...KKKKKKKKKQQQZZZZZZZZZZZZZZZZZZZZZQQQKKKKKKKKK...",
    "..........KKQQQQQQQQQQQQQQQQQQQQQQQQQQQKK..........",
    "..........KKQQQQQQQQQQQQQQQQQQQQQQQQQQQKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const hood = { x: -17, y: -24, rows: [
    "........KKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKQXXXXXXXXXXXXXXQQKKK......",
    ".....KKKXXzzzXXXXXXXXXXXXXQKKK.....",
    "....KKKXzzzzzXXXXXXXXXXXXXXXKKK....",
    "....KKzzzzzXXXXXXXXXXXXXXXXXXKKK...",
    "...KKKzzzXXXXXXXXXXXZZZZZZZZZZKK...",
    "..KKKXXXXXXQQQQQQQQQQQQQZZZZZZKKK..",
    ".KKKXXXXXXQQQQQQQQQQQQQQQZZZZZXKKK.",
    "KKKQXXXXXQQQaaaaaaaaaaaaQQZZZXXQKKK",
    "KKQXXXXXQQaaaaaaaaaaaaaaaQQZXXXQQKK",
    "KKQQXXXQQaaaaaaaaaaaaaaaaaQQXXXQQKK",
    "KKQQXXXXQQaaaaaaaaaaaaaaaQQXXXZZQKK",
    "KKQQQXXXZQQQaaaaaaaaaaaQQQXXXXZZQKK",
    "KKKQQXXXXQQQQQaaaaaaaQQQQXXXXXZQKKK",
    ".KKKQQXXXXQQQQQQaaaQQQQXXXXXXQQKKK.",
    "..KKKQXXXXXGGGQQQQQQQGGGXXXZQQKKK..",
    "...KKKQZXXXGGGQQQQQQXGGGXXQQQKKK...",
    "....KKKQQZZGGGQQQQXXXGGGZQQQKKK....",
    ".....KKKKKKZZZZZQXXXXXZKKKKKKK.....",
    "......KKKKKKKZZZZZZZZKKKKKKKK......",
    "..........KKKKKKKKKKKKKK...........",
    "............KKKKKKKKKK............."
  ] };

  const cord = { x: -1, y: 0, rows: [
    "QFF.",
    "QFF.",
    "QFF.",
    "QFF.",
    "QFF.",
    "QFF.",
    "DYYD",
    "DYYD",
    "DDDD"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const breathe = pulse(t, 2, 17, 23, 41);
    const up = -Math.round(2 * breathe);
    paint(jersey);
    stretch(hood, 0, -4, 1 + .06 * breathe, 1 + .08 * breathe);
    for (const side of [-1, 1]) {
      const sway = Math.sin((t - side * 3) * Math.PI / 18);
      bend(cord, j => side * 5 + sway * j * .24, -6 + Math.round(up / 2));
    }
    return canvas;
  };
})();
return hoodie_16bit;
},
function(){
const dress_16bit = (() => {
  // ワンピース　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", H: "#773520", O: "#e67926", G: "#ffbf24",
    Y: "#fff18b", I: "#ffe1a0", F: "#fff4d0", m: "#961f45",
    r: "#d03c6a", p: "#ff80a2", u: "#ffccd5"
  };

  const frock = { x: -24, y: -24, rows: [
    "...............KKKKK.........KKKKK..............",
    "........KKKKKKKKKKKKKK.....KKKKKKKKKKKKK........",
    "......KKKKKKKKKKmFFKKKKK.KKKKKFFmKKKKKKKKK......",
    ".....KKKKppprmmmrFFFFKKKKKKKFFFFrrmmpprKKKK.....",
    "....KKKppppppmrrrFFFFFFKKKFFFFFFrrrrpppprKKK....",
    "....KKppuuuppmrrpFFFFFFFFFFFFFFrrrrruuppprKKK...",
    "...KKKppuuuppmrpppFFFFFFFFFFFFFrrrrruupppprKK...",
    "...KKpppppppmmrppppFFFFFFFFFFFprrrrrmppppprKKK..",
    "...KKpppppppmrrppppppFFFFFFFupprrrrrmppppprrKK..",
    "...KKpppppppmrrpppppppppppuuupprrrrmmpppprrrKK..",
    "...KKrppppppmrrppppuuuuuuuuuuppprrrmmppprrrrKK..",
    "...KKmppppppmrrpppuuuuuuuuuupppprrrmmprrrrrmKK..",
    "...KKKrppppppmrppuuuuuuuuuuupppprrrmmrrrrIIKKK..",
    "....KKFFrppprmrrppuuuuuupppppppprrrmrrrIIIIKK...",
    "....KKFFFFrrrmrrpppppppppppppppprrrmrIIIIImKK...",
    "....KKKFFFFFrmmrrpppppppppppppprrrmmrIIImmKKK...",
    ".....KKKmFFFmmmrrpppppHHHHHpppprrrmmmmmmmKKK....",
    "......KKKKmmmKmrHOOOOHHYYYHHOOOOHrmKmmmKKKK.....",
    ".......KKKKKKKmHYYYYYHYYrYYHYYYYYHmKKKKKKK......",
    ".........KKKKKKHOGGGGHYrrrYHGGGOOHKKKKKK........",
    "............KKKHHOOOOHYYrYYHOOOOHHKKK...........",
    "...........KKKrrHHHHHHHYYYHHHHHHHrrKKK..........",
    "...........KKmrrppppppHHHHHpppprpprmKK..........",
    "..........KKKrrpppppuuuuupppppprrpprKKK.........",
    ".........KKKmrppppppuuuuupppppprrpprrKKK........",
    ".........KKmrpppppppuuuupppppppprppprrKKK.......",
    "........KKKrrppppppuuuuupppppppprrppprrKKK......",
    ".......KKKmrpppppppuuuuupppppppprrpppprrKK......",
    ".......KKmrppppppppuuuuuppppppppprpppprrKKK.....",
    "......KKKmpppuuppppuuuuuppppppppprrpppprrKKK....",
    ".....KKKmrppuuuprppuuuupppppppppprrpppprrrKK....",
    ".....KKmrppuuupprpuuuuupppppmpppprrrpppprrKKK...",
    "....KKKmrppuupprrpuuuuupppppmmpppprrpppprrrKK...",
    "....KKmrppuuuprrppuuuuuppppppmpppprrpppprrrKK...",
    "...KKKrppuuupprrppuuuupppppppmmppprrrpppprrKKK..",
    "...KKmrpuuupprmmpuuuuupppppppmmpppprrpppprrrKK..",
    "..KKKrppuuppprmmpuuuuupppppppmmmppprrpppprrrKK..",
    "..KKrrpppppprmmmpuuuppppppppppmmpprrrrpppprrKKK.",
    ".KKKrppppppprmmpppppppppppppppmmmrrrrrpppprrmKK.",
    ".KKrrrrrppprrmmpppppppppppppppmmmrmrrrrrrrrrrKKK",
    "KKKFFrrrrrrrmmmrrpppppppppppppmmmmmmrrrrrrrIImKK",
    "KKmFFFFrrrrrmmrrrrrppppppppppprmmmmmrrrrrrIIImKK",
    "KKKmFFFFFrFFFmrrrrrrrrrrrrrrrrrmmmmFIIrmIIIImKKK",
    ".KKKmmFFFFFFFFFFFrrrrrrrrrrrrrrmmFFFFmIIIIIKKKK.",
    "..KKKKmmFFFmFFFFFFFFFFFFFFFFFFFFFFFFmmmIIKKKKK..",
    "...KKKKmmmmmmmmmFFFFFFFFFFFFFFFFFFmmmmmKKKKK....",
    ".....KKKKKKKKmmmmmmmmmmmmmmmmmmmmmmmKKKKKK......",
    "......KKKKKKKKKKKmmmmmmmmmmmmmKKKKKKKKKK........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "................KKKKKKKKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const lift = pulse(t, 1, 16, 20, 40) - .25 * pulse(t, 37, 43, 45, 54);
    frock.rows.forEach((row, j) => {
      const y = frock.y + j;
      const flare = Math.max(0, y + 3) * lift / 27;
      const width = Math.round(row.length * (1 + .11 * flare));
      const left = Math.round((1 - width) / 2);
      for (let x = 0; x < width; x++) {
        const k = Math.round(x * (row.length - 1) / (width - 1));
        dot(left + x, y - Math.round(2 * flare), row[k]);
      }
    });
    return canvas;
  };
})();
return dress_16bit;
},
function(){
const shorts_16bit = (() => {
  // 半ズボン　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 62;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cf7834",
    T: "#eea651", Y: "#fff393", I: "#ffdf93"
  };

  const pants = { x: -23, y: -21, rows: [
    "............KKKKK.............KKKKK............",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKHJHKKKKKKKKKKKKKKKHJHKKKKKKKK.....",
    "....KKKHJJJJHIIIHJJJJJJJJJJJJJHIIIHJJJJHKKK....",
    "....KKHIIIIIHOOJHIIIIIIHIIIIIIHOOJHIIIIIHKK....",
    "....KKHTTTTTHOOJHTTTTTYYHTTTTTHOOJHTTTTJHKKK...",
    "...KKKHTTTTTHOOJHTTTTHYYHHTTTTHOOJHTTTTJHHKK...",
    "...KKHHJTTTTHOOJHTTTTTHHHTTTTTHOOJHTTTJJHHKK...",
    "...KKHHHJJJJHJJJHJJJJJJHJJJJJJHJJJHJJJJHHHKK...",
    "...KKHJHHHHHHHJHHHHHHHHHHHHHHHHHJHHHHHHHJHKKK..",
    "..KKKJJTTIIIHHHHITTTTTHTTJTIIIIHHHHTOOOJJHHKK..",
    "..KKHJOTTIIHJIIIITTTTTHTTJTIIIIIIJHHOOOJJHHKK..",
    "..KKHJOTTIIJHIIITTTTTTHTTJTTIIIITIJHOOOJJJHKK..",
    "..KKHJOTTIHJIIIITTTTTTHTTJTTIIIITIJHHOOJJJHKK..",
    "..KKHJOTTHJIIIIITTTTTTHTTJTTTIIITTIJHHOOJJHKK..",
    "..KKHJOTIJHIIIITTTTTTTHTTJTTTTIIITTIJHOOJJHKK..",
    "..KKHJOTHJIIIIITTTTTTTHTTJTTTTTTITTIJHHOJJHKK..",
    "..KKHJOHJIIIIIITTTTTTTHTTJTTTTTTTTTTIJHHJJHKKK.",
    ".KKKHJOJHIIIIITTTTTTTTHTTJTTTTTTTTTTTIJHJJHHKK.",
    ".KKHJJHJIIIIIITTTTTTTTHTTJTTTTTTTTTTTIJHHJHHKK.",
    ".KKHJJJHIIIIITTTTTTTTTHTJTTTTTTTTTTTTOIJHJJHKK.",
    ".KKHJOOTIIITTTTTTTTTTTHTJTTTTTTTTTTTTOOOOJJHKK.",
    ".KKHJOOTITTTTTTTTTTTTTHJTTTTTTTTTTTTTOOOOJJHKK.",
    ".KKHJOOTTTTTTTTTTTTTTOHOOTTTTTTTTTTTTTOOOJJHKK.",
    ".KKHJOOTTTTTTTTTTTTTTOOJJOOTTTTTTTTTTTOOOJJHKK.",
    ".KKHJOOTTTTTTTTTTTTTOOJJJOOOTJJTTTTTTTOOOJJHKK.",
    ".KKHJOOTTTTTTTJJTTTTOOJHJJOOTTJJJJJTTTOOOJJHKK.",
    ".KKHJOOTTTTJJJJJTTTOOJHHHJOOOTJJJJJJJJOOOJJHKK.",
    ".KKHJOOTTTJJJJJTTTTOOJHHHJJOOTTJJJJJJJOOOJJHKK.",
    ".KKHJOOTTTJJJJJTTTOOJHHKHJJOOOTTTTJJJJOOOJJHKKK",
    "KKKHJOOTTJJJJJTTTTOOJHHKHHJJOOTTTTTTTTOOOOJHHKK",
    "KKHHHOOTTJJJTTTTTOOJJHHKHHJJOOOTTTTTOOOOOOHHHKK",
    "KKHTTTHHHHHTOOOOOOOJHHKKHHHJJOOTTOOOHHHHHTTTHKK",
    "KKHTIIIITTTHHHHHHOJJHHKKKHHJJOHHHHHHTTIIIITTHKK",
    "KKHTIIIIIIIIIITTHHHHHHKKKHHHHHHTTIIIIIIIIITTHKK",
    "KKHTTTTIIIIIIIIIIITHHHKKKHHHTTIIIIIIIIITTTTTHKK",
    "KKHTTTTTTTTTTIIIIITHHKKKKHHHTTIIIITTTTTTTTTTHKK",
    "KKHTTTTTTTTTTTTTTTTHHKKKKKHHHTTTTTTTTTTTTTTTHKK",
    "KKHHHHHTTTTTTTTTTTHHHKK.KKHHHTTTTTTTTTTTHHHHHKK",
    "KKKKKKHHHHHHHHTTTTHHKKK.KKKHHTTTTHHHHHHHHHHHKKK",
    ".KKKKKKKKKKKKKHHHHHHKK...KKHHHHHHHHHHHHHKKKKKK.",
    ".....KKKKKKKKKKKKKKKKK...KKKHHHHKKKKKKKKKKKKK..",
    ".............KKKKKKKK.....KKKKKKKKKKKKKKK......",
    "...........................KKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 30, 1, 1);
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
    const t = frame % 42;
    const kick = pulse(t, 2, 12, 15, 30);
    pants.rows.forEach((row, j) => {
      const y = j + pants.y;
      const spread = Math.round(kick * Math.max(0, y - 2) / 10);
      for (let i = 0; i < row.length; i++) {
        const x = i + pants.x;
        if (x !== 0 || y <= 6 || !spread) dot(x + Math.sign(x) * spread, y, row[i]);
      }
    });
    if (kick > .6) {
      stroke(-14, 9, -10, 6, 2, "T");
      stroke(8, 7, 13, 9, 2, "O");
    }
    return canvas;
  };
})();
return shorts_16bit;
},
function(){
const apron_16bit = (() => {
  // エプロン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", M: "#781935", E: "#bb1531", R: "#fa3a48",
    P: "#ff827e", I: "#ffe1a0", F: "#fff4d0"
  };

  const tape = { x: -2, y: -1, rows: [
    ".KKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK",
    "KKRRRRRRRRRRRRPPPPPMKK",
    "KKRRRRRRRRRRRRRRRRRMKK",
    "KKRRRRRRRRRRRRRRRRRMKK",
    "KKRRRRRRRRRRRRRRRRRMKK",
    "KKMMMMMMMMMMMMMMMMMMKK",
    "KKMMMMMMMMMMMMMMMMMMKK",
    "KKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKK."
  ] };

  const cloth = { x: -21, y: -28, rows: [
    ".................KKKKKKKKK.................",
    "...............KKKKKKKKKKKKK...............",
    "..............KKKKMMMMMMMKKKK..............",
    ".............KKKMRRRRRRRRRMKKK.............",
    "............KKKRRRPPPRRRRRRRKKK............",
    "...........KKKRPPPPRRRRRRRRRRKKK...........",
    "..........KKKRPPRRRRMMMRRRRRRRKKK..........",
    ".........KKKRPPRRRMKKKKKMRRRRRRKKK.........",
    "........KKKRPPRRRKKKKKKKKKMRRRRRKKK........",
    "........KKMRPRRRKKKK...KKKKRRRRRMKK........",
    "........KKMPRRRKKK.......KKKRRRRMKK........",
    ".......KKKRRRRMKK.........KKMRRRRKKK.......",
    ".......KKMRRRRKKK.........KKKRRRRMKK.......",
    ".......KKMRRRMKK...........KKMRRRMKK.......",
    ".......KKMRRRMKKKKKKKKKKKKKKKMRRRMKK.......",
    ".......KKMRRRMKKKKKKKKKKKKKKKMRRRMKK.......",
    ".......KKMRMMMMMMMMMMMMMMMMMMMMMRMKK.......",
    ".......KKMRMFFFFFFFFFFFFFFFFFFFMMMKK.......",
    ".......KKMMMFFFFFFFFFFFFFFFFFFFMMMKK.......",
    ".......KKKMMEPPPPPPPRRRRRRRRREEMMKKK.......",
    "........KKKMEPPPPPPPRRRRRRRRREEMMKK........",
    "........KKMMEPPPPPPRRRRRRRRRRREMMKK........",
    "........KKMEEPPPPPPRRRRRRRRRRREEMKK........",
    "........KKMEPPPPPPPRRRRRRRRRRREEMKK........",
    ".......KKKMEPPPPPPRRRRRRRRRRRREEMKKK.......",
    ".......KKMMEPPPPPPRRRRRRRRRRRREEMMKK.......",
    "......KKKMEEPPPPPPRRRRRRRRRRRREEMMKKK......",
    ".....KKKMEERPPPPPRRRRRRRRRRRRRREEMMKKK.....",
    "....KKKMMERPPPPPPRRRRRRRRRRRRRREEEMMKKK....",
    "....KKMMERRPPPPPRRRRRRRRRRRRRRREEEEMMKK....",
    "...KKKIIFFFFFFFFFFFFFFFFFFFFFIIIIIIIIKKK...",
    "...KKMIIFFFFFFFFFFFFFFFFFFFFFIIIIIIIIMKK...",
    "...KKMIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIMKK...",
    "..KKKMERRRPRRRRRRRRRRRRRRRRRRRRRRRREEMKKK..",
    "..KKMEEPPRRRRRRRRRRRRRRRRRRRRRRRRRREEMMKK..",
    "..KKMERPPRRRRFFFFFFFFFFFFFIIIIRRRRREEEMKK..",
    "..KKMERPPRRRRFFFFFFFFFFFFFIIIIRRRRREEEMKK..",
    "..KKMERPPRRRREPPPPRRRRRRRRRREERRRRREEEMKK..",
    "..KKMERPPRRREPPPPRRRRRRRRRRRREERRRREEEMKK..",
    ".KKKEEPPPRRREPPPRRRRRRRRRRRRRRERRRRREEEKKK.",
    ".KKMEEPPRRRREPPPRRRRRRRRRRRRRRERRRRREEEMKK.",
    ".KKMEEPPRRRREPPPRRRRRRRRRRRRRRERRRRREEEMKK.",
    ".KKMERPPRRRREEPPRRRRRRRRRRRRRRERRRRREEEMKK.",
    ".KKMERPPRRRRMEEPPRRRRRRRRRRRREMRRRRREEEMKK.",
    ".KKEERPPRRRRRMEEEERRRRRRRRRREMRRRRRREEEEKK.",
    "KKKEERRRRRRRRRMEEEEEEEEEEEEEMRRRRRRREEEEKKK",
    "KKMEEERRRRRRRRRMMMMMMMMMMMMMRRRRRRREEEEEMKK",
    "KKMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMKK",
    "KKMMMEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKK",
    "KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 36, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    for (const side of [-1, 1]) {
      tape.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = i + tape.x;
          const y = tape.y + j + Math.round(.32 * x * Math.sin(t * Math.PI / 24 - x / 11 + side));
          dot(side * (x + 8), y + Math.round(wave), row[i]);
        }
      });
    }
    paint(cloth);
    return canvas;
  };
})();
return apron_16bit;
},
function(){
const thongsandal_16bit = (() => {
  // ビーチサンダル　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 55;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", H: "#773520", O: "#e67926", G: "#ffbf24",
    Y: "#fff18b", I: "#ffe1a0", Q: "#104a64", Z: "#1582b2",
    X: "#31e0dc", z: "#9effe4", c: "#149be9", d: "#4dcfff",
    n: "#a6f2ff"
  };

  const sole = { x: -18, y: -23, rows: [
    "....................KKKKKKKKK...........",
    "..................KKKKKKKKKKKKK.........",
    "................KKKKKQQzQKXQKKKKK.......",
    "...............KKKKZXzzzzznnXXKKKKK.....",
    "..............KKKQXzzzzzzznnnnnXKKKK....",
    ".............KKKZXXzzzzXXXXnnnnnXXKKK...",
    ".............KKZXXXXXXXXXXXXnXnnnXXKK...",
    ".............KKXXXXXXXXXdXddddXnXXXKKK..",
    "............KKKZXXXXZddddddddddXXXXXKKK.",
    "...........KKKZXXXXZddddddddddddXXXXXKK.",
    "..........KKKQXXXXZddddHddddddddXXXXXKK.",
    ".........KKKQXXXXZZdHYYYYYOHdddddXXXXKK.",
    ".........KKQQXXHGGGYYYYOYYOGdddddXXXXKKK",
    "........KKKQXXYGGYYYYYGOYOOIGdddXXXXXXKK",
    ".......KKKQXYHYYYYYYGGGGOOOIGHdddXXXXXKK",
    ".......KKQXYYYYGYYGGHHHHGOIIGHdddXXXXXKK",
    ".......KKXXGYGYGHHHHHQQHHGIIGGdddXXXXXKK",
    "......KKKGGGGGGHQHHQQccHHGIIGHdddXXXXXKK",
    "......KKGGGGGGHQQQQccccHGGIIGGHdZXXXXZKK",
    ".....KKKHHGGHHHQQcccccHHGGIIIGdZZXXXXXKK",
    ".....KKQQGGHHQQcccccccQHGGGIGHHZXXXXXQKK",
    "....KKKQQHHHQcccccccccQHHGIIGGZXXXXXZKKK",
    "...KKKzXXQHccccccccccccHGGIIIHXXXXXZZKK.",
    "..KKKzXXXZccccccccccccHHGGGIGHXXXZZZKKK.",
    ".KKKzXXXZcccccccccccccHHGGGGGGXXZZKKKK..",
    ".KKXzXXZZccccccccccccQHHGGGGGHXXQKKKK...",
    "KKKXXXZZcccccccccccccQHGGGGGHHXQKKK.....",
    "KKZXXXXccccccccccccccHHHGGGHHXQKKK......",
    "KKZXXXcccccccccccccccQHGGGGHXQQKK.......",
    "KKQXXXXccccccccccccccHHGGGGHQQKKK.......",
    "KKQXXXXcccccccccccccQHGGGGHHQKKK........",
    "KKZZXXXZcccccccccccZHHHGGGHKKKK.........",
    "KKQXXXXZcccccccccdZZQHHHGHKKKK..........",
    "KKQXXXXZdcdcdccddZZXXZHQHKKK............",
    "KKKZXXXZZddddddddZXXXZQKKKK.............",
    "KKQZXXXXXZdZZZZZXXXXZQKKKK..............",
    "KKQZZXXXXXXXXXXXXXXZQKKK................",
    "KKKZZZXXXXXXXXXXXXZQQKK.................",
    ".KKQZZZZXXXXXZXZZZZQKKK.................",
    ".KKQQQZZZZZZZZZZQZQKKK..................",
    ".KKKQQQZQQZQQQQQQQKKK...................",
    "..KKKQQQQQQQKKKKKKKK....................",
    "...KKKKKKKKKKKKKKKK.....................",
    "....KKKKKKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 29, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const bendUp = pulse(t, 2, 12, 15, 30);
    sole.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + sole.x;
        const rise = Math.max(0, 5 - x) ** 2 * .008 * bendUp;
        dot(x, j + sole.y - Math.round(rise), row[i]);
      }
    });
    return canvas;
  };
})();
return thongsandal_16bit;
},
function(){
const slipper_16bit = (() => {
  // スリッパ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", j: "#5e2223", H: "#8e3920",
    J: "#b2501e", O: "#d9711a", T: "#f59330", I: "#ffcf78",
    F: "#fff2c8", s: "#ff9462", t: "#ffdab7"
  };

  const insole = { x: -25, y: -10, rows: [
    "...................KKKKKKKK........................",
    "................KKKKKKKKKKKKKKKKKKKKK..............",
    ".............KKKKKKKIIIIIIKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKIIIIFFFFFFFIIIIIIIIKKKKKKKKK......",
    "......KKKKKKKKIIIFFFFFFFFFFFFFFFFFFFFFIIIIHKKK.....",
    "....KKKKKKIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKKKK...",
    "...KKKKIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIKKKK..",
    "..KKKIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIKKK.",
    ".KKKIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIKK.",
    "KKKIFFFFFFFFIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIIKK.",
    "KKIFFFFIIIIIIIIIIIIIIIIIFFFFFFFFFFFFFFFFFIIIIIIIKKK",
    "KKFFFFIWWWWWIIIIIIIIIIIIIFFFFFFFFFFFFFFFFIIIIIIIOKK",
    "KKFFFWWWWWWWWWIIIIIIIIIIIIFFFFFFFFFFFFFFIIIIIIIIOKK",
    "KKFFFFIWWWWWIIIIIIIIIIIIIFFFFFFFFFFFFFIIIIIIIIIIOKK",
    "KKFFFFFIIIIIIIIIIIIIIIIIFFFFFFFFFFIIIIIIIIIIIIIIOKK",
    "KKFFFFFFFFFFIIIIIIIFFFFFFFFFFFIIIIIIIIIIIIIIIIOOOKK",
    "KKIIFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIOOOOOHKK",
    "KKOJIIFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIOOOOOOOHHKKK",
    "KKOOJJIIIIIIFFFFFFIIIIIIIIIIIIIIIIOOOOOOOOOOHHHKKK.",
    "KKHOOOJJIIIIIIIIIIIIIIIIIIIIOOOOOOOOOOOOHHHHHKKKK..",
    "KKKHHOOOTTTTTTIIIIIIIOOOOOOOOOOOOOHHHHHHHHHHKKKK...",
    ".KKKHHHOOOOOOOTTTTTTOOOOOOOOOHHHHHHHHHHHHKKKKK.....",
    "..KKKHHHHHHHHHOOOOOOOOOHHHHHHHHHHHHKKKKKKKKKK......",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKK.........",
    "....KKKKKKKKKHHHHHHHHHHKKKKKKKKKKKKK...............",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK.....................",
    "............KKKKKKKKKKKK..........................."
  ] };

  const upper = { x: -13, y: -20, rows: [
    "................KKKKK...................",
    "............KKKKKKKKKKKKK...............",
    "..........KKKKKKKHHHKKKKKKK.............",
    ".........KKKKHHHHHHOOOOHKKKKK...........",
    "........KKKHHHHOsssssssOOHKKKK..........",
    ".......KKKHHHHsssstttssssOHHKKK.........",
    "....KKKKKHHHHsssFFFFFFttssOOHKKKK.......",
    "...KKKKKHHHsssttFFFFFFtttssOOJKKKK......",
    "..KKKIIIIIIsssstttttttttttsssOJHKKK.....",
    "..KKIIFFFFFIHssttttttttttsssssOJHKKK....",
    ".KKKIFFFFFFFIIsstttttttssssssssOHHKK....",
    "KKKIFWWWWWFFFIIHsssssssssssssssOJHKKK...",
    "KKIFFWWWWWFFFFIIHsssssssssssssssOJHKKK..",
    "KKKIFFHHFFFFFFFIIHssssssssssssssOOHHKK..",
    ".KKKHHHHHFWWFFFIIHsssssssssssssOOOOHKKK.",
    "..KKjjjjHHWWWFFFIIHsssssssssssOOOOOJHKK.",
    "..KKjjjjjHFWWWFFIIHOssssssssOOOOOOOJHKK.",
    "..KKKjjjjjHFWWFFFIIHOOsssOOOOOOOOOOJJKK.",
    "...KKjjjjjHHWWWFFIIHOOOOOOOOOOOOOOOOJKKK",
    "...KKKjjjjjHFWWFFIIHHOOOOOOOOOOOOOOOJHKK",
    "....KKjjjjjHHFFFFIIHHOOOOOOOOOOOOOOOJHKK",
    "....KKKjjjjHHFFFFIIIHOOOOOOOOOOOOOOOJHKK",
    ".....KKjjjjjHFFFFIIIHOOOOOOOOOOOOOOJJHKK",
    ".....KKKjjjjHFFFFIIIHOOOOOOOOOOOOJJJJKKK",
    "......KKjjjjHHFFFIIIHOOOOOOOOOOJJJJJHKK.",
    "......KKKHjjHHFFFIIIIHOOOOOOOJJJJJHHKKK.",
    ".......KKHHHHHFFIIIIIHOOJJJJJJJJHHHKKK..",
    ".......KKKHHHHIIIIIIIHJJJJJJJHHHHKKKK...",
    "........KKKHHHIIIIIIIHJJJHHHHHHKKKKK....",
    ".........KKKHHIIIIIIHHHHHHHHKKKKKK......",
    "..........KKHIIIIHHHHHHKKKKKKKKK........",
    "..........KKHHHHHKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKK................",
    "...........KKKKKKK......................"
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
    const t = frame % 44;
    paint(insole);
    const press = pulse(t, 5, 15, 17, 28) - .18 * pulse(t, 26, 30, 32, 39);
    stretch(upper, 6, 9, 1 + .03 * press, 1 - .18 * press);
    return canvas;
  };
})();
return slipper_16bit;
},
function(){
const strawhat_16bit = (() => {
  // 麦わら帽子　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#df9337", G: "#ffbf46", Y: "#ffe37b",
    F: "#fff1c0"
  };

  const brim = { x: -26, y: -12, rows: [
    "...................KKKKKKKKKKKKK.....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".........KKKKKKKKKKKGGGGGGGGGGGKKKKKKKKKKK...........",
    ".......KKKKKKKGGGGGGGGGGGGGGGGGGGGGGGKKKKKKK.........",
    ".....KKKKKGGGGGGGGGGTTTTTTTTTTTTTGGGGGGGGKKKKK.......",
    "....KKKKGGGGGGTTTTTTYYYYYYYYYYTTGTTTTTTGGGGKKKKK.....",
    "...KKKGGGGGTTTYYYYYYYOOOOOOOOOOOYYYYYTGTTTGGGKKKK....",
    "..KKKGGGGTTYYYYOOOOOYYYYYYYYYYYYYOOOOOYYTTTTGGOKKK...",
    ".KKKGGGTTYYYOOYYYYYYYYYYYYYYYYYYYYYYYYYOOYTTTTGOKKK..",
    "KKKGGYTYYYOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOYTTTGOKKK.",
    "KKGGGTYYOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOOTTTGOKKK",
    "KKGGYTYOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOOTTGOOKK",
    "KKGGGTYOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYTOTTGOOKK",
    "KKOGGFFOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOOTTOOOKK",
    "KKJOGFFFTOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYTOTTTOOOJKK",
    "KKHJOGFFFFTYYYYYYYYYYYYYYYYYYYYYYYYYYYYYTTTTTTOOOJHKK",
    "KKHJJOGFFFFTTTYYYYYYYYYYYYYYYYYYYYYYYTTTTTTTGOOOJJHKK",
    "KKKHJJOOGFOYYYYTTTTTYYYYYYYYYYTTTTTTTTTTTTOOOOOJJHKKK",
    ".KKHHJJJOOYOYYOTTTTTTTTTTTTTTTTTTTTTTTOGGOOOOJJJHHKK.",
    ".KKKHHHJJJJOOOGOGGOGGTTTTTTTTTTTGGOGGOOOOOJJJJHHHKKK.",
    "..KKKHHHHJJJJJOOOOOOGGOGGGOGGGOOOOOOOOOJJJJJHHHHKKK..",
    "...KKKKHHHHJJJJJJJJJJOOOOOOOOOOOJJJJJJJJJJHHHHKKKK...",
    "....KKKKKHHHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHHHKKKKK....",
    "......KKKKKHHHHHHHHHHJJJJJJJJJJJHHHHHHHHHHKKKKK......",
    "........KKKKKKKHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK........",
    "..........KKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "....................KKKKKKKKKKKKK...................."
  ] };

  const crown = { x: -16, y: -21, rows: [
    ".......KKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKOGGGGGGGGGGGGGOOOKKK.....",
    "....KKKOGFFFFFFFYYYGGGGOOOKKK....",
    "...KKKOGYFFFFFFFYYYYGGGGOOOKKK...",
    "..KKKTTYYYYYYYYYYYYYYGGGGOOOKKK..",
    ".KKKOGYYYTTYYYYYYYYYYYGGGJJOOKKK.",
    "KKKOGYYYYYYYYTTYYTTYYJJGGGGOOOKKK",
    "KKJOGGYYYYYYYYYYYYYYYYGGGGGOOOJKK",
    "KKJOGGGTTYYYYYYYYYYYYGGJJGGOOOJKK",
    "KKJOGGGGYYYTTYYTTYYTTGGGGGGOOOJKK",
    "KKJOOTTGGYYYOOOOOOOOOGGGGGOOOOJKK",
    "KKJOOOOOOTTOOOOOOOOOOOOOOJJOOOJKK",
    "KKJJOOOOOOOOOTTOOTTOOJJOOOOOOJJKK",
    "KKHHOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    "KKHHHHOOOOOOOOOOOOOOOOOOOOHHHHHKK",
    "KKHjjHHHOOOOOOOOOOOOOOOHHHHHjjHKK",
    "KKHjjjjHHHHHHHHHHHHHHHHHHHjjjjHKK",
    "KKHjjJJJJHHHHHHHHHHHHHHjjjjjjjHKK",
    "KKHjjJJJJJJJjjjjjjjjjjjjjjjjjjHKK",
    "KKHjjjjjJJJJjjjjjjjjjjjjjjjjjjHKK",
    "KKHHjjjjjjjjjjjjjjjjjjjjjjjjjHHKK",
    "KKKHHHjjjjjjjjjjjjjjjjjjjjjHHHKKK",
    ".KKHHHHHHjjjjjjjjjjjjjjjjHHHHHKK.",
    ".KKKKHHHHHHHHHjjjjjjHHHHHHHHKKKK.",
    "..KKKKKHHHHHHHHHHHHHHHHHHHKKKKK..",
    "....KKKKKKKKHHHHHHHHHKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 36, 1, 1);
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
    const t = frame % 56;
    const flick = pulse(t, 3, 17, 20, 36) - .34 * pulse(t, 32, 39, 41, 51);
    brim.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + brim.x;
        const tip = Math.max(0, x - 6) / 20;
        dot(x, j + brim.y - Math.round(6 * tip * tip * flick), row[i]);
      }
    });
    paint(crown);
    return canvas;
  };
})();
return strawhat_16bit;
},
function(){
const scarf_16bit = (() => {
  // マフラー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", M: "#781935", E: "#bb1531", R: "#fa3a48",
    P: "#ff827e", F: "#fff4d0"
  };

  const tail = { x: -7, y: -8, rows: [
    ".KKKKKKKKKKKKKK.",
    "KMRRRRMMMMMMMMMK",
    "KERRRRRRRREEEEMK",
    "KERRRRRRRREEEEMK",
    "KERRRRRRRREEEEMK",
    "KERRRRRRRREEEEMK",
    "KERRRRRRRREEEEMK",
    "KERRRRRRRREEEEMK",
    "KERRRRRRRRREEEMK",
    "KERPPRRRRRREEEMK",
    "KERPPRRRRRREEEMK",
    "KERPPRRRRRREEEMK",
    "KERPPRRRRRREEEMK",
    "KRRPPRRRRRREEEMK",
    "KRRPPRRRRRREEEMK",
    "KRRPPRRRRRREEEMK",
    "KRRPPRRRRRREEEMK",
    "KRRPPRRRRRREEEMK",
    "KRRPPRRRRRREEEMK",
    "KRRPPRRRRRRREEMK",
    "KFFFFFFRRRRREEMK",
    "KRRRRRRFFFFFFFMK",
    "KPPPPPPRRRRREEMK",
    "KRRRRRRPPPPPPPMK",
    "KEEEEERRRRRREEMK",
    "KRMMRMMRMERMERMK",
    "KRMKRMMRMMRMMRMK",
    "KRMKRMKRMKRMMRMK",
    "KRMKRMKRMKRMKRMK",
    "KMMKMMKMMKMMKMMK",
    "KMMKMMKMMKMMKMMK",
    ".KK.KK.KKKMMKKK.",
    ".........KMMK...",
    "..........KK...."
  ] };

  const wrap = { x: -22, y: -22, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKERRRRRRRRRRRRRRRRRRRRRRRRREKKK......",
    ".....KKKERRRRPPPPPRRRRRRRRRRRRRRRRRREKKK.....",
    "....KKKERPPPPPPPPPMMMMMMMMMRRRPPPPPRREKKKKK..",
    "..KKKKERRPPPPPMMMMKKKKKKKKKMMMMMMRRRRREKKKKK.",
    ".KKKKERRRMMMKKKKKKKKKKKKKKKKKKKKKMMMRRREKEKK.",
    ".KKMERRMMMKKKKKKKKKKKKKKKKKKKKKKKKKMMMREEEKK.",
    "KKKEMMMMMKKKKKKKKKK.......KKKKKKKKKKMEEEEEKKK",
    "KKERREMMKKKKKK..............KKKKKKKEEEEEEMEKK",
    "KKERRRREMMKKKKKKKKK.....KKKKKKKKKEEEEEEEEMEKK",
    "KKERRRPPPRMMKKKKKKKKKKKKKKKKKMMEERREEEEEEMEKK",
    "KKMRRRPPPPPPRRRMMMKKKKKKKMMMMERRRREEEEEEEEMKK",
    "KKMRRRRRPPPPPPRRRRRRRRMMMMMRRRRREEEEEEEEMMMKK",
    "KKKERRRRRRRPPPRRRRRRRRRRRRRRRRREEEEEEEEEMMKKK",
    ".KKEERRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMMKKK.",
    ".KKKEEERRRRRRRRRRRRRRRRRRREEEEEEEEEEEMMMMKK..",
    "..KKMEEEERRRRRRRRRRRRREEEEEEEEEEEEEMMMMMMKK..",
    "..KKMMMEEEEEERRRREEEEEEEEEEEEEEEEMMMMMMMMKK..",
    "..KKKMMMMMMEEEEEEEEEEEEEEEEEEMMMMMMMMMMMKKK..",
    "...KKKKMMMMMMMMMMEEEEEEMMMMMMMMMMMMMMMKKKK...",
    "....KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK....",
    "......KKKKKKMMMMMMMMMMMMMMMMMMMMMKKKKKK......",
    "........KKKKKKKKKKMMMMMMMMMKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKKKKKKKK...........",
    ".................KKKKKKKKKKK................."
  ] };

  const fold = { x: -4, y: -17, rows: [
    ".....................KK.",
    "...................KKMRK",
    ".................KKMRRRK",
    "...............KKMRRRRMK",
    ".............KKMRRRRRRMK",
    "...........KKMRRRRRRRMK.",
    ".........KKMRRPPRRRRRMK.",
    ".......KKMRRPPPPRRRRMMK.",
    ".....KKMRRPPPPPRRRRMMK..",
    "...KKMRRPPPPPRRRRMMMK...",
    ".KKMRRRRPPPRRRRRMMMK....",
    "KMRRRRRRRRRRRRRMMMK.....",
    "KMMRRRRRRRRRRMMMMK......",
    ".KMRRRRRRRRRMMMKK.......",
    ".KMMRRRRRRMMMKK.........",
    ".KMMMMMMMMMKK...........",
    "..KKKMMMMKK.............",
    ".....KKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 29, 1, 1);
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
    const t = frame % 56;
    const breeze = t * Math.PI / 28;
    bend(tail, (_, y) => 10 + .21 * y * Math.sin(breeze - y / 14), -4);
    bend(tail, (_, y) => -7 - .18 * y * Math.sin(breeze - y / 15 + 2), 2);
    paint(wrap);
    paint(fold);
    return canvas;
  };
})();
return scarf_16bit;
},
function(){
const sunglasses_16bit = (() => {
  // サングラス　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", a: "#141938",
    b: "#223271", g: "#43368b", h: "#6851c0", i: "#ab95fe"
  };

  const rim = { x: -26, y: -11, rows: [
    "........KKKKKKKKKKKKK...........KKKKKKKKKKKKK........",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKSSSSSSSSBBBKKKKKKKKKKKKKSSSSSSSSBBBKKKKKKKK.",
    "KKKDDDBBBSSSSSSSSBBBBBBBBBBBBBBBBSSSSSSSSBBBBBBDDDKKK",
    "KKDAAADBBBBBBBBBBBBBBBDDDDDDDDDBBBBBBBBBBBBBBBDAAADKK",
    "KKDAAABBBBBBBBBBBBBBBBBSSSSSSSBBBBBBBBBBBBBBBBBAAADKK",
    "KKKDDDBBBBBBBBBBBBBBBBBDDDDDDDBBBBBBBBBBBBBBBBBDDDKKK",
    ".KKKKDBBBBBBBBBBBBBBBBBDKDDDKDBBBBBBBBBBBBBBBBBDKKKK.",
    ".KKKKDBBBBBBBBBBBBBBBBBDKKKKKDBBBBBBBBBBBBBBBBBDKKKK.",
    "..KKKDBBBBBBBBBBBBBBBBBDKKKKKDBBBBBBBBBBBBBBBBBDKKK..",
    "..KKKDDBBBBBBBBBBBBBBBDDKKKKKDDBBBBBBBBBBBBBBBDDKKK..",
    "..KKKDDDBBBBBBBBBBBBBDDDKKKKKDDDBBBBBBBBBBBBBDDDKKK..",
    "..KKKDDDDBBBBBBBBBBBDDDDKKKKKDDDDBBBBBBBBBBBDDDDKKK..",
    "..KKKDDDDDDDDDDDDDDDDDDDKKKKKDDDDDDDDDDDDDDDDDDDKKK..",
    "..KKKDDDDDDDDDDDDDDDDDDDKKKKKDDDDDDDDDDDDDDDDDDDKKK..",
    "..KKKDDDDDDDDDDDDDDDDDDDKKKKKDDDDDDDDDDDDDDDDDDDKKK..",
    "..KKKKDDDDDDDDDDDDDDDDDKKKKKKKDDDDDDDDDDDDDDDDDKKKK..",
    "..KKKKKDDDDDDDDDDDDDDDKKKKKKKKKDDDDDDDDDDDDDDDKKKKK..",
    "...KKKKKDDDDDDDDDDDDDKKKKK.KKKKKDDDDDDDDDDDDDKKKKK...",
    "....KKKKKDDDDDDDDDDDKKKKK...KKKKKDDDDDDDDDDDKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKK.....KKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKK.......KKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKK.........KKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKK...........KKKKKKKKKKKKK........"
  ] };

  const lenses = { x: -20, y: -7, rows: [
    "...aaaaaaaaaaa.............aaaaaaaaaaa...",
    "..aCCCCaaaaaaaa...........aCCCCaaaaaaaa..",
    ".aaBBBaaaaaaaaaa.........aaBBBaaaaaaaaaa.",
    "aaBBBaaaaaaaaaaaa.......aaBBBaaaaaaaaaaaa",
    "aBBBaaaaaaaaaaaaa.......aBBBaaaaaaaaaaaaa",
    "bBBaaaaaaaaaaaaab.......bBBaaaaaaaaaaaaab",
    "bbaaaaaaaaaaaaabb.......bbaaaaaaaaaaaaabb",
    "abbaaaaaaaaaaabba.......abbaaaaaaaaaaabba",
    "agbbbbbbbbbbbbbga.......agbbbbbbbbbbbbbga",
    "aghbbbbbbbbbbbhga.......aghbbbbbbbbbbbhga",
    "aghhhhhhhhhhhhhga.......aghhhhhhhhhhhhhga",
    "aaghhhhhhhhhhhgaa.......aaghhhhhhhhhhhgaa",
    ".aaghhhhhhiiigaa.........aaghhhhhhiiigaa.",
    "..aaghhhhhhhgaa...........aaghhhhhhhgaa..",
    "...aagggggggaa.............aagggggggaa...",
    "....aaaaaaaaa...............aaaaaaaaa...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 58;
    paint(rim);
    paint(lenses);
    if (t < 32) reflect(lenses, t * 2 - 31);
    return canvas;
  };
})();
return sunglasses_16bit;
}
]);
