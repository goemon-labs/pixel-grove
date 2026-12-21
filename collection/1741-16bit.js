window.pixelBatch("1741-16bit",[
function(){
const iceberg_16bit = (() => {
  // 氷山　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", W: "#ffffff", X: "#1adac3", a: "#1e307d",
    b: "#215ac2", c: "#278ced", d: "#5bcbfd", n: "#b2f8ff"
  };

  const ice = { x: -26, y: -24, rows: [
    "...............KKKKKKKKKKK...........................",
    "..............KKKKKKKKKKKKK..........................",
    ".............KKKWWWWWWWWWKKK.........................",
    "............KKKWWWWnnnnnWWKKK........................",
    "............KKWWWWWWnnnnnWWKK........................",
    "...........KKKWWWWWWnnnnnnWKKK.......................",
    "..........KKKWWWWWWWWnnnnnnWKKK......................",
    "..........KKWWWWWWWWWnnnnnnnWKK......................",
    "..........KKWWWWWWWWWWnnnWWWWKKK.....................",
    "..........KKWWWWWnWWWWWWWWWWWWKK.....................",
    ".........KKKWWWWnnnWWWWWWWWWWWKK.....................",
    ".........KKWWWnnnnnWWWWWWWWWWWKK.....................",
    ".........KKWWWnnnnnnWWWWcWWWWWKKK..KKKK..............",
    ".........KKWWnnnnnnndWccccbWWWWKK.KKKKKKKK...........",
    "........KKKWWnnnnnnddcccccbbWWWKKKKKWWKKKKKKK........",
    "........KKaWWnnWWnnddccccccbbbWKKKKWWWWWWKKKKK.......",
    "........KKaWnnnWWnddddcccccbbbaKKKWWWWWWWWWaKK.......",
    "........KKWWnnnWWnddddcccccbbbaaKWWWWWWWWWWaKKK......",
    ".......KKKWnnnWWWnddddcddccbbbaWWWWWWWWWWWWWaKK......",
    ".......KKaWnnnWWndddddcddccbbbWWWWWWWWWnWWWWaKK......",
    ".......KKannnnWWndddddcddccbbWWWWWWdWWnnWWWWaKK......",
    ".......KKannnnnnndddddcdddcbWWWWWdddnnnncWWWWKKK.....",
    "......KKKanWnnnnndWdddccddcbbbcbdWdnnnnnnbbWWaKK.....",
    ".....KKKaWWWWWnnndWdddccddccbbcbdWdnnnnnnbbbaaKK.....",
    "....KKKWWWWWWWWWnWddddccddccbccbWdddnnnnnbbbaaKKKK...",
    "...KKKWWWWWWWWWWndddddbcdddcbcccWdddnnnnbbbbaaaKKKK..",
    "...KKaWWWWWWWWWnddddddbccddcccccddddnnnnbbbbbanaaKKK.",
    "..KKKWWWWWWWWWWnddddccbccddcccccddddnnnccccbnnnaaaKK.",
    "..KKaWWWWWdddWWWdddcccdbcddcccccdddddnncccnnnnnnaaKK.",
    "..KKWWWWWddddnnnddcddddbcddccccndddddnccnnnnnnnnaaKK.",
    ".KKKWWWWdddddcndddcddddbcddccccndddddccnnnnnnnnnnaKK.",
    ".KKWWWWdddddccnddcdddddbccdccccddddddcccnnnnnccnnaKKK",
    ".KKWWcddddddccndccddddddbcdccccddddddccccnnnnccbaaaKK",
    ".KKbcddddddccccccdddddddbcdccccdddddcccccnnncccbbaaKK",
    "KKKbccccdddcccccddddddddbccccccdddddccccccnbcccbbaaKK",
    "KKaaabbcccccccccdddddddddccccccddddccccccbbbbbbbbaaKK",
    "KKaaaaabXXXcccccddccccdddccccccccddcccccbbbbbbbbbaaKK",
    "KKKKaaaaXXXXXXbccccccccccccccccccccccccbbbbbbbbbbaaKK",
    ".KKKKKaaaaXXXXXXXXcccccccccccbbbbcccnnnnnbbbbbbaaaKKK",
    "...KKKKKKaaaaXXXXXXXcccccccbbbbnnnnnbbbbbbbbbaaaaKKK.",
    ".....KKKKKKaaaabbddXbbcccbbbbbbbbbbbbbbbbbbaaaaKKKK..",
    "........KKKKKaaaabbddddbbbbbbbaaaaaaaaaaaaaaaaKKKK...",
    "..........KKKKKaaaaabbbdddbbaaaaaaaaaaaaKKKKKKKK.....",
    "............KKKKKaaaaaabbbaaaaaaaKKKKKKKKKKKKKK......",
    "..............KKKKKKaaaaaaaaaaaKKKKKKKKKK............",
    "................KKKKKKKKaaaaKKKKKK...................",
    "...................KKKKKKKKKKKKK.....................",
    ".......................KKKKKK........................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const bob = Math.round(1.4 * Math.sin(t * Math.PI / 30));
    paint(ice, 0, bob);
    for (let i = 0; i < 5; i++) {
      const phase = (t * 2 + i * 13) % 30;
      const x = -23 + i * 9 + Math.round(phase / 6);
      const y = [13, 16, 19, 17, 15][i] + Math.round(bob / 2);
      const w = 2 + Math.round(Math.sin(phase * Math.PI / 30) * 5);
      span(x - 1, y + 1, w + 2, "c");
      span(x, y, w, "n");
      if (phase < 20) span(x, y - 1, Math.ceil(w / 2), "W");
    }
    return canvas;
  };
})();
return iceberg_16bit;
},
function(){
const marsh_16bit = (() => {
  // 沼　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", j: "#512535", H: "#644027", F: "#fff2cf",
    V: "#233328", N: "#63722d", U: "#89a431", L: "#c9d94a",
    Q: "#34432f", Z: "#506637", X: "#91b86d"
  };

  const bank = { x: -26, y: -17, rows: [
    "........................KKKKKK.......................",
    "...................KKKKKKKKKKKKK.....................",
    "........KKK.....KKKKKKKKKjjjjKKKKK...................",
    ".......KKKKK...KKKKKjjjHHHNHjjjKKKKKKKK..............",
    ".......KKUKK..KKKjjHHHHHNNNNNHjjjKKKKKKKKKKK.........",
    "...KKK.KKLKKKKKKjjHHNNNNNNNNNNNHHjjjjjKKKKKKK........",
    "..KKKKKKKLUKKKKKjNNNNNNNNNNNNNNNNNNNHHjjjjjKKK.......",
    "..KKUKKKKLLKKKUHNNNNVVVVVNNNNNNNNNNNNNNNNHjjKK.......",
    "..KKULKKUULKKUUNNNNVVVVVVVVVVVVVVVNNNNNNNNHjKKKK.....",
    "..KKKULUUULUUUNNNNVVVVVVVVVVVVVVVVVVVVNNNNNHjKKKKK...",
    "...KKULLUULLUUVVVVVVVVVVVVQQQQQQQVVVVVVVNNNNNjjKKKK..",
    "...KKUULLLLLUVVUUUQQQQQQQQQQQQQQQQXXQVVVVVNNNNNHjKK..",
    "..KKKjULLLUUULLUUUQQQZZZZZZZZQQQQQQQXXQQVVVVNNNNNKK..",
    ".KKKjHUUUUUUUUUUQQZZZZZZZZZZZZZZZZZZQQXXQVVVVNNNNKKK.",
    ".KKjjNVVVQUUUQZZZZZZZZZZZZZZZZZZZZZZZZQQQQVVVNNNNjKK.",
    "KKKjNVVQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQVVNNNHjKK.",
    "KKjNNNVVQQQQQZZZZZZZZZZZZZZZZZZZZZZZZQQQQQVVVNNNHjKK.",
    "KKKHNNNVVQQQQQQZZZZZZZZZZZZZZZZZZZQQQQQQQQVVNNNNjKKK.",
    ".KKKHNNNNVVQQQQQQZZZZZZZZZZZZZZZZZZZZQQQQVVVNNNHKKK..",
    "..KKjHHNNNVQQZXXXXXXZZZZZZZZZZZZZZZZZZZQVVVNUHHjjKKK.",
    "..KKKjHHNVQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQVVNUNHjjjKK.",
    "..KKjHHVVVQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZQQUUNNNjjKKK",
    ".KKKjNUUUUQQQQQQQQZZZZZZZZZZZZZQQQQQQQUQQQQUUVVNUUjKK",
    ".KKjNNNVQQQQQVVVVQQQQQQQQQQQQQQQQQQQQQUUVVULLNUUUjKKK",
    "KKKNNNNVVVVNNNNVVQQQQQQQQQQQQQQVVVVVVVUUUNLLLUUUHjKK.",
    "KKjHNNNNNNNNNNNNNVVQQQLLLLLLLVNNNNNNNNUUUULLUUUUjKKK.",
    "KKKjHHNNNNNHHHHHNNNVVVVQQQQVVNNUUUNNHHUUULLLUUUjjKK..",
    ".KKKjHHHHHHHHHHHHNNNNNNVVVVVNNUUUUUHHHUUULLUUUjjKKK..",
    "..KKjjHHHHjjjjHHNNHNNNNNNNNNNNNUUUHHHHUUUUjjjKKKKK...",
    "..KKKjjjjjjjjjjjHHNNNNNNNNNNNNNHHjjjjjjjKKKKKKKKK....",
    "...KKKKKKKKKKKjjjjHHHNNHHHHHHHHjjjjjjKKKKKKKKK.......",
    "....KKKKKKKKKKKKjjjjHHHHHHHHHjjjjjjKKKKKK............",
    ".............KKKKKjjjjjjjjjjjjjjjKKKKK...............",
    "...............KKKKKjjjjjjjjjjjKKKKK.................",
    ".................KKKKKKKKKKKKKKKKK...................",
    "...................KKKKKKKKKKKKK....................."
  ] };

  const bubble = { x: -6, y: -5, rows: [
    "....KKKKK....",
    "..KKZZZNNK...",
    ".KZXXFXXZNK..",
    "KZZFFLXXZZNK.",
    "KZZXXXXXZZNVK",
    "KZZZZZZZZUNVK",
    "KVZZZZZZZUVVK",
    ".KVVZZZNNVVK.",
    "..KVVVVVVVK..",
    "...KKVVVKK...",
    ".....KKK....."
  ] };

  const ringlet = { x: -7, y: -3, rows: [
    "....NLNNNNN....",
    "..NLLNNNNNNNN..",
    ".LLN.......NNN.",
    "NN...........NN",
    ".NNN.......NNN.",
    "..NNNNNNNNNNN..",
    "....NNNXXXXX..."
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
    const t = frame % 66;
    paint(bank);
    for (const [x, y, lag, size] of [[1, 0, 0, 1.2], [-10, 3, 43, .62], [10, -2, 13, .66]]) {
      const cycle = (t + lag) % 66;
      if (cycle < 22) {
        const r = size * pulse(cycle, -1, 15, 19, 22);
        stretch(bubble, 0, 3, r, r, x, y - 3);
      } else if (cycle < 35) {
        const r = size * (cycle - 18) / 12;
        stretch(ringlet, 0, 0, r, r * .87, x, y);
      }
    }
    return canvas;
  };
})();
return marsh_16bit;
},
function(){
const dirtpath_16bit = (() => {
  // 土の道　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", H: "#783b28", J: "#a64e29", O: "#ca7736",
    T: "#e6994d", I: "#ffbd65", V: "#124135", N: "#167341",
    U: "#57b238", L: "#b1e44a"
  };

  const road = { x: -26, y: -20, rows: [
    ".........................................KKKK.......",
    ".....................................KKKKKKKKKK.....",
    ".................................KKKKKKKKKHHKKKKK...",
    ".........................KKKKKKKKKKKKKHHHHHJJJKKKK..",
    ".......................KKKKKKKKKKKHHHJJJOOOOOJJHKKK.",
    "......................KKKKNNNNNHHJJOOOOOOOTTOOJJHKKK",
    ".....................KKKNNNNNNNNNOOOOOTTTTTOOOJJHHKK",
    ".....................KKNNNNNNNNNNNTTTTTTTOOOOOOJJHKK",
    "....................KKKKNNNNNNNNNTTTTTTTOOOOOJJHHKKK",
    "...................KKKKHHJNNNNNTTIIITTOOOOOJJHHKKKK.",
    "..................KKKHHJJOOTTTTTTTTTOOOOJJJHHKKKKK..",
    ".................KKKHJJOOTTTTITTTTTOOOJJJHHKKKKK....",
    ".................KKHJJOOTTTIITTTTOOOJJJHHKKKKK......",
    "................KKKJJOOTTJJJTTTTOOOJJJHKKKKK........",
    "...............KKKJJOOTTIIIITTTOTTTJHKKKKK..........",
    "..............KKKHJJOTTIIIITTTOTTTTTHKKK............",
    "..........KKKKKKHJJOTTTIIITTTOHHTTTHHKK.............",
    "........KKKKKKKKJJOTTTIIITTTOOOHHHHHKKK.............",
    ".......KKKKNNNKJJOOTTTIJJTTOOOJJHHHKKK..............",
    "......KKKNNNNNNNJOTTTIIITTTOOOJJHHKKK...............",
    "......KKNNNNNNNNNOTTTIIITTTOOOJJHHKK................",
    "......KKNNNNNNNNNTTTIIIITTTOOOJHHKKK................",
    "......KKNNNNNNNNNTTTIIJJTTOOOJJHHKKK................",
    "......KKKNNNNNNNTTTIIIITTTOOOJJHHKKKKK..............",
    "......KKKKKNNNJOTTTIIIITTTOOOJJHNNNKKKK.............",
    ".....KKKTTTHHJJTTTTIIIITTTOOOJNNNNNNNKKK............",
    ".....KKTTTTTHJOTTTIIIITTTTOOONNNNNNNNNKKK...........",
    ".....KKHTTTHHHTTTTIIIITTTTTONNNNNNNNNNNKK...........",
    ".....KKKHHHHHOTJJTIIIITTTTTONNNNNNNNNNNKK...........",
    "......KKKHHHOTJJJIIIIITTTTTTNNNNNNNNNNNKK...........",
    "...KKKKKKJJJOJJJTIIIIITTTTTTONNNNNNNNNKKK...........",
    "..KKKKKKJJJOJJJTTIIIOOOOTTTTJJNNNNNNNKKK............",
    ".KKKNNNHJJOOJJTTTTIIIIITTTTTTOJJNNNHHKKK............",
    "KKKNNNNNJOOTTTTTTTOOIIITTTTTTTOOOJJJHHKK............",
    "KKNNNNNNNOOTTTTTTIOOIIITTTTTTTOOOOJJHHKKK...........",
    "KKNNNNNNNOTTTTTTOOIIIIIITTTTTTOOOOOJJHHKKK..........",
    "KKNNNNNNNTTTTTTTIIITTTTTTTTJJJOOOOOJJJHHKK..........",
    "KKKNNNNNOTTTTTTTTTTTTTTTTTTTTOOOOOOOJJHHKKK.........",
    "KKKJNNNOOOOOOOOOOOOTTTTTTTTTTOOOOOOOOJJHHKK.........",
    "KKHHHJJJJJJJJJJJJJJOOOOOOOOOOOOOOOJJJHHHKKK.........",
    "KKKHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHKKK..........",
    ".KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...........",
    "..KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK............",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const grass = { x: -8, y: -11, rows: [
    "......K..........",
    ".....KVK.........",
    ".....KUVK...K....",
    ".....KLUK..KVK...",
    ".K...KLLVKKVUK...",
    "KVKKKVLLUKVUUK...",
    "KVUVKVLLLVVUK.KK.",
    ".KUUVVULLVUUKKUVK",
    ".KVUUUULLUUUVUVK.",
    ".KVULLULLUUUUUVK.",
    "..KUULLLLUUUUVK..",
    "..KVVVVLLVVVVK...",
    "...KKKVVVVVKK....",
    "......KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 31, 1, 1);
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
    paint(road);
    for (const [x, y, wait] of [[1, -13, 0], [-13, 2, 6], [9, 9, 13], [-18, 17, 18]]) {
      const gust = pulse(t - wait, 0, 9, 12, 26) - .33 * pulse(t - wait, 24, 28, 29, 35);
      grass.rows.forEach((row, j) => {
        const height = y < 0 ? .62 : x < -15 ? .78 : 1;
        const h = Math.round((j + grass.y) * height);
        const sway = Math.round(-h * .3 * gust);
        for (let i = 0; i < row.length; i++) {
          const u = (i + grass.x) * (y < 0 ? .7 : .94);
          dot(x + Math.round(x > 0 ? -u : u) + sway, y + h, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return dirtpath_16bit;
},
function(){
const quicksand_16bit = (() => {
  // 流砂　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", j: "#512535", H: "#783b28", J: "#af481c",
    O: "#db7121", T: "#ffa134", Y: "#ffe673", I: "#ffcd64"
  };

  const sand = { x: -27, y: -18, rows: [
    "....................KKKKKKKKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".............KKKKKKKKJIIIIIIIIITTTKKKKKKKKKK...........",
    "...........KKKKKKIIIYYYYYYYYYYYYYYYITTTJKKKKK..........",
    "......KKKKKKKKIIYYYYYYYYYYYYYYYYYYYYYYYTTTJKK..........",
    ".....KKKKKKKIIYYJJYYYYYYYYYYYYYYYYYYYYYYYTJKKK.........",
    ".....KKJJJIYYYYYYYYYYYYOOOOTTTTTYYYYYYYYYYYKKKKKK......",
    ".....KKJTIYYYYYYYYYOOTTTTTTTTTTTTTOOYYYYYYYITKKKKKKK...",
    "....KKKIIYYYYYYYOOTTTTOOOOOOOOOOOOOTTOOYYYJJIITTKKKKK..",
    "...KKKIIYYYYYYOTTTOOOOOOOOOOOOOOOOOOOOTTOOOIIIITTTTKK..",
    "...KKIYYYYYYYTTTOOOOOOOOOOOOOOOOOOOOOOOTTTOOIIIITTTKK..",
    "..KKKIJJYYYOTTOOOOOOOOOOOHHHHTTHOOOOOOOJJTOOOIIITTKKK..",
    "..KKIYYYYYOTTOOOOOOOOOHHHHHHHTTHHHHOOOOJJJOOOOOIITKKK..",
    ".KKKIYYYYOTTOJOOOOOOHHHHJJJJJJJJJHHHHHHJJOOOOOOIITTKK..",
    ".KKIYYYYYOTOOJOOOOOHHHJJJjjjjjTHJJJHHHOOOOOOOOOIIITKK..",
    ".KKIYYYYOTTOJOOOOOHHJJjjjjjjjjjjjHHJJOOOOOJJJOOIIITKKK.",
    ".KKIYYYYOTOOJOOOOHHJJjjjjjjjjjjjjjjHJJOOHJJJJOOOIITTKK.",
    ".KKIYYYOOTOOOOOOOOJJjjjjjKKKKKjjjjjOOJHHHHJJJJOOIYTTKK.",
    ".KKIIIIOOTOOOOOOOOJOOOjKKKKKKKKKjjOOjHHHHHJJJJOOIJJTKKK",
    ".KKJIIIIOTTJJOOOOJJJOOOOKKKKKKKKKOjjjJJJHHJJJJOIOTTTTKK",
    ".KKJIIIYOOOOJJJJHJJJJjjKKKKKKKKKjjjjJJJJHJJJJOOIOTTTKKK",
    ".KKKTIIJJOOOJJJJHJJJJJjjjKKKTKjjjjjJJJJJHJJJJOOIOTTJKK.",
    ".KKJTIIIIOOOTTTJJJJJJJJjjjTTTjjjjjJJJJJJJJJJOOIOOTJKKK.",
    "KKKTTTIIIIOOTTTTJJJJJJJJJJTTTjjJJJJJJJJJJTTTOIIOTJJKK..",
    "KKTTTTTIIIIOTTTTTTJJJTJJJJJJJJJJJJJJJJJTTTTTIIOOTJKKK..",
    "KKJTTTTTTIYITTTTTTTJJTTTTJJJJJJJTTTJJJTTTITTTOOTJJKK...",
    "KKKKJTTTTTJJITTTTTTTTJJJTTTTTTTTTJJJTTTIITTTOOTTTJKK...",
    ".KKKKKKTTTTTIIITTTTITTTTTTTTJJJJTTTTTIIITTTOOTTTTJKK...",
    "...KKKKKTTTTTTIITTTTIIIITTTTTTTTTIIIITTTTOOOTTTTTJKK...",
    ".....KKJTTTTTTTTTIITTTTIIIIIIIIIIITTTTTTOOJJJJJJJJKK...",
    "....KKKTTTTTTTTTTTTTTTTTTTTTTTTTTTYTTOOOTJJKKKJJJJKK...",
    "....KKJTTTTTTTTTTTTTTTTTTTTTTTTTTOJJOOTTTJKKKKKKKKKK...",
    "....KKJJJJJJJJJJJTTTTTTTOOOOOOOOOOTTTTTTJKKK.KKKKKK....",
    "....KKKKKKKKKKKKKJJTTTTTTTTTTTJJJJJTTTTJKKK............",
    ".....KKKKKKKKKKKKKKJJTTTTTTTJJJJJJJJJJJKKK.............",
    "................KKKKJJJTTJJJJKKKKKKKKKKKK..............",
    "..................KKKJJJJJJKKKKKKKKKKKKK...............",
    "...................KKKKJJKKKKK.........................",
    "....................KKKKKKKK...........................",
    "......................KKKK............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 33, 1, 1);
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
    const t = frame % 36;
    paint(sand);
    for (let i = 0; i < 19; i++) {
      const ft = (t + i * 11) % 36;
      const u = ft / 36;
      const a = i * 2.4 + .52 * u;
      const r = 21 - u * 16;
      const x = Math.round(Math.cos(a) * r);
      const y = 1 + Math.round(Math.sin(a) * r * .62);
      if (ft < 26) span(x, y + 1, 2, "J");
      span(x, y, ft < 20 ? 3 : 2, ft < 16 ? "Y" : ft < 30 ? "I" : "O");
    }
    return canvas;
  };
})();
return quicksand_16bit;
},
function(){
const ripple_16bit = (() => {
  // 波紋　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", a: "#23335c", c: "#42aafb", n: "#c4f6ff"
  };



  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 30, 1, 1);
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
    const t = frame % 32;
    for (const [width, color, lift] of [[4, "a", 0], [2, "c", 0], [1, "n", 0]]) {
      for (let k = 0; k < 2; k++) {
        const age = (t + 9 + k * 16) % 32;
        const r = 2 + age * .75;
        let lastX = Math.round(r), lastY = lift;
        for (let i = 1; i <= 120; i++) {
          const a = i * Math.PI / 60;
          const x = Math.round(r * Math.cos(a));
          const y = lift + Math.round(.44 * r * Math.sin(a));
          const end = 28 + 3 * Math.cos(3 * a + .4);
          if (age <= end + 1 && age > 0) {
            const size = age > end || age < 3 ? Math.max(1, width - 1) : width;
            const glint = color === "n" && (i % 42) < 15;
            stroke(lastX, lastY, x, y, size, glint ? "W" : color);
          }
          lastX = x;
          lastY = y;
        }
      }
    }
    return canvas;
  };
})();
return ripple_16bit;
},
function(){
const dustpuff_16bit = (() => {
  // 砂ぼこり　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 62;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#603836", H: "#ac6337", J: "#c17941", O: "#da985e",
    T: "#ebad72", I: "#ffd494", F: "#ffebba"
  };

  const dust = { x: -15, y: -9, rows: [
    "............KKKKKK............",
    ".........KKKIIIIIOKKK.........",
    "........KIIFFFIIIIIIOKK.......",
    ".......KIFFFFFFFIIIIIOOK......",
    "......KIFFFFFFFFFIIIIIOOK.....",
    ".....KIIIFFFFFFFIIIIIIIOJK....",
    "...KKIIITIIFFFIIIIIIIIIOOK....",
    "..KTIIIIITTTIIIIIIIIITIIIJK...",
    ".KTIIIIIIITTTIIIIIITIIIIIIIK..",
    ".KIFFFIIIIITTIIIIITIIIIIIIIIK.",
    "KTIFFFIIIIITTTIIITTIIIIIIIIIK.",
    "KTIIIIIIIIITTTIIITTIIIIIIIIIHK",
    "KTTIIIIIIITTTTOOOTTTIIIIIIITHK",
    "KHTTIIIIITTTTOOOOOTTTTIIITTHHK",
    ".KTTTIIOOOOOOOOOOJJTTTTTTTHHK.",
    "..KTTTTOOOOOOOOOOJHHHTTTHHHK..",
    "...KHHTTTHHHHHHHHHHHHKHHHKK...",
    "....KKHHHHHKKHHHHHKKK.KKK.....",
    "......KKKKK..KKKKK............"
  ] };

  const puff = { x: -9, y: -8, rows: [
    ".......KKKKK.......",
    ".....KKJJJJJKK.....",
    "....KTTTTTTTJJK....",
    "...KTIIIIITTTJJK...",
    "..KTIFFFFIITTTJJK..",
    ".KTIIFFFFIIITTTJJK.",
    ".KTTIIIIIIITTTTJJK.",
    "KTTTTIIIIITTTTTTJHK",
    "KHTTTTTTTTTTTTTJJHK",
    "KHTTTTTTTTTTTTTJJHK",
    ".KHTTTTTTTTTTTJJHK.",
    ".KHHTTTTTTTTTJJHHK.",
    "..KHHTTTTTTTJJHHK..",
    "...KHHHJJJJJHHHK...",
    "....KHHHHHHHHHK....",
    ".....KKHHHHHKK.....",
    ".......KKKKK......."
  ] };

  const grain = { x: -3, y: -3, rows: [
    "..KK...",
    ".KIJK..",
    "KIIIJK.",
    "KJIJJJK",
    ".KJJJK.",
    "..KJK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 33, 1, 1);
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
    for (let i = 0; i < 3; i++) {
      const age = (t + 5 + 16 * i) % 48;
      const fraction = age / 48;
      const x = Math.round(-23 + 46 * fraction);
      const y = Math.round(11 - 18 * fraction);
      const size = pulse(age, -1, 15, 23, 39);
      if (age < 38) stretch(dust, 0, 6, size, size * (1.6 - fraction), x, y - 6);
      if (age > 7 && age < 33) {
        const rise = pulse(age, 7, 18, 20, 33);
        stretch(puff, 0, 5, rise * .85, rise * .95, x + 6, y - 8 - Math.round(5 * rise));
      }
      if (age > 19) {
        for (let k = 0; k < 4; k++) {
          const dx = (age - 19) * (k - 1.25) * .24;
          const dy = Math.sin((age - 19) * .12) * (7 + 3 * (k % 2));
          const s = pulse(age - k, 19, 25, 32, 45) * .88;
          if (s > .44) stretch(grain, 0, 0, s, s, Math.round(x + dx), Math.round(y - dy + 1));
        }
      }
    }
    return canvas;
  };
})();
return dustpuff_16bit;
},
function(){
const rainfall_16bit = (() => {
  // 雨　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#17305d", B: "#3060ad", W: "#ffffff", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const drop = { x: -4, y: -11, rows: [
    "..K.....",
    ".KBK....",
    ".KBBK...",
    ".KcBK...",
    ".KccBK..",
    ".KddBK..",
    ".KddcBK.",
    "KBdddBK.",
    "KBcddcBK",
    "KBcddcBK",
    "KBcWWdBK",
    "KBcWWdBK",
    ".KBnndBK",
    ".KBccBBK",
    "..KBBKK.",
    "...KK..."
  ] };

  const drizzle = { x: -3, y: -6, rows: [
    ".KK...",
    "KdbK..",
    "KdbK..",
    "KbdbK.",
    ".KdbK.",
    ".KbdbK",
    "..KnbK",
    "..KnbK",
    "...KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 33, 1, 1);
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
    const t = frame % 48;
    const tracks = [
      [-16, 4, 24], [-16, 16, 24], [-7, 8, 16], [-7, 1, 16],
      [2, 2, 24], [2, 10, 24], [2, 18, 24], [11, 5, 16], [11, 13, 16],
      [19, 20, 24], [19, 8, 24]
    ];
    for (const [x, start, speed] of tracks) {
      const offset = (t + start) % speed / speed;
      const y = Math.round(-23 + offset * 50);
      const dx = Math.round((offset - .5) * 9);
      const length = Math.min(1, offset * 10, (1 - offset) * 10);
      const rain = speed === 16 ? drop : drizzle;
      stretch(rain, 0, 0, Math.min(1, length * 2), length, x + dx, y);
    }
    return canvas;
  };
})();
return rainfall_16bit;
},
function(){
const snowfall_16bit = (() => {
  // 雪　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#355382", W: "#fffefa", d: "#76bdec", n: "#ccf5ff"
  };

  const flake = { x: -4, y: -4, rows: [
    "...BBB...",
    "..BnndB..",
    ".BnWWndB.",
    "BnWWWWndB",
    "BnWWWWndB",
    "BdnWWnddB",
    ".BdnnddB.",
    "..BdddB..",
    "...BBB..."
  ] };

  const small = { x: -2, y: -2, rows: [
    ".BBB.",
    "BBWBB",
    "BWWWB",
    "BBWBB",
    ".BBB."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const lanes = [[-20, 7, 72], [-19, 39, 72], [-9, 14, 36], [-9, 30, 36],
      [0, 31, 72], [0, 69, 72], [10, 3, 36], [10, 23, 36], [20, 22, 72], [20, 55, 72]];
    lanes.forEach(([x, offset, period], i) => {
      const age = (t + offset) % period / period;
      const sway = Math.round(Math.sin(age * Math.PI * 2 + i * 2) * 3);
      const y = Math.round(age * 49) - 24;
      const size = Math.min(1, age * 12, (1 - age) * 12);
      if (size > .3) paint(period === 72 || size < .78 ? small : flake, x + sway, y);
    });
    return canvas;
  };
})();
return snowfall_16bit;
},
function(){
const fog_16bit = (() => {
  // 霧　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#344760", B: "#687d9c", S: "#818db3", A: "#97acc8",
    C: "#cee3f2", W: "#f8feff"
  };

  const high = { x: -20, y: -8, rows: [
    "..................KKKKK..................",
    "...............KKKBBBBBKKK...............",
    ".............KKBBBCCCCCBBBKKKK...........",
    "............KBBWWWWWWWWCCCBBBBKKK........",
    "....KKKKKKKKBBCWWWWWWWWCCCCCCCBBBKKKK....",
    "...KBBBBBBBBBCCCCCCCCCCCCCCCCCCCBBBBBK...",
    "..KBCCCCWWWWWWWWWCCCCCCCCCCCCCCCCCCABBK..",
    ".KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABBK.",
    "KBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBBK",
    ".KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const mid = { x: -24, y: -3, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KBAWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCAAAAABBK..",
    ".KBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAACCCCK.",
    "KBAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAABBK",
    "KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBK",
    ".KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const base = { x: -19, y: -7, rows: [
    "............KKKKK......................",
    "........KKKKBBBBBKKKK..................",
    "......KKBBBCCCCCCCBBBKK................",
    "....KKBBCCCWWWWWWCCCCBBKKKKKKKKKKKK....",
    "...KAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAK...",
    "..KAAAAACCCCCCCCCCCCCCCWWWWWWCCAAAAAK..",
    ".KAAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAK.",
    "KBAAAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAABK",
    "KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBK",
    ".KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = Math.PI * t / 36;
    for (const [mist, shift, level, wind] of [[high, 4.5, -13, 5], [mid, 2.8, 0, 3], [base, 4.6, 14, 6]]) {
      const phase = a + shift;
      const dx = Math.round(wind * Math.sin(phase));
      const dy = level + Math.round(Math.sin(phase) * .8);
      paint(mist, dx, dy);
      const edge = (t + level + 72) % 36;
      const x = dx - 17 + edge;
      span(x - 1, dy, 4, "C");
      if (edge > 5 && edge < 30) span(x, dy - 1, 4, "W");
      if (edge > 12 && edge < 31) {
        const tail = Math.round(Math.sin((edge - 12) / 19 * Math.PI) * 4);
        span(x - 6, dy + 6, tail * 2, "S");
        span(x - 5, dy + 6, tail + 1, "C");
      }
    }
    return canvas;
  };
})();
return fog_16bit;
},
function(){
const breeze_16bit = (() => {
  // 風　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", Q: "#15466c", Z: "#0686ad", X: "#21cec8",
    z: "#95feed"
  };

  const wind = { x: -26, y: -24, rows: [
    "................QQQQQQQQ............................",
    "...............QXXXXXXXXQQ..........................",
    "..............QXXzzzzzzXXXQ.........................",
    ".............QXXzzXXXXXzzXXQ........................",
    "............QXXzzXXZZZXXzzXXQ.......................",
    "...........QZXzXXXZZZZZXXzzXZQ......................",
    "...........QXXzXZZZQQQZZXXzXXQ......................",
    "..........QZXzXXZZQ...QZZXXzXZQ.....................",
    "..........QZXzXZZQ.....QZZXzXZQ.....................",
    "..........QZXXXZQ.......QZXzXZQ.......QQQQQQQQ......",
    "..........QZZZZZQ.......QZXzXZQ.....QQXXXXXXXXQ.....",
    "...........QZZZQ........QXXzXZQ....QXXXzzzzzzXXQ....",
    "............QQQ........QZXzXXZQ...QXXzzXXXXXzzXXQ...",
    "......................QXXXzXZZQ..QXXzzXXZZZXXzzXXQ..",
    "...QQQQQQQQQQQQQQQQQQQXXzzXXZQ..QXXzzXXZZZZZXXzzXZQ.",
    "..QXXXXXXXXXXXXXXXXXXXXzzXXZZQ.QZXzzXXZZQQQZZXXzXXQ.",
    ".QZXzzzWWWWWWWWzzzzzzzzzXXZZQ..QZXzXXZZQ...QZZXXzXZQ",
    ".QZXXXXXXXXXXXXXXXXXXXXXXZZQ...QZXzXZZQ.....QZZXzXZQ",
    ".QZZZZZZZZZZZZZZZZZZZZZZZZQ....QZXXXZQ.......QZXzXZQ",
    "..QZZZZZZZZZZZZZZZZZZZZZZQ.....QZZZZZQ.......QZXzXZQ",
    "...QQQQQQQQQQQQQQQQQQQQQQ.......QZZZQ........QXXzXZQ",
    ".................................QQQ........QXXzXXZQ",
    "...........................................QXXzzXZZQ",
    "..........QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXzzXXZQ.",
    ".........QXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXzzXXZZQ.",
    "........QZXzzzzzzzWWWWWWzzzzzzzzzzzzzzzzzzzzXXXZZQ..",
    "........QZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZQ...",
    "........QZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQ....",
    ".........QZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQ.....",
    "..........QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ.......",
    "....................................................",
    "....................................................",
    "..QQQQQQQQQQQQQQQQQQQQQQQQQQ........................",
    ".QXXXXXXXXXXXXXXXXXXXXXXXXXXQQ......................",
    "QZXzzzzzzWWWzzzzzzzzzzzzzzzXXXQ.....................",
    "QZXXXXXXXXXXXXXXXXXXXXXXXXXzzXXQ....................",
    "QZZZZZZZZZZZZZZZZZZZZZZZZZXXzzXZQ...................",
    ".QZZZZZZZZZZZZZZZZZZZZZZZZZXXzXXQ...................",
    "..QQQQQQQQQQQQQQQQQQQQQQQQZZXXzXZQ..................",
    "..........................QZZXzXZQ..................",
    ".................QQQ.......QZXzXZQ..................",
    "................QXXXQ......QZXzXZQ..................",
    "...............QZXzXXQ.....QXXzXZQ..................",
    "...............QZXXzXXQ...QXXzXXZQ..................",
    "...............QZZXzzXXQQQXXzzXZZQ..................",
    "................QZXXzzXXXXXzzXXZQ...................",
    "................QZZXXXzzzzzXXXZZQ...................",
    ".................QZZZXXXXXXXZZZQ....................",
    "..................QZZZZZZZZZZZQ.....................",
    "...................QQZZZZZZZQQ......................",
    ".....................QQQQQQQ........................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 31, 1, 1);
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
    const t = frame % 40;
    paint(wind);
    for (const [x, y, endX, radius, side, delay] of [[-22, -7, -6, 7, -1, 0], [-15, 2, 15, 7, -1, 7], [-22, 11, -2, 6, 1, 13]]) {
      const step = (t + 40 - delay) % 40;
      for (let k = 0; k < 10; k++) {
        const d = step * 2 - k;
        if (d < 0) continue;
        const a = Math.max(0, d - endX + x) / radius;
        if (a > 4.4) continue;
        const px = a ? Math.round(endX + radius * Math.sin(a)) : x + d;
        const py = y + Math.round(side * radius * (1 - Math.cos(a)));
        disk(px, py, 1, k < 4 ? "W" : "z");
      }
    }
    return canvas;
  };
})();
return breeze_16bit;
}
]);
