window.pixelBatch("271-16bit",[
function(){
const ringleader_16bit = (() => {
  // サーカス団長　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    s: "#f39964", t: "#ffdab3"
  };

  const uniform = { x: 1, y: 26, rows: [
    "..............KKKKKKKKKKKKKKKKKK....",
    "...KKKKKK..KKKKKKKKKMMMMMMGGGGGOKK..",
    ".KKGGGGGOKKGMRWMMMMMMMMMGGGYYYGGGOK.",
    "KGGGYYYGGGORGGRWWMMMMMMWGGYYYYYGGOK.",
    "KGGYYYYYGGORGGGDDDDDDDDDGGGYYYGGGOHK",
    "KGOOYGGGGGOHRGGDDDDDDDDDDHGGGGGOHHK.",
    ".KOOGGGGGGHRRRGDDDDDDDDDDHHHHHHHHHK.",
    ".KOOHGGHGGHRRRGGGGWWWWWWGGGMHHHKKK..",
    ".KOOKGGHGGRYRRRGGGGWWWWGGGMMMKKKKK..",
    ".KOOKAAAGGYYYRRRGGGWWWWGGGMYMKKKKK..",
    ".KOOWWWAAGRYRRRRRGGGWWGGGGYYYMKKKKK.",
    "..KWWWWWAARRRRRRRGGGGWGGGMMYMMKKKKK.",
    ".KBAWWWAAABRRYRRRRGGGGGGMMMMMMKKKKK.",
    ".KBAAAAAAABRYYYRRRRGGGGMMMMMMMMKKKK.",
    ".KBBAAAAABBRRYRRRMMGGGMMMMMMMMMKKKK.",
    "..KBBAAABBRRRRRMMMMMGMMMMMMMMKKKKKK.",
    "...KBBBBBRRRMMMMMMMMMMMMMKKKKKKKKKK.",
    "..KKMBBBRRMMMMMMMMMKKKKKKKKKKKKKKKK.",
    "..KKMRRMMMMMMKKKKKKKKKKKKKKKKKKKKK..",
    "..KKMMMMMMMKKKKKDDKKKKKKDKKKKKKKKDK.",
    "..KMMMMMMKKKKKBBBDKK..KKBBKKKKKKKDKK",
    ".KKMMMMKKKKKBBBBBDKK..KKBBBBKKKKKDKK",
    ".KKMMKKKKKBBBBBBBDKK..KKBBBBBKKKKDKK",
    ".KKKKKKKKBBBBBBBBDKK..KKBBBBBBKKKDKK",
    ".KKKKKKKKBBBBBBBBDKK..KKBBBBBBBBKDKK",
    "KKKKKK.KKDBBBBBBDDKK..KKDBBBBBBBDDKK",
    "KKKK....KKDDDDDDDKK....KKDDDDDDDDKK.",
    ".K.......KKKKKKKKK......KKKKKKKKKK..",
    "..........KKKKKKK........KKKKKKKK..."
  ] };

  const face = { x: 2, y: 9, rows: [
    ".............KKKKKKK...............",
    ".........KKKKDDDDDDDKKKK...........",
    ".......KKHHHHHHHHstttttDKK.........",
    ".....KKHHHHHHHstttttttttttKK.......",
    "....KHHHHHHHstttttttttttttttK......",
    "...KHHHHHHHstttttttttttttttttK.....",
    "..KHHHHHHHstttttttttttttttttttK....",
    ".KHHHHHHHHHttHHHttttttttttttHHHK...",
    ".KHHHHHHHHHHttttHHHttttttHHHtttK...",
    ".KHHHHHHHHHHttttKKtttttttttKKttK...",
    ".KHHHHHtttHHtttKWWKtttttttKWWKttK..",
    "KKHHHHtttttttttKWWKtttttttKWWKttK..",
    "KKHHHHtttttHtttKHHKttsssttKHHKttK..",
    "KKHHHHtttttHttttKKttsssssttKKttsK..",
    ".KDHHHHtttHHtttttttsssssssKKKKtsKK.",
    ".KKDHHHHHHHKKKtttttKsssssKKKKKKKKKK",
    ".KKKDHHHHHstKKKKKKKKKsssKKKKKKKKKK.",
    "..KKKDDHHssstKKKKKKKKKKKKKKKKKKKK..",
    "...KKKDDDHssstKKKKKKKKKtKKKKKKKK...",
    "....KKKDDDDssssttKKKKtttttKKKKK....",
    ".....KKKKDDDsssssstttttssssKK......",
    "......KKKKKKKDsssssssssssKK........",
    ".......KKKKKKKKKKsssssKKKK.........",
    "..........KKKKKKKKKKKKK............",
    ".............KKKKKKK..............."
  ] };

  const hat = { x: 0, y: 0, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK........",
    "..KKKDDBBBBBBBBDDDDDDDDDDDDDDDDDKKKK........",
    "...KKKDBBBBBBBBDDDDDDDDDDDDDDDDDKKKK........",
    "...KKKDBBBBBBBBDDDDDDDDDDDDDDDDKKKK.........",
    "...KKKDDBBBBBBBDDDDDDDDDDDDDDDDKKKK.........",
    "....KKDDBBBBBBBDDDDDDDDDDDDDDDDKKKK.........",
    "....KKKDBBBBBBDDDDDDDDDDDDDDGGGKKKK.........",
    "....KKKDBBBBBBDDDDDDDDDDDDDYYYGGKK..........",
    "....KKMMRRRRRRRRRRRRRRRRRRHYYYGGHK..........",
    ".....KMMRRRRRRRRRRRRRRRRRRHYYYGGHK...KKK....",
    "..KKKKMMRRRRRRRRRRRRRRRRRRHHGGGHHKKKKAAAK...",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBHHHHHKKKKWWWAAK..",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHKKKKWWWWWAAK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBAWWWAAABK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBAAAAAAABK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBAAAAABBK",
    "..................................KBBAAABBK.",
    "...................................KBBBBBK..",
    "....................................KBBBK...",
    ".....................................KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lift = Math.min(1, Math.max(0, Math.min(t - 5, 50 - t) / 10));
    const bow = Math.min(1, Math.max(0, Math.min(t - 15, 41 - t) / 9));
    const x = Math.round(4 * lift);
    const y = -Math.round(7 * lift);
    for (let j = 0; j <= 17 - y; j++) {
      const u = 31 + Math.round((7 + x) * j / (17 - y));
      disk(u, 31 - j, 4, "K");
      disk(u, 31 - j, 3, "E");
    }
    paint(uniform);
    tilt(face, 18, 27, bow * 0.16, Math.round(3 * bow), Math.round(2 * bow));
    tilt(hat, 38, 15, -0.075 * lift, x, y);
    return canvas;
  };
})();
return ringleader_16bit;
},
function(){
const snowyeti_16bit = (() => {
  // 雪山のイエティ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Q: "#0b5263", Z: "#10959a",
    d: "#64ceff", n: "#bcf4ff"
  };

  const snowman = { x: -1, y: 5, rows: [
    ".........................KKK.....................",
    "........................KKKKK......KKKKKKK.......",
    ".......KKKKKKK......KKKKKKWKKK...KKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKWWWKKKKKKKKOOOOOKKK.....",
    "....KKKKOOOOOKKKKKKKKAAAAWWWKKKKKKGGGGGGGOKKK....",
    "...KKKGGGGGGGOKKCWCCCCCCWWWWWAAAKGGWWGGGGGOKKK...",
    "...KKGGGGGGGGGCCWWWCCCCCWWWWWCCAAWWWWGGGGGOOKK...",
    "..KKKGGGGGGGCCCCWWWWWWWWWWWWWWCWWWWWWGGGGGGOKKK..",
    "..KKGGGGGGGCCCCWWWWWWWWWWWWWWWWWWWWWWGGGGGGOHKK..",
    "..KKGGGGGGCCCWWWWWWWWWWWWWWWWWWWWWWWWAGGGGGOHKK..",
    "..KKGGGGGCCCCWWWWWWWWWWWdddddZZWWWWWWAAGGGOOHKK..",
    "..KKHGGGGCCCWWWWWWWWdddddddddddddZWWAAASGGOHKKK..",
    "..KKKGGGCCCCWWWWWWdddnnnnnnndddddddZCAAAGOHHKK...",
    "...KKHGGCCCCWWWWWddnnnnnnnnnnnddddddZZAASHHKKK...",
    "...KKKHHCCCCCWWWddnnnnnnnnnnnnnddddddZZAAHKKK....",
    "....KKKHCCCCCWWWddnnnnKKKnnnnnndddKKdZZAAKKK.....",
    ".....KKSCCCCCCCdddnnnKKWWKnnnnnddKWWKdZZASKK.....",
    ".....KKSCCCCCCCddddnnKKWWKnnnndddKWWKdZZASKK.....",
    ".....KKSCCCCCCQddddddKKKKKnndddddKKKKdZZQSKK.....",
    ".....KKSACCCCCQZdddddKBBBKdddddddKBBKZZZQSKKK....",
    "....KKKSACCCCCQZddddddKKKdddQQQdddKKdZZZQSCKK....",
    "....KKCCSACCCCCQZddddddddddQQQQQddddZZZQSCCKKK...",
    "...KKKCCSAACCCCQZZddddddddQQQQQQQddZZZZQSCCCKKK..",
    "..KKKCCCSSAACCCCQZZZdddddddQQQQQdZZZZZQSSCCCCKK..",
    "..KKCCCCCSAAAACCQQQZZZZZDWWDDDDDWWDZQQQSCCCCCKKK.",
    ".KKKCCCCCSSAAAAACQQQQZZZDWWDDDDDWWDQQQSSCCCCCCKK.",
    ".KKCCCCCCCSSAAAAAAAQQQQQDWWDDDDDWWDQASSCCCACCCKKK",
    "KKKCCCKCCCCSSAAAAAAAAQQQQQQQQQQQQQAASSCCCCCAKCCKK",
    "KKCCKKKCCCCCSSSAAAAAAAAAAQQQQQAAAASSSCCCCCCAKKKKK",
    "KKKKKKCCCCCCCCSSSAAAAAAAAAAAAAAASSSWWCCCCCCASKKK.",
    ".KKKKKCCCCCCCCWSSSSSSAAAAAAASSSSSSWWWCCCCCCASKK..",
    "....KKCCCCCCCCWWWWSSSSSSSSSSSSSWWWWWWCCCCCCCSKK..",
    "...KKKCCCCCCCCWWWWWWWSSSSSSSWWWWWWWWWCCCCCCCSKK..",
    "...KKCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCSKK..",
    "...KKCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWCCACCCCCKKK..",
    "...KKKKSCCCCCCCWWWWWWWWWWWWWWWWWWWWWCCAAACCCCKK..",
    "....KKKSSAACCCCCWWWWWWWWWWWWWWWWWWWCCAAAAASCCKK..",
    ".....KKKSAACCCCCWWWWWWWWWWWWWWWWWWWCCAAAAASKKKK..",
    "......KKSSAACCCCCWWWWWWWWWWWWWWWWWCCAAAAASSSSKKK.",
    "......KKASSACCCCACCWWWWWWWWWWWWWCCCAAAAASSAASSKK.",
    ".....KKKAASSACAAAAAAWWWWWWWWWWWACCCAAAASSAAASSKKK",
    ".....KKBAAASSAAAAAAAACCWWWWWAAAAACAAAASSAAAASSBKK",
    ".....KKBAAAASSSAAAAAAACCCAAAAAAAAAAASSSAAAAASSBKK",
    ".....KKBAAAAAASSSSAAAAACAAAAAAAAASSSSAAAAAAASSBKK",
    ".....KKKBAAAAAASSSSSSAAAAAAAAASSSSSSBAAAABASSBKKK",
    "......KKBBBAAAABAASSSSSSSSSSSSSSSAAABAAAABSBBBKK.",
    "......KKKBBBBSSBSSSSBBSSSSSSSKBBBBSSBSSSSBBBBKKK.",
    ".......KKKKBBBBBBBBBBBKKKKKKKKKKBBBBBBBBBBBKKKK..",
    "........KKKKKKBBBBBKKKKKKKKKKKKKKKKBBBBBKKKKKK...",
    "..........KKKKKKKKKKKKK........KKKKKKKKKKKKK.....",
    ".............KKKKKKK..............KKKKKKK........"
  ] };

  const mitts = { x: 0, y: 26, rows: [
    "......KKKKKK..........................KKKKKK.......",
    "....KKCCCCCAKK......................KKCCCCCAKK.....",
    "...KCCWWWCCCCAK....................KCCWWWCCCCAK....",
    "..KCWWWWWWWCCCAK..................KCWWWWWWWCCCAK...",
    ".KCCWWWWWWWCCCCAK................KCCWWWWWWWCCCCAK..",
    ".KCWWWWWWWWWCCCAAKKK.............KCWWWWWWWWWCCCAAK.",
    ".KCCWWWWWWWCCCCZZZZZKK..........KKZZZZZWWWWCCCCAAK.",
    "KCCCWWWWWWWCCnnnnnddZZK........KnnnnnddZZWWCCCCCAK.",
    "KSCCCCWWWCCCnnnnnnnddZZK......KnnnnnnnddZZCCCCCAASK",
    "KSCCCCCCCCCdnnnnnnndddZZK....KdnnnnnnndddZZCCCCAASK",
    "KSCCCCCCCCddnnnnnnnddddZK...KddnnnnnnnddddZCCCCAASK",
    ".KACCCCCCCdddnQQnnQQdddZQK..KdddnnnQQddQQdZQCCAAAK.",
    ".KSACCCCCCddddQQddQQdddZQK..KddddddQQddQQdZQCAAASK.",
    ".KSSAACCCCQdddQQddQQddZZQK..KQdddddQQddQQZZQAAASSK.",
    "..KSSAAAAAAQddQQddQQdZZQK....KQddddQQddQQZQAAASSK..",
    "...KSSSAAAAQQdddddddZZQQK....KQQdddddddZZQQASSSK...",
    "....KSSSSSSSQQQZZZZZQQQK......KQQQZZZZZQQQSSSSK....",
    ".....KKKSSSKKQQQQQQQQQK........KQQQQQQQQQSSKKK.....",
    "........KKK..KKKQQQKKK..........KKKQQQKKKKK........",
    "................KKK................KKK............."
  ] };

  const snowball = { x: 18, y: 26, rows: [
    "......KKKKKK.......",
    "....KKAAAAASKK.....",
    "...KAACWWWAAASK....",
    "..KAWWWWWWWWWASK...",
    ".KAWWWWWWWWWWWASK..",
    ".KAWWWWWWWWWWWASSK.",
    ".KWWWWWWWWWWWWWSSK.",
    "KAWWWWWWWWWWWWWASK.",
    "KBWWWWWWWWWWWWWSSBK",
    "KBAWWWWWWWWWWWASSBK",
    "KBAWWWWWWWWCCCASSBK",
    ".KSAWWWWWWWCCCSSSK.",
    ".KBSAAAWWWAAASSSBK.",
    ".KBBSSAAAAASSSSBBK.",
    "..KBBSSSSSSSSSBBK..",
    "...KBBBSSSSSBBBK...",
    "....KBBBBBBBBBK....",
    ".....KKKBBBKKK.....",
    "........KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const t = frame % 44;
    const age = (t + 9) % 44;
    const lift = Math.round(Math.max(0, (age - 4) * (24 - age) / 3.3));
    const paws = Math.round(Math.min(1, Math.max(0, Math.min(8 - age, age - 1) / 3, Math.min(age - 20, 27 - age) / 4)) * 6);
    paint(snowman);
    paint(mitts, 0, -paws);
    paint(snowball, 0, -lift);
    if (age >= 24 && age < 32) {
      const k = age - 24;
      for (let j = -2; j <= 2; j++) {
        disk(27 + j * (4 + k), 36 - Math.round(k * (7 - k) * (j % 2 ? 0.8 : 0.45)), 2, "C");
      }
    }
    return canvas;
  };
})();
return snowyeti_16bit;
},
function(){
const whaleshark_16bit = (() => {
  // 水玉ジンベエザメ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    a: "#202e63", b: "#2a56ae", c: "#258ee8"
  };

  const tail = { x: -1, y: 0, rows: [
    ".K......................",
    "KaK.....................",
    "KaaK....................",
    "KaaK....................",
    "KaaaK...................",
    "KaaaK...................",
    "KaabaK..................",
    "KaabbK..................",
    "KaabbaK.................",
    "KaabbbK.................",
    "KaaccbbK................",
    "KaacccbK................",
    "KaabccbbK...............",
    "KaabcccbaK..............",
    "KaabbccbbK..............",
    "KaabbcccbbK.............",
    "KaaabbcccbaK............",
    ".KaabbbccbbaK...........",
    ".KaaabbcccbbaK..........",
    "..KaabbbccbbaaK.........",
    "..KaaabbcccbbaK.........",
    "...KaabbbccbbaaK........",
    "...KaaabbbbbbbaaKK......",
    "....KaabbbbbbbbaaaK.....",
    "....KaabCbbbbbbbbaaK....",
    "....KaaCCCbbbbbbbbaaKK..",
    "...KaabbCbbccbbbbbbaaaK.",
    "...KaabbbbcccbaaaaaaaaaK",
    "...KaabbbbccbaaaaaaaKKK.",
    "...KaabbbcccbaaaKKKK....",
    "...KaabbbccbaKKK........",
    "...KabbbcccbaK..........",
    "..KaabbbccbaK...........",
    "..KaabbcccbaK...........",
    "..KaabbccbaK............",
    "..KaabcccaK.............",
    ".KaabbccaaK.............",
    ".KaabbaaaK..............",
    ".KaabaaaK...............",
    ".KaaaaKK................",
    "KaaaKK..................",
    "KaKK....................",
    ".K......................"
  ] };

  const upper = { x: 9, y: 4, rows: [
    ".................K..............................",
    "................KaK.............................",
    "................KaaKK...........................",
    "...............KaabaaK..........................",
    "...............KaabbaaK.........................",
    "...............KabbbbaaKK.......................",
    "..............KaabbbbbaaaKKKKK..................",
    "..............KaabbbbbaaaaaaaaKKKKKKK...........",
    "..............KaabbbbbbaaaaaaaaaaaaaaKKKK.......",
    ".............KaabbbbbbbbbbbbbbbbbbbbaaaaaKK.....",
    "...........KKaabbbbbbbWbbbccWcccccccbbaaaaaK....",
    ".........KKaabbbcccccWWWcccWWWcccccccWbbbaaaK...",
    ".......KKaabbbcccWccccWcccccWcccccccWWWcbbbaaK..",
    "......KaabbbccccWWWcccccccccccCccccccWccccbbaK..",
    "....KKabbbcccccccWcccccccCcccCCCcccccccbbCbbbaK.",
    "..KKabbbcccWccccccccCcccCCCcccCccKbbbbbbCCCbbaaK",
    ".KabbbccccWWWccccccCCCcccCcbbbbbKWWbbbbbbCbbbbaK",
    "KabbbccccccWccccccccCcbbbbbbbbbKKWWKbbbbbbbbbbaK",
    ".KabbbbbbbccccCccbbbbbbbbbbbbbbbKKKbbbbbbbAAAAK.",
    ".KaabbbbbbbbbCCCbbbbbbbbbbbbbbbbbKAAAAAAAAAAAAK.",
    "..KaAAAbbbbbbbCbbbbbbbbbbbbbbAKKKKKKKKKKKKKKKKK.",
    "..KaaAAAAAAAbbbbbbbbbbbbbAAAAAKKKKKKKKKKKKKKKKK.",
    "...KaaaAAAAAAAAAAbbbbAAAAAAAAAKKKKKKKKKKKKKKKKK.",
    "....KKaaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKKKKK..",
    "......KKKaAAAAAAAAAAAAAAAAAAAAAAAAAAKKKK........",
    ".........KKKAAAAAAAAAAAAAAAAAAAAKKKK............",
    "............KKKAAAAAAAAAAAAAaaKK................",
    "...............KKKAAAAKKaaaaKK..................",
    "..................KKKK..KKKK...................."
  ] };

  const jaw = { x: 24, y: 23, rows: [
    "..........KKKKKKKKKKKKKKKKKKKK.",
    "........KKKKKKKKKKKKKKKKKKKKKKK",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKAAAAK",
    ".KKKKKKKKKKKKKKKKKKAAAAAACCCAAK",
    "KKAAAAAAAAAAAAACCCCCCCCCCCCAAKK",
    ".KKAAAAACCCCCCCCCCCCCCCCCCAAAK.",
    "...KKAAAAACCCCCCCCCCCCCCCAAKK..",
    ".....KKAAAAAAACCCCCCAAAAKKK....",
    ".......KKKKKKAAAAAAAKKKK.......",
    ".............KKKKKKK..........."
  ] };

  const flipper = { x: 23, y: 24, rows: [
    "......KKKKKKKKKKK.",
    ".....KaaaaaaaaaaaK",
    ".....KaabbbbbbbaaK",
    ".....KaabbbbbbbaK.",
    ".....KabbCbbbbaaK.",
    "....KaabCCCbbbaK..",
    "....KabbbCbbbaaK..",
    "....KabbbbbbaaK...",
    "....KbCbbbbaaaK...",
    "...KaCCCbaaaaK....",
    "...KbbCbaaaKK.....",
    "..KabbbaaKK.......",
    "..KbbaaaK.........",
    ".KabaaKK..........",
    ".KaaKK............",
    "KaKK..............",
    ".K................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 18, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const phase = t * Math.PI / 20;
    const y = Math.round(2 * Math.sin(phase));
    tilt(tail, 15, 23, 0.23 * Math.sin(phase * 2), 0, y);
    tilt(jaw, 34, 26, 0.2 * Math.max(0, Math.sin(phase)), 0, y);
    paint(upper, 0, y);
    tilt(flipper, 34, 26, 0.19 * Math.sin(phase * 2 - 1), 0, y);
    return canvas;
  };
})();
return whaleshark_16bit;
},
function(){
const boomstick_16bit = (() => {
  // 魔導大砲　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const truck = { x: -2, y: 29, rows: [
    "...........................KKKKKKKKKKKKK..........",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..............KKKKKKKKKKKKKKHHHHHHHHHHHKK.........",
    "............KKKKHHHHHHHHHHHHHHHHHHOOOOHKKK........",
    "...........KKKKHHHHHHHHHHHHOOOOOOOOOOOHHKKK.......",
    "..........KKKHHHHHHOOOOOOOOOOOOOOOOOOOOHKKKKK.....",
    ".........KKKHHHOOOOOOOOOOOTTTOOOOOOOBBBBBDKKKK....",
    ".......KKKKHHHOOOOOOOOOOTTTTTOOOOOBBBBBBBBBDKKK...",
    "......KKKKHHOOOOOOOOOOTTTTTOOOOOOBBBBJJJJJBBDKKK..",
    ".....KKKHHHOOOOOOOOTTTTTTOOOOOOOBBBOGGGOOOJBBDKKK.",
    "...KKKKHHHOOOOOOOTTTTTTOOOOOOOOOBBOGGGGGOOOJBDDKK.",
    "..KKKKHHOOOOOOOTTTTTOOOOOOOOOOOOBBGGGGGGGOOJJDDKK.",
    ".KKKHHHOOOOOTTTTTTOOOOOOOOOOOOOBBOOGGGGGOOOOJBDKKK",
    "KKKHHHOOOOTTTTTTOOOOOOOOOOOOOHHKBOOOGGGOOOOOJHDKKK",
    "KKHHOOOOTTTTTOOOOOOOOOOOOOHHHHHKBOOOOOOOOOOOJHDKKK",
    "KKHOOOTTTTTOOOOOOOOOOOOHHHHHHHHKBHOOOOOOOOOJJHDKKK",
    "KKHHHHTTTOOOOOOOOOOOHHHHHHHHHKKKDBOOOOOOOOOJHDDKKK",
    "KKKHHHHHHHHHOOOOOHHHHHHHHKKKKKKKKDHOOOOOOOJHHDKKK.",
    ".KKHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKDHHJJJJJHHDKKKK.",
    ".KKHHHHHHHHHHHHHHHHKKKKKKK....KKKKKDHHHHHHHDKKKKK.",
    ".KKKKKKKKHHHHHHHKKKKKKK........KKKKKKDHHHDKKKKKK..",
    "..KKKKKKKKKKKKKKKKKK............KKKKKKKKKKKKKKK...",
    "........KKKKKKKKK................KKKKKKKKKKKKK....",
    "..................................KKKKKKKKKKK.....",
    ".....................................KKKKK........"
  ] };

  const cannon = { x: 1, y: 0, rows: [
    "......................................KKKKKKK.......",
    "....................................KKKKKKKKKKK.....",
    "..................................KKKKKOOOOOKKKK....",
    "................................KKKKKGGGGGGGOOKKK...",
    "...............................KKKKHGGGGGDDDGOOKKK..",
    ".............................KKKKHHGGYYDDDDDDDOHKK..",
    "...........................KKKKKHHGGYYDDDDaaaDDOKKK.",
    ".........................KKKKKHHHGGYYYDDaaaaaaaOHKK.",
    ".......................KKKKKKHHGGGGYYDDaaaaQQQaaOKK.",
    ".....................KKKKKKKKKGGGGGYYDDaaaQQQQQaOKKK",
    "...................KKKKKKKKKDDHGGGGGDDDaaQQQQQQQDHKK",
    ".................KKKKKKKKKDDDBBHGHGGDDaaQQQQQQQQQHKK",
    "...............KKKKKKKKKDDDBBBBHHHGGDDaaQQQQQQQQQHKK",
    ".............KKKKKKKKKKDDBBBBSSSHHGGDDaaQQQQQQQQQHKK",
    "...........KKKKKKKKKKDDBBBBSSSSSBHGGDDDaaQQQQQQQDHKK",
    ".........KKKKKKKKKKDDBBBBSSSSSBBBHHGGDDaaaQQQQQaHKKK",
    ".......KKKKKKKKKKDDBBBBSSSSSBBBBBBHOGDDaaaaQQQaaHKK.",
    ".....KKKKKKKKKKDDBBBBSSSSSBBBBBBBDHHOGDDaaaaaaaHHKK.",
    "....KKKKKKKYYOOBBBBSSSSSBBBBBBBDDDDHOODDDDaaaDDHHKK.",
    "...KKKKKKKKYYYOOBSSSSSBBBBBBBBDDDDDHHOODDDDDDDHHHKK.",
    "...KKBKKKDDOYYOOSSSSBBBBBBBBDDDDDDDDHHHOODDDHHHHKKK.",
    "..KKKSKKDBBOYYYOOSBBBBBBBBBDDDDDDDDDDDHHHHHHHHHKKK..",
    ".KKKBSSKDDBBOYYOOBBBBBBBBBDDDDDDDDDDDDDDHHHHHHKKK...",
    ".KKBBSSKDDBBOYYYOOBBBBBBDDDDDDDDDDDDDDKKKHHHKKKK....",
    ".KKBBSSKKDDBBOYYGOOBBBBDDDDDDDDDDDDDKKKKKKHKKKK.....",
    "KKKBBSSKKDDDBOOGGOOBBDDDDDDDDDDDDDDKKKKKKKKKK.......",
    "KKKBBBSKKDDDBBOGGGOODDDDDDDDDDDDDKKKKKKKKKKK........",
    "KKKBBBBBKDDDDBBOGGOODDDDDDDDDDDDKKKKKKKK............",
    "KKKBBBBBKDDDDBBOGGGOODDDDDDDDDKKKKKKKKK.............",
    "KKKBBBBBKDDDDDBDOGGGOODDDDDDKKKKKKKKK...............",
    "KKKDBBBBKKDDDDDDOOGGOODDDDDKKKKKKKKK................",
    "KKKKDBBBKKDDDDDDDOGGGOODDKKKKKKKKK..................",
    ".KKKDBBBBKDDDDDDDDOGGOODKKKKKKKK....................",
    ".KKKKDDBBKKKKDDDDDOGGGOOKKKKKKK.....................",
    ".KKKKKDDDKKKKKKKKDDOGGOOKKKKK.......................",
    "..KKKKKDDDDKKKKKKKKOOOOOKKKK........................",
    "...KKKKKDDDDDDKKKKKKOOOOKK..........................",
    "....KKKKKKKDDDDDKKKKKKKKKK..........................",
    ".....KKKKKKKKKKKKKKKKKKKK...........................",
    "......KKKKKKKKKKKKKKK...............................",
    ".......KKKKKKKKKKKKK................................",
    "..........KKKKKKK..................................."
  ] };

  const wheel = { x: 6, y: 27, rows: [
    "...........KKKKK...........",
    "........KKKDDDDDKKK........",
    "......KKDBBBBBBBDDDKK......",
    ".....KDBBBBJJJJJBBDDDK.....",
    "....KBBBTTTTTTTTTJJBDDK....",
    "...KBBBTTTTTTTTTTTJJBDDK...",
    "..KKBBTTTTTTTTTTTTTJJDDKK..",
    "..KBBTTOOHHHTTTHHHOOJJDDK..",
    ".KKBTTTOOOHHTTTHHOOOTJDDKK.",
    ".KBBTTTHOOOHGGGHOOOHTJJDDK.",
    ".KBBTTTHHOOYYYGGOOHHTJJDDK.",
    "KKBHTTTHHHYYYBYGGHHHTJJHDKK",
    "KKBHTOOOOHGYBBBGGHOOOOJHDKK",
    "KKBHTOOOOHGBBBBBGHOOOOJHDKK",
    "KKDHTOOOOHHGBBBGHHOOOOJHDKK",
    "KKDHJTTHHHHHGBGHHHHHJJJHDKK",
    ".KKDHJTHHOOHHHHHOOHHJJHDKK.",
    ".KKDHJJHOOOHHHHHOOOHJJHDKK.",
    ".KKKDHJOOOHHTTTHHOOOJHDKKK.",
    "..KKDHHOOHHHTTTHHHOOHHDKK..",
    "..KKKDHHJJJJTTTJJJJHHDKKK..",
    "...KKKDHHHHJTTTJHHHHDKKK...",
    "....KKKKDHHHTTTHHHDKKKK....",
    ".....KKKKKKHHHHHKKKKKK.....",
    "......KKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKK........",
    "...........KKKKK..........."
  ] };

  const orb = { x: 37, y: 5, rows: [
    ".....QQQQQ.....",
    "...QQbbbbbQ....",
    "..QcdddcccbQ...",
    ".QcddWWWcccbQ..",
    ".QddWWWWWccbbQ.",
    "QccWWWWWWWccbQ.",
    "QccWWWWWWWccbaQ",
    "QccWWWWWWWccbaQ",
    "QaccWWWWWccbbaQ",
    ".QcccWWWcccbaQ.",
    ".QacccccccbaaQ.",
    "..QaabbbbbaaQ..",
    "...QaaaaaaaQ...",
    "....QQaaaQQ....",
    "......QQQ......"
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
    const t = frame % 36;
    const age = (t + 16) % 36;
    const recoil = [0, 2, 4, 4, 3, 2, 1, 1][age - 12] || 0;
    paint(truck);
    paint(cannon, -recoil, Math.round(recoil / 2));
    paint(wheel);
    if (age > 4 && age <= 12) disk(44, 12, Math.ceil((age - 4) / 2), "d");
    if (age >= 12 && age < 18) {
      const k = age - 12;
      paint(orb, k * 2, -Math.round(k * 1.4));
      shine(45 - recoil, 10 + Math.round(recoil / 2), 6 - k, "n");
    }
    return canvas;
  };
})();
return boomstick_16bit;
},
function(){
const avocado_16bit = (() => {
  // アボカドの半身　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const fruit = { x: 1, y: -2, rows: [
    "....................KKKKKK.....................",
    "..................KKKKKKKKKKKKK................",
    "................KKKKKVVVVKKKKKKK...............",
    "...............KKKKVVVNNNVVVVVKKK..............",
    "..............KKKVVVNNNLLNNNNVVKKK.............",
    "..............KKVVNNNLLLLLLLNNNVKKK............",
    ".............KKKNNNLLLLLLLLLLLNNVKK............",
    ".............KKVNLLLLLLLLLLLLLLNVKKK...........",
    "............KKKNNLLLLYYYLLLLLLLNNVKKK..........",
    "............KKVNLLLLYYYYYYYLLLLLNVVKK..........",
    "...........KKKNNLLLYYYYYYYYYLLLLNNVKKK.........",
    "...........KKVNLLLLYYYYYYYYYLLLLLNVVKK.........",
    "..........KKKVNLLLYYYYYYYYYYYLLLLNNVKK.........",
    "..........KKVNNLLYYYYYYYYYYYYYLLLLNVKKK........",
    ".........KKKVNLLYYYYYYYYYYYYYYYLLLNNVKK........",
    ".........KKVNNLLYYYYYYYYYYYYYYYLLLNNVKK........",
    "........KKKVNNLYYYFFYYYYYYYYYYYYLLNNNKKK.......",
    "........KKVNNLLYYYFFYYYYYYYYYYYYLLLNNVKK.......",
    "........KKVNNLLYYFFFYYYYYYYYYYYYLLLNNVKK.......",
    ".......KKKVNLLLYYFFYYYYYYYYYYYYYLLLNNVKKK......",
    ".......KKVNNLLYYFFFYYYYYYYYYYYYYYLLNNNVKK......",
    "......KKKVNNLLYYFFYYYIIIIIYYYYYYYLLNNNVKKK.....",
    "......KKVNNLLLYFFFIIIIIIIIIIIYYYYLLLNNVVKK.....",
    ".....KKKVNNLLLYFFIIIIIIIIIIIIIIYYLLLNNVVKKK....",
    ".....KKVVNLLLYIFFIIIIIIIIIIIIIIIILLLNNNVVKK....",
    "....KKKVNNLLLIFFFIIIIIIIIIIIIIIIIILLLNNVVKKK...",
    "....KKVVNLLLIIFFIIIIITOOOOOIIIIIIIILLNNNVVKK...",
    "....KKVNNLLLIFFFIITOOOOOOOOOOOIIIIILLLNNVVKK...",
    "...KKKVNNLLIIFFIITOOOOOOOOOOOOOIIIIILLNNNVKKK..",
    "...KKVNNLLLIFFFTOOOOOOOOOOOOOOOOOIIILLLNNVVKK..",
    "..KKKVNNLLIIFFTTOOOOOOOOOOOOOOOOOIIIILLNNVVKKK.",
    "..KKVVNLLLIIFFTOOOOOOOOOOOOOOOOOOOIIILLLNNVVKK.",
    ".KKKVNNLLLIIITTOOOOOOOOOOOOOOOOOOOIIIYLLNNVVKKK",
    ".KKVVNLLLIIIITOOOOOOOOOOOOOOOOOOOOOIIILLLNNVVKK",
    "KKKVNNLLLIIITTOOOOOOOOOOOOOOOOOOOOOIIIYLLNNVVKK",
    "KKVVNNLLYIIITTOOOOOOOOOOOOOOOOOOOOOIIIYLLNNVVKK",
    "KKVVNNLLYIIITTTOOOOOOOOOOOOOOOOOOOTIIIYLLNNVVKK",
    "KKVVNNLLYIIITTTOOOOOOOOOOOOOOOOOOOTIIILLLNVVVKK",
    "KKVVNNLLLYIITTTTOOOOOOOOOOOOOOOOOTTIIYLLLNVVVKK",
    "KKKVNNLLLYIIITTTOOOOOOOOOOOOOOOOOTIIIYLLNNVVVKK",
    ".KKVVNLLLYIIITTTTTOOOOOOOOOOOOOTTTIIIYLLNNVVKKK",
    ".KKVVNLLLYYIIITTTTTOOOOOOOOOOOTTTIIIYLLLNNVVKK.",
    ".KKVVNNLLLYIIITTTTTTTTOOOOOTTTTTTIIIYLLLNVVVKK.",
    ".KKKVNNLLLYYIIITTTTTTTTTTTTTTTTTIIIYLLLNNVVVKK.",
    "..KKVNNNLLYYIIIIITTTTTTTTTTTTTIIIIILLLLNNVVVKK.",
    "..KKVVNNNLLYYIIIIITTTTTTTTTTTIIIIILLLLNNVVVVKK.",
    "..KKKVVNNNLLLYIIIIIIITTTTTIIIIIIILLLLNNVVVVKKK.",
    "...KKKVVNNLLLUUUIIIIIIIIIIIIIIIYLLLLNNVVVVKKK..",
    "....KKKVVNNLLUUUUUIIIIIIIIIIILLLLLLLNVVVVKKK...",
    ".....KKKVVNNNLLUUUUUYIIIIILLLLLLLLLNVVVVKKK....",
    "......KKVVVNNNNNLUUUUULLLLLLLLLLLNNVVVVKKK.....",
    "......KKKVVVVNNNNNLUUULLLLLLLNNNNVVVVVKKK......",
    ".......KKKVVVVVVVNNNNLLLLNNNNVVVVVVVVKKK.......",
    "........KKKVVVVVVVVVVNNNNVVVVVVVVVVVKKK........",
    ".........KKKKVVVVVVVVVVVVVVVVVVVVVKKKK.........",
    "..........KKKKKKKVVVVVVVVVVVVVKKKKKKK..........",
    "............KKKKKKKKKVVVVVKKKKKKKKK............",
    "................KKKKKKKKKKKKKKK................",
    "....................KKKKKKK...................."
  ] };

  const stone = { x: 12, y: 19, rows: [
    "..........HHHHH..........",
    ".......HHHJJJJJHHH.......",
    "......HJOOOOOOOJJJH......",
    ".....HOOTTTOOOOOOJJH.....",
    "....HTTTTTTTTTOOOOJJH....",
    "...HTTTTTIITTTTOOOOJJH...",
    "..HOTTTTIIITTTTOOOOOJJH..",
    "..HTTTTIIITTTTTTOOOOJJH..",
    ".HOTTTIIITTTTTTTOOOOOJJH.",
    ".HOTTIIITTTTTTTTOOOOOJJH.",
    ".HOOTIITTTTTTTTOOOOOOJJH.",
    "HHOOTTTTTTTTTTTOOOOOOJJHH",
    "HHOOOTTTTTTTTTOOOOOOOJJHH",
    "HHOOOOOOTTTOOOOOOOOOOJJHH",
    "HHOOOOOOOOOOOOOOOOOOOJJHH",
    "HHJOOOOOOOOOOOOOOOOOJJJHH",
    ".HJOOOOOOOOOOOOOOOOOJJJH.",
    ".HHJOOOOOOOOOOOOOOOJJJHH.",
    ".HHJJOOOOOOOOOOOOOJJJJHH.",
    "..HHJJOOOOOOOOOOOJJJJHH..",
    "..HHHJJJOOOOHHHJJJJJHHH..",
    "...HHHJJJJJHHHHHJJJHHH...",
    "....HHHJJJJJHHHJJJHHH....",
    ".....HHHHHJJJJJHHHHH.....",
    "......HHHHHHHHHHHHH......",
    "........HHHHHHHHH........",
    "..........HHHHH.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(fruit);
    const k = t - 6;
    const height = Math.max(0, Math.round(k * (20 - k) / 6));
    const spin = Math.min(1, Math.max(0, k / 20)) * Math.PI * 2;
    tilt(stone, 24, 32, spin, Math.round(5 * Math.sin(spin / 2)), -height);
    return canvas;
  };
})();
return avocado_16bit;
},
function(){
const treehouse_16bit = (() => {
  // 木の上の秘密基地　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", o: "#ff6b22"
  };

  const oak = { x: -1, y: -1, rows: [
    "..................KKKKKKKKK..............................",
    "..............KKKKNNNNNNNNNKKK...........................",
    "............KKUUUUUUUUUUUUUNNNKK.........................",
    "..........KKUUUUUUUUUUUUUUUUUNNNKK.......................",
    ".........KUUULLLLLLLLLLLUUUUUUUNNNK...KKKKKKK............",
    "........KUUULLLLLLLLLLLLLUUUUUUUNNNKKKUUUUUNNKK..........",
    ".......KUUULLLLLLLLLLLLLLLUUUUUUUNNUUUUUUUUUUUNKK........",
    ".......KUUULLLLLLLLLLLLLLLUUUUUUUNUUUUUUUUUUUUUNNK.......",
    "......KKUUULLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUNNK......",
    ".....KNUUUUULLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUNNK.....",
    "....KVUVUUUUULLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUNVK....",
    "....KUUVUULLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNK....",
    "...KUUUVLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNK....",
    "..KVUUULLLLLLLLLUUUUUUUUUUUUUUVUUUUUUUUUUUUUUUUUUUNNVK...",
    "..KUUUULLLLLLLLLUUUUUUUUUUUUUUVUUUUUUUUUUUUUUUUUUUNNVK...",
    "..KUUUULLLLLLLLLUUUUUUUUUUUUUNVNUUUUUUUUUUUUUUUUUNNNVK...",
    ".KVUUUUULLLLLLLUUUUUUUUUUUUNNNNVNUUUUUUUUUUUUUUNNNNVK....",
    ".KVUUUUUUULLLNNNNNNNNNNNNNNNNNNVNNUUUUUUUUUUUUUUUNNVK....",
    ".KVUUUUUUUUVVVVNNNNNNNNNNNNNNNVVVNNUUUUUUUUUUUUUUUUNK....",
    ".KVNUUUUUUUUUVVVVVNNNNNNNNNVVVVVVVNNNUUUUUUUUUUUUUUUNK...",
    ".KVNUUUUUUUUUUUVVVVVVVVVVVVVVVHHHVVVNUUUUUUUUUUUUUUUNNK..",
    "..KVNUUUUUUUUUUUUUUVVVVVVVNVHHHHKKVVUUUUUUUUUUUUUUUUUNNK.",
    "..KVUUUUUUUUUUUUUUUUUUUNNNNVHHHHK.KKUUUUUUUUUUUUUUUUUNNK.",
    "..KVUUUUUUUUUUUUUUUUUUNNNNVVHHHHK..KUUUUUUUUUUUUUUUUUNNK.",
    "...KUUUUUUUUUUUUUUUUUNNNNVVHHHHHK.KVUUUUUUUUUUUUUUUUUNNVK",
    "....KUUUUUUUUUUUUUNNNNNNNVHHHHHHK.KVUUUUUUUUUUUUUUUUUNNVK",
    "....KVVUUUNNNNNNNNNNNNNVVVHHHHHHK.KVNUUUUUUUUUUUUUUUNNNVK",
    ".....KKVVNNNNNNNNNNNNNVVJJJJHHHK...KNUUUUUUUUUUUUUUUNNNK.",
    ".......KVVVVNNNNNNNVVVVJJJJJHHHK...KVNUUUUUUUUUUUUUNNNVK.",
    ".KKKKKKKKKVVVVVVVVVVVJJJJJJJHHHK...KVVNNUUUUUUUUUNNNNVVK.",
    "KVVVVVVVVVKKKVVVVVHHJJJJJJJHHHHK....KVVNNNUUUUUNNNNNVVK..",
    ".KVNNNNVVVVK.KKKKHHHJJJJJJJHHHHK.....KVVNNNNNNNNNNNVVK...",
    ".KVVNNNNNNNVK...KHHHVVJJJJJHHHK.......KVVVVNNNNNVVVVK....",
    "..KVVNNNNNNNK..KHHVVVVJJJJJHHHK........KVVVVVVVVVVVK.....",
    "...KVVNNNNNNVKKVVVVVVJJJJJJHHHK.........KKKVVVVVKKK......",
    "...KVVVNNNNNNVVVVVVVVJJJJJHHHHK............KKKKK.........",
    "....KVVVVNNNNVVVVVVVJJJJJJHHHK...........................",
    ".....KVVVVVVVNNNNVVVJJJJJJHHHK...........................",
    ".....KVVVVVVVVVVNNNTTJJJJJHHK............................",
    "......KVVVVVVVVVVVVTTJJJJHHHK............................",
    ".......KKKVVVVVVVVJTTJJJJHHHK............................",
    "..........KKKKKVVVTTTJJJJHHK.............................",
    "..............KHHHTTJJJJJHHK.............................",
    "..............KHHHTTJJJJJHK..............................",
    "..............KHHJTTJJJJJHK..............................",
    ".............KHHHTTTJJJJJJHK.............................",
    ".............KHHHTTJJJJJJJHHK............................",
    ".............KHHJTTJJJJJJJHHK............................",
    "............KHHJJJJJHHHJJJHHHK...........................",
    "...........KHHJJJJHHHHHHHHHHHHK..........................",
    "..........KHHJJJHHHHHHHHHHHHHHHK.........................",
    ".........KHHJJHHHHHKKKHHHHHHHHHK.........................",
    "........KHHJHHHKKKK...KKKKHHHHHHK........................",
    ".......KHHHKKKK...........KKKKHHHK.......................",
    "........KKK...................KKK........................"
  ] };

  const hut = { x: 4, y: 3, rows: [
    "...............KKKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKKKKKKKKKKKKKK...............",
    ".............KKKHooooooooooooooHKKKK.............",
    "............KKKJoooTToooooooooooJKKKK............",
    "...........KKKJoooTTTooJJoooooJJoJHKKK...........",
    "..........KKKJoooTTToooJJoooooJJoJJHKKK..........",
    ".........KKKJooTTTTooooJJoooooJJJoJJHKKKK........",
    ".......KKKKJooTTTTooooJJJooooooJJooJJHKKKK.......",
    "......KKKKJooGGTooooooJJoooooooJJoooJJHHKKK......",
    ".....KKKJJooGGGoooooooJJoooooooJJJoooJJHHKKK.....",
    "....KKKJJoGGGGooooooooJJooooooooJJooooJJHHKKKK...",
    "...KKKJJoGGGGooooooooJJJooooooooJJooooJJJHHKKKK..",
    "..KKKJJoGGGooooooooooJJoooooooooJJJooooJJJHHHKKK.",
    ".KKKJJooGGoooooooooooJJooooooooooJJoooooJJJHHHKKK",
    "KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    ".KKKHHHHHHHHHHHHHHHHHHHHHOHYYYYHHYYYYHOOJHKKKKK..",
    "..KKKKKHOOOOOHJJJJJJHHOOOOHYYYYHHYYYOHOOJHKKKK...",
    "...KKKKHHHHHjJOOJJJJJHjHHHHYYYYHHYYYOHHHHHKK.....",
    ".....KKHOOOOjJOOJJJJJHjOOOHYYYYHHYYYOHOOJHKK.....",
    ".....KKHOOOOjJOOJJJJJHjOOOHHHHHHHHHHHHOOJHKK.....",
    ".....KKHOOOOjJOOJJJJJHjOOOHHHHHHHHHHHHOOJHKK.....",
    ".....KKHOOOOjJOOJJJJJHjOOOHYYYYHHYYYOHOOJHKK.....",
    ".....KKHHHHHjJOOJJJJGHjHHHHYYYYHHYYYOHHHHHKK.....",
    ".....KKHOOOOjJOOJJJGGGjOOOHYYYYHHYYYOHOOJHKK.....",
    ".....KKHOOOOjJOOJJJJGHjOOOHHOOOHHOOOHHOOJHKK.....",
    ".....KKHOOOOjJOOJJJJJHjOOOOHHHHHHHHHHOOOJHKK.....",
    "....KKKHHHHHjJOOJJJJJHjHHHHHHHHHHHHHHHHHHHKKKK...",
    "...KKKKHJOOOjHOOJJJJHHjOOOOOOOOOOOOOOOOJJHKKKKK..",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    ".KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKKK",
    ".KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    ".KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    ".KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const ladder = { x: 29, y: 35, rows: [
    "...KK........KK...",
    "..KTHK......KTHK..",
    "..KTHK......KTHK..",
    "..KTHKKKKKKKKTHK..",
    ".KHJJJJJJJJJJJJHK.",
    "KHHJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHK.",
    "..KTHKKKKKKKKTHK..",
    "..KTHKKKKKKKKTHK..",
    ".KHJJJJJJJJJJJJHK.",
    "KHHJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHK.",
    "..KTHKKKKKKKKTHK..",
    "..KTHKKKKKKKKTHK..",
    ".KHJJJJJJJJJJJJHK.",
    "KHHJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHK.",
    "..KTHKKKKKKKKTHK..",
    "..KTHK......KTHK..",
    "..KTHK......KTHK..",
    "...KK........KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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
    const k = (t + 29) % 60;
    const n = Math.min(ladder.rows.length, Math.max(0, Math.min(k - 3, 55 - k) * 2));
    paint(oak);
    ladder.rows.slice(0, n).forEach((row, j) => {
      const x = Math.round(j * Math.sin(t * Math.PI / 10 - j / 8) / 15);
      for (let i = 0; i < row.length; i++) dot(ladder.x + i + x, ladder.y + j, row[i]);
    });
    paint(hut);
    if (k > 9 && k < 43) {
      span(31, 21, 4, "F");
      span(37, 26, 3, "F");
    }
    return canvas;
  };
})();
return treehouse_16bit;
},
function(){
const eclipse_16bit = (() => {
  // 金環日食　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    o: "#ff6b22"
  };

  const corona = { x: 2, y: 2, rows: [
    ".....................KKKKKKK.....................",
    ".................KKKKMMMMMMMKKKK.................",
    "...............KKMMMMoooooooMMMMKK...............",
    ".............KKMMoooooooooooooooMMKK.............",
    "...........KKMMoooooooGGGGGoooooooMMKK...........",
    "..........KMMoooooGGGOOOOOOOGGGoooooMMK..........",
    ".........KMooooGGYOOOYYYYYYYOOOGGGooooMK.........",
    "........KMooooGOOOYYYYYYYYYYYYYOOOGooooMK........",
    ".......KMoooGYOOYYYYYYYYYYYYYYYYYOOGGoooMK.......",
    "......KMoooGOOYYYYYYYYYYYYYYYYYYYYYOOGoooMK......",
    ".....KMoooGOOYYYYYYYYYYYYYYYYYYYYYYYOOGoooMK.....",
    "....KMoooGOOYYYYYYYYYYYYYYYYYYYYYYYYYOOGoooMK....",
    "....KMooGOOYYYYYYYYYYYYYYYYYYYYYYYYYYYOOGooMK....",
    "...KMoooYOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOGoooMK...",
    "...KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK...",
    "..KMooGOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOOGooMK..",
    "..KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK..",
    ".KMoooYOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOGoooMK.",
    ".KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK.",
    ".KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK.",
    ".KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK.",
    "KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK",
    "KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK",
    "KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK",
    "KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK",
    "KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK",
    "KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOGooMK",
    "KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOGooMK",
    ".KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK.",
    ".KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGooMK.",
    ".KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOGooMK.",
    ".KMoooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOGoooMK.",
    "..KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOGooMK..",
    "..KMooGOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOOGooMK..",
    "...KMooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOGooMK...",
    "...KMoooGOYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOGoooMK...",
    "....KMooGOOYYYYYYYYYYYYYYYYYYYYYYYYYGGOOGooMK....",
    "....KMoooGOOYYYYYYYYYYYYYYYYYYYYYYYGGOOGoooMK....",
    ".....KMoooGOOYYYYYYYYYYYYYYYYYYYYYGGOOGoooMK.....",
    "......KMoooGOOGYYYYYYYYYYYYYYYYYGGGOOGoooMK......",
    ".......KMoooGGOOGYYYYYYYYYYYYYGGGOOGGoooMK.......",
    "........KMooooGOOOGGGYYYYYGGGGGOOOGooooMK........",
    ".........KMooooGGGOOOGGGGGGGOOOGGGooooMK.........",
    "..........KMMoooooGGGOOOOOOOGGGoooooMMK..........",
    "...........KKMMoooooooGGGGGoooooooMMKK...........",
    ".............KKMMoooooooooooooooMMKK.............",
    "...............KKMMMMoooooooMMMMKK...............",
    ".................KKKKMMMMMMMKKKK.................",
    ".....................KKKKKKK....................."
  ] };

  const moon = { x: 9, y: 9, rows: [
    "...............aaaaa...............",
    "...........aaaDDDDDaaaaa...........",
    ".........aDDDKKKKKDDDDDaaa.........",
    ".......aDDKKKKKKKKKKKDDDDaaa.......",
    "......aDKKKKKKDKKKKKKKKDDDaaa......",
    ".....aKKKKKKKDDDKKKKKKKKKDDaaa.....",
    "....aKKKKKKKDDDDDKKKKKKKKKDDaaa....",
    "...aKKKKKKKKKDDDKKKKKKKKKKKDDaaa...",
    "...KKKKKKKKKKKDKKKKKKKKKKKKKDDaa...",
    "..DKKKKKDDDKKKKKKKKKKKKKKKKKDDDaa..",
    "..KKKKKDDDDDKKKKKKKKKKKKKKKKKDDaa..",
    ".KKKKKDDDDDDDKKKKKKKKKKKKKKKKKDDaa.",
    ".KKKKKDDDDDDDKKKKKKKKKKKKKKKKKDDaa.",
    ".KKKKKDDDDDDDKKKKKKKKKKKKKKKKKDDaa.",
    ".KKKKKKDDDDDKKKKKKKKKKKKKKKKKKDDaa.",
    "KKKKKKKKDDDKKKKKKKKKKKKKKKKKKKKDDaa",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDaa",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDaa",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDaa",
    "KKKKKKKKKKDKKKKKKKKKKKKKKKKKKKKDDaa",
    ".KKKKKKKKDDDKKKKKKKKKKKKKKKKKKDDaa.",
    ".KKKKKKKDDDDDKKKKKKKKKKKKKKKKKDDaa.",
    ".KKKKKKKKDDDKKKKKKKKKKKKKKKKKKDDaa.",
    ".KKKKKKKKKDKKKKKKKKKKKKKKKKKKKDDaa.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKDDaa..",
    "..DKKKKKKKKKKKKKKKKKKKKKKKKKDDDaa..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKDDaa...",
    "...aKKKKKKKKKKKKKKKKKKKKKKKDDaaa...",
    "....aKKKKKKKKKKKKKKKKKKKKKDDaaa....",
    ".....aKKKKKKKKKKKKKKKKKKKDDaaa.....",
    "......aDKKKKKKKKKKKKKKKDDDaaa......",
    ".......aDDKKKKKKKKKKKDDDDaaa.......",
    ".........aDDDKKKKKDDDDDaaa.........",
    "...........aaaDDDDDaaaaa...........",
    "...............aaaaa..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = (t + 32) % 64;
    const dx = Math.round((k - 32) * 1.48);
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      for (let r = 23; r <= 26 + (i % 2); r++) {
        const x = 26 + Math.round(r * Math.cos(a));
        const y = 26 + Math.round(r * Math.sin(a));
        disk(x, y, 1, r <= 25 ? "O" : "G");
      }
    }
    paint(corona);
    moon.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = moon.x + i + dx;
        const y = moon.y + j;
        if ((x - 26) ** 2 + (y - 26) ** 2 <= 23 ** 2) dot(x, y, row[i]);
      }
    });
    if (Math.abs(dx) < 8) {
      const r = 8 - Math.abs(dx);
      shine(41, 12, r, "Y");
      shine(41, 12, Math.floor(r * 0.7));
    }
    return canvas;
  };
})();
return eclipse_16bit;
},
function(){
const hourcandle_16bit = (() => {
  // 燭台のろうそく　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    Z: "#10959a", o: "#ff6b22"
  };

  const stand = { x: -1, y: 10, rows: [
    "....................KKK.............................",
    "...................KDDDK............................",
    "..................KKDDDKK...........................",
    ".............KKKKKFFDDDFFKKKKK......................",
    "............KFFFFFFHDDDHFFFFFFK.....................",
    "...........KFFFFFHHHDDDHHHFFFFFK....................",
    "..........KFFFFFFHHHDDDHHHHFFFFFK...................",
    ".........KFFFFFWFFHHDDDHHHFFFFFIK...................",
    ".........KFFFFFWFFFHHHHHFFFFFFIK....................",
    ".........KFFFFWWWFFFFFFFFIIIIIIOK...................",
    "........KFFFFFWWWFFIIIIIIIIIIITOK...................",
    "........KFFFFFWWWFFFIIIIIFFIIITOK...................",
    "........KFFFFFWWWFFFFFFFFFFIIITOK...................",
    ".........KFFFFWWWFFFFFFFFFFIIITOK...................",
    ".........KFFFFWWWFFFFFFFFFFIIITOK...................",
    ".........KFFFFWWWFFFFFFFFFFIIITOK...................",
    "..........KOFFFWFFFFFFFFFFFIIITOK...................",
    "..........KOIFFWFFFFFFFFFFFIIITOK...................",
    "..........KOIFFFFFFFFFFFFFFIIITOK.....KKKKK.........",
    "..........KOIFWFFFWFFFFFFFFIIITOK..KKKHHHHHKKK......",
    "..........KOIFWWFWWFFFFFFFFIIITOK.KHHYYYYYOHHHK.....",
    "..........KOIFWWWWWFFFFFFFFIIITOKKHYYOOOOOYYOHHK....",
    "..........KOIFWWWWWFFFFFFFFIIITOKHYOOOOOOOOOYOOHK...",
    "..........KOIFWWWWWFFFFFFFFIIITOHYOOOOOHHHOOOYOOHK..",
    "..........KOIFWWWWWFFFFFFFFIIITOYOOOOHHKKKHHOOYOHHK.",
    "..........KOIFWWWWWFFFFFFFFIIITOYOOOHKK...KKHOYOOHK.",
    "..........KOIFWWWWWFFFFFFFFIIITOOOOHK.......KHOYOHK.",
    "..........KOIFFFFFFFFFFFFFFIIITOOOOHK.......KHOYOOHK",
    "......KKKKGOTFFFFFFFFFFFFFFIITTOGGGKKKK......KHYOOHK",
    "....KKGGGGOGOTIIIIIIIIIIIIIITTOOOJGGGGGKK....KHYOOHK",
    "..KKGGGGJHGGGOTTTTTTTTTTTTTTTOGGOHJJJGGGGKK..KHYOOHK",
    ".KGGGGGJJHGGGGOOOOOOOOOOOOOOOGGGOHJJJJGGGGGKKHYOOOHK",
    ".KGGGGJJJHOGGGGGGGGGGGGGGGGGGGGOOHJJJJJGGGGKKHYOOHK.",
    "KGGGGJJTTTHOGGGGGGGGGGGGGGGGGGOOHTJJJJJJGGGGHYOOOHK.",
    "KOGGGGTTTTTHOOOOOOOOOOOOOOOOOOOHTTTJJJJGGGGOYOOOHHK.",
    "KOGGGGGTTTTTHHHHHHHHHHHHHHHHHHHTTTJJJJGGGGGOOOOOHK..",
    "KOOOGGGGJTTTTTTTTTTTTTTTTTTTTTTTJJJJJGGGGOOOOOOHK...",
    "KHOOOYYYGGGJJJJTTTTTTTTTTTJJJJJJJJGGGGGOOOOHOHHK....",
    "KHHOOYYYYYYGGGGGGGJJJJJJJJJGGGGGGGGOOOOOOOHHHHK.....",
    ".KHHHOOYYYYYYYYOOGGGGGGGGGGGOOOOOOOOOOOOHHHKKK......",
    "..KHHHHOOOYYYYYYYOOOOOOOOOOOOOOOOOOOOOHHHHK.........",
    "...KKHHHHHHOOOYYYOOOOOOOOOOOOOOOOOHHHHHHKK..........",
    ".....KKHHHHHHHHHHOOOOOOOOOOOHHHHHHHHHHKK............",
    ".......KKKKHHHHHHHHHHHHHHHHHHHHHHHKKKK..............",
    "...........KKKKKKHHHHHHHHHHHKKKKKK..................",
    ".................KKKKKKKKKKK........................"
  ] };

  const fire = { x: 10, y: -4, rows: [
    "........H...........",
    ".......HMHH.........",
    ".......HMMMH........",
    ".......HMoMMH.......",
    "......HMMooMMHH.....",
    "......HMooooMMMH....",
    "......HMoooGoMMMH...",
    ".....HMoooGGGoMMH...",
    ".....HMoooGGGooMMH..",
    "....HMoooGGGGGooMH..",
    "....HMoooGGGGGooMMH.",
    "...HMoooGGYGGGGoMMH.",
    "..HMoooGGYYYGGGooMMH",
    "..HooooGGYYYYGGGoMMH",
    ".HMoooGGYYYYYYGooMMH",
    "HMooooGGYYZYYYGooMH.",
    ".HMooGGYYZZZYYooMMH.",
    "..HMooGGZZZZZGooMH..",
    "...HMMoZZZZZZooMMH..",
    "....HMMMMMZZZZMMH...",
    ".....HHHHHHHHHHH...."
  ] };

  const wax = { x: 23, y: 15, rows: [
    "...HHH...",
    "..HFFFH..",
    ".HFFFFFH.",
    ".HFFFFFH.",
    "HTFFFFFTH",
    "HTFFFFFTH",
    "HTFFFFFTH",
    ".HTFFFTH.",
    ".HTTTTTH.",
    "..HTTTH..",
    "...HHH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(stand);
    const flow = Math.sin(t * Math.PI / 6) + Math.sin(t * Math.PI / 12);
    bend(fire, (_, y) => flow * (15 - y) / 11);
    const drop = Math.round(15 * (t / 48) ** 2);
    for (let j = 18; j < 21 + drop; j++) {
      span(25, j, 4, "I");
      span(26, j, 2, "F");
    }
    paint(wax, 0, drop);
    return canvas;
  };
})();
return hourcandle_16bit;
},
function(){
const resetwheel_16bit = (() => {
  // 運命のルーレット　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", U: "#4db349", X: "#3bd7bf", c: "#258ee8",
    h: "#9c6cfa", r: "#de4180", o: "#ff6b22"
  };

  const rim = { x: 0, y: 1, rows: [
    ".....................KKKKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKOOOOOOOOOKKKKKKK...............",
    "............KKKKKKGGGGGGGGYGGGGOOOKKKKKK.............",
    "...........KKKKGGGGGGGGGGYYYGGGGGGOOOKKKK............",
    "..........KKKGGGGGIGGGGHHHYHHHGGGGIGOOOKKKK..........",
    "........KKKKGGGGGIIIHHHHHHHHHHHHHIIIGOOOKKKK.........",
    ".......KKKKGGGYYYHIHHHHHHHHHHHHHHHIHGGOOOOKKK........",
    ".......KKGGGGYYHHHHHHHHHHHHHHHHHHHHHHHGGOOOKKK.......",
    "......KKKGYYYYHHHHHHHHHHHHHHHHHHHHHHHHHGOOYOKKK......",
    ".....KKKGYYYYHHHHHHHHHHHHHHHHHHHHHHHHHHHGYYYOKKK.....",
    "....KKKGGGYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYOOHKK.....",
    "....KKGGGYYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHGOOOKKK....",
    "...KKKGGGYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOKKK...",
    "...KKGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOHKK...",
    "..KKKGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOKKK..",
    "..KKHGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOHKK..",
    "..KKGGIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIOOKK..",
    ".KKKGIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIOKKK.",
    ".KKHGGIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIOOHKK.",
    ".KKOGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOKK.",
    ".KKOGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOKK.",
    "KKKOGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOKKK",
    "KKHOGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHKK",
    "KKHOGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHKK",
    "KKHOYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYOHKK",
    "KKHYYYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYYYHKK",
    "KKHOYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYOHKK",
    "KKHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHKK",
    "KKHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHKK",
    "KKKOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOKKK",
    ".KKHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHKK.",
    ".KKHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHKK.",
    ".KKHOOIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIOOHKK.",
    ".KKKHIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIHKKK.",
    "..KKHOIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIOHKK..",
    "..KKHHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHHKK..",
    "..KKKHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHKKK..",
    "...KKHHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHHKK...",
    "...KKKHHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHHKKK...",
    "....KKKHOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOHKKK....",
    ".....KKHHOYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYOHHKK.....",
    ".....KKKHYYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYYHKKK.....",
    "......KKKHYOOOHHHHHHHHHHHHHHHHHHHHHHHHHOOOYHKKK......",
    ".......KKKHHHOOHHHHHHHHHHHHHHHHHHHHHHHOOHHHKKK.......",
    "........KKKHHHOOOHIHHHHHHHHHHHHHHHIHOOOHHHKKK........",
    ".........KKKKHHHOIIIHHHHHHHHHHHHHIIIOHHHKKKK.........",
    "..........KKKKHHHHIOOOOHHHYHHHOOOOIHHHHKKKK..........",
    "............KKKKHHHHHHOOOYYYOOOHHHHHHKKKK............",
    ".............KKKKKKHHHHHHHYHHHHHHHKKKKKK.............",
    "...............KKKKKKKKHHHHHHHKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  const center = { x: 19, y: 20, rows: [
    ".....KKKKK.....",
    "...KKOOOOOK....",
    "..KGYYYGGGOK...",
    ".KGYYYYYGGGOK..",
    ".KYYYYRRRGGOOK.",
    "KGGYYPPPRRGGOK.",
    "KGGGMPPPRRMGOHK",
    "KGGGMPPPRRMGOHK",
    "KHGGMMRRRMMOOHK",
    ".KGGGMMMMMGOHK.",
    ".KHGGGMMMGOHHK.",
    "..KHHOOOOOHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };

  const pointer = { x: 18, y: -1, rows: [
    ".KKKKKKKKKKKKKKK.",
    "KMMMMMMMMMMMMMMMK",
    ".KRPPPPOOORRRRRMK",
    ".KMRPPYYYGRRRRMK.",
    "..KRPPHGGGHRRRMK.",
    "..KMRPPGGGRRRMK..",
    "...KRRPPHRRRRMK..",
    "...KMRPPPRRRMK...",
    "....KRRPPRRRMK...",
    "....KMRPPRRMK....",
    ".....KRRPRRMK....",
    ".....KMRRRMK.....",
    "......KRRRMK.....",
    "......KMRMK......",
    ".......KMMK......",
    ".......KMK.......",
    "........K........"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = Math.min(1, Math.max(0, (t - 4) / 46));
    const turn = Math.PI * 6 * (1 - (1 - k) ** 2);
    const colors = ["R", "o", "G", "U", "X", "c", "h", "r"];
    paint(rim);
    for (let y = -20; y <= 20; y++) {
      for (let x = -20; x <= 20; x++) {
        const r = Math.hypot(x, y);
        if (r > 20) continue;
        const sector = (Math.atan2(x, -y) - turn) * 4 / Math.PI + 32.5;
        const i = Math.floor(sector) % 8;
        const seam = Math.abs(sector - Math.round(sector)) * r;
        let color = seam < 1 ? "H" : colors[i];
        if (i === 0 && t > 50 && t < 68 && t % 8 < 4) color = "Y";
        if (r < 9 && seam >= 1) color = "I";
        dot(26 + x, 27 + y, color);
      }
    }
    paint(center);
    tilt(pointer, 26, 3, t > 4 && t < 48 ? 0.12 * Math.sin(turn * 4) : 0);
    return canvas;
  };
})();
return resetwheel_16bit;
},
function(){
const volume_16bit = (() => {
  // 音量調節　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Z: "#10959a",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const speaker = { x: 0, y: -1, rows: [
    "........................KK...........................",
    ".......................KaaKK.........................",
    ".....................KKaaaaaK........................",
    "....................KaaaabaaK........................",
    "...................KaaabbbaaK........................",
    "..................KaaabbbbaaK........................",
    "................KKaaabbbbbaaK........................",
    "...............KaaabbcbbbbaaK........................",
    "..............KaaabcccbbbbaaK........................",
    ".............KaaabccSSbbbbaaK........................",
    "...........KKaabbcSSSSbbbbaaK........................",
    "..........KaaabccSSSScbbbbaaK........................",
    "....KKKKKKaaabcSSSScccbbbbaaK........................",
    "...KDDDDDaabbcSSSSccccbbbbaaK........................",
    "..KDSSSSSabcSSSSccccccbbbbaaK........................",
    ".KBBSSSBBacSSSScccccccbbbbaaK........................",
    "KKBBSSSBBacSScccccccccbbbbaaK........................",
    "KKBBSSSBBaccccccccccccbbbbaaK........................",
    "KKBBSSSBBaccccccccccccbbbbaaK........................",
    "KKBBSSSBBaccccccccccccbbbbaaK........................",
    "KKBBSSSBBaccccccccccccbbbbaaK........................",
    "KKBBBBBBBacccccccccccccbbbaaK........................",
    "KKBBBBBBBacccccccccccccbbbaaK........................",
    "KKBBBBBBBacccccccccccccbbbaaK........................",
    "KKBBBBBBBacccccccccccccbbbaaK........................",
    "KKBBBBBBBacccccccccccccbbbaaK........................",
    "KKDBBBBBBacccccccccccccbbbaaK........................",
    ".KKDBBBBBacccccccccccccbbbaaK........................",
    "..KKDDDDDabccccccccccccbbbaaK........................",
    "...KKKKKKaabbccccccccccbbbaaK........................",
    "....KKKKKKaaabbccccccccbbbaaK........................",
    "..........KaaabbcccccccbbbaaK........................",
    "...........KKaaabbcccccbbbaaK........................",
    ".............KaaabbbcccbbbaaK........................",
    "..............KaaaabbbcbbbaaK........................",
    "...............KaaaabbbbbbaaK........................",
    "................KKaaaabbbbaaK........................",
    "..................KaaaabbbaaK........................",
    "...................KaaaaabaaK........................",
    "....................KaaaaaaaK........................",
    ".....................KKaaaaaK........................",
    ".......................KaaKK.........................",
    "........................KK...........................",
    ".....................................................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "..KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK.",
    ".KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK",
    ".KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const thumb = { x: 1, y: 40, rows: [
    ".....KKK.....",
    "..KKKSSSKK...",
    ".KAAAAAAASK..",
    ".KACWWCCASSK.",
    "KAACWWCCAASK.",
    "KAACCCCCAASBK",
    "KAAAAAAAAASBK",
    "KBAAAAAAASSBK",
    ".KAAAAAAASBK.",
    ".KBBBSSSBBBK.",
    "..KBBBBBBBK..",
    "...KKBBBKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const level = Math.round(20 + 20 * Math.cos(t * Math.PI / 24));
    paint(speaker);
    span(6, 46, level, "X");
    span(6, 47, level, "Z");
    paint(thumb, level);
    for (let i = 0; i < 3; i++) {
      const radius = 9 + i * 8;
      const active = level > 3 + i * 13;
      for (const w of [2, 1]) {
        for (let j = -18; j <= 18; j++) {
          const a = j * 0.042;
          const x = 26 + Math.round(radius * Math.cos(a));
          const y = 20 + Math.round(radius * Math.sin(a));
          disk(x, y, w, w === 2 ? "a" : active ? "d" : "S");
        }
      }
    }
    return canvas;
  };
})();
return volume_16bit;
}
]);
