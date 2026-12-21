window.pixelBatch("1931-16bit",[
function(){
const liver_16bit = (() => {
  // 肝臓　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#ffccb4", M: "#57172f", E: "#892134",
    R: "#bf3e43", P: "#ef7761", T: "#db9c66", Y: "#fff18b",
    I: "#ffdaa8", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58"
  };

  const bile = { x: -8, y: 4, rows: [
    ".....KKK.....",
    "...KKNNNKK...",
    "..KUUUUUNVK..",
    ".KUULLLUUNK..",
    ".KULYYLLUNNK.",
    "KUULYYLLUUNK.",
    "KUULLLLLUUNVK",
    "KUUULLLUUUNVK",
    "KUULLUUUUUNVK",
    "KUULLUUUUUNVK",
    "KVULLUUUUNNVK",
    ".KUUUUUUUNVK.",
    ".KVUUUUUNVVK.",
    "..KVVNNNVVK..",
    "...KVVVVVK...",
    "....KVVVK....",
    ".....KKK....."
  ] };

  const organ = { x: -25, y: -20, rows: [
    "...............KKKKKKKKKKKKKKK.....................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKMMMMMMMMMMMMMKKKKKKKKKKKKKKK.......",
    ".......KKKKKMMMMMEEEEEEEEEEEEIIIIMMMMMMMKKKKKKKK...",
    ".....KKKKKMMMMEERRRRRRRRRRRRRIIIIMEEEEEEEMMKKKKKKK.",
    "....KKKKMMMMEERRRRRPPPPPRRRRRIIIMMRRRRREEEEEEMMKKKK",
    "...KKKMMMMERRRPPPPPPPPPPPPPRRIIIMRRPPPPRRRRRREEEMKK",
    "...KKMMMERRPWWWWWWPPPPPPPPRRIIIMMRRPPPPPPPPRRREEMKK",
    "..KKKMEERRPPWWWWWWPPPPPPRRRRIIIMMRRRRRPPPPPRRRREMKK",
    "..KKMMEERIIIPPPPPPPPPPRRRRRRIIIMMRRRRRRRRRRRRRREMKK",
    ".KKKMEERPIIIPPPPPPRRRRRRRRRRIIIMRRRRRRRRRRRRRREEMKK",
    ".KKMMERPPPPPPRRRRRRRRRRRRRRRIIIMRRRRRRRRRRRRRREEMKK",
    "KKKMEERPPPPPRRRRRRRRRRRRRRRRIIMMRRRRRRRRRRRRREEMMKK",
    "KKMMERRPPPPRRRRRRRRRRRRRRRRIIIMMRRRRRRRRRRRRREEMKKK",
    "KKMEERRPPPRRRRRRRRRRRRRRRRRITIMERRRRRRRRRRRREEMMKK.",
    "KKMEERPPPRRRRRRRRRRRRRRRRRRITIMERRRRRRRRRRREEMMKKK.",
    "KKMEERPPRRRRRRRRRRRRRRRRRRRITIMERRRRRRRRRREEMMMKK..",
    "KKMEERPRRRRRRRRRRRRRRRRRRRRMTIMRRRRRRRRREEEEMMKKK..",
    "KKMEERRRRRRRRRRRRRRRRRRRRRRMTIMRRRRRRRREEEEMMKKK...",
    "KKMEERRRRRRRRRRRRRRRRRRRRREMTIMRRRRRREEEEEMMMKK....",
    "KKMERRPPRRRRRRRRRRRRRRRRRREMTIMRREEEEEEEMMMMKKK....",
    "KKMERRPPRRRRRRRRRRRRRRRRREEMMMMEEEEEEEMMMMMKKK.....",
    "KKMERRPPRRRRRRRRRRRRRRREEEEMMMMEEEEEMMMMMKKKK......",
    "KKMERRPPRRRRRRRRRRREEEEEEEEMMMEEEEMMMMMKKKKK.......",
    "KKMERRPPRRRRRRRRREEEEEEEEEEMMMMMMMMMMKKKKK.........",
    "KKMERRRRRRRRRREEEEEEEEEEEEMMMMMMMMMKKKKK...........",
    "KKMEERRRRRRREEEEEEEEEEEMMMMMMKKKKKKKKK.............",
    "KKMEERRRRREEEEEEEEEEMMMMMMMKKKKKKKKK...............",
    "KKMEEERRREEEEEEEMMMMMMMMMKKKKK.....................",
    "KKMEEEREEEEEEEMMMMMMMMMKKKKK.......................",
    "KKMEEEEEEEEEEMMMMMMMKKKKKK.........................",
    "KKMEEEEEEEEMMMMMMKKKKKKK...........................",
    "KKMEEEEEEEMMMMMKKKKKK..............................",
    "KKMMEEEEEMMMMKKKKK.................................",
    "KKKMMMEMMMMMKKKK...................................",
    ".KKMMMMMMMKKKK.....................................",
    ".KKKMMMMKKKKK......................................",
    "..KKKKKKKKK........................................",
    "...KKKKKK.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const breath = (1 - Math.cos(t * Math.PI / 27)) / 2;
    const lower = Math.round(2 * breath);
    paint(bile, -Math.round(breath), lower + Math.round(breath));
    stretch(organ, 3, -15, 1, 1 + .04 * breath, 0, lower);
    return canvas;
  };
})();
return liver_16bit;
},
function(){
const kidneys_16bit = (() => {
  // 腎臓　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#fffefa", M: "#75132b", E: "#a61c35",
    R: "#df353e", P: "#ff8470", T: "#f6a454", I: "#ffe1a0",
    c: "#198be8", d: "#55cdff"
  };

  const vessels = { x: -18, y: -18, rows: [
    "..............KKKKKKKKK..............",
    "..............KRRRKRRRK..............",
    "..............KRPRKRPRK..............",
    ".............KKRPRKRPRKK.............",
    ".............KRRPRKRRPRK.............",
    "............KKRPRRKRRPRKK............",
    "..........KKKRPPRKKKRPPRKKK..........",
    ".......KKKKRPPRRRK.KRRRPPRKKKK.......",
    ".....KKKRRPPRRRRRK.KRRRRRPPRRKKK.....",
    "...KKKRRPPRRRRRKKK.KKKRRRRRPPRRKKK...",
    ".KKKKKKKRRRRRKKK.....KKKRRRRRKKKKKKK.",
    ".KcccccKKKKKKK.........KKKKKKKcccccK.",
    "KKcccccddddccKKKKK.KKKKKccddddcccccKK",
    ".KcccccccccdddddcK.KcdddddcccccccccK.",
    ".KKKKccccccccccdcKKKcdccccccccccKKKK.",
    "..KTKKKKKKKccccdcKKKcdccccKKKKKKKTK..",
    "..KTITTTKKKKKKccdKKKcdcKKKKKKTTTITK..",
    "..KTTIITTKK.KKccdKKKdccKK.KKTTIITTK..",
    "..KKTTTITTKKKKccdcKcdccKKKKTTITTTKK..",
    "...KKKTTITTTKKccdKKcdccKKTTTITTKKK...",
    ".....KKTTIITTKKccKKcccKKTTIITTKK.....",
    "......KKTTTITKKccKKcccKKTITTTKK......",
    ".......KKKTITKKccKKcccKKTITKKK.......",
    ".........KTTIKKccKKcccKKTITK.........",
    ".........KKTITKcccKcccKTITTK.........",
    "..........KTITKKKKKKKKKTITKK.........",
    "..........KTITK.......KTITK..........",
    "..........KTITK.......KTITK..........",
    "..........KTITK.......KTITK..........",
    "..........KTITK.......KTITK..........",
    "..........KTITK.......KTITK..........",
    "..........KTITK.......KTITK..........",
    "..........KTITK.......KTITK..........",
    "..........KTITKK.....KKTITK..........",
    "..........KTITTK.....KTTITK..........",
    "..........KTTITK.....KTITTK..........",
    "..........KKTITKK...KKTITKK..........",
    "...........KTITTK...KTTITK...........",
    "...........KTTITK...KTITTK...........",
    "...........KKTITK...KTITKK...........",
    "............KTTTK...KTTTK............",
    "............KKKKK...KKKKK............"
  ] };

  const renalLeft = { x: -24, y: -22, rows: [
    "........KKKKKK......",
    "......KKEEEEEEKK....",
    ".....KEEEERRREEEK...",
    "....KEERRRRRRRRREK..",
    "...KEERPWWWPPRRRREK.",
    "...KERRPWWWPPRRRRRMK",
    "..KERRRPPRRRRRRRRREK",
    "..KERRPPPRRRRRRRRREK",
    ".KERRRPPRRRRRRRRREEK",
    ".KERRPPPRRRRRRRREEMK",
    ".KERRPPRRRRRRREEEEMK",
    ".KRRPPPRRRRRRRREEMK.",
    ".KRRPPRRRRRRRRRMMK..",
    "KERRPPRRRRRRRMMMMEK.",
    "KERPPRRRRRRRMMMMEEK.",
    "KERPPRRRRRRRMMMEEEK.",
    "KERPPRRRRRRMMMMEEEK.",
    "KERPPRRRRRRMMMREEEK.",
    "KEERRRRRRRMMMMEEEEK.",
    "KEERRRRRRRMMMREEEEK.",
    "KMERRRRRRRRMMREEEK..",
    "KMEERRRRRRRMMMEEEK..",
    ".KEERRRRRRRRMMEEEK..",
    ".KEERRPPRRRRMMMEEK..",
    ".KERRRPPRRRRRMMREMK.",
    ".KERRRPPRRRRRRRREMK.",
    ".KERRRRRRRRRRRRREMK.",
    ".KMERRRRRRRRRRREMMK.",
    "..KEERRRRRRRRREEMK..",
    "...KEEEERRREEEEMMK..",
    "...KMEEEEEEEEEMMMK..",
    "....KMMMEEEMMMMMK...",
    ".....KMMMMMMMMMK....",
    "......KKKMMMMKK.....",
    ".........KKKK......."
  ] };

  const renalRight = { x: 5, y: -23, rows: [
    "......KKKKKK........",
    "....KKEEEEEEKK......",
    "...KEEERRREEEEK.....",
    "..KERRRRRRRRREEK....",
    ".KERRRRPPWWWPREEK...",
    "KMRRRRRPPWWWPRREK...",
    "KERRRRRRRRRPPRRREK..",
    "KERRRRRRRRRPPPRREK..",
    "KEERRRRRRRRRPPRRREK.",
    "KMEERRRRRRRRPPPRREK.",
    "KMEEEERRRRRRRPPRREK.",
    ".KMEERRRRRRRRPPPRRK.",
    "..KMMRRRRRRRRRPPRRK.",
    ".KEMMMMRRRRRRRPPRREK",
    ".KEEMMMMRRRRRRRPPREK",
    ".KEEEMMMRRRRRRRPPREK",
    ".KEEEMMMMRRRRRRPPREK",
    ".KEEERMMMRRRRRRPPREK",
    ".KEEEEMMMMRRRRRRREEK",
    ".KEEEERMMMRRRRRRREEK",
    "..KEEERMMRRRRRRRREMK",
    "..KEEEMMMRRRRRRREEMK",
    "..KEEEMMRRRRRRRREEK.",
    "..KEEMMMRRRRPPRREEK.",
    ".KMERMMRRRRRPPRRREK.",
    ".KMERRRRRRRRPPRRREK.",
    ".KMERRRRRRRRRRRRREK.",
    ".KMMERRRRRRRRRRREMK.",
    "..KMEERRRRRRRRREEK..",
    "..KMMEEEERRREEEEK...",
    "..KMMMEEEEEEEEEMK...",
    "...KMMMMMEEEMMMK....",
    "....KMMMMMMMMMK.....",
    ".....KKMMMMKKK......",
    ".......KKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 40;
    const beat = pulse(t, 5, 12, 14, 20) + .65 * pulse(t, 19, 23, 25, 31);
    stretch(vessels, 0, -4, 1, 1 + .055 * beat);
    stretch(renalLeft, -10, -4, 1 + .085 * beat, 1 + .065 * beat);
    stretch(renalRight, 10, -4, 1 + .085 * beat, 1 + .065 * beat);
    return canvas;
  };
})();
return kidneys_16bit;
},
function(){
const nose_16bit = (() => {
  // 鼻　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 60;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#412034", W: "#fff3dc", P: "#ff977c", H: "#963938",
    J: "#ca614b", T: "#e98a68", I: "#ffbd8a", F: "#ffdda8"
  };

  const bridge = { x: -14, y: -24, rows: [
    ".......KKKK........................",
    ".....KKKKKKKK......................",
    "...KKKKKHHKKKK.....................",
    "..KKKKHHJJHHKKK....................",
    "..KKHJTTJJJHHKK....................",
    "..KKHJTTTTTJHKKK...................",
    "..KKHJTIITTJHHKK...................",
    "..KKHJTIIIIIJHKK...................",
    "..KKHJTIIIIIJHKK...................",
    "..KKHJTIIIIITJKKK..................",
    ".KKKHJTTIIIITJHKK..................",
    ".KKHHJTTIIIIIJHKK..................",
    ".KKHHJTTIIIIITJKKK.................",
    ".KKHHJTTIIIIITJHKKK................",
    ".KKHHJTTIIFIITTJHKK................",
    ".KKHHJTTIIFFIITJJKKK...............",
    ".KKHHJTTIIFFFIITJJKKK..............",
    ".KKHHJTTIIIFFIIITJHKKK.............",
    ".KKHJJTTTIIFFFIITTJHKK.............",
    ".KKHJJTTTIIFFFFIITTJKKKK...........",
    ".KKHJTTTTIIFFFFFIITTJKKKK..........",
    ".KKHJTTTTIIIFFFFIIITTJJKKKK........",
    ".KKHJTTTTIIIIFFFFIIIITJJKKKK.......",
    ".KKHJTTTTIIIIIFFFFFIIITTJHKKKK.....",
    ".KKHJTTTTIIIIIIFFFFFFIITTJJKKKK....",
    ".KKHJTTTTIIIIIIIIFFFFFFIITJJHKKK...",
    ".KKHJTTTTTIIIIIIIIFFFFFFFITTJHKKK..",
    "KKKHJTTTTTIIIIIIIIIFFFWWWFITTJHKKK.",
    "KKHHJTTTTTIIIIIIIIIIIIWWWWWWIJHHKK.",
    "KKHHJTTTTTIIIIIIIIIIIIIIIWWWIIJHKKK",
    "KKHHJTTTTTTTIIIIIIIIIIIIIPPPITJHHKK",
    "KKHHJTTTTTTTTTIIIIIIIIIIPPPPPTTJHKK",
    "KKHHJTTTTTTTTTTTTIIIIIIPPPPPPPTJHKK",
    "KKHHHTTTTTTTTTTTTTTIIIIIPPPPPTJHHKK",
    "KKHHHTTTTTTTTTTTTTTTTTTTTPPPTJJHHKK",
    "KKHHHTTTTTTTTTTTTTTTTTTTTTTTJJHHKKK",
    "KKHHHHTTTTTTTTTTTTTTTTTTTJJJJJHKKK.",
    "KKHHHHJJTTTHHHHHHHTTJJJJJJJJHHKKK..",
    "KKHHHHJJJTTHHHHHHHJJJJJJHHHHHKKK...",
    "KKKHHHJJJJTHHHHHHHJJJJHHHHHKKKK....",
    ".KKKHHHJJJJHHHHHHHJJHHHHHKKKKK.....",
    "..KKKHHJJJJJJJJJJJJHHHHKKKKK.......",
    "...KKHHHHJJJJJJJJJHHHKKKKK.........",
    "...KKKHHHHHHHJJJHHHHKKKK...........",
    "....KKKHHHHHHHHHHHHKKK.............",
    ".....KKKKKKKHHHHHHKKK..............",
    "......KKKKKKKKKKKKKK...............",
    "...........KKKKKKKK................"
  ] };

  const wing = { x: -19, y: 0, rows: [
    "........KHHHH............",
    "......KHJJJJJHH..........",
    "....KHJIIIIIJJJHH........",
    "...KJIIIIIIIIIJJJH.......",
    "..KJIIFFFFFIIIIJJJHH.....",
    ".KJIIIFFFFFIIIIIJJJHH....",
    ".KIIIIIIIIIIIIIIIJJHH....",
    ".KIIIIIIIIIIIIIIIJJHHH...",
    "KTIIIIIIIIIIIIIIITJJHH...",
    "KTTIIIPPPIIIIIIITTJJHHH..",
    "KTTTPPPPPPPIIIITTTJJHHH..",
    "KHTPPPPPPPPPHHHHHJJHHHH..",
    ".KTTPPPPPPHHHKKKKKHHJJHH.",
    ".KJTTTPPPHHKKKKKKKKKJJHHH",
    "..KJTTTTHHKKKKKKKKKKJJHHH",
    "..KHJTTTTHHKKKKKKKKKHHHHH",
    "...KKHJTTTHHHKKKKKHH..HH.",
    ".....KHHJJJJHHHHHHH......",
    "......KKKHHHHHHHH........",
    ".........HHHHH..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 30, 1, 1);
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
    const t = frame % 42;
    const inhale = pulse(t, 3, 11, 14, 19) + pulse(t, 20, 25, 27, 34);
    stretch(bridge, 0, -20, 1, 1 - .028 * inhale);
    stretch(wing, 0, 9, 1 + .14 * inhale, 1 + .09 * inhale, 0, -Math.round(inhale));
    return canvas;
  };
})();
return nose_16bit;
},
function(){
const lips_16bit = (() => {
  // 唇　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#41182f", S: "#818db3", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", M: "#931236", E: "#c91d46", R: "#f74a66",
    P: "#ff94a3"
  };

  const mouth = { x: -21, y: -7, rows: [
    ".................KKKKKKKKK.................",
    ".........SSSSSSSSSSSSSSSSSSSSSSSSS.........",
    ".......KCCCCCCCCCCCCCCCCCCCCCCCCCCCK.......",
    ".....KKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKK.....",
    "...KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKKK...",
    "..KKKKSCCCWWWWWWWWWWWWWWWWWWWWWWWCCCSKKKK..",
    ".KKKKKKCCCWWWAWWWWWWWWWWWWWWWAWWWCCCKKKKKK.",
    "KKKKKKKKCCWWWAWWWWWWWWWWWWWWWAWWWCCKKKKKKKK",
    "KKKKKKKKKSSSSSSSSSSSSSSSSSSSSSSSSSKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKMMMMMMMMMKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKMMMMMMMMMMMMMMMMMMMMMKKKKKKKKKK.",
    "..KKKKKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKKKKK..",
    "...KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK...",
    ".....KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.....",
    ".......KMMMMMMMMMMMMMMMMMMMMMMMMMMMK.......",
    ".........MMMMMMMMMMMMMMMMMMMMMMMMM.........",
    "...........MMMMMMMMMMMMMMMMMMMMM...........",
    ".................MMMMMMMMM................."
  ] };

  const upper = { x: -24, y: -12, rows: [
    "..................KKK.......KKK..................",
    "...............KKKMMMKK...KKMMMKKK...............",
    "..............KMEEREEMMKKKMMEERMMMK..............",
    ".............KMEEWWWREEMMMEERRRRREMK.............",
    "............KMEPPWWWRRREEERRPPPPRRRMK............",
    "...........KMMPPPPRRRRRRRRRRPPPPRRRRMK...........",
    "..........KMMRPPRRRRRRRRRRRRRRRRRRRRRMK..........",
    ".........KMMRRRRRRRRRRRRRRRRRRRRRRRRRRMK.........",
    ".......KKMRRRRRRREERRRRRRRRRRREEERRRRRRMKK.......",
    ".....KKMMRRRRREEEEEEERRRRRRREEEEEEEEERRRMMKK.....",
    "...KKMMERREEEEEEEEEEEEERRREEEEEEEEEEEEEEEEMMKK...",
    ".KKMMEEEEEEEEEMMMMMEEEEEEEEEEEEMMMMMEEEEEEEEMMKK.",
    "KMMMEEEEMMMMMMMMMMMMMMMEEEEMMMMMMMMMMMMMMMEEEMMMK",
    ".KKMMMMMMMMMMMKKKKMMMMMMMMMMMMMKKKKMMMMMMMMMMMKK.",
    "...KKKMMMMKKKK....KKKKMMMMMKKKK....KKKKMMMMKKK...",
    "......KKKK............KKKKK............KKKK......"
  ] };

  const lower = { x: -24, y: -1, rows: [
    ".KK...........................................KK.",
    "KMMKKKK......KKKKK.............KKKKK......KKKKMMK",
    ".KMMMMMKKKKKKMMMMMKKKK.....KKKKMMMMMKKKKKKMMMMMK.",
    "..KMEEEEEEEEEEEEEEMMMMKKKKKMMMMEEEEEEEEEEEEEEMK..",
    "...KMEEERRRRRRRRRREEEEMMMMMEEEERRRRRRRRRREEEMK...",
    "....KMEEERRRRRRRRRPPPPPEEEERRRRRRRRRRRRREEEMK....",
    ".....KMEEERRRRRPPWWWWPPPPPRRRRRRRRRRRRREEEMK.....",
    "......KMEEERRRPPPWWWWPPPPPPRPPPPRRRRREEEEMK......",
    ".......KMEEERRRPPPPPPPPPPPRRRRRRRRRREEEMMK.......",
    "........KMEEEERRRRPPPPPRRRRRRRRRRREEEEMMK........",
    ".........KMMEEEEERRRRRRRRRRRRREEEEEEEMMK.........",
    "..........KMMMEEEEEEEEEEEEEEEEEEEEEMMMK..........",
    "...........KKMMMEEEEEEEEEEEEEEEMMMMMKK...........",
    ".............KKMMMMMMMMMMMMMMMMMMMKK.............",
    "...............KKKKKKKKKKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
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
    const t = frame % 46;
    const purse = pulse(t, 0, 7, 9, 15);
    const speak = pulse(t, 12, 20, 23, 34);
    const width = 1 - .22 * purse - .06 * speak;
    if (speak > 0) stretch(mouth, 0, 0, width * .995, .19 + speak * .7);
    for (const lip of [upper, lower]) {
      const half = Math.round(24 * width);
      for (let x = -half; x <= half; x++) {
        const offset = Math.round(4 * speak * (1 - (x / half) ** 2));
        const col = Math.round(24 + x * 24 / half);
        lip.rows.forEach((row, j) => dot(x, lip.y + j + (lip === upper ? -offset : offset), row[col]));
      }
    }
    return canvas;
  };
})();
return lips_16bit;
},
function(){
const redcell_16bit = (() => {
  // 赤血球　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#ffe3bf", M: "#86132b", E: "#cc192e",
    R: "#ff3f37", P: "#ff8576", s: "#ff9462"
  };

  const disc = { x: -25, y: -18, rows: [
    "............................KKKKKKK................",
    ".....................KKKKKKKKKKKKKKKKKK............",
    ".................KKKKKKKKKKKKREKEEKKKKKKKK.........",
    "................KKKKKKRRERRRRRRRRRREEEKKKKK........",
    "..............KKKKRRRRRRRPRRRRRRRRRRRRREEKKK.......",
    "..........KKKKKKKRPPPRPPPPPPPPPRRRRRRRRRREKKKK.....",
    ".........KKKKKKPPPPPPPRRPPRRPRRPRPRRRRRRRREKKKK....",
    ".........KKRRRRWPPPRRRRRRRRRRRRRPRRRRRRRRRREEKKK...",
    ".......KKKKPWWWWPRRRRRRRRRERRRRRRERRRRRRRRRREEKKK..",
    "......KKKKPPWWWWRRRRRREEEEMEEEMEEEERRRRRRRRRREKKKK.",
    ".....KKKPWWWWWWRRRRRREEMMMMMMMMMMMEERRRRRRRRRREEKK.",
    "....KKKRWWWWWWWRRRREEEMMMMEEMMEEMMMEEERRRRRRRREEKK.",
    "...KKKKPWWWWWRRRRREMMMMEEEEEEEEEEEEEMEERRRRRRREEKKK",
    "...KKRPWWWWWRRRREEMMMMMEEEEEEEEEEEEEEEERRRRRRPPEEKK",
    "..KKKPPWWWWWRRRREMMMEEEEEEEEEEEEEEEEEEERRRRRPPPPMKK",
    "..KKPPPWWWWRRRREMMMMEEEEEEEEEEEEEEREEEERRRRRPPPPMKK",
    ".KKKRPPPWRRRRREEMMEEEEEEEEERRRRRRRRREEERRRRPPPPEMKK",
    ".KKRPPPPRRRRREEMMEEEEEEEEERRRRRRRRRRRERRRRPPPPPPMKK",
    "KKKRPPsRRRRRRREMMEEEEEEERRRRRRRRRRRREERRRRPPPPPEMKK",
    "KKRPPPssRRRRREEMMEEEEERRRRRRRRRRRRRREERRRRPPPPEMMKK",
    "KKKRPPsRRRRRREEMMEEEERRRRRRRRRRPPRREERRRPPPPPPMMKKK",
    "KKRRPPPRRRRRREEEMEMEERRRRRRRPPPREEERRRRPPPPPPPMMKK.",
    "KKRRRPPRRRRRRRREEEEMEMRRRRRPRRREEERRRRRPPPPPEEMMKK.",
    "KKRRRRRPPRRRRRREEEEEEEEREEEREEEERRRRRPPPPPEEEMMKKK.",
    "KKKRRRRPPRRRRRRREEEEEEEEEEEEEEEERRRPPPPPPPEEMMKKK..",
    ".KKRRRRRRPRRRRRRRRREEREEEEEERRRRPPPPPPPEEEEMMMKK...",
    ".KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPPPPEEEEMMMKK...",
    ".KKKMRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPREEEEMMMKKKK...",
    "..KKMERRRRRRRRRRRRRRRRRRRRRRRRRRPPPPEEEEMMMKKKK....",
    "..KKKMRERRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMKK......",
    "...KKKMEEERRRRRRRRRRRRRRRRRRRRRREEEEEMMMMKKKK......",
    "....KKMEEEEERRRRRRRRRRRRRRRRREEEEEEEMMMMKKKK.......",
    "....KKKEEEEEEEREEREERREEEREEEEEEEEEEMMKKKK.........",
    ".....KKKMMEEEEEEEEEEEEEEEEEEEEEEEMMMMKKKK..........",
    "......KKKKMMEEEEEEEEEEEEEEEEEEMMMMKKKKK............",
    ".......KKKKMMMEMEEEEEEMMEEMMMMMMMKKKKK.............",
    ".........KKKKKKKKMMMMMMMMMKMMMKKKKK................",
    "..........KKKKKKKKKKKKMKKKKKKKKKKK.................",
    "................KKKKKKKKKKKKKKK....................",
    ".....................KKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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
    const t = frame % 42;
    const rock = Math.sin(t * Math.PI / 21);
    const scale = 1 - .21 * rock;
    stretch(disc, 0, 0, 1, scale);
    if (rock > 0) {
      const x = Math.round(10 - 17 * rock);
      const y = Math.round((11 - .27 * x) * scale);
      span(x, y, 4, "P");
    }
    return canvas;
  };
})();
return redcell_16bit;
},
function(){
const virus_16bit = (() => {
  // ウイルス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#fffefa", M: "#7a1536", f: "#45215f",
    g: "#7934a6", h: "#9e4ac8", i: "#cb81fd", m: "#8e1250",
    r: "#db286a", p: "#ff7798", u: "#ffe7cc"
  };

  const core = { x: -15, y: -15, rows: [
    "...........KKKKKKKKK...........",
    ".........KKKKKKKKKKKKK.........",
    ".......KKKKKgggggggKKKKK.......",
    "......KKKKgghhhhhggggKKKK......",
    ".....KKKghhhhhhhhhhhiggKKK.....",
    "....KKKhiiiiiihhhhhiiiggKKK....",
    "...KKKhiiiiihhhhhhiiiiiggKKK...",
    "..KKKhiiiihhhhhhhhgiiiggggKKK..",
    "..KKghWWihhhhhhhhhggiggggggKK..",
    ".KKKhiWWiigghhhhhhhggggghggKKK.",
    ".KKghhiiigggghhhhhhhggghhgggKK.",
    ".KKhhhiighhhgghhhhhhhhhhhhggKK.",
    "KKKhhhgghhhfhgghhhhhhhhhhhggKKK",
    "KKfhhhghhhfffhghhhhhhhhhhhhgfKK",
    "KKfhhhghhfffffghhhhhhhhhhhhgfKK",
    "KKfhhhhhhhfffhhhhhhhhhhhhhhgfKK",
    "KKfghhhhhhhfhhhhhhhhggghhhhgfKK",
    "KKfghhhhhhhhhhhhhhhgiggghhhgfKK",
    "KKKgghhhhhhhhhhhhhgiiiggghggKKK",
    ".KKfghhhhhhhhhhhhgiiiiiggggfKK.",
    ".KKfgghhhfffhhhhhggiiigggggfKK.",
    ".KKKfgghffgffhhhhgggigggggfKKK.",
    "..KKffgfhhhgffhhhhgggggggffKK..",
    "..KKKfffgggggfhhhhhgggggffKKK..",
    "...KKKfffgggffhhhhhhgggffKKK...",
    "....KKKfffgffghhhhhggfffKKK....",
    ".....KKKffffgggggggffffKKK.....",
    "......KKKKfffffffffffKKKK......",
    ".......KKKKKKfffffKKKKKK.......",
    ".........KKKKKKKKKKKKK.........",
    "............KKKKKKK............"
  ] };

  const nodule = { x: -3, y: -3, rows: [
    "..ppp..",
    ".uWWpp.",
    "fuWWppf",
    "fuuuppf",
    "ffpppff",
    ".fffff.",
    "..fff.."
  ] };

  const spike = { x: -6, y: -13, rows: [
    "...KKKKKK....",
    "..KKKKKKKKK..",
    ".KKKppprKKKK.",
    "KKKuuupprrKKK",
    "KKpuuuppprrKK",
    "KKrppppprrrKK",
    "KKrrppprrrrKK",
    "KKmrrrrrrrmKK",
    "KKKmmrrrmmKKK",
    ".KKKMmmmMKKK.",
    "..KKMprrMKK..",
    "..KKMpMMMKK..",
    "..KKMpMMMKK..",
    "..KKMMMMMKK..",
    "..KKKMMMKKK..",
    "...KKKKKKK...",
    "....KKKKK...."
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * i / 4;
      const lean = .23 * Math.sin(phase * 2 - 2 * a);
      tilt(spike, 0, 0, a + lean, Math.round(14.4 * Math.sin(a)), -Math.round(14.4 * Math.cos(a)));
    }
    paint(core);
    for (const [x, y] of [[-8, 4], [1, -6], [8, 1], [1, 9]]) {
      paint(nodule, x + Math.round(2 * Math.sin(phase)), y + Math.round(Math.sin(x + phase * 2)));
    }
    return canvas;
  };
})();
return virus_16bit;
},
function(){
const bloodpressure_16bit = (() => {
  // 血圧計　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Q: "#104a64",
    Z: "#008c9a", z: "#9effe4", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const tubing = { x: -10, y: 7, rows: [
    "......................KKK.",
    ".....................KBBBK",
    ".....................KBBBK",
    ".KKK.................KSBBK",
    "KBBBK................KSBBK",
    "KBBBK................KSBBK",
    "KBBBK................KSBBK",
    "KBBSBK...............KSBBK",
    "KBBSBK...............KSBBK",
    ".KBBSK...............KSBBK",
    ".KBBSK...............KSBBK",
    ".KBBSBK.............KSBBBK",
    ".KBBBSK...........KKSBBBBK",
    "..KBBBSK.........KBSBBBBK.",
    "..KBBBSKKKKKKKKKKBSBBBBK..",
    "...KBBBSSSSSSSSSSSBBBBK...",
    "...KBBBBBBBBBBBBBBBBKK....",
    "....KBBBBBBBBBBBBBBK......",
    ".....KKKKKKKKKKKKKK......."
  ] };

  const cuff = { x: -1, y: -20, rows: [
    "........KKKKKKKK.........",
    ".....KKKKKKKKKKKKKKK.....",
    "...KKKKKKAAAAASKKKKKKK...",
    "..KKKKAAAADDDDDAASSKKKK..",
    ".KKKAAADDDDDDDDDDDASSKKK.",
    "KKKAADDDDDDDDDDDDDDDSSKKK",
    "KKSADDDDDDDDDDDDDDDDDSSKK",
    "KKSADDDDDDDBBBBBDDDDDSSKK",
    "KKSSDDDDBBBBBBBBBBBDDSSKK",
    "KKKSSDDBBBBBBBBBBBBBSSKKK",
    "KKKKSSSDBBBBBBBBBBBSSKKKK",
    ".KKKKKSSSSDBBBBBSSSKKBKK.",
    ".KKKBKKKKKSSSSSKKKKKBBKK.",
    "KKKDBSKKKKKKKKKKKKKBBBKKK",
    "KKDDBSSSSBKKKKKBBBDBBBDKK",
    "KKDDBSSSSBBBabbbbbbbaBDKK",
    "KKDDBSSSSBBaddddnnnnnaDKK",
    "KKDDBSSSSBBaccccccccbaDKK",
    "KKDDBSSSSBBaccbbbbbbbaDKK",
    "KKDDBSSSSBBaccbbbbdbbaDKK",
    "KKDDBSSSSBBaccbbbbdbbaDKK",
    "KKDDBSSSSBBaccbbbbdbbaDKK",
    "KKDDBSSSSBBaccbbbbdbbaDKK",
    "KKDDBSSSSBBaccbbbbdbbaDKK",
    "KKDDBSSSSBBabcbbbbbbbaDKK",
    "KKDDBSSSSBBaabbbbbbbaaDKK",
    "KKDDBSSSSBBBaaaaaaaaaBDKK",
    "KKDDBSSSSBBBBBBBBBDBBBDKK",
    "KKDDSSSSSSSSSSSSBBDBBBDKK",
    "KKDDSSSSSSSSSSSSBBDBBBDKK",
    "KKDDBBBBBBBBBBBBBBDDDDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKDDDDDDDDDDDDDKKKK..",
    "...KKKKKKKDDDDDKKKKKKK...",
    ".....KKKKKKKKKKKKKKK.....",
    ".........KKKKKKK........."
  ] };

  const meter = { x: -24, y: -18, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKCCCCCCCCCCCCCCCCCCCAKK....",
    "...KKCWWWWWWWWWWWWWWWWCCAKK....",
    "...KKCWWWWWWWWWWWWWWWWCCAKKK...",
    "..KKKCCCCCCCCCCCCCCCCCCCABKK...",
    "..KKACCDBBBBBBBBBBBBBBDCCAKK...",
    "..KKACDccccccccccccccccDCAKK...",
    "..KKCCDbQQQQQQQQQQQQQQBDCAKK...",
    "..KKCCDbZZZZZZZZZZZZZZBDCAKK...",
    "..KKCCDbZZZZZZZZZZZZZZBDCAKKK..",
    "..KKCCDbZZZZZZZZZZZZZZBDCABKK..",
    "..KKCCDbZZZZZZZZZZZZZZBDCAAKK..",
    ".KKKCCDbZZZZZZZZZZZZZZBDCAAKK..",
    ".KKACCDbZZZZZZZZZZZZZZBDCCAKK..",
    ".KKACCDbZZZZZZZZZZZZZZBDCCAKK..",
    ".KKACCDBQQQQQQQQQQQQQQBDCCAKKK.",
    ".KKACCDDBBBBBBBBBBBBBBDDCCABKK.",
    ".KKACCCDDDDDDDDDDDDDDDDCCCAAKK.",
    ".KKCCCCCCCCCCCCCCCCCCCCCCCAAKK.",
    "KKKCCCCCCCCCCCCCCCCCCCCCCCAAKK.",
    "KKBCCCCCCCCCCCcccccCCCCCCCAAKK.",
    "KKACCCCCWWWCCcddncccCCCCCCCAKKK",
    "KKACCCCSSSSSanddnnccaCCCCCCABKK",
    "KKACCCCSSSSSacnnncccaCCCCCCAAKK",
    "KKACCCCCSSSCaacccccaaCCCCCCAAKK",
    "KKAACCCCCCCCCaaaaaaaCCCCCCAAAKK",
    "KKBACCCCCCCCCCCaaaCCCCCCCCAAAKK",
    "KKBACCCCCCCCCCCCCCCCCCCCCAAABKK",
    "KKBBAAAAAAAAAAAAAAAAAAAAAAABBKK",
    "KKBBAAAAAAAAAAAAAAAAAAAAAABBKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 30, 1, 1);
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
    const pump = pulse(t, 3, 17, 24, 41);
    paint(tubing);
    stretch(cuff, 3, 0, 1 + .14 * pump, 1 + .1 * pump);
    paint(meter);
    const signal = [0, 0, 0, 1, 0, -2, 3, 1, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 14; i++) {
      const offset = (i + Math.round(t * 14 / 11)) % 14;
      const y = -6 - Math.round(signal[offset] * (.6 + .4 * pump));
      const next = -6 - Math.round(signal[(offset + 1) % 14] * (.6 + .4 * pump));
      stroke(-16 + i, y, -16 + i, next, 1, "z");
    }
    if (pump > .85) disk(-8, 5, 2, "n");
    return canvas;
  };
})();
return bloodpressure_16bit;
},
function(){
const xray_16bit = (() => {
  // レントゲン写真　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#497ba9",
    A: "#7baed4", C: "#b4e0fe", W: "#ffffff", Q: "#21486e",
    a: "#152447"
  };

  const film = { x: -20, y: -25, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDSaaaQQQQQQQaaaaaaaaaaaaaQQQQQQQaaaBDKK",
    "KKDSaaQQQQQQQQaaaaaaaaaaaaaQQQQQQQQaaBDKK",
    "KKDSaQQQQQQQQQaaaaaaaaaaaaaQQQQQQQQQaBDKK",
    "KKDSaQQQQQQQQQaaaaaaaaaaaaaQQQQQQQQQaBDKK",
    "KKDSaQQQQQQQQQaaaaaaaaaaaaaQQQQQQQQQaBDKK",
    "KKDSaQQQQQQQQQaaaaaaaaaaaaaQQQQQQQQQaBDKK",
    "KKDSaQQQQQQQaaaaaaaaaaaaaaaaaQQQQQQQaBDKK",
    "KKDaaQQQQQaaaaaaaaaaaaaaaaaaaaaQQQQQaBDKK",
    "KKDaaQQQQaaaaaaaaaaaaaaaaaaaaaaaQQQQaBDKK",
    "KKDaaQQQaaaaaaaaaaaaaaaaaaaaaaaaaQQQaBDKK",
    "KKDaaQQQaaaaaaaaaaaaaaaaaaaaaaaaaQQQaBDKK",
    "KKDaaQQaaaaaaaaaaaaaaaaaaaaaaaaaaaQQaBDKK",
    "KKDaaQQaaaaaaaaaaaaaaaaaaaaaaaaaaaQQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQaBDKK",
    "KKDaaQQaaaaaaaaaaaaaQaaaaaaaaaaaaaQQaBDKK",
    "KKDaaQQaaaaaaaaaaaaaQaaaaaaaaaaaaaQQaBDKK",
    "KKDaaQQQaaaaaaaaaaaQQQaaaaaaaaaaaQQQaBDKK",
    "KKDaaQQQaaaaaaaaaaaQQQaaaaaaaaaaaQQQaBDKK",
    "KKDaaQQQQaaaaaaaaaQQQQQaaaaaaaaaQQQQaBDKK",
    "KKDaaQQQQQaaaaaaaQQQQQQQaaaaaaaQQQQQaBDKK",
    "KKDaaQQQQQQQaaaQQQQQQQQQQQaaaQQQQQQQaBDKK",
    "KKDaaQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQaBDKK",
    "KKDaaQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQaBDKK",
    "KKDaaaQQQQQQQQQQQQQQQQQQQQQQQQQQQQQaaBDKK",
    "KKDaaaaQQQQQQQQQQQQQQQQQQQQQQQQQQQaaaBDKK",
    "KKDBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const skeleton = { x: -15, y: -20, rows: [
    ".............SCCSS.............",
    ".............ACCCA.............",
    ".............AAAAA.............",
    "AAAAWAA......BBBBB......AAWAAAA",
    "AAAAAWWA.....SCCSS.....AWWAAAAA",
    "AAAAAAAWAA...ACCCA...AAWAAAAAAA",
    ".....AAAAAAA.AAAAA.AAAAAAA.....",
    "......AAAAAAAAABAAAAAAAAA......",
    "........AAAAAAACAAAAAAA........",
    ".........AAAAAACAAAAAA.........",
    ".......CASSSSSCCCSSSSSAC.......",
    "......ASS....BCCCB....SSA......",
    ".....AS......SCCCS......SA.....",
    ".....SA.AAAAAACCCAAAAAA.AS.....",
    "......CASSSSSSCCCSSSSSSAC......",
    ".....ASSSAA..BCCCB..AASSSA.....",
    "....AS...SSS.SCCCS.SSS...SA....",
    "....SA.AAAAAAACCCAAAAAAA.AS....",
    ".....CASSSSSSSCCCSSSSSSSAC.....",
    "....ASSSAA...BCCCB...AASSSA....",
    "...AS...SSS..SCCCS..SSS...SA...",
    "...SA.AAAAAAAACCCAAAAAAAA.AS...",
    "....CASSSSSSSSCCCSSSSSSSSAC....",
    "...ASSSAA....BCCCB....AASSSA...",
    "..AS...SSS...SCCCS...SSS...SA..",
    "..SA...AAAAAAACCCAAAAAAA...AS..",
    "...SACASSSSSSSAAASSSSSSSACAS...",
    "....ASSA.....BBBBB.....ASSA....",
    "...AS.SSS....SCCSS....SSS.SA...",
    "...SA...AAAAAACCCAAAAAA...AS...",
    "....SACASSSSSSAAASSSSSSACAS....",
    ".....ASSA....BBBBB....ASSA.....",
    "....AS.SSS...SCCSS...SSS.SA....",
    "....SA.......ACCCA.......AS....",
    ".....SAA.....AAAAA.....AAS.....",
    "......SSAA...BBBBB...AASS......",
    "........SSS..SCCSS..SSS........",
    ".............ACCCA.............",
    ".............AAAAA.............",
    ".............BBBBB.............",
    ".............SCCSS............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(film);
    const scan = 25 - Math.round(t * 1.2);
    skeleton.rows.forEach((row, j) => {
      const y = skeleton.y + j;
      const distance = Math.abs(y - scan);
      for (let i = 0; i < row.length; i++) {
        const color = row[i];
        if (color !== ".") dot(i + skeleton.x, y, distance < 2 ? "W" : distance < 6 ? "C" : color);
      }
    });
    return canvas;
  };
})();
return xray_16bit;
},
function(){
const petridish_16bit = (() => {
  // シャーレ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", J: "#ad531d", O: "#d97a12",
    T: "#f79f2a", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab",
    F: "#fffbd0"
  };

  const dish = { x: -24, y: -19, rows: [
    "..................KKKKKKKKKKKKK..................",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKAAAAAAAAAAAKKKKKKKKK..........",
    "........KKKKKKAAAAABBBBBBBBBBBAAAAAKKKKKK........",
    "......KKKKKAAABBBBBBBBBBBBBBBBBBBBBAAAKKKKK......",
    ".....KKKKAABBBBBBBBCAAAAAAAAACBBBBBBBBAAKKKK.....",
    "....KKKAABBBBBCAAAAAAAAAAAAAAAAAAACBBBBBAAKKK....",
    "...KKKABBBBCAAAAAAAAAAAAAAAAAAAAAAAAACBBBBAKKK...",
    "..KKKABBBCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBBBAKKK..",
    ".KKKABBCAAAAAAAAAAAIIIIIIIIIAAAAAAAAAAAAACBBAKKK.",
    ".KKABBCAAAAAAAIFFFFFFFIIIIIIIIIIIAAAAAAAAACBBAKK.",
    "KKKABCAAAAAFFFFFFFFFFFFFFFIIIIIIIIIIAAAAAAACBAKKK",
    "KKABBAAAAFFFFFFFFFFFFFFFFFFFIIIIIIIIIIAAAAAABBAKK",
    "KKABCAAAIFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIAAAAACBAKK",
    "KKABCAAIFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIGAACCBAKK",
    "KKBAWAIIIFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIGACCABKK",
    "KKKABIIIIFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIGCBAKKK",
    "KKBBAIIIIIIFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIGCABBKK",
    "KKBCBAIIIIIIIIIFFFFFFFIIIIIIIIIIIIIIIIIIIIGABABKK",
    "KKBCWBAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGABCABKK",
    "KKBCWGBAAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIAABCCABKK",
    "KKBCWOGBBAAIIIIIIIIIIIIIIIIIIIIIIIIIIIAABBGCCCBKK",
    "KKBCWOGGGBBAAAIIIIIIIIIIIIIIIIIIIIIAAABBGGGCCCBKK",
    "KKBCWOOGGGGBBBAAAAAIIIIIIIIIIIAAAAABBBGGGGOCCCBKK",
    "KKSCCCJJGGGGGGBBBBBAAAAAAAAAAABBBBBGGGGGGJJCCASKK",
    "KKSCCCJJJJGGGGGGGGGBBBBBBBBBBBGGGGGGGGGJJJJCCASKK",
    "KKSSACCJJJJJGGGGGGGGGGGGGGGGGGGGGGGGGJJJJJCCASSKK",
    "KKBSAACCJJJJJJJGGGGGGGGGGGGGGGGGGGJJJJJJJCCAASBKK",
    "KKKSSAACCCJJJJJJJJJJGGGGGGGGGJJJJJJJJJJCCCAASSKKK",
    ".KKBSSAAACCCJJJJJJJJJJJJJJJJJJJJJJJJJCCCAAASSBKK.",
    ".KKKBSSAAAACCCCJJJJJJJJJJJJJJJJJJJCCCCAAAASSBKKK.",
    "..KKKBSSSAAAAACCCCCCJJJJJJJJJCCCCCCAAAAASSSBKKK..",
    "...KKKBBSSSAAAAAAAAACCCCCCCCCAAAAAAAAASSSBBKKK...",
    "....KKKKBBBSSSAAAAAAAAAAAAAAAAAAAAASSSBBBKKKK....",
    ".....KKKKKKBBBSSSSSSAAAAAAAAASSSSSSBBBKKKKKK.....",
    ".......KKKKKKKBBBBBBSSSSSSSSSBBBBBBKKKKKKK.......",
    "..........KKKKKKKKKKBBBBBBBBBKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKK..................."
  ] };

  const lip = { x: -22, y: -6, rows: [
    "C............................................",
    "C...........................................S",
    "C..........................................CC",
    "SC.........................................CS",
    ".CC.......................................CC.",
    ".SCWWW...................................CCS.",
    "..SWWWWW................................CCS..",
    "...WWWWWWW............................CCCS...",
    "...WWWWWWWWWW.......................CCCS.....",
    ".....WWWWWWWWWWWW................CCCCSSCC....",
    ".......WWWWWWWWWWWW..........CCCCCSSS..CC....",
    ".......WW.WWWWWWWWWCCCCCCCCCCSSSSS.....CC....",
    ".......WW.C....WWWWSSSSSSSSSS..........CC....",
    ".......WW.C............................CC....",
    ".......WW.C............................CC....",
    ".......WW.C..................................",
    ".......WW.C..................................",
    "..........C.................................."
  ] };

  const spot = { x: -5, y: -3, rows: [
    "..YYYYYT...",
    "YYYWWFYYYT.",
    "YYFWWFFYYT.",
    "YYYFFFYYYTO",
    ".OYYYYYTOO.",
    ".OOOOOOOOO.",
    "....OOO...."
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
    const t = frame % 54;
    paint(dish);
    for (const [x, y, delay, size] of [[-5, -3, 0, .88], [9, -5, 6, .7], [6, 2, 12, .8], [-11, 2, 16, .56], [-1, -8, 20, .44], [14, 0, 9, .41]]) {
      const radius = .13 + size * .32 + size * .74 * pulse(t, delay, delay + 13, 37, 53);
      stretch(spot, 0, 0, radius, radius, x, y);
    }
    paint(lip);
    return canvas;
  };
})();
return petridish_16bit;
},
function(){
const spiritlamp_16bit = (() => {
  // アルコールランプ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", J: "#af5126",
    T: "#f6a454", I: "#ffe1a0", F: "#fff4d0", Q: "#104a64",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const bowl = { x: -19, y: -16, rows: [
    ".................KKKKK.................",
    "................KKKKKKK................",
    "................KKDDDKK................",
    "................KKDDDKK................",
    "..............KKKKDDDKKKK..............",
    ".............KKKKKDDDKKKKK.............",
    "............KKKTTTDDDTTTKKK............",
    "...........KKKTFFFFFWWWWTKKK...........",
    "..........KKKJIIIIIIIIIITJKKK..........",
    ".........KKKKJTIIIIIIIITTJKKKK.........",
    "........KKKDBBJTTTTTTTTTJBBDKKK........",
    "......KKKKDWWWWJJJJJJJJJCCCCDKKKK......",
    ".....KKKKSDBAAAAAAAAAAAAAABBDSKKKK.....",
    "....KKKSSCDDBBBBBBBBBBBBBBBDDSSSKKK....",
    "...KKKSSCCCDDDDDDDDDDDDDDDDDCSSSSKKK...",
    "..KKKSSCCCCCCCCCCAAAAAACCCCCCCSSSSKKK..",
    ".KKKSSCCCCCCCCCCCAAAAAACCCCCCCCSSSSKKK.",
    ".KKSSCCCCWWCCCCCCAAAAAACCCCCCCCCSSSSKK.",
    ".KKSCCCCWWWCCCCCdddddddCCCCCCCCCCSSSKK.",
    "KKKSCCCWWWCCddnnnnnnnnnddddCCCCCCSSSKKK",
    "KKSSCCWWWnnnnnnnnnnnnnnnnnnnndCCCSSSSKK",
    "KKSCCWWWnnnnnnnnnnnnnnnnnnnnnnnddCSSSKK",
    "KKSCCWWWnnnnnnnnnnnnnnnnnnnnnnnnddASSKK",
    "KKBCdWWWnnnnnnnnnnnnnnnnnnnnnnnddddABKK",
    "KKBACWWWnnnnnnnnnnnnnnnnnnnnndddddAABKK",
    "KKBAdWWWddddddnnnnnnnnnddddddddddcdABKK",
    "KKBAcWWWcdddddddddddddddddddddccccdABKK",
    "KKBAcccccCCccccdddddddddcccccccbccdABKK",
    "KKBAcccccCCccccccccccccccccccccWWcAABKK",
    "KKBAAccccCCccccccccccccccccccWWWWcAABKK",
    "KKKBAAccccccccccccccccccccccWWWWbAABKKK",
    ".KKKBAAcccccccccccccccccccccWWbbAABKKK.",
    "..KKKBAAbbcccccccccccccccbbCCbbAABKKK..",
    "...KKKBAAbbbbbcccccccbbbbbbbbbAABKKK...",
    "....KKKBAAAAbbbbbbbbbbbbbbbAAAABKKK....",
    ".....KKKBAAAAAAAbbbbbbbAAAAAAABKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const flame = { x: -7, y: -18, rows: [
    ".....KKK.......",
    "....KKKKK......",
    "....KKQKKK.....",
    "....KKQQKKK....",
    "...KKKcQQKK....",
    "...KKQccQKKK...",
    "..KKKccccQKKK..",
    "..KKQcdccQQKK..",
    ".KKKccddccQKKK.",
    ".KKQcddddccQKK.",
    "KKKQcdddddcQKKK",
    "KKQcddddddcQQKK",
    "KKQcdddddddcQKK",
    "KKcddddddddcQKK",
    "KKcddddddddcQKK",
    "KKQcddddddcQQKK",
    "KKKQcdddddcQKKK",
    ".KKKQddddcQKKK.",
    "..KKKKddQQKKK..",
    "...KKKKKKKKK...",
    ".....KKKKKK...."
  ] };

  const inner = { x: -3, y: -9, rows: [
    "..n...",
    "..nn..",
    ".nnn..",
    ".nWnn.",
    "nnWWn.",
    "nnWWnn",
    ".nWWWn",
    ".nWWWn",
    ".nnnn."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 37, 1, 1);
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
    const t = frame % 36;
    const sway = Math.sin(t * Math.PI / 9);
    const heat = Math.sin(t * Math.PI / 6);
    paint(bowl);
    bend(flame, (_, y) => sway * y / 7, -12);
    stretch(inner, 0, 0, 1, 1 + .24 * heat, -Math.round(sway), -12);
    span(-10 + Math.round(sway), 0, 3 + Math.round(heat), "W");
    span(-11 + Math.round(sway), 1, 3, "W");
    return canvas;
  };
})();
return spiritlamp_16bit;
}
]);
