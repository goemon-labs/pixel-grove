window.pixelBatch("931-16bit",[
function(){
const mountain_16bit = (() => {
  // 山　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231f38", D: "#3e3958", B: "#545d84", S: "#758eb1",
    A: "#98b7d6", C: "#c8e6ff", W: "#fffefd"
  };

  const peak = { x: -2, y: -2, rows: [
    "..............................KKK............................",
    "............................KKKKKK...........................",
    "...........................KKKKCKKK..........................",
    "..........................KKKDCWCKK..........................",
    "..........................KKDWWWCKKK.........................",
    ".........................KKKWWWWWCKK.........................",
    ".........................KKCWWWWWCKKK........................",
    "........................KKKWWWWWWCCKKK.......................",
    "........................KKCWWWWWWCCBKK.......................",
    ".......................KKKWWWWWWWWCCKKK......................",
    ".......................KKCWWWWWWWWCCBKK......................",
    "......................KKKWWWWWWWWWCCAKKK.....................",
    ".....................KKKWWWWWWWCWWWCCAKK.....................",
    ".....................KKDWWWWWWCCCCWCCAKKK....................",
    "....................KKKWWWWWWWCCCCCCCAAKK....................",
    "....................KKCWWWWWWCCCCACCCAAKKK...................",
    "...................KKKWWWWWWWCCCCACCCCAAKK...................",
    "...................KKCWWWCWWCCCCCAACCCAAKKK..................",
    "..................KKKWWWCCCWCCCCCABACCCAAKK..................",
    "..................KKCWWCCCCCCCCCCABAACCCAKKK.................",
    ".................KKKWWCCCCCCCAAACAABAAACCAKKK................",
    ".................KKCWCCCAACCCAAAAASBBAAAAADKKK...............",
    "................KKKWCCCCAACCCABBAABABBAAAAADKK...............",
    "..............KKKKCCCCCABBCCCABBBABAABBBAAADKKK..............",
    ".............KKKKDCCCCABBBACABBBBBBAAAABBBAADKKK.............",
    "............KKKDBCCCAABBAAACABBDDBBBAAASBBBBBDKKK............",
    "...........KKKDBBSAAABBAAABABBBDDDDBAAAASBBBBDDKK............",
    "...........KKDBBSABABBAAABBABSSDDDDBAAAASBBBBBDKKK...........",
    "..........KKKDBBCAABBAAABBCBBBSDDDDDBAAASSBBBBBDKK...........",
    "..........KKDBBCAAABAAABBBCBSBSBDDDDBSAAASBBBBBDKKK..........",
    ".........KKKDBACAAAAAABBBCSSBBBBDDDDBBSAASBBBBBBDKKK.........",
    "........KKKDBSCAAAASABBBBSSSBBBBDDDDDBSSASBBBBBBDDKK.........",
    "........KKDDSAAAAASSBBBBBSSBBBBBDDDDDBBSSSBBBBBBBDKKK........",
    ".......KKKDSAAAAAASSBBBBBSSBBBBBDDDDDBBBSSSBBBSBBDDKK........",
    "......KKKDBAAAAAASSBBBBBSSBBBABDDDDDDBBBBSSSBBSSBBDKKK.......",
    ".....KKKDBSAAAAAASSBBBBBSSBBAABDDDDDDDBBBSSSSBBSSBDDKK.......",
    "....KKKDBSAAAAAASSBBBBBBSBBBAADDDDDDDDDBBBSSSSBSSSBDKKK......",
    "....KKDBSAAAAAAASSBBBBBSSBBAABDDDDDDDDDDBBBSSSSSSSBBDKKK.....",
    "...KKKDSAAAAAAASABBBBBSSBBAAADDDDDDDDDDDDBBSSSSSSSSBBDKKKK...",
    "..KKKDSSAAAAASAAABBBSSSBBAAAABDDDDDDDDDDDDBBSSSSSSSSBBDKKKK..",
    ".KKKDBSAAAASAAAAABBSSBBBBAAABBBDDDDDDDDDDDDBBSSSSSSSBBBDDKKK.",
    "KKKDBSAASSSAAAAABBSSBBBBAABBBBBDDDDDDDDDDDDDBBBSSSSSBBBBDDKKK",
    "KKDBSSSSSSSAAAAASSSBBBBSBBBBBBBBDDDBBDDDDDDDDBBBBSBSBBBBBDDKK",
    "KKDBBBSSSSAAASSSSSSSSSSBBBBBBBBBBDBBBBBBBDDDDDBBBBBBBDDBBBDKK",
    "KKDBBBBBBBSSSSSSDDDDDBBBBBBBBBBBBBBBBBBBBBDBBDDBBBBDDBBBBBDKK",
    "KKDDDDDDBBBDDDDDBBBBBBDDDDDDDDDDDDDDDBBBBBBBBBBBBBBDDDDDDDDKK",
    "KKKKKKKDDDDDDDDDDDDDKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "......KKKKKKKKKKKKKKK............KKKKKKKKKKKKKKKKKK.........."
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
    paint(peak);
    if (t >= 6 && t < 30) {
      const u = t - 6;
      const x = Math.round(20 + u * .7);
      const y = 16 - Math.round(4 * Math.sin(u * Math.PI / 24));
      const r = Math.round(2.3 * Math.sin(u * Math.PI / 24));
      if (r) {
        shine(x, y, r + 1, "A");
        disk(x, y, r - 1, "C");
        shine(x, y, r);
      }
    }
    return canvas;
  };
})();
return mountain_16bit;
},
function(){
const hill_16bit = (() => {
  // 丘　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1a242a", Y: "#cbf875", V: "#124933", N: "#167c3a",
    U: "#46b737", L: "#93dc3e"
  };

  const mound = { x: -2, y: 0, rows: [
    "..............................KKKKKKK.......................",
    ".........................KKKKKKKKKKKKKKK....................",
    ".......................KKKKKKKKVVVVVKKKKKK..................",
    ".....................KKKKKVVVVVUUUUNVVVKKKK.................",
    "...................KKKKKVVUUULLLLLLUUNVVVKKK................",
    "..................KKKKVVUUULLLLLLLLLUUUNVVKKK...............",
    ".................KKKVVVUULLLLYYYYYYLLLUUUNVKKK..............",
    "................KKKVVUULLLYYYYYYYYLLLLLUUUNVKKK.............",
    "...............KKKVVUULLYYYYYYYYYLLLLLLLUUUNVKKK............",
    "..............KKKVNUULLYYYYYYYYYLLLLLLLLUUUNNVKKK...........",
    ".............KKKVNULLLYYYYYYYYYLLLLLLLLLLUUUNVVKK...........",
    "............KKKVNULLYYYYYYYYYLLLLLLLLLLLLUUUNNVKKK..........",
    "...........KKKVVNLLYYYYYYYYLLLLLLLLLLLLLLLUUUNNVKKK.........",
    "...........KKVVNLLYYYYYYYYLLLLLLLLLLLLLLLLUUUNNNVKK.........",
    "..........KKKVNULYYYYYYYYLLLLLLLLLLLLLLLLNUUUUNNVKKK........",
    "..........KKVNULLYYYYYLYYLLLLLLLLLLLLLLLLLNUUUNNNVKK........",
    ".........KKKVNULYYYYYYLYLLLLLLLLULLLLLLLLUNUUNUNNVKKK.......",
    "........KKKVNULLYYYYYLLLLLLULLLULLLLLLLLLUUNNUUNNNVKK.......",
    "........KKVNNLLYYYYYLLLLLLYLULULLLLLLULLLUUNUUUNNNVKKK......",
    ".......KKKVNULYYYYYLLLLLLYLLLULLLLLLUUUULUUUUUUUNNNVKK......",
    ".......KKVNNLLYYLYYLLLLLYLLLLLLLLLLLUUUUUUUUUUUUNNNVKKK.....",
    "......KKKVNULYLLLYLLYLLLLLLLLLUUULLLUUUUUUUUUUUUNNNVVKK.....",
    "......KKVNNLLLLLLLLLYLLLLLLLLUUUUUUULUULUUUUUUUUUNNNVKK.....",
    ".....KKKVNULLLLLLLLYLLULLLLLUUUUUUUULULUUUUUUUUNUNNNVKKK....",
    ".....KKVNULLLLLLLLLLLUULLLUUUUUUUUULULUNUUUUUUUUNNNNNVKK....",
    "....KKKVNULLLLLLLLLLUUUULUUUUUUUUNUUUUNNUUUUUUUUNNNNNVKKK...",
    "...KKKVNULLLLLULLLUUUUUUUUUUUUUUNNUUNNNNUUUNUUUUNNNNNNVKKK..",
    "..KKKVNNULLLUUULLULLUUUUUUUUUUUNNNNNNNNUUUNNNNUUUNNUNNNVKKK.",
    ".KKKVVNULLUUUUULULLLUULUUUUUUUNNNNNNNNNUNNNNNNNUUUNUUNNVVKKK",
    "KKKVVNUUUUUUUUUULLLULLUUUUUUUNNNNNNNNNNNNNNNNNNNUUUUUUNNVVKK",
    "KKVVNNUUUUUUUUUULLLLUUUUUUUUNNNNNNNNNNNNNNNNNNNNUUUUUUNNNVKK",
    "KKKNNUUUUUUUUVUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNUUUUUUUNNVKK",
    ".KKKNNNNNNNNVNNNVNNNUUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKK",
    "..KKKVNNNNNNVNVVNNNNNNNNNVVVVVVVVVNNNNNNNNNNNNNNNVVVVVVVKKKK",
    "...KKKVVVVVVVVNNNNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKKKK.",
    "....KKKKKKKVVVVVVVVVVVKKKKKKKKKKVVVVVVVVVVVVKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKK........KKKKKKKKKKKKKK..............."
  ] };

  const blades = { x: -3, y: -5, rows: [
    "......K...",
    ".KK..KNK..",
    "KNNKKNLKK.",
    ".KUUNNLKNK",
    ".KUUULNNNK",
    "..KUULNNK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const wind = t * Math.PI / 28;
    paint(mound);
    for (const [x, y] of [[6, 21], [14, 12], [22, 7], [33, 6], [42, 13], [48, 23]]) {
      const sway = Math.sin(2 * wind - x * .16) + .6 * Math.sin(wind - x * .12);
      blades.rows.forEach((row, j) => {
        const v = blades.y + j;
        const drift = Math.round(-v * sway * .34);
        for (let i = 0; i < row.length; i++) dot(x + blades.x + i + drift, y + v, row[i]);
      });
    }
    return canvas;
  };
})();
return hill_16bit;
},
function(){
const cave_16bit = (() => {
  // 洞窟　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1a1526", D: "#342839", B: "#54485a", S: "#7d7482",
    A: "#a9a3a0", C: "#d6d2bd", W: "#fffefd", Z: "#10959a",
    d: "#64ceff", n: "#bcf4ff"
  };

  const stones = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKKKKKKKKK.....................",
    ".....................KKKKKKKKKKKKKKKKKKK....................",
    "....................KKKDDDDDDDDDDDDDDDKKKK..................",
    "...................KKKDDDDAAAAAAAAAASDDKKKK.................",
    ".................KKKKDDDDAAACCCCAAASSBDDDKKK................",
    "..............KKKKKKKDDSACCCCCCCAASSSBBDDDKKK...............",
    "............KKKKKKDDDDSAACCCCAAAASSSSBBBDDDKKK..............",
    "...........KKKKDDDDSSDBSAAAAAAAAAASSSBBBBDDDKK..............",
    "..........KKKDDDSSAASSDSSAAAAAAAAASSSBBBBDBDKKK.............",
    ".........KKKDDSSAAAAAADBSSAAAASSSSSSSBBBDBBBDKKK............",
    ".........KKDSSAAAAAAAABDBSSSSSSSSSSSSBBBDBDBDKKKK...........",
    "........KKKSAAAAAAAAABBDBBSSSSSSSSSSBBBBDDDSDDDKKKK.........",
    "........KKDDDSAAAAAAABBDDBSSSSSSSSSBBBBDBDBSASDDKKKK........",
    ".......KKKDDDDDSSSAABBBBDBBSSSSSSSBBBBBDDDSASSSSDDKKK.......",
    ".......KKDDDBSSDDSSSBBBBDDBBBBBBBBBBBBDDDBASSSSSSBDKK.......",
    "......KKKDSSSSSSSSSSBBBBDDBBBBBBBBBBBBDDDSSSSSSSBBDKKK......",
    "......KKDDSAASSSSDSSBBBSDDDDBBBBBBBBDDDDBSSSSSSSBBDDKK......",
    "......KKDSAAASSSSSDSBBBSDDDDDDDBBBDDDKKDBSSSSSSBBBDDKK......",
    ".....KKKDSAASSSSSBDSBBSDDKKKKDDDDDKKKKDBBBSSSSBBBBBDKK......",
    ".....KKDBAAASSSSBBBDBDDDKKKDDDDDDDKKKKDBBBSSBBBBBBBDKKK.....",
    "....KKKDSAASSSSBBBBDDDKKDDDDDDDDDDDKKKDDBBBBBBBBBBBDDKK.....",
    "....KKDBSSSSSSBBBBBDDDDDDDDDDDDDDDDDDKKDDBBBBBBBBBBDDKK.....",
    "....KKDBSSSSSBBBBBBDDDDDDDDDDDDDDDDDDDKKDDBBBBBBBBDDDKKK....",
    "...KKKBSSSSBBBBBBBBDDDDDDDDDDDKKKDDDDDDKKDDBBBBBDSSDDDKK....",
    "...KKDBSSBDDDBBBBBDDDDDDDDDDKKKKKKKDDDDDKDDDBDSSSSSBDDKKK...",
    "..KKKDDDDDDDDDBBBBDDDDDDDDKKKKKKKKKKKDDDDKDDSSSSSSSSDDDKKK..",
    "..KKDBBBBBDDDDDDBDDDDDDDDKKKKKKKKKKKKKDDDKKDBSSSSSSSBDDDKK..",
    "..KKDBBBDAASDDDDDDDDDDDDDKKKKKKKKKKKKKDDDDKDBSSSSSSBBBDDKKK.",
    ".KKKDDDAAAAAAASBDDDDDDDDKKKKKKKKKKKKKKKDDDDDBBSSSBBBBBDDDKK.",
    ".KKDDAAAAAAASSBBDDDDDDDKKKKKKKKKKKKKKKKDDDDDBBSBBBBBBBBDDKKK",
    ".KKDAAAAAASSSBBDDDDDDDKKKKKKKKKKKKKKKKKKDDDDBBBBBBBBBBBDDDKK",
    ".KKBSSSSSSSSSBBDDDDDDDKKKKKKKKKKKKKKKKKKDDDDDBBBBBBBBBDDDDKK",
    ".KKBSSSSSSSSBBBDDDDDDKKKKKKKKKKKKKKKKKKKKDDDDDBBBBBDDBDDBDKK",
    ".KKBSSSSSSSBBBDDDDDDDKKKKKKKKKKKKKKKKKKKKDDDDDBBBDDSDDDBBDKK",
    ".KKBSSSSSSBBBBDDDDDDDKKKKKKKKKKKKKKKKKKKKDDDKDDDDSASSBDDBDKK",
    "KKKBBSSDDDBBBBDDDDDDKKKKKKKKKKKKKKKKKKKKKDDDKDDSAASSSSBBDDKK",
    "KKDBBSDSSSDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKDDDDDSASSSSSSSBBDKK",
    "KKDDBDSSAASSSBDDDDDDKKKKKKKKKKKKKKKKKKKKKDDDDDDSSSSSSSBBBDKK",
    "KKDDDBAASSSSSBBDDDDDKKKKKKKKKKKKKKKKKKKKKKDDDBBDSSSSSSBBBDKK",
    "KKDDBSSSSSSSBBBDDDDDKKKKKKKKKKKKKKKKKKKKKDBSSSBDSSSSSBBBBDKK",
    "KKDBSSSSSSSSBBBBDDDDKKKKKKKKKKKKKKKKKKKKKDBBBBBBDSSSBBBBBDKK",
    "KKDDBSSSSSSBBBBBDDDKKKKKKKKKKKKKKKKKKKKKKDBBBBBBDBBBBBBBBDKK",
    "KKDDDBSSSBBBBBBBBDDKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBDBBBBBBBDKK",
    "KKDDDBBBBBBBBBBBBDDKKKKKKKKKKKKKKKKKKKKKDBBBBBBBBDBDDDDDDDKK",
    "KKDDDDBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBDDDDDDDDKKKKKKK",
    "KKKKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKKKKKKK..........................KKKKKKKKKKKK........."
  ] };

  const water = { x: -3, y: -4, rows: [
    "...K...",
    "..KZK..",
    ".KZnZK.",
    "KZWnnZK",
    "KdWnddK",
    "KZdddZK",
    ".KZdZK.",
    "..KZK..",
    "...K..."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 52;
    paint(stones);
    if (t < 22) {
      const r = Math.round(2 * pulse(t, 2, 17, 22, 24));
      if (r > 0) {
        disk(27, 15 + r, r, "d");
        dot(26, 15 + r, "W");
      }
    } else if (t < 32) {
      const y = Math.round(18 + .23 * (t - 22) ** 2);
      paint(water, 27, y);
    } else if (t < 40) {
      const w = t - 31;
      span(27 - w, 40, Math.min(w, 4), "d");
      span(28 + w - Math.min(w, 4), 40, Math.min(w, 4), "d");
      if (w < 5) {
        dot(26 - w, 38 - w % 3, "n");
        dot(28 + w, 38 - w % 3, "n");
      }
    }
    return canvas;
  };
})();
return cave_16bit;
},
function(){
const pond_16bit = (() => {
  // 池　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#713328", O: "#b86d35",
    I: "#e7be72", Z: "#137d88", X: "#49decc", z: "#9cffe7",
    b: "#1061bd", c: "#1999e9", d: "#38d3ed", n: "#a4f7ff"
  };

  const shore = { x: -2, y: -2, rows: [
    "..............................KKKKKKKKK.....................",
    ".....................KKKKKKKKKKKKKKKKKKKK...................",
    "...................KKKKKKKKKKKKHHHHHHHKKKKK.................",
    ".................KKKKKHHHHHHHHHOOOOOOOHHKKKK................",
    "...............KKKKKHHHOOOOOOOOOIIIIIIOOHHKKK...............",
    "..............KKKKHHHOOOIIIIIIIIZZZZZZIOOOHKK...............",
    ".............KKKHHHOOIIIZZZZZZZZZXXXXZZZIOOKKK..............",
    ".............KKHHOOIIZZZZZXXXXXXdddXXXXZZIOHKK..............",
    "............KKKHOOIZZZXXXXdddddddddWWWWXZIIOKKKKK...........",
    "...........KKKHOOIZZZXddddzzzdcccccddddXXZIOHKKKKKKKK.......",
    "...........KKHHOIZZZXddzzzccccccccccddddXZIIOHHHKKKKKKK.....",
    ".........KKKKHOIIZZZXdddccccccccccccccddXXZIIOOOHHHHKKKK....",
    ".......KKKKKHOIIZZZXddddcccccccbbbcccccddXZZZIIIOOOOHHKKK...",
    ".....KKKKKHOOIIZZZXXdddcccccbbbbbbbccccdddXXXZZZZIIOOOHKK...",
    "....KKKKHOOIIZZZXXdddddcccccbbbbbbbbccccddddXXXXXZZZIOOKKK..",
    "...KKKHOOIIZZZXXdddddccccccbbbbbbbbbbcccccddddddXXXXZIOHKKK.",
    "...KKHOOIZZZXddddddccccccccbbbbbbbbbbbccccccWWWWWdddXZIOHKK.",
    "..KKKHOIZZXdddddcccccccccbbbbbbbbbbbbbbcWWWccccccddddXIOHKKK",
    "..KKHOOIZXdddWzzzzzzcbbbbbbbbbbbbbbbbbbbbbccccccccdddXZIOHKK",
    ".KKKHOIZZXddWczzzzzzbbbbbbbbbbbbbbbbbbbbbbbbbbccccddddXZIHKK",
    ".KKHOOZZXdWWccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbccccccdddZZOHKK",
    "KKKHOIZXdWdcccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccdddXZIOHKK",
    "KKHOOZZXddcccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccdddXZZOOHKK",
    "KKHOIZXdddcccccccccbbbbbbbbbbbbbbbbbbbbbbbcccccdddWXXZIOHKKK",
    "KKKHIIZXdddcccccccccccccbbbbbbbbbbbbbbbbccccccddWWXXZZOOHKK.",
    ".KKHOIZXdddcccccccccccccccbbbbbbbbbbbbccccccddWWdXXZZOOOHKK.",
    ".KKKOIZZXdddccccccccccccccccbbbbbbbbbcccccdddWdXXXZIOOOHHKK.",
    "..KKOOIZXXddddczzzzzccccccccccbbbbbbcccccdddddXXXZIOOHHHKKK.",
    "..KKHOIZZXXXddddddddddddddccccccccbbcccccdddXXXZZOOOHHKKKK..",
    "..KKKOOIZZZXXXddddddddddddddccccccccccccddddXXZIOOOHHKKKK...",
    "...KKHOOOIZZZXXXXXXXXXXXXdddzzzzzzccccccdddXXZZIOHHKKKK.....",
    "...KKKHHOOIIZZZZZZZZZZZXXXXXdddddccccddddddXXZIOHHKKKK......",
    "....KKKKHOOOIIIIIIIIIIZZZXXXXXddddzzzzddddXXZZIOHHKK........",
    ".....KKKKKHOOOOOOOOOOOIIZZZXXXXXXdddddXXXXXZZIOHHKKK........",
    ".......KKKKKHHHHHHHHHHOOIIZZZXXXXXXXXXXXXZZIIIOHKKK.........",
    ".........KKKKKKKKKKKKKHHOOIIZZZZZXXXXZZZZIIIOOHHKK..........",
    "...........KKKKKKKKKKKKKHHOOIIIIIZZZZZIIIOOOHHHKKK..........",
    ".....................KKKKKHHOOOOIIIIIIOOOHHHHKKKK...........",
    ".......................KKKKKHHHHOOOOOOHHHHKKKKKK............",
    ".........................KKKKKKKHHHHHHKKKKKKKK..............",
    "...........................KKKKKKKKKKKKKKKK.................",
    "...............................KKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(shore);
    function ripple(x, y, step) {
      if (step > 22) return;
      const rx = 1 + Math.floor(step / 2), ry = Math.round(rx * .4);
      const shade = step > 14 ? "d" : "n";
      for (let i = -rx; i <= rx; ++i) {
        const dy = Math.round(ry * Math.sqrt(1 - i * i / (rx * rx)));
        if (step < 16 || i < -3) dot(x + i, y - dy, shade);
        if (step < 13 || i > 1) dot(x + i, y + dy, i > 0 && i < 5 && step < 14 ? "W" : shade);
      }
    }
    ripple(22, 19, t);
    ripple(36, 19, (t + 33) % 60);
    return canvas;
  };
})();
return pond_16bit;
},
function(){
const stream_16bit = (() => {
  // 川　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#703d29", J: "#995b30",
    O: "#cf883d", I: "#edd183", F: "#fff2ce", Z: "#197484",
    X: "#47cada", z: "#a9f0f2", b: "#1372d7", c: "#1498e6",
    d: "#3fccea", n: "#9becff"
  };

  const river = { x: -3, y: -2, rows: [
    "........................KKKKKKKKKKKKKKKKKKKKKKK......",
    ".......................KKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......................KKKHFFZXzzcbbbbccndXZOOHKK.....",
    "....................KKKKHFFZXzzccbbbccndXZOOHKKK.....",
    "...................KKKKHFFZXzzccbbbccndXZOOHKKK......",
    ".................KKKKHOIZXzzccbbbbbccndXZOOHKK.......",
    "................KKKKHOIZXddccbbbbbccndXZOOHKKK.......",
    "...............KKKHOIZXddccbbbbbcccdXZOOHKKKK........",
    "..............KKKHOIZXdccbbbbbbcccdXZOOHKKKK.........",
    "...........KKKKKHOIZXdccbbbbbccccdXZOOHKKK...........",
    "..........KKKKKHOIZXdccbbbbbccccdXZJJHKKK............",
    ".........KKKHOIZXdccbbbbbbbccccdXZOOHKKK.............",
    "........KKKHOIZXdccbbbbbbbccccdXZOOHKKK..............",
    ".......KKKHOIZXzzcbbbbbbbbcccdXZOOHKKK...............",
    ".....KKKKHOIZXzzcbbbbbbbbcccdXZOOHKKK................",
    "....KKKKHOIZXzzccbbbbbbbcccdXZOOHKKK.................",
    "...KKKHFFZXzzccbbbbbbbbbcccdXZOOHKK..................",
    "..KKKHFFZXddccbbbbbbbbbcccdXZOOHKKK..................",
    "..KKHFFZXddccbbbbbbbbbccndXZOOHKKK...................",
    ".KKKHOIZXdccbbbbbbbbbbccndXZOOHKK....................",
    ".KKHOIZXdccbbbbbbbbbcccndXZOOHKKK....................",
    "KKKHOIZXdccbbbbbbbbbcccndXZOOHKKK....................",
    "KKHOIZXdccbbbbbbbbbbbcccndXZOOHKK....................",
    "KKHOIZXdccbbbbbbbbbbbccccdXZJJHKK....................",
    "KKHOIZXzzcbbbbbbbbbbbccccdXZOOHKKK...................",
    "KKKHOIZXzzcbbbbbbbbbbbbcccdXZOOHKKK..................",
    ".KKHOIZXzzccbbbbbbbbbbbcccdXZOOHKKKK.................",
    ".KKHOIZXzzccbccbbbbbbbbbbcccdXZOOHKKK................",
    ".KKKHOIZXddccbccbbbbbbbbbbcccdXZOOHKK................",
    "..KKHOIZXddccbccbbbbbbbbbbcccdXZOOHKKK...............",
    "..KKKHFFZXdccbbccbbbbbbbbbbcccdXZOOHKKK..............",
    "...KKKHFFZXdccbbccbbbbbbbbbbcccdXZOOHKKKKK...........",
    "....KKKHFFZXdccbbccbbbbbbbbbccccdXZOOHKKKKK..........",
    ".....KKKHOIZXdccbbccbbbbbbbbbbbccccdXZOOHKKK.........",
    "......KKKHOIZXdccbbccbbbbbbbbbbbcccndXZOOHKKK........",
    ".......KKKHOIZXzzcbbccbbbbbbbbbbbcccndXZOOHKKK.......",
    "........KKKHOIZXzzcbbccbbbbbbbbbbbbccndXZJJHKKK......",
    ".........KKKHOIZXzzccbccbbbbbbbbbbbbccndXZOOHKKK.....",
    "..........KKKHOIZXzzccbccbbbbbbbbbbbbccndXZOOHKKK....",
    "..........KKHOIZXddccbccbbbbbbbbbbbbbbcccdXZOOHKKK...",
    "..........KKKHOIZXddccbccbbbbbbbbbbbbbbcccdXZOOHKKK..",
    "...........KKKHOIZXddccbccbbbbbbbbbbbbbbcccdXZOOHKK..",
    "............KKHOIZXdccbbccbbbbbbbbbbbbbbcccdXZOOHKKK.",
    "............KKKHOIZXdccbbccbbbbbbbbbbbbbccccdXZOOHKKK",
    "............KKHFFZXdccbbccbbbbbbbbbbbbbbbccccdXZOOHKK",
    "............KKHFFZXdccbbccbbbbbbbbbbbbbbbccccdXZOOHKK",
    "...........KKKHFFZXzzcbbccbbbbbbbbbbbbbbbccccdXZOOHKK",
    "...........KKHOIZXzzcbbccbbbbbbbbbbbbbbbccccdXZOOHKKK",
    ".........KKKKHOIZXzzcbbccbbbbbbbbbbbbbbbbcccdXZOOHKK.",
    "........KKKKHOIZXzzccbccbbbbbbbbbbbbbbbbcccdXZJJHKKK.",
    "........KKHOIZXddccbccbbbbbbbbbbbbbbbbbbccndXZOOHKK..",
    ".......KKKHOIZXddccbccbbbbbbbbbbbbbbbbbbccndXZOOHKK..",
    ".......KKHOIZXddccbccbbbbbbbbbbbbbbbbbbccndXZOOHKKK..",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 52;
    paint(river);
    for (let i = 0; i < 6; i++) {
      const y = (t + i * 9) % 52;
      if (y < 1 || y > 48) continue;
      const mid = Math.round(24 + 9 * Math.cos(y * .132 + .58) - y * .1);
      const x = mid + Math.round((i % 3 - 1) * (y * .09 + 1));
      const w = Math.min(2 + Math.round(y / 13), y, 49 - y);
      const bright = i % 2 ? "n" : "W";
      span(x - w, y, w, bright);
      span(x, y + 1, w, bright);
      if (y >= 18 && y < 47) span(x - 2, y + 2, w - 1, "d");
    }
    return canvas;
  };
})();
return stream_16bit;
},
function(){
const island_16bit = (() => {
  // 島　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", O: "#ae602b", T: "#efa846",
    Y: "#d3f373", I: "#ffdb78", F: "#fff1b5", V: "#154934",
    N: "#237b38", U: "#57b638", L: "#9ddc4a", Z: "#145770",
    X: "#24aac5", z: "#69e0e2"
  };

  const surf = { x: -1, y: -1, rows: [
    ".........................KKKKKKKKK.........................",
    ".......................KKZZZZZZZZZKK.......................",
    ".....................KKZZXXXXXXXXXZZKK.....................",
    "...................KKZZXXXXXzzzXXXXXZZKK...................",
    ".................KKZZXXXzzzzWWWzzzzXXXZZKK.................",
    "...............KKZZXzzzzWWWWWWWWWWWzzzXXZZK................",
    "..............KZZXzzWWWWWWWWWWWWWWWWWWzXXZZK...............",
    ".............KZZXzWWWWWWWWWWWWWWWWWWWWWzXXZZK..............",
    "............KZZXzWWWWWWWWWWWWWWWWWWWWWWWzXXZK..............",
    "............KZXXWWWWWWWWWWWWWWWWWWWWWWWWWzXXZKK............",
    "...........KZXXzWWWWWWWWWWWWWWWWWWWWWWWWWWzXXZZKK..........",
    ".........KKZXXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXZZZKKK.......",
    ".......KKZZXXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXXZZZZKK.....",
    ".....KKZZXXzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXXZZZZK....",
    "...KKZZXXzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXXZZZK...",
    "..KZZXXzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXXZK...",
    "..KZZXzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXZK..",
    ".KZZXXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXZK..",
    ".KZZXzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXZK.",
    ".KZXXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXZK.",
    ".KZXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXZK",
    "KZXXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXZK",
    "KZXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXK.",
    "KZZzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXZK.",
    ".KZXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXZK.",
    ".KZZzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXZZK.",
    "..KZXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzzXZK..",
    "..KZZzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzzzZZZK..",
    "...KZXzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzzzzZZZZK...",
    "...KZZzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzzXXZZZZKK....",
    "....KZXzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXXZZZZKK......",
    "....KZZXzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzXZZZZKK........",
    ".....KZZZzzzWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWzzXZZKK..........",
    "......KKZZXzzWWWWzzzzWWWWWWWWWWWWWWWWWWWWzzXZZK............",
    "........KZZXzzzzXXXXXzzzzWWWWWWWWWWWWWzzzzXXZZK............",
    ".........KKZZXXXXZZZZZXXXzzzzWWWWWzzzzzXXXXZZK.............",
    "...........KKZZZZKKKKKZZZXXXXzzzzXXXXXXXZZZZK..............",
    ".............KKKK.....KKKZZZZXXXXXZZZZZZKKKK...............",
    ".........................KKKKZZZZZKKKKKK...................",
    ".............................KKKKK........................."
  ] };

  const shore = { x: 4, y: 2, rows: [
    ".....................OOOO........................",
    "...................OOTIVVVVOOO...................",
    ".................OOVVVVNNNNVVOOO.................",
    "...............OIVVNNUUUUUUUNVVIO................",
    ".............OIVVVNUULLLLLLUUNNVVOO..............",
    "............OIVVNUULLLYYYLLLUUNNVITO.............",
    "...........OIVVUULLLYYYYYLLLLUUNNVITO............",
    "...........OIVUULLYYYYYLLLLLLLUUNVIIOO...........",
    "..........OIVVULLYYYYLLLLLLLLLLUNNVITO...........",
    ".........OIVVULLYYYLLLLLLLUUULLLUNVIIOO..........",
    "........OIIVNLLYYYLLLLLLLLUUUUUUUNNVVIOOO........",
    "......OTIIVNULYYYLLLLLLLLUUUUUUUUUNNNVITOOO......",
    ".....OTIIVNULYYYLLLLNLLLLUUUULLUUUUNNNNVITOOO....",
    "....OTIIVNULLYYLLNUNULLLUUUULLLUUUUUUNNNVIITOO...",
    "...OTIIVNULLLLLLUUNUUUUUUUULLLUUUUUNNNNNVIIIIO...",
    "..OOIIVNUUUULLUUUUUUUUUUUULLLUUNNNNNNNNVVFIIITO..",
    "..OIIFVNNUUUUUUNNNUUUUUUUULLUUNNNNNNNNNVVOFFITOO.",
    ".OIIFFVNNNNUUNNNNNNNNNUUUUUUUNNNNNVVVVOOFFFFFITO.",
    "OIIFFFVNNNNNNNVVVNNNNNNNNNUUUNNNNVOOOOFFFFFFIITTO",
    ".TIIFFFVVNNNVVOOOVVNNNNNNNNNNNNNVOOOFFTTTFIIIITOO",
    ".OTIFFFFOVVVOOOOOOOVVVVVVNNNNNNVOOFFFFFFIIIITTTO.",
    "..TIIFFFFOOOFFFFFFOOOOOOOVVVVVVOOFFFFFIIIITTTTOO.",
    "..OTIIFFTTFFFFFFFFFFFFFFFFOOOOOFFFFFIIITTTTTOOO..",
    "...TTIIFFFTTFFFFFFFFFFFFFFFFFFFFOOFIITTTOOOOO....",
    "...OTTTIIFFFFFFFFFFFFFFFFFFFFFFFFFIITTOOO........",
    "....OOTTIIIIIIIIIIIIIIIIFFFFFTTTTIIITOO..........",
    "......OTTTIIIITTTTTIIIIIIIIIIIIIIIITOO...........",
    ".......OOTTTTOOOOOTTTTTIIIIIIIIIIITOO............",
    ".........OOOO.....OOOOTTTTTIIIITTTOO.............",
    ".....................OOOOOTTTTTOOOO..............",
    ".........................OOOOOO.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const tide = Math.sin(t * Math.PI / 28);
    stretch(surf, 28, 18, .995 + .042 * tide, 1 + .058 * tide);
    paint(shore);
    const lap = Math.round(1.3 * tide);
    span(12, 31 + lap, 4, "W");
    span(34, 33 + lap, 4, "W");
    span(49 + lap, 25, 3, "W");
    return canvas;
  };
})();
return island_16bit;
},
function(){
const cliff_16bit = (() => {
  // 崖　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211c28", D: "#3c2930", H: "#624138", J: "#885442",
    O: "#ac7350", T: "#e3a774", Y: "#daf781", V: "#18482d",
    N: "#2a8037", U: "#5fba37", L: "#9ade48"
  };

  const ledge = { x: -2, y: -2, rows: [
    "..........................................KKKKK......",
    "...................KKKKKKKKKKKK......KKKKKKKKKKK.....",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKVVVKKKK...",
    "............KKKKKKKKVVVVVVVVVVKKKKKKKKVVVVVUUUVKKKK..",
    "...........KKKVVVVVVNNUUUUUUUUVVVVVVVVUUUUULLLUVVKKK.",
    "..........KKKVVNNNUUUUULLLLLLLLLUUUUUUULLLLLLLLUVVKKK",
    "..........KKVVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUVVKK",
    ".........KKKVNULLLLLLYYYYLLLLLLLLLLLLLLULLLLLLLLUUVKK",
    "........KKKVNULLLYYYYYYYYLLLLLLLLLUULLULLLLLLLLUUNVKK",
    ".......KKKVNULLLYYYYYYLLLLLLLLLLLLLLUULLLLLLLLUUUNVKK",
    "......KKKVNULLLYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUNNVKK",
    "......KKVNULLLYYYLLLLLLLLLLLLLLLLLUUUUULLLLLUUUUNNVKK",
    ".....KKKNULLLYYYLUUULLLLLLLLLLLLUUUUUUUUUUUUUUUNNNVKK",
    "....KKKNULLLYYYLLUUUUUUUUULLLLUUUUUUUUUUUUUNNNNNNNVKK",
    "....KKNULLLLYYLLUUUUUUUUUUULLLUUUUUUUUNNNNNNNNNNVVKKK",
    "....KKNNUUUUUUUUUUUUUUUULLLUUUUUUUUUUNNNNNNNNNVVHDKK.",
    "....KKNNNNUUUUUUUUUUNNUUUUUUUUNUUUUUNVVNNNNNVVVHHDKK.",
    "....KKNNNNNNUUUUNNNNNNNUUUUUNNNNNUUNVVVVVVVVVDDHHDKK.",
    "....KKVVVVVVVNNNNNNVVNNNUUNNNVVNNNNNVOJJDDDDDDDHHDKK.",
    "....KKKKDJOTTVNNVVVVVVNNNNNNVVVVVNNVVOJDDDDDJJDHDKKK.",
    ".....KKKDJTTTVVVVVVVVVVVNNNVVDDVVVVVOOJDDDDDJJDHDKK..",
    ".....KKKDJTTTTVVVVDDDVVVVNVVJDDDJVVOOJJDDDDDJJHHDKK..",
    ".....KKDDJTTTTOOOJDDDDJVVVVOJDDDJOOOOJDDDDDJJJHDKKK..",
    ".....KKDHJTTTTOOOJDDDDJTTVTOJJDDJOOOOJDDHDDJJDHDKKK..",
    ".....KKDHJOTTTOOJJDDDDJTTTTOJJDDJOOOODDHHHDJJDHDDKK..",
    ".....KKDHJOTTOOOJJJDDDJTTTOJJJDDJOOOODJHHHDDDDHHDKKK.",
    ".....KKDHOOTTOOOJJJDDDJTTTOJJJDDJOOOJJJHHHDDDHHHDDKK.",
    ".....KKDHOOTOOOJJJJDDDJTTTOJJJDDJOOJJJHHHHDJHHHHHDKK.",
    "....KKKDHOOTOJJJJJJDDDJTTTOOJHDDJOJJHHHHHJJDJHHHHDKK.",
    "....KKDDJOOOOJJJJJJDDDJTTTOOJHDDDJJJHHHJJDDJOOHHHDKK.",
    "...KKKDHJOOOOJJJJJDDDDJTTOOOJHDDDJJJJJJJDJOOOOJHHDKK.",
    "...KKDDJJOOOOJJJJJDDDDJTTOOJJDDDDJJJJHJJOOOOOJJHHDKK.",
    "..KKKDHJJOOOOJJJJDDDDJOTOOOJJDDDDJJJJHJJOOOOJJJHHDKK.",
    ".KKKDDJJJOOOJJJJJDDDDJOOOOJJJDDDDJJJJJHOOOJJJJJHHDKK.",
    ".KKDDHJJOOOOJJJJDDDDJJOOOJJJJDDDDJJJJJHOOJJJJJJHHKKK.",
    "KKKDHJJJOOOOJJJDDDDDJOOOOJJJDDDDDJJJJHJOJJHHJJJHDKK..",
    "KKDDHJJOOOOOJJJDDDDJJOOOOJJJDDDDDJJJHHJOHHHHJJJHDKK..",
    "KKDHJJJOOOJJJJDDDDDJOOOOOJJDDDDDDJDHHHOHHHHHJJJHDKK..",
    "KKDHJJOOJJHJJJDDDDJJOOOOOJDJDDDDDDDDHJJHHHHHJJJHDKK..",
    "KKDHJJJJJHJJJJDDDDJJJOOOOJJJDDDDDDDDHJHHHHHJJJHHDKK..",
    "KKDHJJJOOHJJJJJDDJJJJJOOOJJHDDDDDDDDHJHHHHHJJHHHDKK..",
    "KKDHJJOOHJJJJJJDDJJJJJOOOJHHDDDDDJDDHHHHHHHJHHHHDKKK.",
    "KKDDJOOOJJJJJJJDDDJJJJJOOJHHDDDDDJDDHHHHHHHHJHHHHDKK.",
    "KKDDJOOJJJJJJJJDDDJJJJJJOJHDDDDDDJDDHJHHHHHHJHHHHDKK.",
    "KKDDJJJJJJJJJJJHDDJJJJJJJJHDDDDDDDJHHHHHHHHHHJHHHDKK.",
    "KKDDJJJJJJJJJJJHDDJJJJJJJJHDDDDDDDJHHHJHHHHHHJHHHHKKK",
    "KKDDHHHJJJJJJJJHHDHJJJJJJJHHHDDDDDJHHHJHHHHHHHJHHHDKK",
    "KKDDDDHHHHHHJJJHHDHJJJJJJJHHHHHDDDDHHHJJJJHHHHHHDDDKK",
    "KKKKDDDDDHHHHHHHHHHHHHJJJJHHHHHHHDDHHHJJJHHHHDDDDKKKK",
    ".KKKKKKKDDDDHHHHHDDDDDDDHHHHHHHHHHHHHHHHHHHDDDKKKKKK.",
    "...KKKKKKKKKDDDDDKKKKKKKKDDDDDDDDDHHHHHHDDDKKKKKKK...",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDKKKKKKK......",
    "...........KKKKKKK......KKKKKKKKKKKKKKKKKKKK.........",
    ".................................KKKKKKKK............"
  ] };

  const sprouts = { x: -3, y: -6, rows: [
    "......K....",
    ".K...KVK...",
    "KVKKKVLK...",
    ".KVVKVLKKK.",
    ".KVUVVLKVVK",
    "..KVULVVVVK",
    "..KVULVVVK."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(ledge);
    for (const [x, y] of [[10,7], [18,4], [31,5], [41,3]]) {
      const wind = Math.sin(t * Math.PI / 24 - x * .2);
      sprouts.rows.forEach((row, j) => {
        const v = sprouts.y + j;
        const offset = Math.round(-wind * v * .39);
        for (let i = 0; i < row.length; ++i) dot(x + offset + sprouts.x + i, y + v, row[i]);
      });
    }
    return canvas;
  };
})();
return cliff_16bit;
},
function(){
const dune_16bit = (() => {
  // 砂丘　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321d27", W: "#fffefd", H: "#8a3e22", O: "#c56621",
    T: "#e78a2c", G: "#ffb338", Y: "#ffda67", I: "#ffe78f",
    F: "#fff5be"
  };

  const sand = { x: -2, y: -2, rows: [
    "..................................KKKKKK.....................",
    "..............................KKKKKKKKKKKKK..................",
    "............................KKKKKKKHHHHKKKKK.................",
    "...........................KKKKHHHHOYFFYYHKKK................",
    ".........................KKKKHHOOGYFFFYIGHHKK................",
    "........................KKKKHOOYYFFFFYIIOOHKKK...............",
    ".......................KKKHHOYYFFFFYYIIGOOHHKK...............",
    ".....................KKKKHOYYFFFFFYYIIIGTOOHKKK..............",
    "....................KKKKHOYFFFFFYYYYIIITTTOHHKK..............",
    "...................KKKHHOYFFFFYYYYYIIIGTTTOOHKK..............",
    "..................KKKHOYYFFFYYYYYYIIIITTTTTOHKKK.............",
    "..................KKHOYFFFYYYYYYYIIIITTTTTTOHHKK.............",
    ".................KKKOYFFFYYYYYYYIIIITTTTTTTTOHKKK............",
    "................KKKHGFFFYYYYYYYYIIITTTTTOOTTOHHKK............",
    "...............KKKHGFFFYYYYYYYYIIITTTTOOTTTTTOHKK............",
    "...............KKHOYFFYYYYFFYYIIITTTTOTTTTTTTOHKKK...........",
    "..............KKKOYFFYYFFFYYYIIITTTTOTTTTTTTTOHHKK...........",
    ".............KKKHGFFYYFYYYYYYIIITTTOTTTTTTTTTTOHKKK..........",
    "............KKKHGFFYFFYYYYYYIIIITTTTTTTTTTTTTTOHHKK..........",
    "...........KKKHOFFYFYYYYGGYYIIIITTTTTTTTTTTTTTTOHKKK.........",
    "...........KKHOYFFFYYYGGYYYYIIIIITTTTTTTTTTTTTTOHHKKK........",
    "..........KKKHGFFYYYGGYYYYYGIIIIITTTTTTTOOOOOTTTOHHKK........",
    ".........KKKHGYFYYGGYYYYYGGGGIIIITTTTTOOTTTTTTTTOOHKKK.......",
    "........KKKHOGFYYGYYYYYGGTTTGIIIITTTOOTTTTTTTTTTTOHHKK.......",
    "........KKHOGFFGGYYYYGTTTGGGGIIIITTTTTTTGGGTTTTTTOOHKKKK.....",
    ".......KKKHGYFGYYYYYGTGGGGGGGIIITTTTTGGGTTTGGGTTTTOHHKKKK....",
    "......KKKHGGFYYYYYYTTGGGGGGGGIIITTTTTTTTTTTTTTTTTTTOHHHKKKK..",
    ".....KKKHOGYYYYYYYTGGGGGGGYYYIIITTTTTTTTTTTTTTTTTTTTOOHHKKKK.",
    "...KKKKHOYYYYYYYTTGGGGGYYYGGIIITTTTTTTTTTTTTTTTOTTTTTTOHHHKKK",
    "..KKKKHGYYYYTTTTGGGGGYYGGGGGIIITTTTTTTTTOOOOTTTTOOTTTTTOOHHKK",
    ".KKKHOYYYYTTGGGGGGGYYGGGGGGGIITTTTTTTGOOOOOOOOTTTTOOTTTTOOHKK",
    "KKKHGYYGGGGGGGGGGYYGGGGGGGGTTTTTTTTGGOOOOOOOOOOOOTTTTOOOOOHKK",
    "KKHGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTGGOOOOOOOOOOOOOOOOOOOOOOHHKK",
    "KKKHOGGGGGGGTTTTTTGGGGGTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    ".KKKHHOOOOOHHHHHHOOOOOOOOOOOOOOOOOOOHHHHHHHHOOOOOOOOOOHHHKKKK",
    "..KKKHHHHHHKKKKKKHHHHOOOOOOOOOOOOOHHHKKKKKKKKHHHHHHHHKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKK....KKKKKKKKKKKKKKKKKKKKKK......KKKKKKKKKK.......",
    "....................KKKKKKKKKKKKKKK.........................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(sand);
    for (const offset of [0, 19, 40]) {
      const k = (t + offset) % 60;
      if (k > 19) continue;
      const x = 19 + k;
      const y = 11 - Math.round(10 * Math.sin(k * Math.PI / 40));
      span(x, y, k < 14 ? 3 : 2, k < 8 ? "I" : "F");
      if (k > 7 && k < 18) span(x - 4, y + 2, 2, "W");
    }
    return canvas;
  };
})();
return dune_16bit;
},
function(){
const stonepath_16bit = (() => {
  // 石畳　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271c2c", D: "#473643", B: "#635669", S: "#928797",
    A: "#ada4a2", C: "#cebfaf", W: "#fff4d1", y: "#9e8c88"
  };

  const paving = { x: -3, y: -2, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKBCCCCCCBKKCCCCCCBKKCCCCBKKCCCCCCBBKKK..........",
    "..........KKBSSSSSSSSByyyyyyyyBAAAAAABSSSSSSSSBBKK..........",
    "..........KKBSSSSSSSSByyyyyyyyBAAAAAABSSSSSSSSBBKK..........",
    "..........KKDBSSSSSSBDDyyyyyyBDDAAAABDDSSSSSSBBDKK..........",
    "..........KKKDDDDDDDDKKDDDDDDDKKDDDDDKKDDDDDDDDKKK..........",
    ".........KKKBCCBKKCCCCCCBKKCCCCCCCBKKCCCCCCCCCBBKKK.........",
    ".........KKBAAAABSSSSSSSSBSSSSSSSSSByyyyyyyyyyyBBKK.........",
    ".........KKBAAAABSSSSSSSSBSSSSSSSSSByyyyyyyyyyyBBKK.........",
    ".........KKBAAAABSSSSSSSSBSSSSSSSSSByyyyyyyyyyyBBKK.........",
    ".........KKDBAABDDSSSSSSBDDSSSSSSSBDDyyyyyyyyyBBDKK.........",
    "........KKKKDDDDKKDDDDDDDKKDDDDDDDDKKDDDDDDDDDDDKKKK........",
    ".......KKKBWWCCCCCBKKWWCCCCCCCCBKKWWCCCCBKKWWCCCBBKKK.......",
    ".......KKBASSSSSSSSBAyyyyyyyyyyyBASSSSSSSBASSSSSSBBKK.......",
    ".......KKBASSSSSSSSBAyyyyyyyyyyyBASSSSSSSBASSSSSSBBKK.......",
    ".......KKBASSSSSSSSBAyyyyyyyyyyyBASSSSSSSBASSSSSSBBKK.......",
    ".......KKBSSSSSSSSSByyyyyyyyyyyyBSSSSSSSSBSSSSSSSBBKK.......",
    ".......KKDBSSSSSSSBDDyyyyyyyyyyBDDSSSSSSBDDSSSSSBBDKK.......",
    ".......KKKDDDDDDDDDKKDDDDDDDDDDDKKDDDDDDDKKDDDDDDDKKK.......",
    "......KKKBWWBKKKKWWCCCCCCCCBKKKKWWCCCBKKKKWWCCCCCBBKKK......",
    ".....KKKBSSSSBKKSSSSSSSSSSSSBKKyyyyyyyBKKAAAAAAAAABBKKK.....",
    ".....KKBASSSSSBASSSCCSSSSSSBSBAyyyyyyyyBAAAACCASABABBKK.....",
    ".....KKBASSSSSBASCCSSSSSSSBSSBAyyyyyyyyBAACCAASABAABBKK.....",
    ".....KKBASSSSBBASSSSSSSSSBSSBBAyyyyyyyBBAAAAASABAABBBKK.....",
    ".....KKDBBSSBBDDBSSSSSSSBSSBBDDByyyyyBBDDBAAAABAABBBDKK.....",
    ".....KKKDBBBBDKKDBBBBBBBBBBBDKKDBBBBBBDKKDBBBBBBBBBDKKK.....",
    "....KKKKKDDDDKKKKDDDDDDDDDDDKKKKDDDDDDKKKKDDDDDDDDDKKKKK....",
    "...KKKBWWCCCCCCCBKKKKWWCCCCCCCCCCBKKKKWWCCCCBKKKKWWCBBKKK...",
    "..KKKByyyyyyyyyyyBKKAAAAAAAAAAAAAABKKSSSSSSSSBKKSSSSSBBKKK..",
    "..KKBAyyyCCyyyyyyyBAAAACCAAAAAAAAAABASSSSSSSSSBASSSSSSBBKK..",
    "..KKBAyCCyyyyyyyyyBAACCAAAAAAAAAAAABASSSSSSSSSBASSSSSSBBKK..",
    "..KKBAyyyyyyyySyByBAAAAAAAAAAAASABABASSSSSSSSSBASSSSSSBBKK..",
    "..KKBAyyyyyyySyByyBAAAAAAAAAAASABAABASSSSSSSSSBASSSSSSBBKK..",
    "..KKBAyyyyyySyByyBBAAAAAAAAAASABAABBASSSSSSSSBBASSSSSBBBKK..",
    "..KKDBByyyyyyByyBBDDBAAAAAAAAABAABBDDBSSSSSSBBDDBSSSBBBDKK..",
    "..KKKDBBBBBBBBBBBDKKDBBBBBBBBBBBBBDKKDBBBBBBBDKKDBBBBBDKKK..",
    "..KKKKDDDDDDDDDDDKKKKDDDDDDDDDDDDDKKKKDDDDDDDKKKKDDDDDKKKK..",
    ".KKKBWWCCCBKKKKWWCCCCCCCBKKKKWWCCCCCCCCCCCBKKKKWWCCCCCBBKKK.",
    "KKKBSSSSSSSBKKSSSSSSSSSSSBKKyyyyyyyyyyyyyyyBKKSSSSSSSSSBBKKK",
    "KKBASSSSSSSSBASSSCCSSSSSSSBAyyyCCyyyyyyyyyyyBASSSCCSSSSSBBKK",
    "KKBASSSSSSSSBASCCSSSSSSSSSBAyCCyyyyyyyyyyyyyBASCCSSSSSSSBBKK",
    "KKBASSSSSSSSBASSSSSSSSSSSSBAyyyyyyyyyyyyyyyyBASSSSSSSSSSBBKK",
    "KKBASSSSSSSSBASSSSSSSSSSSSBAyyyyyyyyyyyyyyyyBASSSSSSSSSSBBKK",
    "KKBASSSSSSSSBASSSSSSSSSSBSBAyyyyyyyyyyyySyByBASSSSSSSSBSBBKK",
    "KKBASSSSSSSSBASSSSSSSSSBSSBAyyyyyyyyyyySyByyBASSSSSSSBSSBBKK",
    "KKBASSSSSSSBBASSSSSSSSBSSBBAyyyyyyyyyySyByyBBASSSSSSBSSBBBKK",
    "KKDBBSSSSSBBDDBSSSSSSBSSBBDDByyyyyyyyyyByyBBDDBSSSSBSSBBBDKK",
    "KKKDBBBBBBBDKKDBBBBBBBBBBDKKDBBBBBBBBBBBBBBDKKDBBBBBBBBBDKKK",
    ".KKKDDDDDDDKKKKDDDDDDDDDDKKKKDDDDDDDDDDDDDDKKKKDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKK..KKKKKKKKKKKK..KKKKKKKKKKKKKKKK..KKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(paving);
    const seams = [0, 5, 11, 18, 26, 36];
    seams.forEach((y, k) => {
      const elapsed = t - k * 5;
      if (elapsed < 0 || elapsed > 14) return;
      const row = paving.rows[y - paving.y];
      const x = Math.round((elapsed + 1) * 3.5);
      for (let u = x - 6; u <= x + 6; u++) {
        if (row[u - paving.x] === "C") dot(u, y, "W");
      }
    });
    return canvas;
  };
})();
return stonepath_16bit;
},
function(){
const bridge_16bit = (() => {
  // 木の橋　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#3f2224", H: "#622924", J: "#904324",
    O: "#b86431", T: "#e99545", I: "#ffd886"
  };

  const farRail = { x: 0, y: -3, rows: [
    "..KKKKKKK.....................................KKKKKKK..",
    ".KKKKKKKKK.........KKKKKKKKKKKKKKKKKKKKK.....KKKKKKKKK.",
    "KKKIIIIIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKIIIIIKKK",
    "KKTTTTTTTKKKKKKKKKKKOOIIIIIIIIIIIIIOOOOKKKKKKKTTTTTTTKK",
    "KKTTTTTTTKOOOOIIIIIIIIOOOOOOOOOOOOOTTTTTTTOOOOTTTTTTTKK",
    "KKHTTTTTHIIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTTTHTTTTTHKK",
    "KKHOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOJHKK",
    "KKHOOOOJHOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOHOOOOJHKK",
    "KKHOOOOJHHHHHHHHHHKKKKKKKKKKKKKKKKKKHIIHHHHHHHHOOOOJHKK",
    "KKHOOOOJHKKKKKHIIHKKKKKKKKKKKKKKKKKKHOJHKKKKKKHOOOOJHKK",
    "KKHOOOOJHKKKKKHOJHKK..............KKHOJHKKKKKKHOOOOJHKK",
    "KKHOOOOJHKK.KKHOJHKK..............KKHOJHKK..KKHOOOOJHKK",
    "KKHOOOOJHKK.KKHOJHKK..............KKHOJHKK..KKHOOOOJHKK",
    "KKHOOOOJHKK.KKHOJHKK..............KKHOJHKK..KKHOOOOJHKK",
    "KKHOOOOJHKK.KKHOJHKK..............KKHOJHKK..KKHOOOOJHKK",
    "KKHOOOOJHKK.KKHOJHKK..............KKHOJHKK..KKHOOOOJHKK",
    "KKHOOOOJHKK.KKHJJHKK..............KKHJJHKK..KKHOOOOJHKK",
    "KKHOOOOJHKK.KKHHHHKK..............KKHHHHKK..KKHOOOOJHKK",
    "KKHOOOOJHKK.KKKHHKKK..............KKKHHKKK..KKHOOOOJHKK",
    "KKHJOOJJHKK..KKKKKK................KKKKKK...KKHJOOJJHKK",
    "KKHHJJJHHKK...KKKK..................KKKK....KKHHJJJHHKK",
    "KKKHHHHHKKK.................................KKKHHHHHKKK",
    ".KKKKKKKKK...................................KKKKKKKKK.",
    "..KKKKKKK.....................................KKKKKKK.."
  ] };

  const beam = { x: -1, y: 15, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.......",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK......",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.....",
    "....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK",
    "KKHJJJJJJJJJJJJJJJOOOOOOJJJJJJJJJJJJJJOOOOOOJJJJJJJJJJJHKK",
    "KKHJJJJJJJJOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOJJJJHKK",
    "KKHJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJHKK",
    "KKHJJJJJHHHHHDDDHHHHHHHHHHHHHHHHHHHHHHHHHHDDDHHHHHJJJJJHKK",
    "KKHHHHHHHHDDDHHHHKKKKKKKKKKKKKKKKKKKKKKKHHHHHDDDHHHHHHHHKK",
    "KKHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHKK",
    "KKKKKKKKKKKKKKKKKK.....................KKKKKKKKKKKKKKKKKKK",
    ".KKKKKKK.........................................KKKKKKKK."
  ] };

  const boards = { x: 0, y: 11, rows: [
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".........KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK.........",
    "...KKKKKKHHHHHHOOOOOOOOOHOOOOOHOOOOOOOOOHHHHHHHKKKKKK...",
    "..KHHHHHHOOOOOHITTTITTTOHITTTOHITTTITTTOHOOOOOHHHHHHHK..",
    "..KOOOOOHITTTOHITTTITTTOHITTTOHITTTITTTOHITTTOHOOOOOHK..",
    "..KITTTOHITTTOITTOTITTTOHITOTOHITTTTIOTTOITTTOHITTTOHK..",
    "..KITTTOITTTTHITOTOITTTOHITOTOHITTTOITOTOTITTTOITTTOHK..",
    ".KITTOTHITTTOHITOTOITTTOHITOTOHITTTOITOTOHITTTOTIOTTOHK.",
    ".KITOTOHITTTOHIOTTOITTTOHITOTOHITTTOITTOOHITTTOHITOTOHK.",
    ".KITOTOHITTTOITTTTOITTTOHITTTOHITTTOTITTTHITTTOHITOTOHK.",
    ".KIOTTOITTTTOITTTOOITTTOHITTTOHITTTOOITTTHTITTTHITTOOHK.",
    "KITTTTOITTTOOTTTTOHTTTTOHTTTTOHTTTTOHTTTTOOITTTHTITTTHK.",
    "KITTTOOTTTTOHTTOOOHTTOOOHTTOOOHTTOOOHTTOOOHTTTTOOITTTHK.",
    "KTTTTOHTTOOOHIIIIIHIIIIIHIIIIIHIIIIIHIIIIIHTTOOOHTTTTOHK",
    "KTTOOOHIIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIHTTOOOHK",
    "KIIIIIHHHHHHHHJJJJHHJJJJHHJJJJHHJJJJHHJJJJHHHHHHHIIIIIHK",
    "KHHHHHHHJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHHHHK",
    "KHJJJJHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHJJJJHK",
    "KHHHHHHKKKKKK..............................KKKKKKHHHHHHK",
    ".KKKKKK..........................................KKKKKK."
  ] };

  const nearRail = { x: 2, y: 13, rows: [
    ".................KKKKKKKKKKKKKKKKKKK................",
    ".......KKKKKKKKKKOOOIIIIIIIIIIIIIOOOKKKKKKKKKK......",
    ".KKKKKKOOOOIIIIIIIIOOOOOOOOOOOOOOTTTTTTTOOOOOOKKKKK.",
    "KOIIIIIIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTOOOK",
    "KOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHOOOOOOOOOOOOOOOK",
    "KOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOOK",
    "KHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHHHHK",
    "KHHHHHKKKKKKHOJHK.................KHOJHKKKKKKKHHHHHK",
    ".KKKKK.....KHOJHK.................KHOJHK......KKKKK.",
    "...........KHOJHK.................KHOJHK............",
    "...........KHOJHK.................KHOJHK............",
    "...........KHJJHK.................KHJJHK............",
    "...........KHHHHK.................KHHHHK............",
    "............KHHK...................KHHK.............",
    ".............KK.....................KK.............."
  ] };

  const posts = { x: -2, y: 11, rows: [
    "...KKKKKK..........................................KKKKKK...",
    "..KIIIIIIK........................................KIIIIIIK..",
    ".KTIIIIIITK......................................KTIIIIIITK.",
    "KHTTTTTTTTHK....................................KHTTTTTTTTHK",
    "KHHTTTTTTHHK....................................KHHTTTTTTHHK",
    ".KHHHHHHHHK......................................KHHHHHHHHK.",
    ".KHHHHHHHHK......................................KHHHHHHHHK.",
    ".KHTTOOOJHK......................................KHTTOOOJHK.",
    ".KHTTOOOJHK......................................KHTTOOOJHK.",
    ".KHTTOOOJHK......................................KHTTOOOJHK.",
    ".KHTTOOOJHK......................................KHTTOOOJHK.",
    ".KHTTOOJJHK......................................KHTTOOJJHK.",
    ".KHTTOOJJHK......................................KHTTOOJJHK.",
    ".KHTTOOJJHK......................................KHTTOOJJHK.",
    ".KHTTOJOJHK......................................KHTTOJOJHK.",
    ".KHTTOJOJHK......................................KHTTOJOJHK.",
    ".KHTTOOOJHK......................................KHTTOOOJHK.",
    ".KHTTOOOJHK......................................KHTTOOOJHK.",
    ".KHTTOOOJHK......................................KHTTOOOJHK.",
    ".KHHHHHHHHHK.....................................KHHHHHHHHHK",
    ".KHHHHHHHHHK.....................................KHHHHHHHHHK",
    ".KHJOOOJJHK......................................KHJOOOJJHK.",
    ".KHHJJJJHHK......................................KHHJJJJHHK.",
    "..KHHHHHHK........................................KHHHHHHK..",
    "...KKKKKK..........................................KKKKKK..."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const weight = pulse(t, 5, 15, 19, 29) + .62 * pulse(t, 31, 37, 39, 48);
    paint(farRail);
    paint(beam, 0, 9);
    for (let j = 0; j < boards.rows.length + 9; j++) {
      const row = boards.rows[j <= 3 ? j : (j > 21 ? j - 9 : 3 + Math.round((j - 3) * .5))];
      for (let i = 0; i < row.length; ++i) {
        const x = boards.x + i;
        const dip = Math.round(1.8 * weight * Math.max(0, 1 - ((x - 27) / 22) ** 2));
        dot(x, boards.y + j + dip, row[i]);
      }
    }
    paint(nearRail, 0, 9);
    paint(posts, 0, 9);
    return canvas;
  };
})();
return bridge_16bit;
}
]);
