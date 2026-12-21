window.pixelBatch("1751-16bit",[
function(){
const vinylrecord_16bit = (() => {
  // レコード　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#110f21", D: "#201b30", B: "#37304c", S: "#625e82",
    A: "#a5aacb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", Y: "#fff18b", I: "#ffe1a0"
  };

  const disc = { x: -25, y: -25, rows: [
    ".....................KKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "...............KKKKKKKDDDDDDDKKKKKKK...............",
    ".............KKKKKDDDDBBBBBBBDDDDKKKKK.............",
    "...........KKKKKDDBBBBDDDDDDDBBBBDDKKKKK...........",
    "..........KKKKDDBBDDDDDDDDDDDDDDDBBDDKKKK..........",
    ".........KKKDDBBDDDDDDBBBBBBBDDDDDDBBDDKKK.........",
    "........KKKDBBDDDDDBBBDDDDDDDBBBDDDDDBBDKKK........",
    ".......KKKDBBDDDBBBDDDDDDDDDDDDDBBBDDDBBDKKK.......",
    "......KKKDBDDDDBBDDDDDBBBBBBBDDDDDBBDDDDBDKKK......",
    ".....KKKDBDDDBBDDDDBBBDDDDDDDBBBDDDDBBDDDBDKKK.....",
    "....KKKDBDDDBBDDDBBDDDDDDDDDDDDDBBDDDBBDDDBDKKK....",
    "....KKDBBDDBBDDDBDDDDDDDDDDDDDDDDDBDDDBBDDBBDKK....",
    "...KKKDBDDBBDDBBDDDDDDDBBBBBDDDDDDDBBDDBBDDBDKKK...",
    "...KKDBDDDBDDBBDDDDDBBBDDDDDBBBDDDDDBBDDBDDDBDKK...",
    "..KKKDBDDBDDDBDDDDBBDDDKKKKKDDDBBDDDDBDDDBDDBDKKK..",
    "..KKDBDDBBDDBDDDDBBDDKKEEEMMKKDDBBDDDDBDDBBDDBDKK..",
    ".KKKDBDDBDDBDDDDBBDKEEEPPPPPEMKKDBBDDDDBDDBDDBDKKK.",
    ".KKDBDDDBDDBDDDBBDKERPPRRRRRPPMMKDBBDDDBDDBDDDBDKK.",
    ".KKDBDDBDDBDDDDBDKERPRRRRRRRRRPMMKDBDDDDBDDBDDBDKK.",
    ".KKDBDDBDDBDDDBDDERPRRRRRRRRRRRPMKDDBDDDBDDBDDBDKK.",
    "KKKDBDDBDDBDDDBDKEPRRRRRRRRRRRREPMKDBDDDBDDBDDBDKKK",
    "KKDBDDBDDBDDDDBDKEPRRRRRYYYRRRREPMKDBDDDDBDDBDDBDKK",
    "KKDBDDBDDBDDDBDKEPRRRRRYYKYYRRRREPMKDBDDDBDDBDDBDKK",
    "KKDBDDBDDBDDDBDKEPRRRRYYK.KYYRRREPMKDBDDDBDDBDDBDKK",
    "KKDBDDBDDBDDDBDKEPRRRRYK...KYRRREPMKDBDDDBDDBDDBDKK",
    "KKDBDDBDDBDDDBDKMPRRRRYYK.KYYRREMPMKDBDDDBDDBDDBDKK",
    "KKDBDDBDDBDDDBDKMPRRRRRYYKYYRRREMPMKDBDDDBDDBDDBDKK",
    "KKDBDDBDDBDDDDBDKEPRRRRRYYYRRRREPMKDBDDDDBDDBDDBDKK",
    "KKKDBDDBDDBDDDBDKMPRRRRRRRRRRREMPMKDBDDDBDDBDDBDKKK",
    ".KKDBDDBDDBDDDBDDKMPRRRRRRRRREMPMKDDBDDDBDDBDDBDKK.",
    ".KKDBDDBDDBDDDDBDKMMPEERRREEEMPMMKDBDDDDBDDBDDBDKK.",
    ".KKDBDDDBDDBDDDBBDKMMPPEEEMMPPMMKDBBDDDBDDBDDDBDKK.",
    ".KKKDBDDBDDBDDDDBBDKKMMPPPPPMMKKDBBDDDDBDDBDDBDKKK.",
    "..KKDBDDBBDDBDDDDBBDDKKMMMMMKKDDBBDDDDBDDBBDDBDKK..",
    "..KKKDBDDBDDDBDDDDBBDDDKKKKKDDDBBDDDDBDDDBDDBDKKK..",
    "...KKDBDDDBDDBBDDDDDBBBDDDDDBBBDDDDDBBDDBDDDBDKK...",
    "...KKKDBDDBBDDBBDDDDDDDBBBBBDDDDDDDBBDDBBDDBDKKK...",
    "....KKDBBDDBBDDDBDDDDDDDDDDDDDDDDDBDDDBBDDBBDKK....",
    "....KKKDBDDDBBDDDBBDDDDDDDDDDDDDBBDDDBBDDDBDKKK....",
    ".....KKKDBDDDBBDDDDBBBDDDDDDDBBBDDDDBBDDDBDKKK.....",
    "......KKKDBDDDDBBDDDDDBBBBBBBDDDDDBBDDDDBDKKK......",
    ".......KKKDBBDDDBBBDDDDDDDDDDDDDBBBDDDBBDKKK.......",
    "........KKKDBBDDDDDBBBDDDDDDDBBBDDDDDBBDKKK........",
    ".........KKKDDBBDDDDDDBBBBBBBDDDDDDBBDDKKK.........",
    "..........KKKKDDBBDDDDDDDDDDDDDDDBBDDKKKK..........",
    "...........KKKKKDDBBBBDDDDDDDBBBBDDKKKKK...........",
    ".............KKKKKDDDDBBBBBBBDDDDKKKKK.............",
    "...............KKKKKKKDDDDDDDKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32 - 2.25;
    const dx = Math.cos(a), dy = Math.sin(a);
    disc.rows.forEach((row, j) => {
      const y = disc.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = disc.x + i;
        const r = Math.hypot(x, y);
        const d = Math.abs(x * dy - y * dx);
        let color = row[i];
        if (r > 10 && r <= 22.3 && d <= r * .34) {
          const groove = color === "B";
          color = d < r * .10 ? (groove ? "A" : "S") : (groove ? "S" : "B");
        }
        if (r > 3 && r <= 7.2 && (x * dx + y * dy) > r * .58) color = d < r * .33 ? "I" : "P";
        dot(x, y, color);
      }
    });
    return canvas;
  };
})();
return vinylrecord_16bit;
},
function(){
const turntable_16bit = (() => {
  // レコードプレーヤー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#242036", B: "#494763", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", R: "#f33743",
    j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", Y: "#fff393"
  };

  const deck = { x: -26, y: -21, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK...",
    "..KKKOOTTTTTTTTTTTTCCCCCCCTTTTTTTTTTTTTTTTTTOOOHKKK..",
    ".KKKOOTTTTTTTTTCCCCDDDDDDDCCCCTTTTTTTTTTTBBBTOOOHKKK.",
    "KKKOOTTTTTTTTCCCDDDDBBBBBDDDDCCCTTTTTTSSSSSSSBOOOHKKK",
    "KKHOOTTTTTTTCDDDBBBBDDDDDBBBBDDDCTTTTTSAWWAASBBOOHHKK",
    "KKHOOTTTTTCCDDBBDDDDDDDDDDDDDBBDDCCTTSSAWWAASSBOOHHKK",
    "KKHOOTTTTCCDDBBDDDDDBBBBBDDDDDBBDDCCTSSAAAAASSBDOHHKK",
    "KKHOOTTTCCDDBDDDDBBBDDDDDBBBDDDDBDDCCSSSSSSSSSBDOHHKK",
    "KKHOOTTTCDDBDDDDBDDDDDDDDDDDBDDDDBDDCDSSSSSSSBBDOHHKK",
    "KKHOOTTCDDBDDDDBDDDDBBBBBDDDDBDDDDBDDCSSSSSSSBDOOHHKK",
    "KKHOOTTCDDBDDDBDDDBBDDDDDBBDDDBDDDBDDCDDDBBBDDDOOHHKK",
    "KKHOOTCCDDBDDDBDDBDDDBBBDDDBDDBDDDBDDCCDDDDDDDOOOHHKK",
    "KKHOOTCDDBDDDBDDBDDDAWWSDDDDBDDBDDDBDDCTTDDDTTOOOHHKK",
    "KKHOOTCDDBDDDBDDBDDDDSSSDDDDBDDBDDDBDDCTTTTTTTOOOHHKK",
    "KKHOOTCDDBDDDBDDBDDDDSSSDDDDBDDBDDDBDDCTTTTTTTOOOHHKK",
    "KKHOOTCCDDBDDDBDDBDDDDDDDDDBDDBDDDBDDCCTTTTTTTOOOHHKK",
    "KKHOOTSCDDBDDDBDDDBBDDDDDBBDDDBDDDBDDCSTTTTTTTOOOHHKK",
    "KKHOOTDCDDBDDDDBDDDDBBBBBDDDDBDDDDBDDCDTTTTTTTOOOHHKK",
    "KKHOOTDSCDDBDDDDBDDDDDDDDDDDBDDDDBDDCSDTTTTTTTOOOHHKK",
    "KKHOOTTSCCDDBDDDDBBBDDDDDBBBDDDDBDDCCSTTTTTTTTOOOHHKK",
    "KKHOOTTDSCCDDBBDDDDDBBBBBDDDDDBBDDCCSDTTTTTTTTOOOHHKK",
    "KKHOOTTDDSCCDDBBDDDDDDDDDDDDDBBDDCCSDDTTTTTTTTOOOHHKK",
    "KKHOOTTTDDSSCDDDBBBBDDDDDBBBBDDDCSSDDTTDBBBBBDOOOHHKK",
    "KKHOOTTYTDDSSCCCDDDDBBBBBDDDDCCCSSDDTTDWWWAAAADOOHHKK",
    "KKHOOTYYYTDDSSSCCCCDDDDDDDCCCCSSSDDTTTDRRRSSSBDOOHHKK",
    "KKHOODDYDDJDDSSSSSSCCCCCCCSSSSSSDDJJJJDRRRSSBBDOOHHKK",
    "KKHOOODDDTTTDDDDSSSSSSSSSSSSSDDDDTTTTTDDBBBBBDDOOHHKK",
    "KKHHOOODTTTTTDDDDDDDSSSSSDDDDDDDTTTTTTTDDDDDDDOOHHHKK",
    "KKjHHOOOOOOOOOOODDDDDDDDDDDDDOOOOOOOOOOOOOOOOOOHHHjKK",
    "KKjJHHOOOOOOOOOOOOOODDDDDOOOOOOOOOOOOOOOOOOOOOHHHHjKK",
    "KKjJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHjKK",
    "KKjJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOJJJHHjKK",
    "KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKKK",
    ".KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK.",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const arm = { x: 7, y: -16, rows: [
    "........KKK...",
    ".......KSSSK..",
    "......KAWWSSK.",
    ".....KDAWWSSDK",
    ".....KDAAASSDK",
    ".....KDDSSSDDK",
    "......KDDDDDK.",
    ".......KDDDK..",
    ".......KCBBK..",
    ".......KCBBK..",
    ".......KCBBK..",
    ".......KCBBK..",
    ".......KWBBK..",
    "......KWCBBK..",
    ".....KWBCBBK..",
    "..KKKWBBBBK...",
    ".KDBBDBBBK....",
    "KDCCCCDBK.....",
    "KDBSBBDK......",
    "KRRRBDDK......",
    "KRRRDDK.......",
    ".KKKKK........"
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
    const lower = pulse(t, 4, 21, 43, 64);
    paint(deck);
    const a = t * Math.PI / 12;
    const x = -4 + Math.round(15 * Math.cos(a));
    const y = -6 + Math.round(11 * Math.sin(a));
    disk(x, y, 1, "W");
    tilt(arm, 16, -12, .65 * lower - .14, 0, Math.round(lower) - 1);
    return canvas;
  };
})();
return turntable_16bit;
},
function(){
const videocassette_16bit = (() => {
  // ビデオテープ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#272638", B: "#413f56", S: "#767991",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    R: "#f33743", H: "#773520"
  };

  const cassette = { x: -26, y: -16, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK",
    "KKKBHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKKBHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKKBBBBKKKKKKKKKBBBKDDDDDDDDDDDDDKBBBKKKKKKKKKBBBDKKK",
    "KKKBBBKKASSSSSSKKBKAAAAAAAAAAAAAAAKBKKASSSSSSKKBBDKKK",
    "KKKBBKKADDKKKDDSKKKSRRMMCCCCCCCCCDKKKADDKKKDDSKKBDKKK",
    "KKKBBKSAKKWWWKKDSKKSRRMMCCCCCCCCCDKKSAKKWWWKKDSKBDKKK",
    "KKKBBKAKKWWWWWKKSKKSRRMMCCCCCCCCCDKKAKKWWWWWKKSKBDKKK",
    "KKKBBKSKWWWBWWWKSKKSRRMMCCCCCCCCCDKKSKWWWBWWWKSKBDKKK",
    "KKKBBKKAWWBBBWWAKKKSRRMMCCCCCCCCCDKKKAWWBBBWWAKKBDKKK",
    "KKKBBKKAWBBBBBWAKKKSRRMMCCCCCCCCCDKKKAWBBBBBWAKKBDKKK",
    "KKKBBKKAAWBBBWAAKKKSRRMMCCCCCCCCCDKKKAAWBBBWAAKKBDKKK",
    "KKKBBKSKAAWBWAAKSKKSRRMMCCCCCCCCCDKKSKAAWBWAAKSKBDKKK",
    "KKKBBKSKKAAAAAKKSKKSRRMMCCCCCCCCCDKKSKKAAAAAKKSKBDKKK",
    "KKKBBKSDKKAAAKKDSKKSRRMMAAAAAAAAADKKSDKKAAAKKDSKBDKKK",
    "KKKBBKKSDDKKKDDSKKKDAAAAAAAAAAAAADKKKSDDKKKDDSKKBDKKK",
    "KKKBBBKKSSSSSSSKKBKKDDDDDDDDDDDDDKKBKKSSSSSSSKKBBDKKK",
    "KKKBBBBKKKKKKKKKBBBKKKKKKKKKKKKKKKBBBKKKKKKKKKBBBDKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKKBBDDBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBDDBBKKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    "KKKKKKKBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const flap = { x: -25, y: -16, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKAAAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKBBBBDDSSSSSSSSSSDDDDDDDDDDDDDDDDDDDDSSSSSDDBBBDKK",
    "KKBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDKK",
    "KKDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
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
    const open = pulse(t, 2, 12, 26, 37);
    paint(cassette);
    const angle = 2 * Math.PI * pulse(t, 9, 27, 29, 40);
    for (const x of [-15, 15]) {
      for (let i = 0; i < 3; i++) {
        const a = angle + i * Math.PI * 2 / 3;
        disk(x + Math.round(Math.cos(a) * 3), 1 + Math.round(Math.sin(a) * 3), 1, "K");
      }
    }
    stretch(flap, 0, -15, 1, 1 - .55 * open, 0, -Math.round(2 * open));
    return canvas;
  };
})();
return videocassette_16bit;
},
function(){
const powerbank_16bit = (() => {
  // モバイルバッテリー　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", X: "#1adac3",
    z: "#9effe4", n: "#a6f2ff"
  };

  const pack = { x: -16, y: -25, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBKKK...",
    "..KKKBCWWWWWWWWWWCCCCCAAAAABKKK..",
    ".KKKBCWWWWWWWWWWWWCCCCCAASSBBKKK.",
    "KKKBCWWWWWWWWWWWWWWCCCCCAASSBBKKK",
    "KKDCWWWWWWWWWWWWWWWWCCCCCAASSBDKK",
    "KKCWWWWSSSSSSSSSSSSSSSCCCCAASBDKK",
    "KKCWWWSSBBBBBBBBBBBBBSSCCCAASBDKK",
    "KKCWWSSDDBBDDBBDDBBDDBSSCCAASBDKK",
    "KKCWWSBDDBBDDBBDDBBDDBBSCCCASBDKK",
    "KKCWWSSDDBBDDBBDDBBDDBSSCCCCSBDKK",
    "KKCWWWSSBBBBBBBBBBBBBSSCCCCCSBDKK",
    "KKCWWWWSSSSSSSSSSSSSSSCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCCCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWWWCCCCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWWWCACCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWWCAACCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWWCAAACCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWWAAAAACCCSBDKK",
    "KKCWWWWWWWWWWWWWWWWAAAAAACCCSBDKK",
    "KKCWWWWWWWWWWWWWWWAAAAAAACCCSBDKK",
    "KKCWWWWWWWWWWCWWWAAAAAAAACCCSBDKK",
    "KKCWWWWWWWWWCWWWAAAAAAAAACCCSBDKK",
    "KKCWWWWWWWCCWWWAAAAAAAAAACCCSBDKK",
    "KKCWWWWWCCCWWWAAAAAAAAAAACCCSBDKK",
    "KKCWWWWCCCWWWAAAAAAAAAAAACCCSBDKK",
    "KKCWWCCCCWWWAAAAAAAAAAAACCCASBDKK",
    "KKCWCCCCWWWAAAAAAAAAAAACCCAASBDKK",
    "KKCWWCCWWWAAAAAAAAAAAAACCCAASBDKK",
    "KKCWWCCWWAAAAAAAAAAAAACCCCAASBDKK",
    "KKCCWWCAAAAAAAAAAAAAACCCCCAASBDKK",
    "KKACCWAAAAAAAAAAAAAACCCCCAAASBDKK",
    "KKAACAAAAAAAAAAAAAACCCCCAAAASBDKK",
    "KKDAACWWWWWWWWWWWWWWWWWWAAASSBDKK",
    "KKDSBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDSSAAAAAAAAAAAAAAAAAAAASSSSBDKK",
    "KKDSSSDDDDDDDDDDAAAAACCCCCSSSBDKK",
    "KKDBSDKKKKKKKKKKDSSSDKKKKKDSBBDKK",
    "KKKDBDKXXXXXXXKKDSSSDKKKKKDBBDKKK",
    ".KKKDBDDDDDDDDDDSSSSSDDDDDBBDKKK.",
    "..KKKDBBSSSSSSSSSBBBBBBBBBBDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    bend(pack, (_, y) => -Math.max(-17, Math.min(y, 16)) * .33);
    for (let i = 0; i < 4; i++) {
      const glow = (t + 7 - i * 6 + 52) % 52;
      if (glow < 27) {
        const x = -4 + i * 4;
        stroke(x + 1, -15, x + 1, -14, 2, glow < 5 ? "z" : "X");
        span(x, -16, 2, "n");
      }
    }
    return canvas;
  };
})();
return powerbank_16bit;
},
function(){
const electricguitar_16bit = (() => {
  // エレキギター　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#883b20", J: "#ad531d",
    T: "#f79f2a", I: "#ffe1ab"
  };

  const guitar = { x: -26, y: -28, rows: [
    ".............................................KKKKK.....",
    "..........................................KKKKKKKKK....",
    ".......................................KKKKKKKAAAKKK...",
    "......................................KKKKKAAAAAAKKKK..",
    "......................................KKAAAAAAAAAHHKK..",
    "......................................KKAAAAAATTTTTKK..",
    "......................................KKAAAHTTTTTTTKK..",
    ".....................................KKKDKHTTTTTTTHKKK.",
    "....................................KKKDHTTTTTTTTTHKKKK",
    "...................................KKKDHTTTTTTTTTHSSSKK",
    "..................................KKKDHJHTTTTTTTHHSSSKK",
    ".................................KKKDHJJJHTTTTTHSSSSSKK",
    "................................KKKDHSJJJJTTTHKKSSSKKKK",
    "...............................KKKDHJJSJJHHTHHSSSSSKKK.",
    "....................KKKKK.....KKKDHJJJJSHHHHHDSSSKKKK..",
    ".................KKKKKKKKK..KKKKDHSJJJJHSHDDHKSSSKKK...",
    "................KKKKKMMMKK.KKKKDHJJSJJHHHDDDKKKKKKK....",
    "...............KKKMMMMMMKKKKKDDHJJJJSHHHDDDKKKKKKK.....",
    "..............KKKMMMMEMKKKKKDDHSJJJJHSHDDDKKK..........",
    ".............KKKMMMPEEMKKKKDDHJJSJJHHHDDDKKK...........",
    "............KKKMMMPEREKKKKDDHJJJJSHHHDDDKKK............",
    "............KKMMMEPRRMKKKDDHSJJJJHSHDDDKKK.............",
    "............KKMMEPRRRMKKDDHJJSJJHHHDDDKKK..............",
    "............KKMMPRRRRMMDDHJJJJSHHHDDDKKK...............",
    "...........KKKMMERRRREDDHSJJJJHSHDDDKKK................",
    "...........KKMMMECCRRDDHJJSJJHHHDDDKKK.................",
    "...........KKMMERCCCDDHJJJJSHHHDDDKKKKKK...............",
    "...........KKMMECCCDDHHHJJJHSHDDDKKKKKKKK..............",
    "..........KKKMMECWWWDDHHHJHHHDDDKKKKKKMKK..............",
    "..........KKMMMECWWWDDHHHHHHDDDKKKKKKMMKK..............",
    "........KKKKMMECWWWWDDDHHHHDDDMMKKKMMMMKK..............",
    ".....KKKKKKMMMECWWWWWDDDHHDDDCCMMMMMMMMKK..............",
    "....KKKKKMMMMECWWWWWWWDDDDDDWCCCEEEEEMKKK..............",
    "...KKKMMEEEEEECWDDWWWWWDDDDCCCREEEEEMMKK...............",
    "..KKKMMEEERRRRCCDDDWWWWWDDDCRRRRREEMMMKK...............",
    "..KKMMEERRPPRRRCWDDDWWWCCDDRRRREEEMMMKKK...............",
    ".KKKMEERPPPPKKRCCWDDDCCCRRREEEEEEMMMKKK................",
    "KKKMEEPPWPPRKKKRCWWDDDCRREMMMMMMMMKKKK.................",
    "KKMERPWWPRRRRKKKWWWWDDDREMMMMMMKKKKKK..................",
    "KKMRRPPRRRRRRRKKKWWWCDDEIMMKKKKKKKK....................",
    "KKMRRRRRRRRRRCCKKKWCCCEIIIKKKKKK.......................",
    "KKMMRRRRRRRRCCCWKKKCCEEMIKKK...........................",
    "KKKMRRRRRRRRRCWWWKKCCEMMMKK............................",
    ".KKMERRRRRRRRRCCCCCCEEMMMKK............................",
    ".KKMERRRRRRRRRCCCCCCIEMMMKK............................",
    ".KKMMERRRRRRRRRCCCRIIIMMKKK............................",
    ".KKMMMEERRRRRRRRIRREIMMMKK.............................",
    ".KKKMMMEERRRRRRIIIEEEMMMKK.............................",
    "..KKKMMMEERRRRRRIEEEMMMKKK.............................",
    "...KKKMMMEEERREEEEMMMKKKK..............................",
    "....KKKKMMMMEEEEMMMMKKKK...............................",
    ".....KKKKMMMMMMMMMMKKK.................................",
    ".......KKKKKKMMMMKKKK..................................",
    "........KKKKKKKKKKKK...................................",
    "............KKKKKK....................................."
  ] };

  const bar = { x: -11, y: 8, rows: [
    "........KKKKK.",
    "......KKDWWWDK",
    ".KKKKKSSDDDDDK",
    "KSSSSSKKDDDDDK",
    "KKKKKKKKKKKKK.",
    ".KKKKKK......."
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
    paint(guitar);
    for (const shift of [-1, 1]) {
      const string = t < 22 ? Math.round(Math.sin(t * 2.4) * (1 - t / 25)) : 0;
      const mid = shift < 0 ? string : -string;
      stroke(-12, 11 + shift, 1, -2 + shift + mid, 1, shift < 0 ? "C" : "A");
      stroke(1, -2 + shift + mid, 18, -19 + shift, 1, "C");
    }
    bar.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i + bar.x, bar.y + j + Math.round(i * .38 * pulse(t, 2, 11, 14, 24)), row[i]);
      }
    });
    return canvas;
  };
})();
return electricguitar_16bit;
},
function(){
const drumkit_16bit = (() => {
  // ドラムセット　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", J: "#af5126",
    O: "#e67926", G: "#ffbf24", Y: "#fff18b", F: "#fff4d0",
    b: "#1552af", c: "#148cef", d: "#4dcfff"
  };

  const stand = { x: -23, y: -15, rows: [
    "......KKK.......................................",
    ".....KCBBK......................................",
    ".....KCBBK............KKK..............KKK......",
    ".....KCBBK...........KDDDK............KBBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBK...........KDDDK............KCBBK.....",
    ".....KCBBKKKKKKKKKKKKKDDDKKKKKKKKKKKKKKCBBK.....",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.....",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.....",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.....",
    ".....KCBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKCBBK.....",
    ".....KCBBK............................KCBBK.....",
    ".....KCBBK............................KCBBK.....",
    ".....KCBBK............................KCBBK.....",
    ".....KBSSK............................KCBBK.....",
    "....KBBSSSK...........................KBSSBK....",
    "....KBBBSSK...........................KSSSBK....",
    "...KBBBBSSSK..........................KSSBBBK...",
    "..KBBBBBBSSSK........................KSSSKBBBK..",
    ".KBBBKKKKKSSSK.......................KSSK.KBBBK.",
    ".KBBK.....KSSK......................KSSSK..KBBK.",
    "KBBBK.....KSSSK.....................KSSK...KBBBK",
    "KBBK.......KSSK....................KSSSK....KBBK",
    ".KK.........KK.....................KSSK......KK.",
    "....................................KK.........."
  ] };

  const tom = { x: -9, y: -10, rows: [
    ".....KKKKKKKKK.....",
    "..KKKKKKKKKKKKKKK..",
    ".KKKKKCCCCCCCKKKKK.",
    "KKKCCWWWWWWWCCCCKKK",
    "KKCWWWWWWWWWWWCCCKK",
    "KKBCCWWWWWWWCCCCBKK",
    "KKDBBBCCCCCCCBBBDKK",
    "KKbWBBBBBBBBBBBWbKK",
    "KKbdAAdBBBBBdSScbKK",
    "KKbdAAdddddddSScbKK",
    "KKbdAAdddddddSScbKK",
    "KKbdAAdddddddSScbKK",
    "KKbdAAdddddddSScbKK",
    "KKbcAAdddddddSScbKK",
    "KKBCAACCCCCCCSSCBKK",
    "KKBBBBBBBBBBBBBBBKK",
    "KKKKDDDDDDDDDDDKKKK",
    ".KKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKK..."
  ] };

  const crash = { x: -11, y: -8, rows: [
    ".........KKKKK.........",
    "........KKKKKKK........",
    ".......KKKBBBKKK.......",
    "......KKKGBBBGKKK......",
    "..KKKKKKFFBBBYYKKKKKK..",
    ".KKKKKKOYYYYYYYOKKKKKK.",
    "KKKGGYYYYYYYYYYGGGGGKKK",
    "KKGGGYYYYGOOOGGGGGGGGKK",
    "KKJGGGGGGGGGGGGGGGGGJKK",
    "KKKJJJJGGGGGGGGGJJJJKKK",
    ".KKKJJJJJJJJJJJJJJJKKK.",
    "..KKKKKKJJJJJJJKKKKKK..",
    "...KKKKKKKKKKKKKKKKK...",
    ".......KKKKKKKKK......."
  ] };

  const bass = { x: -17, y: -6, rows: [
    "..............KKKKKKK...............",
    "...........KKKKKKKKKKKKK............",
    ".........KKKKKKcccccKKKKKK..........",
    ".......KKKKKcccccccccccKKKKK........",
    "......KKKKcccccccccccccccKKKK.......",
    ".....KKKcccccccADDDAcccccccKKK......",
    "....KKKccccAAAABDCDBAAAAccccKKK.....",
    "...KKKcccAAABBWWDDDCBBBAAAcccKKK....",
    "...KKccDDDBBWWWWWWWWWCCBBDDDccKK....",
    "..KKKccDCDWWWWWWWWWWWWWCBDCDccKKK...",
    "..KKccADDDWWWWWWWWWWWWWWCDDDAccKK...",
    "..KKcAABCWWWWWWWWWWWWWWWCCCBAAcKK...",
    ".KKKcAABWWWWWWWWWWWWWWWWWCCBAAcKKK..",
    ".KKcAABCWWWWWWWWWWWWWWWWWCCCBAAcKK..",
    ".KKcAABWWWWWWWWWWWWWWWWWWWCCBAAcKK..",
    ".KKAABCWWWWWWWWWWWWWWWWWWWCCCBAAKK..",
    ".KKDDDCWWWWWWWWWWWWWWWWWWWCCCDDDKK..",
    ".KKDCDCWWWWWWWWWWWWWWWWWWWCCCDCDKK..",
    ".KKDDDCWWWWWWWWWWWWDDDWWWWCCCDDDKK..",
    ".KKAABCCWWWWWWWWWWDDDDDWWCCCCBAAKK..",
    ".KKKAABCWWWWWWWWWDDDDDDDWCCCBAAKKK..",
    "..KKAABCCWWWWWWWWDDDDDDDCCCCBAAKK...",
    "..KKKAABCWWWWWWWWDDDDDDDCCCBAAKKK...",
    "...KKAABCCWWWWWWWWDDDDDCCCCBAAKKK...",
    "..KKKDDDDDCCWWWWWWWDDDCCCDDDADDKKK..",
    "..KKDDDDCDBCCCWWWWWCCCCCBDCDKDDDKKK.",
    ".KKKDDKDDDBBCCCCCCCCCCCBBDDDKKDDDKK.",
    "KKKDDDKKKAAABBBCDDDCBBBAAAKKKKKDDKKK",
    "KKDDDKKKKKKAAAABDCDBAAAAKKKK.KKDDDKK",
    "KKDDKKK.KKKKKKKADDDAKKKKKKK..KKKDDKK",
    "KKKKKK....KKKKKKKKKKKKKKK.....KKKKKK",
    ".KKKK.........KKKKKKK..........KKKK."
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
    const t = frame % 32;
    paint(stand);
    for (const side of [-1, 1]) {
      const hit = side < 0 ? t : (t + 24) % 32;
      const drop = Math.round(3 * pulse(hit, -1, 1, 2, 6));
      paint(tom, side * 8, -7 + drop);
      const ring = (hit + 16) % 32;
      const swing = ring < 12 ? .37 * Math.sin(ring * 1.5) * (1 - ring / 12) : 0;
      crash.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = i + crash.x;
          const y = Math.round(x * (side * .13 + swing));
          dot(side * 16 + x, j + crash.y + y - (side < 0 ? 18 : 15), row[i]);
        }
      });
    }
    const beat = pulse(t, 13, 16, 17, 21) + pulse(t, 21, 24, 25, 29);
    stretch(bass, 0, 22, 1 + beat * .06, 1 - beat * .06);
    return canvas;
  };
})();
return drumkit_16bit;
},
function(){
const musicstand_16bit = (() => {
  // 譜面台　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181528", D: "#28243b", B: "#434265", S: "#667397",
    A: "#abc7ea", C: "#daefff"
  };

  const legs = { x: -19, y: -14, rows: [
    "................KKKKKKK.................",
    "...............KKKKKKKKK................",
    "...............KKDDDDDKK................",
    "...............KKDDDDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "...............KKDSSDDKK................",
    "..............KKKDSSDDKKK...............",
    ".............KKKDBBBBBDKKK..............",
    ".............KKDAAAAAAADKK..............",
    ".............KKDBSSSSBBDKK..............",
    ".............KKDDBBBBBDDKKK.............",
    "...........KKKKADDDDDDDBKKKK............",
    "..........KKKKABDDSSDDDAABKKKK..........",
    ".........KKKAABBDDSSDDDBBABKKKKK........",
    ".......KKKKABBBBDDSSDDDBBBAABKKKK.......",
    "......KKKKABBBBBDDSSDDDKBBBBAABKKKK.....",
    "....KKKKAABBBBBKDDSSDDDKKBBBBBABKKKKK...",
    "..KKKKKABBBBBBKKDDSSDDDKKKKBBBBAABKKKK..",
    ".KKKKAABBBBBKKKKDDSSDDDKKKKKKBBBBAABKKK.",
    "KKKDDDDBBBKKKKKKDDSSDDDKK.KKKKBBBDDDDKKK",
    "KKDDDDDDBKKKK.KKDDDDDDDKK...KKKKDDDDDDKK",
    "KKKDDDDKKKK...KKKDDDDDKKK....KKKKDDDDKKK",
    ".KKKKKKKKK.....KKKDDDKKK.......KKKKKKKK.",
    "..KKKKKK........KKKKKKK.........KKKKKK..",
    ".................KKKKK.................."
  ] };

  const rest = { x: -25, y: -23, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "...KKKBCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAABKKK...",
    "..KKKBSSSSSSSSSSSSSSSSSBBBBBSSSSSSSSSSSSSSSSBBKKK..",
    "..KKDSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK..",
    "..KKDBBBDDDDDDDDDDDDDDDBBBBBDDDDDDDDDDDDDDDBBBDKK..",
    "..KKDBBDDDBBBDDDDBBBDDDBBBBBDDDBBBDDDDBBBDDDBBDKK..",
    "..KKDBBDDBSSSBDDBSSSBDDBBBBBDDBSSSBDDBSSSBDDBBDKK..",
    "..KKDBBDBS...SBBS...SBDBBBBBDBS...SBBS...SBDBBDKK..",
    "..KKDBBDB.....BB.....BDBBBBBDB.....BB.....BDBBDKK..",
    "..KKDBBDB.....BB.....BDBBBBBDB.....BB.....BDBBDKK..",
    "..KKDBBDDB...BDDB...BDDBBBBBDDB...BDDB...BDDBBDKK..",
    "..KKDBBDDDBBBDDDDBBBDDDBBBBBDDDBBBDDDDBBBDDDBBDKK..",
    "..KKDBBDDDBBBDDDDBBBDDDBBBBBDDDBBBDDDDBBBDDDBBDKK..",
    "..KKDBBDDBSSSBDDBSSSBDDBBBBBDDBSSSBDDBSSSBDDBBDKK..",
    "..KKDBBDBS...SBBS...SBDBBBBBDBS...SBBS...SBDBBDKK..",
    "..KKDBBDB.....BB.....BDBBBBBDB.....BB.....BDBBDKK..",
    "..KKDBBDB.....BB.....BDBBBBBDB.....BB.....BDBBDKK..",
    "..KKDBBDDB...BDDB...BDDBBBBBDDB...BDDB...BDDBBDKK..",
    "..KKDBBDDDBBBDDDDBBBDDDBBBBBDDDBBBDDDDBBBDDDBBDKK..",
    "..KKDBBDDDDDDDDDDDDDDDDBBBBBDDDDDDDDDDDDDDDDBBDKK..",
    "..KKDBBDDDDDDDDDDDDDDDDBBBBBDDDDDDDDDDDDDDDDBBDKK..",
    "..KKKBBDDDDDDDDDDDDDDDDBBBBBDDDDDDDDDDDDDDDDBBKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDAAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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
    paint(legs);
    const raise = pulse(t, 2, 16, 24, 41);
    const angle = pulse(t, 11, 20, 23, 35);
    stretch(rest, 0, 4, 1, 1 - angle * .12, 0, -Math.round(5 * raise));
    return canvas;
  };
})();
return musicstand_16bit;
},
function(){
const clarinet_16bit = (() => {
  // クラリネット　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#252033", B: "#3b3a50", S: "#7485a4",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    Y: "#ffed76"
  };

  const tube = { x: -27, y: -27, rows: [
    "...............................................KKK...",
    ".............................................KKKKKK..",
    "............................................KKKKDKKK.",
    "..........................................KKKKDDDDKK.",
    "........................................KKKKKDDCBDKKK",
    ".......................................KKKKDDCCBBDDKK",
    "......................................KKKDDDCBBBDDDKK",
    "....................................KKKKDDDBBBDDDDKKK",
    "...................................KKKKDDBBBBDDDDDKK.",
    "...................................KKYGGBBBBDDDDDKKK.",
    "..................................KKKKYGGBDDDDDDDKK..",
    ".................................KKKKDBYGGDDDDDDKKK..",
    ".................................KKCSBSSYGGDDDDDKK...",
    "................................KKKSCSDDBGGGDDDKKK...",
    "...............................KKKDBSCSDBBGGGDKKK....",
    "..............................KKKDBSDSCSBBBGGGKK.....",
    ".............................KKKDBSDDDSCSBDDGGKK.....",
    "............................KKKDBSDDDBBSSSDKKKKK.....",
    "...........................KKKDBSDDDBBBBSSSKKKK......",
    "..........................KKKDBSDDDBBBBCDSSKK........",
    ".........................KKKDBSDDDBBBBCSSKKKK........",
    "........................KKKDBSDDDBBBBCSSSKKK.........",
    ".......................KKKDBSDDDBBBBCSSSKKK..........",
    "......................KKKDBSDDDBBBBCSSSKKK...........",
    "....................KKKKDBSDDDBBBBCSSSKKK............",
    "...................KKKKDDSDDDBBBBCSSSKKK.............",
    "...................KKWSDSDDDBBBBCSSSKKK..............",
    "..................KKKSWSDDDBBBBCSSSKKK...............",
    ".................KKKDDSWSDBBBBCSSSKKK................",
    "................KKKDDSDSWSBBBCSSSKKK.................",
    "...............KKKDDSDDDSSSBCSSSKKK..................",
    "..............KKKDDSDDDBBSSSSSSKKK...................",
    ".............KKKDDSDDDBBBBSSSSKKK....................",
    "...........KKKKDDSDDDBBBBCSSSKKK.....................",
    "..........KKKKDDSDDDBBBBCSSSKKK......................",
    ".........KKKCSDSDDDBBBBCSSSKKK.......................",
    ".......KKKKKSCSDDDBBBBCSSSKKK........................",
    ".....KKKKKDDDSCSDBBBBCSSSKKK.........................",
    "..KKKKKKDDDDBDSCSBBBCSSSKKK..........................",
    ".KKKKKDDDBBBDDDSCSBDSSSKKK...........................",
    ".KKWABBBBBBBDDBBSSSDSSKKK............................",
    "KKKAWADSSSBBBBBBBSSSKKKK.............................",
    "KKDDAWADSSSSSBBBDDSSKKK..............................",
    "KKKDDAWADSSSSBBDDKKKKK...............................",
    ".KKKDDAAADBBBBBDDKKKK................................",
    "..KKKDDAAADBBBDDKKK..................................",
    "...KKKDDAAADBBDDKK...................................",
    "....KKKDDAAADDDDKK...................................",
    ".....KKKDDAAADDKKK...................................",
    "......KKKDDAAADKK....................................",
    ".......KKKDDAADKK....................................",
    "........KKKDDDDKK....................................",
    ".........KKKDKKKK....................................",
    "..........KKKKKK.....................................",
    "...........KKK......................................."
  ] };

  const key = { x: -3, y: -3, rows: [
    "...K...",
    "..KBK..",
    ".KWWBK.",
    "KBCCCBK",
    ".KBCBK.",
    "..KBK..",
    "...K..."
  ] };

  const arm = { x: -1, y: -3, rows: [
    "....KK.",
    "..KKAAK",
    ".KAWAAK",
    "KWWAAK.",
    "KAAKK..",
    ".KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 34, 1, 1);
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
    const t = frame % 40;
    paint(tube);
    for (let i = 0; i < 5; i++) {
      const x = [9, 5, 1, -5, -9][i];
      const y = -x - 1;
      const press = Math.round(2 * pulse(t - i * 4, 0, 4, 8, 14));
      paint(arm, x, y + 1);
      paint(key, x + press - 2, y + press - 2);
      if (press === 2) dot(x, y, "B");
    }
    if (t < 26) shine(13 - t, t - 9, 1, "W");
    return canvas;
  };
})();
return clarinet_16bit;
},
function(){
const flute_16bit = (() => {
  // フルート　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const flute = { x: -26, y: -18, rows: [
    ".............................................KKKK....",
    "............................................KKKKKK...",
    "..........................................KKKKCCKKK..",
    "........................................KKKKKSCCCKK..",
    "......................................KKKKKSSAACCKKK.",
    ".....................................KKKKSSAACCCCCKK.",
    "...................................KKKKSSAACCCCCCCKKK",
    ".................................KKKKKSAACCSCCAACCBKK",
    "...............................KKKKKSAACCCBBSAAASBBKK",
    ".............................KKKKKSAACCCCCBBSASSBBBKK",
    "............................KKKKSSAACCCCAAABBSBBBBKKK",
    "..........................KKKKSSAACCCCAAAASBBSBBKKKK.",
    "........................KKKKKSAACCCCCAAASSSBBBSKKKK..",
    "......................KKKKKSAACCCCCAAASSSBBBBBSKKK...",
    "....................KKKKKSAACCCCCAAAASSSBBBKKBBBKK...",
    "...................KKKKSSACCCCCAAAASSSBBBKKKWWBBKK...",
    ".................KKKKSSAACCCCAAAASSSBBBBKKWWSSSKKK...",
    "...............KKKKKSAACCCCAAAASSSSBBBKKWWSSSKKKK....",
    ".............KKKKKSAACCCCCAAASSSSBBBKKWWSSSKKKKK.....",
    "...........KKKKKSAACCCWCAAAASSSBBBBKKWSSSKKKKK.......",
    "........KKKKKKSAACCCWWAAAASSSSBBBKKWWSSKKKKK.........",
    ".....KKKKKKKSSACCCWWAAAASSSSBBBKKWWSSSKKKK...........",
    "....KKKKKCWCAACCWWAAAASSSSBBBBKWWSSSKKKK.............",
    "....KKCCCWCDCCCWAAAASSSSSBBBKWWSSSKKKKK..............",
    "..KKKKCWWDDDDCCAAASSSSSBBBKKWSSSKKKKK................",
    ".KKKKCWDDDDDDCCCASSSSBBBBKWWSSKKKKK..................",
    "KKKSABCCDDDDCCCBDSSSBBBKWWSSSKKKK....................",
    "KKSACBCCCDCCCCCBDDBBBKWWSSSKKKK......................",
    "KKSCCSBBBCCCBBBCDDBBWWSSSKKKKK.......................",
    "KKKCCASBBBBBBBSCDDDWSSSKKKKK.........................",
    ".KKAAASSSBBBSBBBCDDSSKKKKK...........................",
    ".KKBSSSSSSSBBBBKKKKKKKKK.............................",
    ".KKKSSSSSSBBBKKKKKKKKK...............................",
    "..KKBSSSSSBKKKKK.....................................",
    "..KKBSBBSSKKKK.......................................",
    "..KKKBBBKKKK.........................................",
    "...KKBKKKKK..........................................",
    "...KKKKKK............................................",
    "....KKK.............................................."
  ] };

  const cap = { x: -3, y: -3, rows: [
    "..ADD..",
    ".AWWDD.",
    "AAWWADD",
    "DAABBSD",
    "DDASCDD",
    ".DDSDD.",
    "..DDD.."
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
    paint(flute);
    for (let i = 0; i < 6; i++) {
      const x = -8 + i * 5;
      const y = Math.round(-x * .55);
      const phase = (t + 48 - i * 3) % 48;
      const press = Math.round(pulse(phase, 0, 3, 7, 10) + pulse(phase, 15, 19, 22, 26));
      paint(cap, x + press, y + press * 2 - 1);
      if (press) disk(x + 1, y + 1, 1, "S");
    }
    if (t < 36) {
      const x = Math.round(t * 1.3) - 22;
      shine(x, Math.round(-x * .55) - 2, 2, "W");
    }
    return canvas;
  };
})();
return flute_16bit;
},
function(){
const panpipes_16bit = (() => {
  // パンフルート　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", j: "#541f25", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", Y: "#fff393",
    I: "#ffd588", F: "#fff1c0"
  };

  const pipes = { x: -26, y: -25, rows: [
    "...KKKKK..KKKKK..KKKKK..KKKKK..KKKKK..KKKKK..KKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKYYYKKKKYYYKKKKYYYKKKKYYYKKKKYYYKKKKYYYKKKKYYYKKK.",
    "KKKYjjjYKKYjjjYKKYjjjYKKYjjjYKKYjjjYKKYjjjYKKYjjjYKKK",
    "KKYjHHHjYYjHHHjYYjHHHjYYjHHHjYYjHHHjYYjHHHjYYjHHHjYKK",
    "KKJYjjjYJJYjjjYJJYjjjYJJYjjjYJJYjjjYJJYjjjYJJYjjjYJKK",
    "KKHJYYYJHHJYYYJHHJYYYJHHJYYYJHHJYYYJHHJYYYJHHJYYYJHKK",
    "KKHIJJJOHHIJJJOHHIJJJOHHIJJJOHHIJJJOHHIJJJOHHIJJJOHKK",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHKK",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHKK",
    "KKHjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjHKK",
    "KKHHIIIYIHHIIIYIHHIIOYIHHOOOYIHHOOOYIHHOOOYIHHOOOYIKK",
    "KKHHHJJYIHHHJJYIHHHJJYIHHHJJYIHHHJJYIHHHJJYIHHHJJYIKK",
    "KKjHHJYIJJHHJYIJJHHJYIJJHHJYIJJHHJYIJJHHJYIJJHHJYIjKK",
    "KKjHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIjKK",
    "KKHjHYIjjjjHYIjjjjHYIjjjjHYIjjjjHYIjjjjHYIjjjjHYIjHKK",
    "KKHIHYIOHHIHYIOHHIHYIOHHIHYIOHHIHYIOHHIHYIOHHIHYIOHKK",
    "KKHIYIHOHHIYIHOHHIYIHOHHIYIHOHHIYIHOHHIYIHOHHIYIHOHKK",
    "KKHjYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHKK",
    "KKjYIIHHIIYIIHHIIYIIHHOOYIOHHOOYIOHHOOYIOHHOOYIOHHjKK",
    "KKjYIJHHHJYIJHHHJYIJHHHJYIJHHHJYIJHHHJYIJHHHJYIJHHHKK",
    "KKYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHYIHHHHHKK",
    "KKHjjjjHHjjjjjHHjjjjjHHjjjjjHHjjjjjHHjjjjjHHjjjjjHHKK",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHKHHHHHKKK",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHJJJJJJJKKKKKKKK.",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHHIIIIOHKKKKKKK..",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHHOOOOOHKK.......",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHITTOOHKHHHHHKKK.......",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKKKKKKK........",
    "KKHYYYYOHHYYYYOHHYYYYOHHYYYYOHHIIIIOHKKKKKKK.........",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHHOOOOOHKK..............",
    "KKHITTOOHHITTOOHHITTOOHHITTOOHKHHHHHKKK..............",
    "KKHITTOOHHITTOOHHITTOOHJJJJJJJKKKKKKKK...............",
    "KKHITTOOHHITTOOHHITTOOHHIIIIOHKKKKKKK................",
    "KKHITTOOHHITTOOHHITTOOHHOOOOOHKK.....................",
    "KKHITTOOHHITTOOHHITTOOHKHHHHHKKK.....................",
    "KKHITTOOHHITTOOHJJJJJJJKKKKKKKK......................",
    "KKHITTOOHHITTOOHHIIIIOHKKKKKKK.......................",
    "KKHITTOOHHITTOOHHOOOOOHKK............................",
    "KKHITTOOHHITTOOHKHHHHHKKK............................",
    "KKHITTOOHJJJJJJJKKKKKKKK.............................",
    "KKHITTOOHHIIIIOHKKKKKKK..............................",
    "KKHITTOOHHOOOOOHKK...................................",
    "KKHITTOOHKHHHHHKKK...................................",
    "KKJJJJJJJKKKKKKKK....................................",
    "KKHIIIIOHKKKKKKK.....................................",
    "KKHOOOOOHKK..........................................",
    "KKKHHHHHKKK..........................................",
    ".KKKKKKKKK...........................................",
    "..KKKKKKK............................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const angle = Math.sin(t * Math.PI / 28) * .09;
    pipes.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = pipes.x + i;
        dot(x, pipes.y + j + Math.round(x * angle), row[i]);
      }
    });
    if (t < 28) {
      const x = Math.floor(t / 4) * 7 - 21;
      const y = Math.round(x * angle) - 20;
      span(x - 2, y + 1, 4, "F");
      if (t % 4 === 1) shine(x - 1, y + 1, 2);
    }
    return canvas;
  };
})();
return panpipes_16bit;
}
]);
