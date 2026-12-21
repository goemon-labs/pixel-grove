window.pixelBatch("2101-16bit",[
function(){
const chainmail_16bit = (() => {
  // 鎖かたびら　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", I: "#ffe1ab"
  };

  const mail = { x: -25, y: -26, rows: [
    "....................KKKKKKKKK......................",
    "..................KKKKKKKKKKKKKKK..................",
    "................KKKKKTTKKKKKKKKKKK.................",
    "...............KKKKTKKKDDDDDKKKJKKK................",
    ".............KKKKTTKKDDDDDDDDDKKJKKKKK.............",
    "..........KKKKKKTTKKDDDDDDDDDDDKKJKKKKKKK..........",
    "........KKKKKKAATKKDDDDDDDDDDDDDKKJBDKKKKKK........",
    ".......KKKKAAAATTKKKDDDDDDDDDDDKKKJJBBBBKKKK.......",
    "......KKKWASSWWTTKKKKDDDDDDDDDKKKKJJDDSSBDKKK......",
    "......KKASSSAASTTTKKKKKDDDDDKKKKKJJJDBBDDDBKK......",
    ".....KKKAAAASAAHTIIKKKKKKKKKKKKKJJJHBDBBBBDKKK.....",
    ".....KKASSWWASSDTIITKKKKKKKKKKKJJJHDSBDDSSBDKK.....",
    "....KKKSSAASSSAADTTTTTTKKKKKTTJJJHDBDDDBBDDDKKK....",
    "....KKAAAASDAAASDDHTTTTTTOOOOOOJHDDDBBBDDBBBBKK....",
    "...KKKSSWWDDDWWASDDHHTTTTTJJHHHHDDSBDDDDDDDSSKKK...",
    "...KKSSAASDDDASSSADDDDDHHHHHDDDDDSDDDBDDDDBBDDKK...",
    "..KKKAASAADDDAAAASAADDDDDDDDDDDSBSBBBDDDDBDBBBKKK..",
    "..KKDSSBDDDDDSSWWASSWWSDDDDDBBCCSBDSSBDDDSBDDSSKKK.",
    ".KKKABDDDBBDDDAASSSAASBBSSBBBSSBBBBBDDDDBDDDBBAKKKK",
    ".KKDDAABBBDDDDASAAAASASSSBSSSSBSSSBDBDDDDBBBAABDDKK",
    "KKKDDDDAASBDDDWASSWWASBCCSBBCCSBBCSBDDDDBDAASDDDDKK",
    "KKBBDDDDDADDDDSSSAASSSSSBBBSSBBBSSDDDDDDDABDDDDDBKK",
    "KKKBBBDDDDDDDDAAASAAAABSSSSBSSSSBSBBBDDDBDDDDDBDKKK",
    ".KKKKSSBDDDDDDSWWASSWWSBBCCSBBCCSBDSSDDDSDDDDSKKKK.",
    "..KKKKKDDBBKDDDASSSAASBBSSBBBSSBBBBBDDDKBDDDKKKKK..",
    "....KKKKKBKKDDDSAAAASASSSBSSSSBSSSBDDDDKKBKKKKK....",
    "......KKKKKKDDDASSWWASBCCSBBCCSBBCSBDDDKKKKKK......",
    "........KKKKDDDSSAASSSSSBBBSSBBBSSDDDDDKKKK........",
    "..........KKDDDAASAAAABSSSSBSSSSBSBBDDDKK..........",
    "..........KKDDDWWASSWWSBBCCSBBCCSBDSDDDKK..........",
    "..........KKSDDDSSSAASBBSSBBBSSBBBBDDDDKK..........",
    "..........KKADDDAAAASASSSBSSSSBSSSBDDDBKK..........",
    "..........KKBDDDBBCCSBBCCSBBCCSBBCSDDDSKK..........",
    ".........KKKSSDBBSSBBBSSBBBSSBBBSSDDDBBKKK.........",
    ".........KKBBSSSSBSSSSBSSSSBSSSSBSBBBDBBKK.........",
    ".........KKSSBBCCSBBCCSBBCCSBBCCSBDSSBDDKK.........",
    ".........KKDBBSSBBBSSBBBSSBBBSSBBBBBDDDBKK.........",
    ".........KKBSSSBSSSSBSSSSBSSSSBSSSBDBBBBKK.........",
    ".........KKDBCCSBBCCSBBCCSBBCCSBBCSBDDSSKK.........",
    ".........KKDSSBBBSSBBBSSBBBSSBBBSSDDDBBDKK.........",
    ".........KKBDBBBBDBBBBDBBBBDBBBBDBBBBDBBKK.........",
    ".........KKSBDDSSBDDSSBDDSSBDDSSBDDSSBDDKK.........",
    ".........KKDDDBBDDDBBDDDBKDDDBBDDDBBDDDBKK.........",
    ".........KKBBSSSSSSSSDBBKKKBBDSSSSSSSDDBKK.........",
    ".........KKDDDDDDDDDDDDSKKKDSDDDDDDDDDDSKK.........",
    ".........KKDBBDDDBBDDDBKKKKKBDDDBBDDDBBDKK.........",
    ".........KKBDBBBBDBBBBKKK.KKKBBBDBBBBDBBKK.........",
    ".........KKKKKKKKKKKKKKK...KKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKK.....KKKKKKKKKKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 20);
    mail.rows.forEach((row, j) => {
      const y = mail.y + j;
      const dx = Math.round(Math.max(0, y - 2) * .12 * wave);
      for (let i = 0; i < row.length; i++) {
        const x = mail.x + i;
        const glint = Math.abs(y + 16 - t + Math.round(x * .4)) < 2;
        const c = row[i];
        dot(x + dx, y, glint && (c === "C" || c === "A") ? "W" : c);
      }
    });
    return canvas;
  };
})();
return chainmail_16bit;
},
function(){
const morningstar_16bit = (() => {
  // モーニングスター　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", j: "#512131",
    H: "#883b20", J: "#ad531d", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76"
  };

  const club = { x: -24, y: -28, rows: [
    "...................................KKK...............",
    "..................................KKKKK..............",
    "...................KKK...........KKKWKK..............",
    "..................KKKKK..........KKWWKK..............",
    "..................KKCKKK........KKKWWKK..............",
    "..................KKCCKKKK.KKKKKKKWWBKK..............",
    "..................KKKCBKKKKKKKKKKWWWBKKK......KKKK...",
    "...................KKCCBBKKKBBBBWWWWBBKK....KKKKKKK..",
    "...................KKCCBBBBBSSSSWWWWBBKKKKKKKKKCCKK..",
    "...................KKCCCBBBSSSSWWWWBBBBKKKKKKCCCKKK..",
    "...................KKKCCBBBBAAAAAWWBBBBBKKCCCCCBKK...",
    "...................KKKCCCBAAAAAAAASSBBSBCCCCCCBKKK...",
    "..................KKKSCCAAAAWAAAAAASSSCCCCCCBBBKK....",
    "..................KKBSAAACCCWCAAAAASSSSCCCCBBBKKK....",
    "...........KKKKKKKKKSSWWWWCCWWCAAAASSSSSBCBBBBKK.....",
    "..........KKKKKKKKKBSSWWWWCCWWCCAAASSSSSSBBBBKKK.....",
    "..........KKBBWWWWWWWWAAAAAWWWCCBAASAAASSSBBBKK......",
    "..........KKKBBBWWWWWWSAAAAWWWCCCBSSAAASSSBBKKK......",
    "...........KKKKBBBBBWWSSAAAWWWWCSCBSSSSSSSBBDKK......",
    "............KKKKBBBBBSSSSSSWWWWSSSSBSSSSSSBBDKK......",
    "..............KKKKBBBSSSSSDBCCCSSSBBDSSSSSABDKKK.....",
    "...............KKKDBBSSSSSDBCCSSSSBBDSSSSBAAAKKKKK...",
    "................KKDBSSSSSSDDBCCSSBBDDSSSSBAAAAAKKKKK.",
    "................KKKBBCCCSSSDDBBBBBDDSSSSBBAAAAAAAKKKK",
    ".................KKDBCCCSSSSDDBBBDDSSSSSBDDDDDAAAAAKK",
    ".................KKDBBSSSSSSSSDDDSSSSSSBBDDDDDDDKKKKK",
    ".................KKKDBBSSSSSSSSSSSSSSSBBBDDDKKKKKKKK.",
    ".............KKKKKKKDDBBBSSSSSSSSSSSBBBBBDDKKKKKK....",
    "............KKKKKKKTJDDBBBBBSSSSSBBBBSBBDDKKK........",
    "............KKWWDDjJJJDDBABBBBBBBBBBDSSDDKKK.........",
    "............KKWWWDDjJJHDDAABBBBBBBBDDDSDKKK..........",
    "............KKKWWWDDjHHHDAAADBBBBBDDDDSSKK...........",
    "............KKKTWWADDjHHDAAADDDDDDDDDDSSKKK..........",
    "...........KKKjJJAAADDjDDAADDDDDDDDDDDDSSKK..........",
    "..........KKKTJjJJAAADDjAAADDDKKKKKKDDDDSKKK.........",
    ".........KKKTJJJjHHAAADDAADDKKKKKKKKKKDDSSKK.........",
    "........KKKTJJJJHjHHAAADAADKKKK....KKKKKDSKKK........",
    ".......KKKjJJJJHHHjDDAADAKKKK........KKKKKSKK........",
    "......KKKTJjJJHHHHDjKKDDDKKK...........KKKKKK........",
    ".....KKKTJJJjHHHHDDKKKKKKKK..............KKK.........",
    "....KKKTJJJJHjHHDDKKKKKKKK...........................",
    "...KKKjJJJJHHHjDDKKK.................................",
    ".KKKKTJjJJHHHHDjKKK..................................",
    "KKKKTJJJjHHHHDDKKK...................................",
    "KKYYYJJJHjHHDDKKK....................................",
    "KKYYYHJHHHjDDKKK.....................................",
    "KKHGGGHHHHDjKKK......................................",
    "KKKHGGGHHDDKKK.......................................",
    ".KKHHGGGHDKKK........................................",
    ".KKDDHGGGHKK.........................................",
    ".KKKKKHGGHKK.........................................",
    "..KKKKKHHHKK.........................................",
    ".....KKKKKKK.........................................",
    "......KKKKK.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 37, 1, 1);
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
    const t = frame % 40;
    const lift = pulse(t, 3, 15, 19, 31);
    tilt(club, -18, 19, -.14 * lift);
    if (t >= 12 && t < 22) shine(1, -17, t >= 15 && t <= 18 ? 3 : 1);
    return canvas;
  };
})();
return morningstar_16bit;
},
function(){
const knuckleduster_16bit = (() => {
  // メリケンサック　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76"
  };

  const brass = { x: -26, y: -17, rows: [
    "..................KKKKK.......KKKKK..................",
    "................KKKKKKKKK...KKKKKKKKK................",
    "..............KKKKKGGGKKKKKKKKKGGGKKKK...............",
    ".............KKKKWWWYGGGKKKKKWWWYGGGKKK..............",
    ".......KKKKKKKKYYWWWYYYYGKKYYWWWYYYYGKKK.KKKKK.......",
    ".....KKKKKKKKKYYYYYYOOOYYGYYYYYYOOOYYGKKKKKKKKKK.....",
    "...KKKKKGGGKKKYYYYKKKKKOOGYYYYKKKKKOOGGKKKGGGKKKK....",
    "..KKKKWWWYGGGYYYYKKKKKKKOYYYYKKKKKKKOOGHWWWYGGGKKK...",
    ".KKKYYWWWYYYYYYYKKK...KKKYYYKKK...KKKOYYWWWYYYYGKKK..",
    ".KKYYYYYYOOOYYYYKK.....KKYYYKK.....KKYYYYYYOOOYYGKKK.",
    "KKKYYYYKKKKKOGYYKK.....KKGYYKK....KKKYYYYKKKKKOOGGKK.",
    "KKYYYYKKKKKKKGYYKK.....KKGYYKK....KKYYYYKKKKKKKOOGKKK",
    "KKYYYKKK...KKGGYKK.....KKGGYKK....KKYYYKKK...KKKOGGKK",
    "KKYYYKK....KKJGGKK.....KKJGGKK....KKYYYKK.....KKOGGKK",
    "KKGYYKK....KKKGGKKK...KKKOGGKKK...KKGYYKK.....KKOOGKK",
    "KKGYYKK.....KKJGGKKKKKKKOOJGGKKKKKKKGYYKK.....KKOOGKK",
    "KKGGYKK.....KKJJGHKKKKKHOJJJGHKKKKKHGGYKK.....KKOOGKK",
    "KKJGGKK.....KKOJJGGHHHOGJJGJJGGHHHOGJGGKK.....KKOGJKK",
    "KKKGGKKK...KKKOGJJJGGGJJJGGGJJJGGGJJJGGKKK...KKKOGKKK",
    ".KKJGGKKKKKKKOOJGJJJJJJJGGGGGJJJJJJJGJGGKKKKKKKOOJKK.",
    ".KKJJGHKKKKKHOJJGGGJJJKKKKKKKKKJJJGGGJJGHKKKKKHOJJKK.",
    ".KKHJJGGHHHOGJJKKKKKKKKKKKKKKKKKKKKKKKJJGGHHHOGJJHKK.",
    ".KKHHJJJGGGJJJKKKKKKKKK.......KKKKKKKKKJJJGGGJJJHHKK.",
    ".KKHHOJJJJJJJKKK.....................KKKJJJJJJJOHHKK.",
    ".KKHHHHOJJJGKKK.......................KKKGJJJOHHHHKK.",
    ".KKKHHHHHHOOHKKK.....................KKKHOOHHHHHHKKK.",
    "..KKKKHHHHHHOHKKKKKK.............KKKKKKHOHHHHHHKKKK..",
    "...KKKKKHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHKKKKK...",
    ".....KKKKKHHHHHHHHHKKKKKKKKKKKKKKKHHHHHHHHHKKKKK.....",
    ".......KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK.......",
    ".........KKKKKKHHHOYYYYYYYYYYYHOOOOOHHKKKKKK.........",
    "............KKKKHHOOOOOOOOOOOOOOOOOHHHKKK............",
    "..............KKHHHHHHHHHHHHHHHHHHHHHKKK.............",
    "..............KKKHHHHHHHHHHHHHHHHHHHKKK..............",
    "...............KKKKKKKKKKKKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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
    const tip = pulse(t, 6, 17, 23, 34);
    stretch(brass, 0, 0, 1, 1 - tip * .14);
    if (t > 7 && t < 25) {
      const i = Math.floor((t - 8) / 4);
      const x = [-19, -8, 4, 15][i];
      shine(x, Math.round((Math.abs(x) > 10 ? -9 : -13) * (1 - tip * .14)), 1 + t % 2);
    }
    return canvas;
  };
})();
return knuckleduster_16bit;
},
function(){
const huntingrifle_16bit = (() => {
  // 猟銃　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523"
  };

  const rifle = { x: -25, y: -21, rows: [
    "......................................KKKKKKK...",
    ".....................................KKKKKKKKK..",
    ".....................................KKSSKKDKKK.",
    ".....................................KKKDDDAAKKK",
    "....................................KKKDDDADDDKK",
    "..................................KKKKBBAASDDDKK",
    ".................................KKKKBBAASBBDDKK",
    "...............................KKKKBBAASSBBDDKKK",
    "..............................KKKKBBASSBBDDKKKK.",
    "............................KKKKBBAASSBBDKKKKK..",
    "..........................KKKKKBAASSBBDDKKKK....",
    ".........................KKKKBBAASSBTTHKKK......",
    ".......................KKKKBBAASSBBTTHHKK.......",
    "......................KKKKBBCASBBTTJJJHKK.......",
    "....................KKKKDBCCSSBBTTJJJHHKK.......",
    ".................KKKKKKDDDDSBBTTTJJJJJHKK.......",
    "...............KKKKKKDDAADDDBTTTJJJJHHKKK.......",
    "..............KKKKBKDDWWASDDTTTJJJJHHKKK........",
    "..............KKBBBDWWWWSSBDDJJJJJHHHKK.........",
    "..............KKBBAAWWSSBBBDDDJJJHHKKKK.........",
    "..............KKKDAAASBBBBBBDDDDHHKKKK..........",
    "...............KKKDSSSSBBBSDDDDDDDKKK...........",
    "................KKDDSSSBBSDKKDDDDDDKKK..........",
    "................KKKDSGGGSDDKK....DDDKK..........",
    "................KKKKDSGGDDDKKK....DDKKK.........",
    "...........KKKKKKKHHDDDDDD..KK.....DDKK.........",
    ".........KKKKKKKKHHJJDDDDD..KKK....DDKK.........",
    ".......KKKKKHHHHHJJJJHHHDD..KK.....DDKK.........",
    "......KKKKHHJHJHJJJJJHHKKDD.......DDKKK.........",
    "....KKKKHHJJJJOJJJJJHHHKKDDD.....DDDKK..........",
    "...KKKKHHJJOOOOOJJJJHHHHKKDDDDDDDDDKKK..........",
    ".KKKKHHJJTTOOOOJJJHHHHHHKKKDDDDDDDKKK...........",
    "KKKKHHJTTOOOOJJJJHHHHHHHKKKKKDDDKKKK............",
    "KKDDJJTTOOOJJJJJHHHHHHHKKKKKKKKKKKK.............",
    "KKSSDOOOOOOJHJJHHHKHHHHKK...KKKKK...............",
    "KKKSDOOOOOJHJJHHHHHHHHHKK.......................",
    ".KKKSDOOOOHHHHHHKKKHKHKKK.......................",
    "..KKSDDOOJHHHHHHKKKKKKKK........................",
    "..KKKSDOJHHHHHHKKKKKKKK.........................",
    "...KKKDDJJHHHKKKK...............................",
    "....KKDDDJHHHKKK................................",
    "....KKKDDHHHKKK.................................",
    ".....KKDDDHKKK..................................",
    ".....KKKDHHKK...................................",
    "......KKKKKKK...................................",
    ".......KKKKK...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 30, 1, 1);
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
    const t = frame % 44;
    const lift = pulse(t, 4, 15, 20, 36);
    tilt(rifle, -18, 14, -.12 * lift, 0, Math.round(2 * lift));
    if (t >= 9 && t <= 20) {
      const x = t - 5;
      const y = Math.round(-5 - .64 * x - (.18 * x + 1.1) * lift);
      stroke(x, y, x + 1, y - 1, 2, "W");
    }
    return canvas;
  };
})();
return huntingrifle_16bit;
},
function(){
const cartridge_16bit = (() => {
  // 銃弾　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 62;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
  };

  const tip = { x: -8, y: -26, rows: [
    "......KKKKK......",
    ".....KKKKKKK.....",
    "....KKKHJHKKK....",
    "....KKHJOJHKKK...",
    "...KKKHOOOJHKK...",
    "..KKKHJTTOJJKKK..",
    "..KKHHIITOOJHKK..",
    ".KKKHOIITOOJHKKK.",
    ".KKHHOIITOOJJHKK.",
    ".KKHJOTTOOOJJHKK.",
    "KKKHOFFTOOOJJHKKK",
    "KKHHOFFTOOOJJHHKK",
    "KKHHOFFTOOOJJHHKK",
    "KKHHOFFOOOOJJHHKK",
    "KKHOOTTOOOOJJHHKK",
    "KKHOOTTOOOOJJHHKK",
    "KKHOOOOOOOOJJHHKK",
    "KKjjjjjjjjjjjjjKK",
    "KKjjjjjjjjjjjjjKK",
    "KKjjjjjjjjjjjjjKK",
    "KKHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHKK",
    "KKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKK."
  ] };

  const shell = { x: -13, y: -10, rows: [
    ".....KKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKK....",
    "....KKJGGGGGGGGGTTTJJKK....",
    "....KKJGIIGGGGGGTTTJJKK....",
    "....KKJGIIGGGGGGTTTJJKK....",
    "....KKJGIIGGGGGGTTTJJKK....",
    "....KKJGIIGGGGGGTTTJJKK....",
    "....KKJGIIGGGGGGTTTJJKK....",
    "....KKJGIIGGGGGGTTTJJKK....",
    "....KKJGIIGGGGGGTTTJJKK....",
    "...KKKJGIIGGGGGGTTTJJKKK...",
    "...KKJJGIGGGGGGGTTTJJJKK...",
    "..KKKJGIGGGGGGGGTTTTJJKKK..",
    "..KKJJGIGGGGGGGGGTTTJJJKK..",
    ".KKKJGIGGGGGGGGGGTTTTJJKKK.",
    ".KKJGIGGGGGGGGGTTGTTTJJJKK.",
    ".KKJGIGGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIGGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIGGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIGGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIGGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIGGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIIGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIIGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIIGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIIGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIIGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIIGGGGGGGGTTGTTTTJJKK.",
    ".KKJGIIGGGGGGGGTTGTTTTJJKK.",
    ".KKJHHHHHHHHHHHHHHHHHHHJKK.",
    ".KKJHHHOOOOOOOOOOOOHHHHJKK.",
    "KKKHJJJJJJJJJJJJJJJJJJJHKKK",
    "KKHWWWWWWWWYYYYYYYYYYYYYHKK",
    "KKHJGGGGGGGGGGGGGGGGGGJJHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 28, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const shift = Math.round(5 * (1 - Math.cos(t * Math.PI / 18)));
    function roll(part) {
      for (let v = -25; v <= 31; v++) {
        for (let h = -28; h <= 21; h++) {
          const x = Math.round(.8 * h + .6 * v);
          const y = Math.round(.8 * v - .6 * h);
          let c = part.rows[y - part.y]?.[x - part.x];
          if (!c || c === ".") continue;
          const u = x + (y < 2 ? 4 - Math.round(shift * .72) : 6 - shift);
          if (u >= 0 && u < 4 && "GOITYFJW".includes(c)) c = u < 2 && y < 11 ? "W" : y < -8 ? "I" : "Y";
          dot(h, v, c);
        }
      }
    }
    roll(tip);
    roll(shell);
    return canvas;
  };
})();
return cartridge_16bit;
},
function(){
const chalice_16bit = (() => {
  // 聖杯　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };

  const cup = { x: -22, y: -27, rows: [
    "...............KKKKKKKKKKKKKKK...............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKKKKKKKKKKYYYYYYYYYYYYYKKKKKKKKKKKK....",
    "..KKKKKKYYYYYYYYJJJJJJJJJJJJJYYYYYYYYKKKKKK..",
    ".KKKKYYYYJJJJJJJHHHHHHHHHHHHHJJJJJJJYYYYKKKK.",
    "KKKYYYJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJYYYKKK",
    "KKYYYJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJYYYKK",
    "KKHYYYJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJYYYHKK",
    "KKKHHYYYFWWWWFFFFHHHHHHHHHHHHJJJJJJJYYYYHHKKK",
    ".KKJHHHHFWWWWFFFFJJJJJJJJJJJJYYYYYYYYHHHHJKK.",
    ".KKJGYHHHHHHHHHHYYYYYYYYYYYYYHHHHHHHHHHJJJKK.",
    ".KKJGYYYYHHHHHHHHHHHHYYYHHHHHHHHHHHHGGJJJJKK.",
    ".KKJGYYYYYYYYGGGGHYYYMMMYYYHGGGGGGGGGJJJJJKK.",
    ".KKOJGYYYYYYYGGGGYYMMRRRMMYYGGGGGGGGGJJJJOKK.",
    ".KKOGGFFFFYYYGGGYYMEPRRRREMOYGGGGGGGGJJJOOKK.",
    ".KKOGGFFFFYYYGGYYMEWWWRRRREMOYGGYYGGGJJJOOKK.",
    ".KKOGGFFFFYYYYGYYMPWWWPRRRRMOOGGYYGGGJJJOOKK.",
    ".KKJOGFFFFYYYYGYYERWWWRRRRREOOGGYYGGOOOOOJKK.",
    ".KKJOGGYYYYYYYYYMERRPRRRRRREMOYGYYGGOOOOOJKK.",
    ".KKHOGGYYYYYYYYYMEERRRRRRREEMOOGYYGGOOOOOHKK.",
    ".KKKJOGGYYYYYYYYMMEERRRRREEMMOOGYYGOOOOOJKKK.",
    "..KKJOGGGYYYYYHYOMEEERRREEEMOOOGYYGOOOOOJKK..",
    "..KKHJOGGYYYYYHYYMMEEEEEPPMMOOHGYYOOOOOJHKK..",
    "..KKKJJOGGYYYYYYYMMMMEEEPPMMOOGGGOOOOOJJKKK..",
    "...KKHJJOGGYYYYHYOMMMMMMMMMOOOGGOOOOOJJHKK...",
    "...KKKHJJOGGGYYYHYOMMMMMMMOOOGGOOOOOJJHKKK...",
    "....KKKHJJJOGGGGHHYOOMMMOOOOHOOOOOJJJHKKK....",
    ".....KKKHJJJOOGGGHHHHYOOOHHHOOOOOJJJHKKK.....",
    "......KKKHHJJJJOOOHHHHHHHHHOOOJJJJHHKKK......",
    ".......KKKKHJJJJJJJOOHHHOOJJJJJJJHKKKK.......",
    "........KKKKHHHJJJJJJJJJJJJJJJHHHKKKK........",
    "..........KKKKKHHHHJJJJJJJHHHHKKKKK..........",
    "...........KKKKKKGYHHHHHHHJKKKKKKK...........",
    "..............KKGYYFFFYYGGGJKKK..............",
    "..............KKGGYYYYYGGGGJHKK..............",
    "..............KKGGGGGGGGGGGJHKK..............",
    "..............KKHGGGGGGGGGJHHKK..............",
    "..............KKKHHGGGGGJHHHKKK..............",
    "...............KKKHHHHHHHHHKKK...............",
    "..............KKKJJGYHHHJJJJKKK..............",
    "...........KKKKKKGGFFYGGGGJJJKKKKK...........",
    "........KKKKKKKJGGFFFYGGGGGJJJKKKKKKK........",
    ".......KKKKKGJGGFFFFGGGGGGGGJJJJOKKKKK.......",
    "......KKKGGJGGGFFFFGGGGGGGGGGGJJJJOGKKK......",
    ".....KKKGJJGGGGFFGGGGGGGGGGGGGGJJJJJGKKK.....",
    ".....KKGYYYYYYOOOOOOOOOOOOOOOOOOOOOGGGKK.....",
    "....KKKJGYYYYYYYOOOOOOOOOOOOOOOOOGGGGJKKK....",
    "....KKJJJGGYYYYYYYYYOOOOOOOOOGGGGGGGJJJKK....",
    "....KKKJJJJJGGGYYYYYYYYYGGGGGGGGGJJJJJKKK....",
    ".....KKKJJJJJJJJJJGGGGGGGGGJJJJJJJJJJKKK.....",
    "......KKKKKJJJJJJJJJJJJJJJJJJJJJJJKKKKK......",
    ".......KKKKKKKKKKJJJJJJJJJJJKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "................KKKKKKKKKKKKK................"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(cup);
    if (t < 14) {
      const x = -13 + 2 * t;
      span(x, -18 - Math.round(x * x / 110), 3, "W");
    }
    if (t > 12 && t < 25) shine(-3, -11, Math.round(4 * pulse(t, 12, 17, 19, 25)));
    if (t > 22 && t < 37) {
      const y = 2 + Math.round(1.25 * (t - 23));
      span(y > 13 ? 10 - y : -2, y, 3, "F");
    }
    return canvas;
  };
})();
return chalice_16bit;
},
function(){
const emerald_16bit = (() => {
  // エメラルド　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#fffefa", V: "#03483b", N: "#008a52",
    U: "#20c373", L: "#95ff9c", Q: "#08293b", Z: "#047068",
    X: "#3cef9c", z: "#d4ffdf"
  };

  const stone = { x: -20, y: -26, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKWXXXXXXXXXXXXXXXXXXXLKKK.......",
    "......KKKWWWXXXXXXXXXXXXXXXXXLLLKKK......",
    ".....KKKWWWWWXXXXXXXXXXXXXXXXLLLLKKK.....",
    "....KKKWWWWWWXXXXXXXXXXXXXXXLLLLLLKKK....",
    "...KKKWWWWWWWWXXXXXXXXXXXXXXLLLLLLLKKK...",
    "..KKKWWWWWWWUNNNNNNNNNNNNNNNNLLLLLLLKKK..",
    ".KKKWWWWWWWUUNNNNNNNNNNNNNNNNNLLLLLLLKKK.",
    "KKKWWWWWWWUUUUNNNNNNNNNNNNNNNNNLLLLLLLKKK",
    "KKWWWWWWWUUUUUNNNNNNNNNNNNNNNNNNLLLLLZZKK",
    "KKzWWWWWUUUUUUUNNNNNNNNNNNNNNNNNNLLLZZZKK",
    "KKzzzWWUUUUUUUXXXXXXXXXXXXXNNNNNNNLLZZZKK",
    "KKzzzzUUUUUUUXzzzzzzzzzzUUNXNNNNNNXZZZZKK",
    "KKzzWWUUUUUUXzzzzzzzzzzUUNNNXNNNNXXZZZZKK",
    "KKzzWWUUUUUXWWWWzzzzzzUUNNNNNXNNXXXZZZZKK",
    "KKzzWWUUUUXUWWWWzzzzzUUNNNNNNNXXXXXZZZZKK",
    "KKzzWWUUUUXzWWWWzzzzUUNNNNNNNNXXXXXZZZZKK",
    "KKzzWWUUUUXzzzzzzzzUUNNNNNNNNNXXXXXZZZZKK",
    "KKzzWWUUUUXzzzzzzzUUNNNNNNXNNNXXXXXZZZZKK",
    "KKzzWWUUUUXzzzzzzUUNNNNNNXXNNNXXXXXZZZZKK",
    "KKzzzzUUUUXzzzzzUUUNNNNNXXXNNNXXXXXZZZZKK",
    "KKzzzzUUUUXzzzzUUUNNNNNXXXXNNNXXXXXZZZZKK",
    "KKzzzzUUUUXzzzUUUNNNNNXXXXXNNNXXXXXZZZZKK",
    "KKzzzzUUUUXzzUUUNNNNNXXXXXXNNNXXXXXZZZZKK",
    "KKzzzzUUUUXzUUUNNNNNXXXXXXXNNNXXXXXZZZZKK",
    "KKzzzzUUUUXUUUNNNNNXXXXXXXXNNNXXXXXZZZZKK",
    "KKzzzzUUUUXUUNNNNNNXXXXXXXNNNNXXXXXZZZZKK",
    "KKzzzzUUUUXUNNNNNNXXXXXXXNNNNNXXXXXZZZZKK",
    "KKzzzzUUUUXNNNNNNXXXXXXXNNNNNUXXXXXZZZZKK",
    "KKzzzzUUUUXNNNNNXXXXXXXNNNNNUUXXXXXZZZZKK",
    "KKzzzzUUUUXNNNNXXXXXXXNNNNNUUUXXXXXZZZZKK",
    "KKzzzzUUUUXNNNXXXXXXXNNNNNUUUUXXLLXZZZZKK",
    "KKzzzzUUUUXNNXXXXXXXXNNNNUUUUUXXLLXZZZZKK",
    "KKzzzzUUUUXNXXXXXXXXNNNNUUUUUUXXLLXZZZZKK",
    "KKzzzzUUUUXXXXXXXXXNNNNUUUUUUUXXLLXZZZZKK",
    "KKzzzzUUUUXNXXXXXXNNNNUUUUUUUUXXLLXZZZZKK",
    "KKzzzzUUUNNXNXXXXNNNNUUUUUUUUXVXXXXZZZZKK",
    "KKzzzzUVVVNNXXXXNNNNUUUUUUUUXVVVXXXZZZZKK",
    "KKzzzzVVVVNNNXXNNNNUUUUUUUUXVVVVVVXUZZZKK",
    "KKzzXXXVVVNNNNXXXXXXXXXXXXXVVVVVVVUUZZZKK",
    "KKXXXXXXVVNNVVLLLLLLLLLLLLLVVVVVVUUUUZQKK",
    "KKzXXXXXXVVVVLLLLLLLLLLLLLLLVVVVUUUUUUQKK",
    "KKKQXXXXXXVVVLLLLLLLLLLLLLLLVVVUUUUUUQKKK",
    ".KKKQXXXXXXVLLLLLLLLLLLLLLLLLVUUUUUUQKKK.",
    "..KKKQXXXXXXLLLLLLLLLLLLLLLLLUUUUUUQKKK..",
    "...KKKQXXXXXXVVVVVVVVVVVVVVVVUUUUUQKKK...",
    "....KKKQXXXXVVVVVVVVVVVVVVVVVUUUUQKKK....",
    ".....KKKQXXXVVVVVVVVVVVVVVVVVVUUQKKK.....",
    "......KKKQXVVVVVVVVVVVVVVVVVVVUQKKK......",
    ".......KKKQQQQQQQQQQQQQQQQQQQQQKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const face = { x: -9, y: -13, rows: [
    "...UUUUUUUUUUUUU...",
    "..UUUUUUUUUUUUUUU..",
    ".UUUUUUUUUUUUUUUUU.",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    "UUUUUUUUUUUUUUUUUUU",
    ".UUUUUUUUUUUUUUUUU.",
    "..UUUUUUUUUUUUUUU..",
    "...UUUUUUUUUUUUU..."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(stone);
    if (t >= 3 && t < 21) {
      face.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const d = i + Math.floor(j / 2) - (t - 4) * 2;
          if (row[i] !== "." && d >= 0 && d <= 4) dot(i - 9, j - 13, d < 2 ? "z" : "L");
        }
      });
    }
    if (t >= 14 && t < 30) shine(-12, -18, Math.round(5 * pulse(t, 14, 19, 21, 30)));
    return canvas;
  };
})();
return emerald_16bit;
},
function(){
const keyhole_16bit = (() => {
  // 鍵穴　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", F: "#fffbd0"
  };

  const plate = { x: -19, y: -26, rows: [
    ".................KKKKK.................",
    "...............KKKKKKKKK...............",
    ".............KKKKKOOOKKKKK.............",
    "...........KKKKKOOOYOOOKKKKK...........",
    ".........KKKKKOOOYYYYYOOOKKKKK.........",
    ".......KKKKKOOOYYYYYYYYYOOOKKKKK.......",
    ".....KKKKKOOOYYYYYJJJYYYYYOOOKKKKK.....",
    "...KKKKKOOOYFFFYYFFFYYYYYYYYOOOKKKKK...",
    ".KKKKKOOOYFFFFFYJHYYYHJYYYYYYYOOOKKKKK.",
    "KKKKOOOYFFFFFYJJJGYYYGJJJYYYYYYYOOOKKKK",
    "KKOOOYYYFFFYJJJGGGGHGGGGJJJGYYYYYYOOOKK",
    "KKOYYYYYYYJJJGGGGGGGGGGGGGJJJGYYYYYYOKK",
    "KKOYYYYYJJJGGGGGGHHHHHGGGGGGJJJGYYYOOKK",
    "KKOYYYJJJGGGGGGHHHHHHHHHGGGGTGJJJOOOOKK",
    "KKOYWWJGGGGGGHHHHHHHHHHHHHGTTTGGJOOOOKK",
    "KKOYWWJGGGGGHHHHHHHHHHHHHHHTTTTGJOOOOKK",
    "KKOYWWJGGGGGHHHHHHHHHHHHHHHTTTTGJOOOOKK",
    "KKOYWWJGGGGHHHHHHHHHHHHHHHHHTTTGJOOOOKK",
    "KKOYWWJGGGGHHHHHHHHHHHHHHHHHTTTGJOOOOKK",
    "KKOYWWJGGGHHHHHHHHHHHHHHHHHHHTTGJOOOOKK",
    "KKOYYYJGGGHHHHHHHHHHHHHHHHHHHTTGJOOOOKK",
    "KKOYYYJGGGHHHHHHHHHHHHHHHHHHHTTGJOOOOKK",
    "KKOYYYJGGGHHHHHHHHHHHHHHHHHHHTTGJOOOOKK",
    "KKOYYYJGGGHHHHHHHHHHHHHHHHHHHTTGJOOOOKK",
    "KKOYYYJGGGFHHHHHHHHHHHHHHHHHFTTGJOOOOKK",
    "KKOYYYJGGGGHHHHHHHHHHHHHHHHHTTTGJOOOOKK",
    "KKOYYYJGGGGFHHHHHHHHHHHHHHHFTTTGJOOOOKK",
    "KKOYYYJGGGGGHHHHHHHHHHHHHHHTTTTGJOOOOKK",
    "KKOYYYJGGGGTFHHHHHHHHHHHHHFTTTTGJOOOOKK",
    "KKOYYYJGGGTTTFHHHHHHHHHHHFTTTTTGJOOOOKK",
    "KKOYYYJGGTTTTTHHHHHHHHHHHHTTTTTGJOOOOKK",
    "KKOYYYJGTTTTTHHHHHHHHHHHHHTTTTTGJOOOOKK",
    "KKOYYYJGTTTTTHHHHHHHHHHHHHTTTTTGJOOOOKK",
    "KKOYYYJGTTTTTHHHHHHHHHHHHHTTTTTGJOOOOKK",
    "KKOYYYJGTTTTTHHHHHHHHHHHHHHTTTTGJOOOOKK",
    "KKOYYYJGTTTTHHHHHHHHHHHHHHHTTTTGJOOOOKK",
    "KKOYYGJGTTTTHHHHHHHHHHHHHHHTTTTGJOOOOKK",
    "KKOYGGJJGTTTYYYYYYYYYYYYYYYTTTGJJOOOOKK",
    "KKOGGGGJJJGTYYYYYYYYYYYYYYYTGJJJOOOOOKK",
    "KKHOGGGGGJJJGTTTTTTTTTTTTTGJJJGOOOOOHKK",
    "KKHHHOGGGGGJJGGTTTTTTTTTGGJJGOOOOOHHHKK",
    "KKKHHHHOGGGGGJJGGTTTTTGGJJGOOOOOHHHHKKK",
    ".KKKKHHHHOGGGGGJJGJJJGJJGOOOOOHHHHKKKK.",
    "..KKKKKHHHHOGGGGGFFFYJGOOOOOHHHHKKKKK..",
    "....KKKKHHHHHOGGGHYYYHOOOOHHHHHKKKK....",
    "......KKKKHHHHHOGGYYYOOOHHHHHKKKK......",
    ".......KKKKKHHHHHOOHOOHHHHHKKKKK.......",
    ".........KKKKKHHHHHOHHHHHKKKKK.........",
    "...........KKKKHHHHHHHHHKKKK...........",
    ".............KKKKHHHHHKKKK.............",
    "..............KKKKKHKKKKK..............",
    "................KKKKKKK................",
    "..................KKK.................."
  ] };

  const hole = { x: -7, y: -11, rows: [
    "......KKK......",
    "...KKKKKKKKK...",
    "..KKKKKKKKKKK..",
    ".KKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKK.",
    "..KKKKKKKKKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK....",
    "....KKKKKKK....",
    "....KKKKKKKK...",
    "...KKKKKKKKK...",
    "...KKKKKKKKK...",
    "...KKKKKKKKK...",
    "..KKKKKKKKKKK..",
    "..KKKKKKKKKKK.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(plate);
    paint(hole);
    const x = 13 - t;
    if (Math.abs(x) < 12) {
      hole.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const u = i + hole.x;
          const y = j + hole.y;
          const d = Math.abs(u + Math.round(y * .25) - x);
          if (row[i] === "K" && d <= 3) dot(u, y, ["F", "G", "J", "j"][d]);
        }
      });
    }
    return canvas;
  };
})();
return keyhole_16bit;
},
function(){
const woodenstake_16bit = (() => {
  // 木の杭　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 60;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", I: "#ffd588", F: "#fff1c0"
  };

  const stake = { x: -20, y: -24, rows: [
    "...........................KKKKKKK...........",
    "..........................KKKKKKKKK..........",
    ".........................KKKIKIKIKKK.........",
    "........................KKKDIIIFFIKKKKK......",
    ".......................KKKHHIIIIFFIKKKKK.....",
    ".......................KKHHIIIOOOFIIIIKKK....",
    "......................KKKHJDIIOTTTOOIIIKKK...",
    ".....................KKKHJOOIIIOTJTTTIIIKK...",
    "....................KKKHJOOTDIIITJJTTTIKKK...",
    "...................KKKHJOOTTTDIIOTJJTOIIKKK..",
    "..................KKKHJOOTTTOOIIITTTTTIIIKKK.",
    ".................KKKHJJOTTTOJDDIIITTTTOIIIKK.",
    "................KKKHJJOTTTOJOODDIIIHTOOIIIKKK",
    "...............KKKHJJOTTTOJJOOODDIIIHOOOIIIKK",
    "..............KKKHJJOTTTOJJOOOOODJDIHIIIIIKKK",
    ".............KKKHHHJTTTOJJOOOOOJTJJDHHIIIIKK.",
    "............KKKHHHJTTTOJJJOOOOJJTJJJDDDIDKKK.",
    "...........KKKHHHJTTTOOJJOOOOJJTJJJJHHHHKKK..",
    "..........KKKHHHJTTTOOOJOOOOJJJJJJJHHHHKKK...",
    ".........KKKHHJJTTTOOOJOOOOJJJJJJJHHHHKKK....",
    "........KKKHHJJTTTOOOJOOOOJJJHJJJHHHHKKK.....",
    ".......KKKTHJJTTTOOOJOOOOOOJHHHJHHHHKKK......",
    ".......KKTTJJTTTOOOJOOOOOOJHHHJHHHHHKK.......",
    ".......KKKTJOTTOOOOOOOOOOJHHHJHHHHHKKK.......",
    ".......KKTTJOOOOOOOOOOOOJHHHJHHHHHKKK........",
    "......KKKTTOOOOOOOOOOOOJHHHJJHHHHKKK.........",
    ".....KKKTTTJOOOOOOOOOOJHHHJJHHHHKKK..........",
    ".....KKTTTIIIOOOOOOOOJHHHJJHHHHKKK...........",
    ".....KKKTIFIIIIIIIOOJJHHJJHHHHKKK............",
    ".....KKTTTFIIIIIIIOJJHHJJHHHHKKK.............",
    "....KKKTTIIIIIIIITJJJJJJHHHHKKK..............",
    "....KKTTIFIIIIIIOTJJJJJHHHHKKK...............",
    "....KKTTFIIIIIIOOTJJJJHHHHKKK................",
    "...KKKTIFIIIIIOOOTJJJHHHHKKK.................",
    "...KKTTIFIIIOOOOOJJJJJJJKKK..................",
    "..KKKTTIIIIOOOOOJJJJJJKKKK...................",
    "..KKTTIIIIOOOOJJJJJKKKKKK....................",
    "..KKTIIIIOOOOJJJJJKKKKK......................",
    ".KKKTIIIOOOJJJJKKKKK.........................",
    ".KKTIIOOOOJJJJKKKKK..........................",
    "KKKIIOOJJJJJKKKK.............................",
    "KKTTOOJJKKKKKKK..............................",
    "KKTOJJJKKKKKK................................",
    "KKJJJKKKK....................................",
    "KKKKKKKK.....................................",
    ".KKKKK......................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 30, 1, 1);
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
    const t = frame % 36;
    const strike = pulse(t, 3, 6, 7, 10) + 1.3 * pulse(t, 10, 12, 14, 22);
    const step = Math.round(2.5 * strike);
    paint(stake, -step, step);
    return canvas;
  };
})();
return woodenstake_16bit;
},
function(){
const twentysideddie_16bit = (() => {
  // 二十面ダイス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", C: "#def3ff", W: "#ffffff",
    j: "#492134", G: "#ffbf24", Y: "#fff18b", b: "#1252ba",
    c: "#108cf1", f: "#502260", g: "#7439a2", h: "#9556e7",
    i: "#c8a2ff"
  };

  const die = { x: -23, y: -25, rows: [
    "......................KKK......................",
    "....................KKKKKKK....................",
    "..................KKKKKhKKKKK..................",
    "................KKKKKhhDghKKKKK................",
    "..............KKKKKhhiDhDgghKKKKK..............",
    "............KKKKKhhiiCDhhDggghKKKKK............",
    "..........KKKKKhhiiiiDChhDgggghhKKKKK..........",
    "........KKKKKDhiiiiiDCChhhDggggghDKKKKK........",
    "......KKKKKDhWWiiiiDCCChhhhDgggggghDKKKKK......",
    "....KKKKKDhWWWWiiiiDCCChhhhhDggggggghDKKKKK....",
    "..KKKKKDhWWWWWiiiiDCCCChhhhhDgggggggghhDKKKKK..",
    ".KKKKDhWWWWWiiiiiDCCCChhhhhhhDggggggggghhDKKKK.",
    "KKKDhhWWWWiiiiiiDCCCCChhhhhhhhDgggggggggghhDKKK",
    "KKDhhiWWiiiiiiiiDCCCCChhhhhhhhhDgggggggggghhDKK",
    "KKDchhiiiiiiiiiDCCCCCChhhhhhhhhDggggggggghhfDKK",
    "KKDcchhhiiiiiiDCCCCCCChhhhhhhhhhDggggggghhffDKK",
    "KKDcccDhhiiiiDCCCCCCCChhhhhhhhhhhDggggghDfffDKK",
    "KKDccccchhiiiDCCCCCCCChhhhhhhhhhhhDgghhfffffDKK",
    "KKDcccccchhhDhhhhhhhhhhhhhhhhhhhhhDghhffffffDKK",
    "KKDcccccccDDDDDDDDDDDDDDDDDDDDDDDDDDDfffffffDKK",
    "KKDccccccccDgggggggggggggggggggggggDffffffffDKK",
    "KKDccccccccDDiiiiiiiiiiiiiiiiiiihgDDffffffffDKK",
    "KKDcccccccDhDgiiiiiiiiiiiiiiiiihggDbDfffffffDKK",
    "KKDcccccccDhhDhiiiiiiiiiiiiiihhhgDbbDfffffffDKK",
    "KKDccccccDhhhhDhhhhhhhhhhhhhhhhgDbbbbDffffffDKK",
    "KKDccccccDhhhhDghhhhhhhhhhhhhhhgDbbbbDffffffDKK",
    "KKDcccccDhhhhhhDhhhhhhhhhhhhhhgDbbbbbbDfffffDKK",
    "KKDcccccDhhhhhhDghhhhhhhhhhhhggDbbbbbbDfffffDKK",
    "KKDccccDhhhhhhhhDghhhhhhhhhhhgDbbbbbbbbDffffDKK",
    "KKDccccDhhhhhhhhhDhhhhhhhhhhgDbbbbbbbbbDffffDKK",
    "KKDcccDhhhhhhhhhhDghhhhhhhhhgDbbbbbbbbbbDfffDKK",
    "KKDcccDhhhhhhhhhhhDghhhhhhhgDbbbbbbbbbbbDfffDKK",
    "KKDccDhhhhhhhhhhhhhDhhhhhhgDbbbbbbbbbbbbbDffDKK",
    "KKDccDhhhhhhhhhhhhhDghhhhhgDbbbbbbbbbbbbbDffDKK",
    "KKDcDhhhhhhhhhhhhhhhDghhhgDbbbbbbbbbbbbbbbDfDKK",
    "KKDcDhhhhhhhhhhhhhhhDghhhgDbbbbbbbbbbbbbbbDfDKK",
    "KKDDDDDhhhhhhhhhhhhhhDghgDbbbbbbbbbbbbbbDDDDDKK",
    "KKDDgggDDDDhhhhhhhhhhhDgDbbbbbbbbbbbDDDDfffDDKK",
    "KKKDDggggggggDDDhhhhhhDgDbbbbbbDDDffffffffDDKKK",
    ".KKKKDDggggggggggggDhhhDbbbDffffffffffffDDKKKK.",
    "..KKKKKDDggggggggggggggDffffffffffffffDDKKKKK..",
    "....KKKKKDDggggggggggggDffffffffffffDDKKKKK....",
    "......KKKKKDDggggggggggDffffffffffDDKKKKK......",
    "........KKKKKDDggggggggDffffffffDDKKKKK........",
    "..........KKKKKDDggggggDffffffDDKKKKK..........",
    "............KKKKKDDggggDffffDDKKKKK............",
    "..............KKKKKDDggDffDDKKKKK..............",
    "................KKKKKDDDDDKKKKK................",
    "..................KKKKKDKKKKK..................",
    "....................KKKKKKK....................",
    "......................KKK......................"
  ] };

  const pips = { x: -15, y: -14, rows: [
    ".........................YYG.",
    ".YYG..........YYG........GGG.",
    ".GGG..........GGG.......jGGGj",
    "jGGGj........jGGGj.......jjj.",
    ".jjj..........jjj.........j..",
    "..j............j.............",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    "..............YYG............",
    "..............GGG............",
    "...YYG.......jGGGj.......YYG.",
    "...GGG........jjj........GGG.",
    "..jGGGj........j........jGGGj",
    "...jjj...................jjj.",
    "....j..YYG...........YYG..j..",
    ".......GGG...........GGG.....",
    "......jGGGj.........jGGGj....",
    ".......jjj...........jjj.....",
    "........j.............j......",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    "........YYG..................",
    "........GGG..................",
    ".......jGGGj.................",
    "........jjj..................",
    ".........j..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 48;
    const turn = pulse(t, 4, 20, 24, 42);
    const angle = turn * Math.PI / 3;
    const up = -Math.round(3 * Math.sin(turn * Math.PI));
    tilt(die, 0, 0, angle, 0, up);
    tilt(pips, 0, 0, angle, 0, up);
    if (t >= 10 && t < 19) shine(-7, -17 + up, t === 15 ? 3 : 1, "W");
    return canvas;
  };
})();
return twentysideddie_16bit;
}
]);
