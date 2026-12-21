window.pixelBatch("341-16bit",[
function(){
const sheriff_16bit = (() => {
  // 荒野の保安官　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    s: "#f39964", t: "#ffdab3"
  };

  const cowboy = { x: 1, y: 2, rows: [
    "..............KK..........KK............",
    ".............KHHKKKK...KKKHHK...........",
    "...........KKHHHHHHHKKKHHHHHHKK.........",
    "..........KHHHJJJHHHHHHHHHJJHHHK........",
    ".........KHHJTTTTTJJHHHJJJTJJHHHK.......",
    ".........KHHJTTTTTTTTJJJTTJJJHHHK.......",
    ".........KHJTTTTTTTTTTTTTTJJJJHHK.....K.",
    ".........KHJTTTTTTTTTTTGGGJJJJHHK...KKHK",
    ".KK.....KKHJJJJJJJJJJJYYYGGJJJHHK.KKHHHK",
    "KHHKK..KJHjjjjjjjjjjjHYYYGGHjjjHKKHHHHK.",
    ".KHHHKKJHHjjjjjjjjjjjHYYYGGHjjjHHHHHHHK.",
    "..KOOOOHHHjjjjjjjjjjjHHGGGHHjjjHHHHHHHK.",
    "..KOOOOOOOOOOJJJJJJJJJHHHHHOOOOOOOOHHK..",
    "...KHHOOOOOOOOOOOOOOOOOHHHOOOOOOOOOHHK..",
    "...KHHHHHHHHOOOOOOOOOOOOOHHHHHHHHHHKK...",
    "...KHHHHHtHHHHHHHHHHHHHHHHHHHHHtttK.....",
    "...KHHHHtttttHHHHHHHKKKttttttKKttttK....",
    "...KHHHtttttttHtttHKKWWKttttKWWKtttK....",
    "...KHJHtttttttHttttKKWWKttttKWWKtttK....",
    "...KHJHtttttttHttttKKKKKttttKKKKttsK....",
    "....KHHHtttttHHttttKHHHKttttKHHKttK.....",
    "....KHHHHtttHHttttttKKKttttttKKtttK.....",
    ".KKKKKHJHHHHHHttPPPPtttttttttttttsK.....",
    "KMMMMKHHJHHHstttPPPPttttttttttttsK......",
    ".KMMRRRHHHJsssstttttttttHHHHttssK.......",
    "..KMRRRRRHHHsssstttttttttttttssK........",
    "...KKRRRRJJJJJsssssstttttsssssK.........",
    "....KRROOOOOOOJssssssssssssGHHK.........",
    "...KMROOOOOOOOOJHHHsssssMHHGGHHK........",
    "...KMMOOOOOOOOOJJMMRRRMMMHGGGHHKKK......",
    "..KMMOOOOOOOOOOOJHMMMMGGGGYYYGGGGGK.....",
    "..KMKOOOOOOOtttOJHHHHMMGGGYYYGGGGK......",
    "...KKOOOOOOtttttJHHHHbbHGGYYYGGGK.......",
    "....KHOOOOtttttttHJHHccHHGGGGGGHHK......",
    ".....KOOOHtttttttHHHcccHHGGGGGGHHK......",
    ".....KHOOHtttttttHHcccccGGGHGGGGHK......",
    "......KHHHHtttttHHcJOOOJGcccHHGGHHK.....",
    ".......KHHHHtttHHHJYYYYYJHHHHHHKHHK.....",
    ".......KHHHHHHHHHHJGGGGOJHHHHHHKKK......",
    "........KHHHHHHHHHJOGGOOJHHHHHHKK.......",
    "........KHHHHHHHHHJJOOOJJHHHHHHJJK......",
    ".......KJabccccccccJJJJJccccbbaTTJK.....",
    "......KHOOabbbbbbbbbbbbbbbbbbaOOOJHK....",
    "......KHTTTaaaaaaaaaaaaaaaaaaTTTOJHK....",
    "......KHTTTTTTTTJHKKKKHTTTTTTTTTOJHK....",
    "......KHOOOOOOOOJHK..KHOOOOOOOOOOJHK....",
    "......KHOOOOOOOOJHK..KHOOOOOOOOOOJHK....",
    "......KHJOOOOOOJJHK..KHJOOOOOOOOJJHK....",
    ".......KHJJJJJJJHK....KHJJJJJJJJJHK.....",
    "........KHHHHHHHK......KHHHHHHHHHK......",
    ".........KKKKKKK........KKKKKKKKK......."
  ] };

  const hand = { x: 31, y: 20, rows: [
    "..........KKK.....",
    ".......KKKsssKK...",
    "......KtttttttsK..",
    "......KtttttttssK.",
    ".....KtttttttttsK.",
    ".....KtttttttttsHK",
    ".....KtttttttttsHK",
    ".....KHtttttttssHK",
    ".....KKtttttttsHK.",
    "...KKOOHHHsssHHHK.",
    "..KOOOOOHHHHHHHK..",
    ".KOOOOOOOHHHHHK...",
    "KHOOOOOHHHHHHK....",
    "KHOOOHHHHHHKK.....",
    "KHHHHHHHHHK.......",
    "KHHHHHHHKK........",
    "KHHHHHKK..........",
    ".KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const k = (t + 7) % 60;
    const spin = k * Math.PI / 10;
    const out = Math.max(0, Math.min(1, (k - 32) / 8, (59 - k) / 10));
    const cx = 22 + out * 27 + 3 * Math.cos(spin) * (1 - out);
    const cy = -1 + out * 20 + 1.5 * Math.sin(spin) * (1 - out);
    const rx = 19 - 11 * out, ry = 4 + 9 * out;
    const loop = [];
    for (let i = 0; i < 128; i++) {
      const a = i * Math.PI / 64;
      const x = cx + rx * Math.cos(a);
      const y = cy + ry * Math.sin(a) + 2 * Math.sin(spin) * Math.cos(a) * (1 - out);
      loop.push([Math.round(x), Math.round(y)]);
    }
    const hx = 42 + Math.round(3 * out), hy = 26 + Math.round(Math.sin(spin));
    const [x, y] = loop[Math.round(64 * out)];
    const cord = [];
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      cord.push([Math.round(x + (hx - x) * u + 4 * Math.sin(Math.PI * u)), Math.round(y + (hy - y) * u)]);
    }
    for (const [x, y] of loop) disk(x, y, 2, "K");
    for (const [x, y] of loop) disk(x, y, 1, "T");
    loop.forEach(([x, y], i) => {
      if ((i + 3 * k) % 10 < 6) dot(x, y, "Y");
    });
    paint(cowboy);
    for (const [x, y] of cord) disk(x, y, 1, "H");
    for (const [x, y] of cord) dot(x, y, "I");
    paint(hand, hx - 42, hy - 26);
    return canvas;
  };
})();
return sheriff_16bit;
},
function(){
const frostmoth_16bit = (() => {
  // 雪原の大蛾　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const far = { x: 30, y: 1, rows: [
    "..................KK...",
    "..............KKKKbbK..",
    "............KKbbbbbbK..",
    "...........KbbbbbbccbK.",
    "..........KbbbbcccccbK.",
    ".........KbbbbccccncbK.",
    "........KbbbccccnnncbbK",
    "......KKbbbcccnnnnccbbK",
    ".....KbbbbccnnnnnncbbbK",
    "....KbbbcccnnnnnnncbbK.",
    "...KbbbccccnnnnnncbbbK.",
    "..KbbbcccccnnnnnncbbK..",
    ".KbbbbccccnnnnnncbbbK..",
    "KbbbbbccccnnnnncbbbK...",
    "KbbbbbccccnnnnccbbbK...",
    "KbbbbbccccnnnccbbbK....",
    "KbbbbccccnnnccbbbbK....",
    "KbbbbccccnncccbbbK.....",
    "KbbbbccccncccbbbbK.....",
    "KbbbbccccccccbbbK......",
    "KbbbbcccccccbbbK.......",
    "KbbbbbbbbbbbbbK........",
    "KbbbbbbbbbbbbK.........",
    "KbbbbbbbbbbbK..........",
    "KbbbbbbbbbbK...........",
    "KbbbbbbbbbbKKK.........",
    "KbbbbbbbbbbbbbKKKK.....",
    "KbbbbbbbbbbbbbbbbbKK...",
    ".KbbbbbbbbbdddddbbbbK..",
    ".KbbbbdddddddddddbbbK..",
    "..KbbbddddddWWWddbbbK..",
    "..KbbbbddddWWWWWddbbK..",
    "...KbbbdddWWWWWWWdbbbK.",
    "...KbbbbddWWWWWWWddbbK.",
    "...KbbbbddWWWWWWWddbbK.",
    "....KbbbbddWWWWWddddbK.",
    "....KbbbbdddWWWddddbK..",
    ".....KbbbbddddddddbK...",
    ".....KbbbbbbddddbbbK...",
    "......KKbbbbbbdbbbK....",
    "........KKKbbbbbbK.....",
    "...........KKKbbK......",
    "..............KK......."
  ] };

  const body = { x: 22, y: 2, rows: [
    "...KKK...........................",
    "..KKKKK....................KKK...",
    ".KKKCKKK..................KKKKK..",
    "KKKCCCKKK................KKKWKKK.",
    "KKCCCCCKKK..............KKKWWWKKK",
    "KKKCCCCKKKKK...........KKKWWWWWKK",
    ".KKKCCCCCKKKK.........KKKKWWWWKKK",
    "..KKKKCCCCWKK........KKKWWWWWKKK.",
    "...KKKKKCCCKKK.......KKCWWWKKKK..",
    ".....KKKKCCWKK......KKKCCKKKKK...",
    ".......KKKWWKK......KKCCCKKK.....",
    "........KKWWKKKKKK.KKKCCKKK......",
    "........KKWWKKKKKKKKKCCCKK.......",
    "......KKKKWdddddZKKKKCCKKK.......",
    ".....KKKKdddddddddZZCCCKK........",
    "....KKKddnnnnnddddddZCKKK........",
    "....KKdnnnnnnnnndddddZKKK........",
    "...KKKdnnnnnnnnndddddKKKKK.......",
    "...KKdnnnnnnnnKKKdddKWWKKK.......",
    "...KKddnnnnnnKKWWKddKWWKKK.......",
    "..KKKddnnnnnnKKWWKddKKKKKKK......",
    "..KKQddddnnnnKKKKKddKZZKQKK......",
    "..KKQdddCddddKKKKKdddKKZQKK......",
    "..KKQZdCCCdddKZZZKdddZCCQKK......",
    ".KKKXZCCCCCdddKKKdddCCCCKKK......",
    ".KKXXCCCCCCCPPPdddCCCCCQKK.......",
    "KKKXXQCCCCCCPPPdCCCCCCCQKK.......",
    "KKXXXXCCCCCCCCCCCCCCCCCKKK.......",
    "KKXXXXXCCCCCCCCCCCCCCCCKK........",
    "KKXXXXXCCCCCCCCCCCCCCCKKK........",
    "KKXXXXXXCCCCCCCCCQQCCCKK.........",
    "KKXXXXXXXCCCCCCCQKKKKKKK.........",
    "KKXXXXXXXXXCCCQKKKKKKKK..........",
    "KKXXXXXXXXXXCZQKKK...............",
    "KKQXXXXXXXXXZZQKK................",
    "KKQXCCCCXXXXZZQKK................",
    "KKKQCCCCCCCCZQKKK................",
    ".KKQXXXCCCCCCCCKK................",
    ".KKQZXXXXXZCCCCKK................",
    ".KKKCCCZZZZZQKKKK................",
    "..KKCCCCCCZQQKKK.................",
    "..KKKQCCCCCCKKK..................",
    "...KKKQQQCCCKK...................",
    "....KKKQQQKKKK...................",
    ".....KKKKKKKK....................",
    "......KKKKK......................"
  ] };

  const hind = { x: 4, y: 25, rows: [
    "...............KKKKKKKKKKK.",
    ".............KKbbbbbbbbbbbK",
    "...........KKbbbbbbbbbbbbbK",
    "..........KbbbbbbbbbbbbccbK",
    "........KKbbbbbbbbbccddddbK",
    "......KKbbbbbdddddddddddbbK",
    "....KKbbddddddddddddddddbbK",
    "...KbbbcdddQQQdddddddddcbbK",
    "..KbbccddQQnnnQQdddddddcbbK",
    "..KbbccdQQnnnnnQQdddddcbbbK",
    ".KbbbcddQnnnWnnnQddddccbbbK",
    ".KbbbcdQnnnWWWnnnQdddccbbbK",
    ".KbbcddQnnWWWWWnnQddcccbbbK",
    ".KbbcddQnnnWWWnnnQdcccbbbbK",
    "KbbbccddQnnnWnnnQcccccbbbK.",
    "KbbbccccQQnnnnnQQccccbbbK..",
    ".KbbbccccQQnnnQQccccbbbK...",
    "..KbbbcccccQQQcccccbbbK....",
    "...KbbbcCCCccccccbbbbK.....",
    "...KbbbbCCCcccccbbbbK......",
    "....KbbbbbbbbccbbbbK.......",
    ".....KbbbbbbbbbbbbK........",
    "......KKKbbbbbbbbK.........",
    ".........KKKKbbbK..........",
    ".............KKK..........."
  ] };

  const fore = { x: -1, y: 0, rows: [
    ".....KK..........................",
    "....KaaKKKK......................",
    "..KKaaaaaaaKKKK..................",
    ".KaaaaaaaaaaaaaKK................",
    "KaaabbbaaaaaaaaaaK...............",
    "KaaabbbbbbbbbaaaaaK..............",
    "KaaabWWWbbbbbbbbaaaK.............",
    "KaaabWWWdddbbbbbbaaaK............",
    "KaaabbdddddddQQQbbaaaK...........",
    "KaaabbddddQQQWWWQQQaaaK..........",
    "KaaabbdddQQWWbWbWWQQaaaK.........",
    ".KaabbddQQWbbbWbbbWQQaaaK........",
    ".KaabbddQWbbbbWbbbbWQbaaaK.......",
    ".KaabbddQWWbbbWbbbWWQbbaaaK......",
    ".KaaabbQWbbWWWWWWWbbWQbbaaaK.....",
    ".KaaabbQWbbbWWWWWbbbWQdbbaaK.....",
    ".KaaaabQWbbbWWWWWbbbWQddbbaaK....",
    ".KaaaabbQWWWbbWbbWWWQndddbaaK....",
    "..KaaaabQWbbbbWbbbbWQnnddbbaK....",
    "...KaaaWWQWbbbWbbbWQQnndddbaaK...",
    "...KaaaWWQQWWbWbWWQQnnnnddbbaK...",
    "....KaaWWbQQQWWWQQQnnnnnnddbaK...",
    ".....KaaabbddQQQddddnnnnnndbbaK..",
    "......KaaabbbdddddddddnnnnddbaK..",
    "......KaaaaabbbWWWddddddnnndbaK..",
    ".......KaaaaaabWWWbbddddddnndbK..",
    "........KKaaaaaabbbbbbbbdddddbaK.",
    "..........KKKaaaaabbbbbbbbbbddbK.",
    ".............KKKaaaaaaaabbbbbbbK.",
    "................KKKaaaaaaaaaaaaaK",
    "...................KKKKKKKaaaaaaK",
    "..........................KKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const flap = (1 - Math.cos(2 * a)) / 2;
    const y = Math.round(2 * Math.sin(a));
    tilt(far, 34, 26, -.39 * flap, 0, y);
    paint(body, 0, y);
    tilt(hind, 29, 28, .36 * flap, 0, y);
    tilt(fore, 30, 29, .32 * flap, 0, y + Math.round(2 * flap));
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 11) % 24;
      if (k < 20) shine(7 + i * 11 + Math.round(2 * Math.cos(k / 4)), 32 + k + y, k > 9 && k < 16 ? 2 : 1, "n");
    }
    return canvas;
  };
})();
return frostmoth_16bit;
},
function(){
const boar_16bit = (() => {
  // 突進イノシシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const hide = { x: -2, y: -1, rows: [
    "..............................KKK..........................",
    ".............................KKKKK.........................",
    "............................KKKDKK.........................",
    ".....................KKK....KKDDKKK...KKKK.................",
    "....................KKKKK..KKKDDDKK.KKKKKKK................",
    "....................KKDKKK.KKDDDDKKKKKKDDKK................",
    "...................KKKDDKKKKKDDDDKKKKDDDDKK................",
    "..........KKK......KKDDDDKKKDDDHDDKDDDDDDKK................",
    ".........KKKKKK....KKDDDDKKDDDHHHDDDDDDDDKK................",
    ".........KKDKKKKKKKKKDDDHHHDDHHHHHDDDDHDDKK................",
    ".........KKDDDKKKKKKDHHHHHHHJHHHHHDDHHHDKKK................",
    ".........KKDDDDDKKOOOHJJHHHHHHJJJHHHHHDDKKKKK..............",
    "....KKKKKKKDDDDOOOOOOHJJJJJHHHHOJJJHHHDDHHKKKK.............",
    "..KKKKKKKKKDDOOOOOOOOHJJPJJJJHHHOOJJJHHHHHHHKKKK...........",
    ".KKKKHHHKKKKOOOOOOOOOHJJPPPJJJHHHHOJHHHHJJHHHKKKK..........",
    ".KKHHHHHHHKOOOOOOTTTOHHJJPPPPJHHHHHHJJJJJJJJHHHKKK.........",
    "KKKHHKKKHHOOOOTTTTTTOHHJJPPPPPPHJJJJJJJJJJJJJJHHKK.........",
    "KKHHKKKKKOOOOOTTTTTOOHHJJJPPPPJJJJJJJJJJJJJJJJHHKK.........",
    "KKHHKKKKKOOOOTTTTTTOOHHJJJPPJJDDJJJJJJJJJJJJJJHHKK.........",
    "KKHHKKKKOOOOOTTTTTTOOHHJJJJJJJDDDDJJJJJJJJJJJJKKKKK........",
    "KKKHHKKJOOOOOTTTTTOOOHHJJJJJJJJDDDDDJJJJJJJJJKWWKKK........",
    ".KKHHHHJOOOOTTOOTTOOOHHHJJJJJJJJJDDKKKJJJJJJJKWWKKK........",
    ".KKKKHHHOOOOTOOOTOOOOHHHJJJJJJJJJJKKWWKJJJJJJKKKKKKKKKKK...",
    "..KKKKKHOOOTTOOOTOOOOHHHHJJJJJJJJJKKWWKJJJJJrKHHKKKKKKKKK..",
    "....KKKHOOOTOOOOOOOOOOHHHJJJJJJJJJKKKKKJJpuuuuKKpprrKKWKKK.",
    ".....KKHOOOOOOOOOOOOOOHHHJJJJJCJJJKHHHKJpuuuuuuuppMrrKWWKK.",
    ".....KKHJOOOOOOOOOOOOOHHHHJJJJCCJJJKKKJpuuuuMuuuupMprrWWKKK",
    ".....KKHJOOOOOOOOOOOOOHHHHJJJJCCCJJJJJJppuuMMMuupMMMrrWWWKK",
    ".....KKKHJOOOOOOOOOOOOHHHHHHJJCCCJJJJJppppMMMMMppMMMprWWWKK",
    "......KKHJJOOOOOOOOOOOOHHHHHHHJCCCJJJJHpppMMMMMppMMMrrWWWKK",
    "......KKHJJJOOOOOOOOOOOHHHHHHHHCCWCCJJHpppMMMMMpppMprWWWWKK",
    "......KKKHJJJOOOOOOOOOOHHHHHHHHCCWWWCCCHpppMMMppppMWWWWWKKK",
    ".......KKHHJJJJOOOOOOOOOHHHHHHHCCCWWWWCCCpppMpppppWWWWWWKK.",
    ".......KKKHHJJJJJJOOOOOOOHHHHHHHCCWWWWWCHHHHrrrrrWWWWWWKKK.",
    "........KKKHHJJJJJJJJJJJJJJHHHHHHHCCWWWCHHHHHHHHHHWWWWKKK..",
    ".........KKKHHJJJJJJJJJJJJJJHHHHHHHCCCCHHHHHHHHHHKKKWKKK...",
    "..........KKjHHHJJJJJJJJJJJJJHHHHHHHHCHHHHHHHHKKKKKKKKK....",
    "..........KKjJHHHHJJJJJJJJJJJJJHHHHHHHHHHHHHHHKKKK.KKK.....",
    "..........KKjJJJHHHHHHJJJJJJJHHHHHHHHHHHHHHHHKKK...........",
    "..........KKjJJJJJHHHHHHHHHHHHHHHjHHHHHHjKKKKKK............",
    "..........KKjJJJJJHjKKHHHHHHHKKKKjHHHHHHjKKKKK.............",
    "..........KKjJJJJJHjKKKKKKKKKKKKKDDDDDDDDKK................",
    "..........KKDDDDDDDDKKKKKKKKKK.KKDDDDDDDDKK................",
    "..........KKDDDDDDDDKK.........KKDDDDDDDDKK................",
    "..........KKDDDDDDDDKK.........KKDDDDDDDDKK................",
    "..........KKDDDDDDDDKK.........KKKKKKKKKKKK................",
    "..........KKKKKKKKKKKK..........KKKKKKKKKK.................",
    "...........KKKKKKKKKK......................................"
  ] };

  const leg = { x: 19, y: 28, rows: [
    "..KKKKKKKKKK...",
    ".KHHHHHHHHHHK..",
    ".KHHJJHHHHHHK..",
    ".KHHJJJJHHHHK..",
    ".KHHJJJJJJHHK..",
    ".KHHJJJJJJHK...",
    "KHHHJJJJJHHK...",
    "KHHHJJJJJHHK...",
    "KHHHJJJJJHHK...",
    "KHHHJJJJHHHHK..",
    "KHHHJJJJHHHHK..",
    "KHHHJJJHHHHHHK.",
    ".KHHJHHHHHHHHK.",
    ".KHDDBBBBDDDDHK",
    ".KHDDBBBBDDDDHK",
    "..KDDDDDDDDDDK.",
    "..KDDDDDDDDDDK.",
    "...KKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 18, 1, 1);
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
    const t = frame % 48;
    const scratch = t < 24 ? Math.sin((t % 12) * Math.PI / 6) : 0;
    const pounce = Math.max(0, Math.min(1, (t - 24) / 5, (48 - t) / 14));
    const x = Math.round(5 * pounce);
    const y = -Math.round(Math.abs(scratch) + 2 * Math.sin(pounce * Math.PI));
    paint(hide, x, y);
    tilt(leg, 26, 31, .47 * scratch - .42 * pounce, x, Math.min(0, Math.round(scratch * 4)));
    if (t < 24 && t % 12 > 4) {
      const k = t % 12 - 5;
      disk(18 - 2 * k, 43 - Math.round(3 * Math.sin(k / 2)), 1, "T");
    }
    return canvas;
  };
})();
return boar_16bit;
},
function(){
const parasolblade_16bit = (() => {
  // 仕込みの唐傘　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a"
  };

  const parasol = { x: 1, y: 6, rows: [
    "..................................KKKKKK........",
    ".................................KKKKKKKK.......",
    ".................................KKHGGEKKK......",
    "...............................KKKKHGGGEKKK.....",
    "..............................KKKKHHHGGGEKKK....",
    ".............................KKKHERRHHGGGEKK....",
    "...........................KKKKHERRMEHHGGGKKK...",
    "..........................KKKKERRRMEERHHGGGKKK..",
    "........................KKKKHRRRRMEERREHHGGGKKK.",
    ".......................KKKKRRRRMMEERREMEHHGGGKKK",
    ".....................KKKKGYYHHMREERRRMEREHHGGGKK",
    "....................KKKKRGYYYHHEERRRMERRMEHHGGKK",
    "..................KKKKHRRGGYOOOHRRREMRREMEKHHHKK",
    ".................KKKKRRRPHGOEEEOHRRMERRMEKKKKKKK",
    "...............KKKKHRRRPPHHPPPROHHMERRMEHKKKKKK.",
    "..............KKKKRRRPPPPMHMRRRMHHHRRRMEKKK.....",
    "............KKKKRRRPPPPPMEHORRROHGHHRMEHKK......",
    "...........KKKKRRRPPPPRMEERHOMOHGGGHHEHKKK......",
    ".........KKKKRRRPPPPRRMEERRPHHHGGGGGHHHKK.......",
    "........KKKKRRRPPPPRRMEERPPRRRHHGGGGGHHKKK......",
    ".......KKKRRRRRPPRRMMEERPRRRRRMHHGGGGGHHKK......",
    "......KKKRRRRRRRRRMREERPRRRRRMERHHGGGGHHKK......",
    "......KKEERRRRRRRMREERPRRRRRMERRRHHGGGHHKK......",
    "......KKKEERRRRRMREERPRRRRRMEERRRMHHHHHHKK......",
    ".......KKKKERRRMREERPRRRRRRMERRRMEHHHHHHKK......",
    "........KKKKEEMREERPRRRRRRMERRRRMHHKKKKKKK......",
    "..........KKKKEEERRRRRRRRMEERRRMEHKKKKKKK.......",
    "...........KKKKSEERRRRRRMEERRRMEHHKK............",
    "...........KKKSDHHERRRRRMERRRRMEHKKK............",
    "........KKKKKSDDDDDEERRMERRRRMEHHKK.............",
    ".......KKKKKSDDDDDDEEEMEERRRMEHHKKK.............",
    ".......KKTTSDDDDDDKKKEEERRRRMEHHKK..............",
    ".......KKTTTDDDDDKKKKHHEERRMEHHKKK..............",
    "......KKKSTTTDDDKKKKKKKHERRMHHKKK...............",
    ".....KKKSDDTTTDKKKKKKKKKEEMEHKKK................",
    "....KKKSDDDDTTTKKKKKKKKKHEEKKKK.................",
    ".KKKKKSDDDDDDTTTKKKK.KKHHEEKKK..................",
    "KKKKKSDDDDDDKKTTKKK.KKKHHEKKK...................",
    "KKGGSDDDDDDKKKKKKK..KKHKKKKK....................",
    "KKGGGDDDDDKKKKKKK...KKKKKKK.....................",
    "KKSGGGDDDKKKKKKK.....KKK........................",
    "KKDDGGGDKKKKKKK.................................",
    "KKDDDGGGKKKKKK..................................",
    "KKDDDDGGGKKKK...................................",
    "KKKKKKKGGKKK....................................",
    "KKKKKKKKKKK.....................................",
    "KKKKKKKKKK......................................",
    ".KKKKKKKK......................................."
  ] };

  const blade = { x: 34, y: -3, rows: [
    "..................KK.",
    "..............KKKKBBK",
    "............KKBBCCCK.",
    "...........KBCCCCCBK.",
    "..........KBCCWWCBK..",
    ".........KBCCWWWBBK..",
    "........KBCCWWWBBK...",
    "......KKBCCWWWSBBK...",
    ".....KBCCWWWWSBBK....",
    "....KBCCWWWWSBBK.....",
    "...KBCCWWWCSBBK......",
    "..KBCCWWWCSBBK.......",
    ".KBCCCWWCSBBK........",
    "KBCCCCCCSBBBK........",
    ".KBBBCCCBBBK.........",
    "..KKBBBBBBK..........",
    "....KBBBBK...........",
    ".....KKBK............",
    ".......K............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 16) % 48;
    const reach = Math.min(1, Math.max(0, (k - 8) / 6), Math.max(0, (39 - k) / 7));
    const shift = Math.round((1 - reach) * 13);
    paint(blade, -shift, shift);
    paint(parasol);
    if (k > 14 && k < 24) {
      const x = 30 + k;
      shine(x, 52 - x, k < 17 || k > 21 ? 1 : 3, "W");
    }
    return canvas;
  };
})();
return parasolblade_16bit;
},
function(){
const pineapple_16bit = (() => {
  // 完熟パイナップル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const crown = { x: -1, y: -5, rows: [
    ".....................KKK.................",
    "....................KKKKK................",
    "....................KKVKK................",
    "...................KKKVKKK...............",
    "........KKK........KKVVVKK...............",
    ".......KKKKK.......KKVVVKK...............",
    ".......KKVKKKK....KKKVNVKKK.......KKK....",
    ".......KKVVKKKK...KKVVNVVKK.....KKKKKK...",
    ".......KKKVVVKKK.KKKVVNVVKK....KKKKVKK...",
    "........KKVVVVKKKKKVVVNNVKKK.KKKKVVKKK...",
    "........KKVVNVVKKKKVVNNNVVKKKKKKVVVKK....",
    "........KKKVVNVVVKKVVNNNVVKKKKVVVVKKK....",
    ".KKKKKKK.KKVVNNVVVVVVNNUVVKKKVVVNVKK.....",
    "KKKKKKKKKKKKVVNNVVVVVNNUVVVVVVVNVKKK.....",
    "KKVVVVVKKKKKVVNUNVVVVNNUVVVVVNNNVKK......",
    "KKKVNNVVVVVVVVVUUNVVVNNUUVVVNNNVKKKKKKKK.",
    ".KKKVNNNVVVVVVVNUULVNNNUUVVNNNNVKKKKKKKKK",
    "..KKKKVNNNNVVVVVUUULNNNUUNNNNNVKKKKKVVVKK",
    "...KKKKVNNUUNNVVNUULNNUUUNNNUVVKVVNNVVKKK",
    ".....KKKVNNUUUNNVUUULNUUUUNUUVVVNNNVVKKK.",
    "......KKKVVNUUUUUNUULNUUUUUUUVNLNNVVKKK..",
    ".......KKKVVNNUUUUUUULUUUUUUNLLNNVVKKK...",
    "........KKKKVNNUUUUUUUUUUUULLNNNVVKKK....",
    ".........KKKKVVNUUUUUUUUUULUNNNVVKKK.....",
    "...........KKKVVNNUUUUUUUUUUNVVVKKK......",
    "............KKKVVNNUUUUUUUUNVVVKKK.......",
    ".............KKKKVVNNNNUUUUVVVKKK........",
    "..............KKKKVVVVNNNNVVVKKK.........",
    "................KKKKKKKVVVVVKKK..........",
    ".................KKKKKKKKKKKKK...........",
    "......................KKKKKKK............"
  ] };

  const fruit = { x: 1, y: 15, rows: [
    "...............KKKKKKKKK...............",
    "............KKKKKKKKKKKKKKK............",
    "..........KKKKKKOOOOOOOKKKKKK..........",
    "........KKKKKOGGGGGOYOOOOOKKKKK........",
    ".......KKKKYYYOGGGOYYYOGOOJGKKKK.......",
    "......KKKOGGGGGOGOGGGGGOGJTTTTKKK......",
    ".....KKKGGGGGGGGYGGGGGGGGTTTTTTKKK.....",
    "....KKKGGOGOOOGOYOGOOOGOGJTOOOTJKKK....",
    "...KKKGGOYOGGGOYOYOGGGOGOGJTTTJOJKKK...",
    "..KKKGGOYOYOGOYOYOYOGOYOYOGJTJOJGJKK...",
    "..KKGGOYYYOYOYOYYYOYOYOYYYOGJGJGGGKKK..",
    ".KKKGOGGGGGOYOGGGGGOYOGGGGGOGJTTTTTKK..",
    ".KKGGGGGGGGGYGGGGGGGYGGGGGGGGTTTTTTKKK.",
    ".KKGGOGOOOGOYOGOOOGOYOGOOOGOGJTOOOTJKK.",
    ".KKGOGOGGGOYOYOGGGOYOYOGGGOGJGJTTTJOKK.",
    ".KKOYOGOGOYOYOYOGOYOYOYOGOGJGJGJTJOOKK.",
    "KKKYYYOGOYOYYYOYOYOYYYOGOGJGGGJGJOOOKKK",
    "KKGGGGGOGOGGGGGOYOGGGGGOGJTTTTTJOOOOJKK",
    "KKGGGGGGGGGGGGGGYGGGGGGGGTTTTTTTOOOOJKK",
    "KKGOOOGOGOGOOOGOGOGOOOGOGJTOOOTJOOOOJKK",
    "KKOGGGOGOGOGGGOGOGOGGGOGOGJTTTJGJOOOJKK",
    "KKJOGOGOYOGOGOGOYOGOGOGOYOGJTJGJGJOOJKK",
    "KKKOOGOYYYOGOGOYYYOGOGOYYYOGJGJGGGJOKKK",
    ".KKJOOGGGGGOGOGGGGGOGOGGGGGOGJTTTTTJKK.",
    ".KKJOGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTKK.",
    ".KKJOOGOOOGOGOGOOOGOGOGOOOGOOJTOOOTJKK.",
    ".KKKJOOGGGOGJGOGGGOGJGOGGGOOJOJTTTJKKK.",
    "..KKJJOOGOGJGJGOGOGJGJGOGOOJGJOJTJJKK..",
    "..KKKJOOOOJGGGJGOGJGGGJGOOJGGGJOJJKKK..",
    "...KKJJOOJTTTTTJGJTTTTTJOJTTTTTJJJKK...",
    "...KKKJJOTTTTTTTOTTTTTTTOTTTTTTTJKKK...",
    "....KKKJJJTOOOTJOJTOOOTJOJTOOOTJKKK....",
    ".....KKKJJJTTTJOOOJTTTJOOOJTTTJKKK.....",
    "......KKKJJJTJOOOOOJTJOOOOJJTJKKK......",
    ".......KKKKJJJJJOOOOJOOJJJJJKKKK.......",
    "........KKKKKJJJJJJJJJJJJJKKKKK........",
    "..........KKKKKKKJJJJJKKKKKKK..........",
    "............KKKKKKKKKKKKKKK............",
    "................KKKKKKK................"
  ] };

  const slice = { x: 25, y: 28, rows: [
    "...........KKKKKKK...........",
    ".......KKKKYYYYYYYKKKK.......",
    "....KKKYYYYYYYYYYYYYYYKKK....",
    "...KYYYYFFFYYGGGYYYYYYYYYK...",
    "..KYYFFFFFFGGKKKGGGYYYIIIYK..",
    ".KYYYFFFFYGKK...KKGYYYIIIYYK.",
    "KGYYYYYYYGK.......KGYYYYYYYGK",
    "KGYYYYYYYYGKK...KKGYYYYYYYYGK",
    "KGGYYYYYYYGGGKKKGGGYYYYYYYGGK",
    "KOGGYYYYYYYYYGGGYYYYYFFYYGGOK",
    "KOOGGGGYYYYYYYYYYYFFFYGGGGOOK",
    ".KOOGGGGGGGYYYYYYYGGGGGGGOOK.",
    "..KOOOOGGGGGGGGGGGGGGGOOOOK..",
    "...KOOOOOOOGGGGGGGOOOOOOOK...",
    "....KKKOOOOOOOOOOOOOOOKKK....",
    ".......KKKKOOOOOOOKKKK.......",
    "...........KKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    bend(crown, (j, y) => (22 - y) * .16 * Math.sin(a));
    paint(fruit);
    const lift = (1 + Math.cos(a)) / 2;
    tilt(slice, 39, 35, .23 * Math.sin(a), Math.round(2 * lift), 5 - Math.round(22 * lift));
    return canvas;
  };
})();
return pineapple_16bit;
},
function(){
const fishinghut_16bit = (() => {
  // 水上の釣り小屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", Q: "#0b5263",
    Z: "#10959a", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const hut = { x: -1, y: -4, rows: [
    "........................KKK............................",
    ".......................KWWWK...........................",
    "......................KWWWWWK..........................",
    "...............KK...KKWWWWKWWK.........................",
    "..............KAAKKKCCWWWWKWWKK........................",
    "...............KAAAAACWWWWWWGGGK.......................",
    "...............KAAAAAAAAWWWWKKK........................",
    "................KAAAAAACWWWK...........................",
    "...............KMAAAAACCCCCK...........................",
    "..............KMMPPRRRPRMMK............................",
    "............KKMRPPPRRRRPRRMKK..........................",
    "...........KMMRPPPRRMRRRPRRMMK.........................",
    "..........KMMPPPPRRMMMRRRPPRMMK........................",
    ".........KMMPPPPRMMMdMMMRRRPRRMK.......................",
    "........KMRPPPRRMMdddddMMRRRPRRMK......................",
    ".......KMRPPPRRMMdddddddMMRRRRRRMK.....................",
    "......KMRPPPRRMMdddddddddMMMRRRRRRK....................",
    "....KKMPPPPRMMdddddddddddddMMRRRRRRKK..................",
    "...KMRPPPPRMMdddddddddddddddMMRRRRRRMK.................",
    "..KMRPPPRRMddddddddddddddddddcMMRRRRRRK................",
    ".KMRRPPRRMddddddddddHJJJJJJJJHcMMRRRRRRK...............",
    "KMMRRRRMdddddddddddHJOOOOOOOJJHccMRRRRRRK..............",
    ".KMRRRMddBaaaaaBdddHOTTOOOHHOJHdccMMRRRRK..............",
    ".KMMMMcdBaYYWYaaBddHOTTOOOHHOJHdcccMMRRRK.KKKKKK.......",
    "..KMKQccBYYYWYYaBccHOTTOOOHHOJHccccQKMKK.KTTTTTTK......",
    "...KKQccBYYYWYYaBccHOTTOOOHHOJHccccQKK...KTTTTTTK......",
    "....KQcdBCCCCCCCBddHOTTOOOHHOJHdcccQK....KTTTTTTK......",
    "....KQcdBYYYWYYaBddHOTTOOOHHOJHdcccQK.....KHOOHK.......",
    "....KQcdBaYYWYaaBddHOTTOOOHYYJHdcccQK.....KHOOHK.......",
    "....KQcdBBaaWaaBBddHOTTOOOHYYJHdcccQK.....KHOOHK.......",
    "....KQcccBBBBBBBcccHOTTOOOHHOJHccccQK.....KHOOHK.......",
    "....KQcccccccccccccHOTTOOOHHOJHccccQK.....KHOOHK.......",
    "....KQcddddddddddddHOTTOOOHHOJHdcccQK.....KHOOHK.......",
    "....KQcddddddddddddHOTTOOOHHOJHdcccQK.....KHOOHK.......",
    "...KKQcddddddddddddHJTTOOOHHJJHdcccQKKKKKKKHOOHKKKKK...",
    "..KJJQcccccccccccccHHJJJJJHHJHHccccQJJJJJJJHHHHJJJJJK..",
    ".KJIIIIIIIIIIIIIIIIIHHHHHHHHHHIIIIIIIIIIIIIHHHHIIIIIJK.",
    "KHOOOOOOOOOHHOOOOOOOOOOOHHOOOOOOOOOOOOHHOOOOOOOOOOOOJHK",
    "KHOOOOOOOOOHHOOOOOOOOOOOHHOOOOOOOOOOOOHHOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOHHOOOOOOOOOOOHHOOOOOOOOOOOOHHOOOOOOOOOOOJJHK",
    ".KHJJJJJJJJHHJJJJJJJJJJJHHJJJJJJJJJJJJHHJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKHOOOJHKKKKKKKKHOOOJHKKKKKKKHOOOJHKKKKKKKKHOOOJHK..",
    "....KHOOOJHK......KHOOOJHK.....KHOOOJHK......KHOOOJHK..",
    "....KHOOOJHK......KHOOOJHK.....KHOOOJHK......KHOOOJHK..",
    "....KHOOOJHK......KHOOOJHK.....KHOOOJHK......KHOOOJHK..",
    "....KHOOOJHK......KHOOOJHK.....KHOOOJHK......KHOOOJHK..",
    "....KHOOOJHK......KHOOOJHK.....KHOOOJHK......KHOOOJHK..",
    "....KHOOOJHK......KHOOOJHK.....KHOOOJHK......KHOOOJHK..",
    "....KHOOOJHK......KHJOJJHK.....KHOOOJHK......KHJOJJHK..",
    "....KHJOJJHK......KHHJJHHK.....KHJOJJHK......KHHJJHHK..",
    "....KHHJJHHK.......KHHHHK......KHHJJHHK.......KHHHHK...",
    ".....KHHHHK.........KKKK........KHHHHK.........KKKK....",
    "......KKKK.......................KKKK.................."
  ] };

  const buoy = { x: 34, y: 19, rows: [
    ".......KKKKK.......",
    ".....KKCCCCCKK.....",
    "....KRRCCCCCRRK....",
    "...KRRRCCCCCRRRK...",
    "..KPPPRCCCCCRRRRK..",
    ".KRPPPRRMMMRRRRRRK.",
    ".KRRRRMMKKKMMRRRRK.",
    "KWWWWRKK...KKRWWWWK",
    "KWWWWMK.....KMWWWWK",
    "KWWWWK.......KWWWWK",
    "KWWWWK.......KWWWWK",
    "KWWWWRK.....KRWWWWK",
    "KMRRRRKK...KKRRRRMK",
    ".KRRRRRRKKKRRRRRRK.",
    ".KMRRRRCCCCCRRRRMK.",
    "..KMRRRCCCCCRRRMK..",
    "...KMRRCCCCCRRMK...",
    "....KMMCCCCCMMK....",
    ".....KKMMMMMKK.....",
    ".......KKKKK......."
  ] };

  const water = { x: 0, y: 44, rows: [
    "....WWWWWWWZZZZZ.......................QWWWWWWWddd....",
    "..WWWWWWWWWWWZZZZZZZZ.......WWWWWWWQQdWWWWWWWWWWWddddd",
    ".ZZZWWWWWWWZZZZZZZZZZnnnnnWWWWWWWWQQQQQQWWWWWWWdddQQQ.",
    "QQZZZZZZZZZZZZZZZnnnnnnnnnnnWWWWWWWQQQQQQQQQQQQQQQQQ..",
    ".QQQQQQZZZZZZZZZZZZZZnnnnnnnnnnnZZZZZZZQQQQQQQQQ......",
    "......QQQQQQQQQ.ZZZZZZZZZZZZZZZZZZZZZ.................",
    ".....................ZZZZZZZZZZZ......................"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(hut);
    tilt(buoy, 43, 20, .29 * Math.sin(a));
    bend(water, j => 2 * Math.sin(2 * a + j * .6), Math.round(Math.sin(2 * a)));
    return canvas;
  };
})();
return fishinghut_16bit;
},
function(){
const fireflyjar_16bit = (() => {
  // 蛍の虫かご　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a"
  };

  const cage = { x: 0, y: -2, rows: [
    ".....................KKKKKKK.....................",
    "...................KKKKKKKKKKK...................",
    "..................KKKKHTTTHKKKK..................",
    ".................KKKHTTTTTTTHKKK.................",
    "................KKKHTTTHHHTTTHKKK................",
    "................KKHTTHHKKKHHTTHKK................",
    "...............KKKHTTKKKKKKKTTHKKK...............",
    "...............KKHTTHKKK.KKKHTTHKK...............",
    "...............KKHTTKKKKKKKKKTTHKK...............",
    "..............KKKHTTKKKKKKKKKTTHKKK..............",
    ".............KKKKHHTTHHHHHHHTTHHKKKK.............",
    "............KKKOOOOOOOOOOOOOOOOOOOKKK............",
    "..........KKKKOYYYYYYYYYYYYYYYYYYYOKKKK..........",
    ".........KKKKHGGGGGGGGGGGGGGGGGGGGOHKKKK.........",
    "........KKKHHHOGGGGGGGGGGGGGGGGGGOOHHHKKK........",
    ".......KKKHHHJHOOOOOOOOOOOOOOOOOOOHJHHHKKK.......",
    "......KKKHHJJJJHHHHHHHHHHHHHHHHHHHJJJJHHKKK......",
    ".....KKKHHQJJQOOOVVVTTVVVVVTTVVVOOOQJJQHHKKK.....",
    "....KKKHHQJJQQOOVVVVTVVVVVVVTVVVVOOQQJJQHHKKK....",
    "...KKKHHQJJQQOOVVVVTTVVVVVVVTTVVVVOOQQJJQHHKKK...",
    "...KKHHQJJJQOOOVVVVITVVVVVVVTTVVVVOOOQJJJQHHKK...",
    "..KKKHQQJJQVOIVVVVVITVVVVVVVTTVVVVVOOVQJJQQHKKK..",
    "..KKHHQJGQVVOIVVVVVITVVVVVVVTTVVVVVOOVVQJJQHHKK..",
    "..KKHQQJGVVOIVVVVVVITVVVVVVVTTVVVVVVOOVVJJQQHKK..",
    ".KKKHQJGJVVOIVVVVVVITVVVVVVVTTVVVVVVOOVVJJJQHKKK.",
    ".KKHQQJGVVVOIVVVVVITVVVVVVVVVTTVVVVVOOVVVJJQQHKK.",
    ".KKHQQJGVVVIOVVVVVITVVVVVVVVVTTVVVVVOOVVVJJQQHKK.",
    "KKKHQQGJVVOIVVVVVVITVVVVVVVVVTTVVVVVVOOVVJJQQHKKK",
    "KKHHQJGVVVOOVVVVVVITVVVVVVVVVTTVVVVVVOOVVVJJQHHKK",
    "KKHQQJJVVVOOVVVVVVTTVVVVVVVVVTTVVVVVVOOVVNJJQQHKK",
    "KKHQQJJVVVOOVVVVVVTTVVVVVVVVVTTVVVVVVOONNNJJQQHKK",
    "KKHQQJJVVVOOVVVVVVTTVVVVVVVVVTTVVVVVNOONNNJJQQHKK",
    "KKHQQJJNNVOOVVVVVVTTVVVVVVVVVTTVVVNNNOONNNJJQQHKK",
    "KKHQQJJNNNOONNVVVVTTVVVVVVVVVTTVNNNNNOONUNJJQQHKK",
    "KKHHQJJNNNOONNNNNVTTVVVVVVVVVTTNNNNNNOOUUNJJQHHKK",
    "KKKHQVJJNNOONNNNNNTTVVVVVVVVVTTNNNNNUOOUNJJVQHKKK",
    ".KKHQQJJNNUOOUNNNNTTVVVVVVVVVTTNNNUUOOUUNJJQQHKK.",
    ".KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK.",
    ".KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.",
    ".KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.",
    ".KKKHHQJJNNNOOUUUUUTTNNNVVVVTTNULUUOONNVJJQHHKKK.",
    "..KKKHQVJJNNOOUUUUUTTNNNNVVNTTULUUUOONVJJVQHKKK..",
    "...KKHHQJJJNOOOUUUUTTNNNNNVNTTLUUNOOOVJJJQHHKK...",
    "...KKKHHQJJVNOONNUUTTNNNNNNNTTUUNNOOVVJJQHHKKK...",
    "....KKKHHQJJVVOONNNUTUNNNNNNTUNNNOOVVJJQHHKKK....",
    ".....KKKHHQJJVOOONNNTTNNNNNTTNNNOOOVJJQHHKKK.....",
    "......KKKHHJJOOOOOOOOOOOOOOOOOOOOOOOJJHHKKK......",
    ".......KKKHHOYYYYYYYYYYYYYYYYYYYYYYYOHHKKK.......",
    "........KKKHGGGGGGGGGGGGGGGGGGGGGGGGOHKKK........",
    ".........KKHOGGGGGGGGGGGGGGGGGGGGGGOOHKK.........",
    ".........KKKHOOOOOOOOOOOOOOOOOOOOOOOHKKK.........",
    "..........KKKHHHHHHHHHHHHHHHHHHHHHHHKKK..........",
    "...........KKKKKKKKKKHHHHHHHKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "....................KKKKKKKKK...................."
  ] };

  const firefly = { x: -6, y: -6, rows: [
    "......K......",
    ".....KKK.....",
    "..KKKKKKKKK..",
    ".KZZZKKKCCCK.",
    "KZZZZZKCCCCCK",
    ".KZZZHHHCCCK.",
    "..KKHHHHHKK..",
    "..KHHHHHHHK..",
    "..KHHHHHHHK..",
    "..KHHHHHHHK..",
    "...KHHHHHK...",
    "....KHHHK....",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 60;
    paint(cage);
    const a = t * Math.PI / 30;
    for (let i = 0; i < 2; i++) {
      const phase = i ? 2 * a + 1 : a;
      const x = Math.round(24 + Math.cos(phase) * (i ? 12 : 14));
      const y = Math.round((i ? 33 : 22) + 5 * Math.sin(phase * 2));
      const light = Math.cos(phase * 2 + i);
      paint(firefly, x, y);
      disk(x, y + 2, light > 0 ? 3 : 2, light > .3 ? "Y" : light > -.6 ? "G" : "J");
      if (light > .3) shine(x, y + 2, 1);
      if (light > .8) shine(x + (i ? -5 : 5), y - 3, 1, "Y");
    }
    return canvas;
  };
})();
return fireflyjar_16bit;
},
function(){
const hourbell_16bit = (() => {
  // 卓上の呼び鈴　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce"
  };

  const base = { x: -2, y: 29, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "...KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...",
    "..KKKDBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDKKK..",
    ".KKKDBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDKKK.",
    "KKKDBAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKABDKKK",
    "KKDBBBAKKKKKKKKKKKKKKKKKKKKGGGKKKKKKKKKKKKKKKKKKKABBBDKK",
    "KKDDBBBAAAAAAAAAAAAAAAAAAAYYYGGAAAAAAAAAAAAAAAAAABBBDDKK",
    "KKDDDBBBCCCCCBBBBBBBBBBBBHYYYGGHBBBBBBBBBBBBBBBBBBBDDDKK",
    "KKKDDDBBCCCCCBBBBBBBBBBBBHYYYGGHBBBBBBBBBBBBBBBBBBDDDKKK",
    ".KKKDDDBBBBSSSSSSSSSSSSSSHHGGGHHBBBBBBBBBBBBBBBBBDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDHHHHHDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDHHHDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const push = { x: 14, y: 0, rows: [
    "....KKKKKKKKKKKKKKKK....",
    "...KSSSSSSSSSSSSSSSSK...",
    "..KSWWWWWWWWCCCCCCCCSK..",
    ".KSAAAAAAAAAAAAAAAAASSK.",
    "KBAWWWWWWWWWAAAAAAAAASBK",
    "KBAWWWWWWWWWAAAAAAAAASBK",
    "KBSAAAAAAAAAAAAAAAAASSBK",
    ".KBSAAAAAAAAAAAAAAASSBK.",
    "..KBSSSSSSSSSSSSSSSSBK..",
    "...KBBBBBBBBBBBBBBBBK...",
    "....KKKKDWWSSSBDKKKK....",
    ".......KDWWSSSBDK.......",
    ".......KDWWSSSBDK.......",
    ".......KDWWSSSBDK.......",
    ".......KDWWSSSBDK.......",
    ".......KDWWSSSBDK.......",
    ".......KDWWSSSBDK.......",
    ".......KDWWSSBBDK.......",
    ".......KDDBBBBDDK.......",
    "........KDDDDDDK........",
    ".........KKKKKK........."
  ] };

  const bell = { x: 2, y: 11, rows: [
    "....................KKKKKKK.....................",
    "................KKKKHHHHHHHKKKK.................",
    "..............KKHHHHGGGGGOOHHHHKK...............",
    "............KKHHGGGGGGGGGGGGGOOHHKK.............",
    "...........KHHGGGGYYYYYGGGGGGGGOOHHK............",
    ".........KKHGGGYYYYYYYGGGGGGGGGGGOOHKK..........",
    "........KHHGGYYYYYYGGGGGGGGGGGGGGGOOHHK.........",
    ".......KHHGGYYYYWWWWWGGGGGGGGGGGGGGOOHHK........",
    "......KHHGGYYYYFWWWWWGGGGGGGGGGGGGGGOOHHK.......",
    "......KHGGYYYYFFFGGGGGGGGGGGGGGGGGGGGOOHK.......",
    ".....KHOGGYYYFFFGGGGGGGGGGGGGGGGGGGGGOOOHK......",
    ".....KHGGYYYYFFGGGGGGGGGGGGGGGGGGGGTTGOOHK......",
    "....KHOGGYYYFFFGGGGGGGGGGGGGGGGGGGGTTGOOOHK.....",
    "....KHOGGYYFFFGGGGGGGGGGGGGGGGGGGGGTTGOOOHK.....",
    "....KHGGGGYFFYGGGGGGGGGGGGGGGGGGGGGTTGGOOHK.....",
    "...KHOGGGGYYYYGGGGGGGGGGGGGGGGGGGGGTTGGOOOHK....",
    "...KHOGGGGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGOOOHKK...",
    "..KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK..",
    ".KOYYYFFFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYOK.",
    "KHGGGGFFFFFFFFFFFFFFFFGGGGGGGGGGGGGGGGGGGGGGGOHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTGGGGOHK",
    "KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTGGGOOHK",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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
    const t = frame % 48;
    const k = (t + 8) % 48;
    const press = Math.max(0, Math.min(1, (k - 4) / 4, (14 - k) / 6));
    const shake = k >= 9 && k <= 29 ? Math.round(2.6 * Math.sin((k - 9) * Math.PI / 2) * (29 - k) / 20) : 0;
    paint(base);
    paint(push, 0, Math.round(6 * press));
    paint(bell, shake);
    if (k >= 10 && k < 24) {
      const x = 11 + 2 * (k - 10);
      shine(x + shake, 16 + Math.round((x - 24) ** 2 / 24), 2);
    }
    if (k >= 9 && k < 17) {
      for (const sign of [-1, 1]) {
        const x = 25 + 20 * sign;
        for (let j = 0; j < 5; j++) disk(x + j * sign, 18 - j, 1, "O");
      }
    }
    return canvas;
  };
})();
return hourbell_16bit;
},
function(){
const snowboard_16bit = (() => {
  // 雪山のボード　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const board = { x: 0, y: -1, rows: [
    "............................................KK.......",
    "..........................................KKbbK......",
    ".......................................KKKbbccbKK....",
    ".....................................KKbbccccccbaK...",
    "....................................KbbcccccccccbaK..",
    "...................................KbbccccccccWccbaK.",
    "..................................KbbccccccccWcccbaK.",
    ".................................KbbdcccccccWWcccbaK.",
    "................................KbbdcccccccWWcccbbaaK",
    "...............................KbbdcccccccWWccccbbaaK",
    "..............................KbbdccccccWWWcccccbbaaK",
    ".............................KbbddcDOOcWWWWccccbbbaaK",
    "............................KbbddccDOOOWWWccccbbbaaK.",
    "...........................KbbddcccDDOOOWccccbbbaaK..",
    "..........................KbbdOOOOccDDOOOcccbbbaaaK..",
    ".........................KbbdOYYYYOWWDDOOOcbbbAaaK...",
    "........................KbbdHGGFFGOHWWDDOOObbAaaK....",
    ".......................KbbddHGGFFGOHWWcDDOOOAaaK.....",
    "......................KbbddcHGGFFGOHWWccDDOOOaK......",
    ".....................KbbdddcHOGFFOOHWccbbDDOOK.......",
    "....................KbbddWccDHOOOOHDDcbbbADDDK.......",
    "...................KbbddWWccWDHHHHOODDbbAaaKK........",
    "..................KbbddWWccWWWDDOOOOODDAaaK..........",
    ".................KbbddWWWcWWWWWDDOOOOODDaK...........",
    "................KbbddWWWWWWWWWWWDDOOOOODDK...........",
    "...............KbbddWWWWWWWWWWWWcDDOOOOODDK..........",
    "..............KbbdddWWWWWWWWWWWWbbDDOOOODDK..........",
    ".............KbbdddWWWWWWWWWWWWbbbADDOOODDK..........",
    "............KbbdddWWWWWWWWWcWWbbbAaaDDDDDDK..........",
    "...........KbbdOOOOWWWWWWWccWbbbAaaKKDDDDDK..........",
    "..........KbbdOYYYYOWWWWWccWWbbAaaK..KKKKK...........",
    ".........KbbdHGGFFGOHWWWcccWbbAaaK...................",
    "........KbbddHGGFFGOHWWcccbbbAaaK....................",
    ".......KbbdddHGGFFGOHDcccbbbAaaK.....................",
    "......KbbdddWHOGFFOOHODcbbbAaaK......................",
    ".....KbbdddWWWHOOOOHOOODbbAaaK.......................",
    "....KbbddOOWWWWHHHHOOOOODAaaK........................",
    "...KbbdddOOOWWWWWDDDOOOOODaK.........................",
    "..KbbddddDOOOWWWccDDDOOOOODK.........................",
    ".KbbddddWDDOOOWccccDDDOOOOODK........................",
    "KabcdddWWWDDOOOcccbbDDDOOOODK........................",
    "KabccdWWWWWDDOOOcbbbADDDOOODK........................",
    "KabbcWWWWWWWDDOOObbAaaDDDDDDK........................",
    "KabbWWWWWWWccDDOOOAaaKKDDDDDK........................",
    ".KbbbWWWWWccccDDOODaK..KKKKK.........................",
    ".KbbbccWWccccbbDDDDK.................................",
    ".KabbbccccccbbbADDDK.................................",
    ".KaabbcccbbbbbAaaKK..................................",
    ".KaaabbbbbaaaaaaK....................................",
    "..KaaaaaaaaaaaaK.....................................",
    "...KKaaaaaaaaKK......................................",
    ".....KKaaKKKK........................................",
    ".......KK............................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    tilt(board, 26, 25, .18 * Math.sin(a));
    for (let i = 0; i < 5; i++) {
      const k = (t + i * 4) % 36;
      if (k > 16) continue;
      const y = Math.round(45 - 4 * Math.sin(a) - (10 + i * 2) * Math.sin(k * Math.PI / 16));
      const x = Math.round(7 - k * .65 + i % 3 - Math.sin(a) * 3);
      disk(x, y, i % 2 ? 1 : 2, "n");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return snowboard_16bit;
},
function(){
const redo_16bit = (() => {
  // やり直し　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const arrow = { x: 1, y: 1, rows: [
    ".......................................KKK...........",
    "......................................KKKKK..........",
    "....................KKKKKKKK..........KKVKKK.........",
    "...............KKKKKKKKKKKKKKKK.......KKVVKK.........",
    ".............KKKKKKKKVVVVVVKKKKKKK....KKVVKKK........",
    "...........KKKKKVVVNNNNVVVVVVVKKKKKK..KKVUVKK........",
    ".........KKKKKVVVNNNNNUUUUUUNVVVVKKKKKKKVUUKKK.......",
    ".......KKKKKVVVNUULWWLLLLLLLLUNVVVVKKKKVUUUVKKK......",
    "......KKKKVVVNUULWWLLLLLLLLLLUUUNVVVVKKVUUUUVKK......",
    ".....KKKVVVNNULWWLLUUUUUUUUUUUUUUUNVVVVNULLUVKKK.....",
    "....KKKVVVNUULLLLUUUUUUUUUUUUUUUUUUUNVVNULLLUVKK.....",
    "....KKVVVUULLLLUUUUUNNNNNUUUUUUUUUUUUUNUUULLUUKKK....",
    "...KKKVVULLLLLUUUUNNNVVVVNNNNNUUUUUUUUUUUULLLUVKK....",
    "...KKVVNLLLLUUUUNNNVVVVVVVVVVNNNUUUUUUUUUUULLLUKKK...",
    "..KKKVNULLUUUUNNVVVVKKKKKKVVVVVVNNUUUUUUUUUULLUNKKK..",
    ".KKKVNNUUUUUNNVVVVKKKKKKKKKKKKKVVVNNUUUUUUUULLLUVKK..",
    ".KKVNNUUUUUNVVVKKKKKK....KKKKKKKKVVNNNUUUUUUULLUNKKK.",
    "KKKVNNUUUNNVVKKKKKK...........KKKKKVVUUUUUUUUUUUUVKK.",
    "KKVVNUUUNNVKKKKK................KKVVNUUUUUUUUUNNNNKKK",
    "KKVVNUUNNVVKKK.................KKKVNUUUUUUNNNNNNVVVKK",
    "KKVNUNNVVVKKK..................KKVVUUUNNNNNNVVVVVKKKK",
    "KKVNNNVVVKKK..................KKKVNNNNNNVVVVVKKKKKKK.",
    "KKVNNVVVKKK...................KKVNNNVVVVVKKKKKKKKK...",
    "KKVNVVVVKK...................KKKVVVVVKKKKKKKKK.......",
    "KKVVVVVKKK...................KKVVKKKKKKKKK...........",
    "KKVVVVKKK....................KKKKKKKKK...............",
    "KKKKKKKK......................KKKK...................",
    ".KKKKKK.............................................."
  ] };

  const target = { x: 29, y: 28, rows: [
    "....KKKKKKKKKKKKKKK....",
    "...KSSSSSSSSSSSSSSSK...",
    "..KSWWWWWWWWWCCCCCCSK..",
    ".KSAAAAAAAAAAAAAAAASSK.",
    "KBAAAAAAAAAAAAAAAAAASBK",
    "KBAAAAKKKKKKKKKKKAAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAK...........KAASBK",
    "KBAAAAKKKKKKKKKKKAAASBK",
    "KBSAAAAAAAAAAAAAAAASSBK",
    ".KBSAAAAAAAAAAAAAASSBK.",
    "..KBSSSSSSSSSSSSSSSBK..",
    "...KBBBBBBBBBBBBBBBK...",
    "....KKKKKKKKKKKKKKK...."
  ] };

  const block = { x: 0, y: 29, rows: [
    "....KKKKKKKKKKKKK....",
    "...KbbbbbbbbbbbbbK...",
    "..KbnnnnnnnddddddbK..",
    ".KbcccWWWWcccccccbbK.",
    "KacWWWWWWWccccccccbaK",
    "KacdddddddddccccccbaK",
    "KacddddddddcccccccbaK",
    "KacdddddddccccccccbaK",
    "KacddddddcccccccccbaK",
    "KaccdddddcccccccccbaK",
    "KaccddddccccccccccbaK",
    "KaccdddcccccccccccbaK",
    "KaccddccccccccccccbaK",
    "KaccdcccccccccccccbaK",
    "KaccccccccccccccccbaK",
    "KaccccccccccccccccbaK",
    "KabccccccccccccccbbaK",
    ".KabccccccccccccbbaK.",
    "..KabbbbbbbbbbbbbaK..",
    "...KaaaaaaaaaaaaaK...",
    "....KKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 5) % 48;
    const progress = Math.max(0, Math.min(1, (k - 10) / 16, (48 - k) / 9));
    const x = Math.round(30 * progress * progress * (3 - 2 * progress));
    const y = -Math.round(5 * Math.sin(progress * Math.PI));
    paint(arrow, 0, k < 16 ? -Math.round(3 * Math.sin(k * Math.PI / 16)) : 0);
    paint(target);
    paint(block, x, y);
    if (k >= 26 && k < 34) shine(46, 32, k < 31 ? 3 : 1);
    return canvas;
  };
})();
return redo_16bit;
}
]);
