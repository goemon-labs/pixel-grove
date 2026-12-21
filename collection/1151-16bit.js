window.pixelBatch("1151-16bit",[
function(){
const flame_16bit = (() => {
  // 炎　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#331330", W: "#fffdfa", M: "#8b152c", E: "#d11425",
    R: "#ff3921", T: "#ff8a01", G: "#ffb800", Y: "#ffea20",
    F: "#fff590", o: "#ff6711"
  };

  const ember = { x: -2, y: -2, rows: [
    "..............................KKK................",
    "............................KKKKKK...............",
    "..........................KKKKKMKK...............",
    "........................KKKKKMEMKK...............",
    "......................KKKKKMEEEKKK...............",
    ".....................KKKKMMEEEMKK................",
    "....................KKKMMMEEEEMKK................",
    "...................KKKMMEEEEEMMKK................",
    "...................KKMMEEEREEMKKK................",
    "..................KKKMEEERREMMKK.................",
    ".................KKKMEEERRREMMKK.................",
    "................KKKMMEERRRREMMKKK......KKK.......",
    "................KKMMEERRRRREMMMKK.....KKKKK......",
    "................KKMEERRRRREEEMMKK.....KKMKKK.....",
    "................KKMEERRRRREEEMMKKK....KKMMKK.....",
    "........KKK....KKKMEERRRRREEEMMMKKK...KKMMKKK....",
    ".......KKKKKK..KKMMEERRRRREEEMMMMKKK.KKKMMMKK....",
    ".......KKMKKKK.KKMEEERRRooooEEMMMMKK.KKMMEMKKK...",
    ".......KKMEMKKKKKMEEERRRooooEEEMMMKKKKKMMEEMKK...",
    ".......KKMEMMKKKKMEERRRooooooEEEEMMKKKKMMEEMKKK..",
    "......KKKMEEMKKKKMEERRRooooooEEEEEMMKKKMEEEEMKK..",
    "......KKMEEEMMKKMEERRRooooooooEEEEEMKKMMEREEMKK..",
    "......KKMEEREMKKMEERRRooooooooREEEEMKMMEEREEMKK..",
    ".....KKKEEEREMKMEERRRoooTooooooREEEMKMMERREEMKK..",
    "....KKKMEERREMMMEERRRooTTTTooooREEEMMMEERREEMKK..",
    "...KKKMEEERREMMEERRRooTTTTTTToooEEEMMEERRREMKKK..",
    "..KKKMEEERRREEEERRRoooTTTTTTToooREEMEEERREEMKK...",
    "..KKMEEERRRREEERRooooTTTTTTTTToooEEMEERRREEMKK...",
    ".KKKMEEERRRREERRooooTTTTTTTTTToooEEEERRRREEMKKK..",
    ".KKMEEERRRRRERRoooooTTTTTTTTTTTooEEERRoRREEEMKK..",
    ".KKMEERRRRRRRRRooooTTTTTTTTTTTTooRERRooRRREEMKKK.",
    "KKKMEERRRoRRRRoooooTTTTTTTTTTTTooRRRooooRREEEMKK.",
    "KKMMERRRRooRRRooooTTTTTTTTTTTTTToRooooooRRREEMKKK",
    "KKMEERRRooToRRooooTTTTTTTTTTTTTTooooooooRRREEEMKK",
    "KKMEERRRooTTTRoooTTTTTTTTTTTTTTToooooooooRRREEMKK",
    "KKMEERRRoooTTToooTTTTTTTTTTTTTTTTooooooooRRREEMKK",
    "KKKEEERooooTTTTTTTTTTTTTTTTTTTTTToooTooooRRREEMKK",
    ".KKMEERooooTTTTTTTTTTTTTTTTTTTTTTTTTTooooRREEMKKK",
    ".KKMEERoooooTTTTTTTTTTTTTTTTTTTTTTTTTooooRREEMKK.",
    ".KKMMERRooooTTTTTTTTTTTTTTTTTTTTTTTTToooRRREEMKK.",
    ".KKKMERRooooTTTTTTTTTTTTTTTTTTTTTTTTooooRREEEMKK.",
    "..KKMMERRooooTTTTTTTTTTTTTTTTTTTTTTTooooRREEMKKK.",
    "..KKKMEERooooTTTTTTTTTTTTTTTTTTTTTTToooRREEEMKK..",
    "...KKKMEERooooTTTTTTTTTTTTTTTTTTTTTTooRRREEMKKK..",
    "....KKMMEERooooTTTTTTTTTTTTTTTTTTTToooRREEMKKK...",
    "....KKKMMEERooooTTTTTTTTTTTTTTTTTToooRREEMMKK....",
    ".....KKKMMMERooooTTTTTTTTTTTTTTTToooREEEMMKKK....",
    "......KKKKMMEEooooTTTTTTTTTTTTTToooREEEMMKKK.....",
    ".......KKKKMMEEEooooooTTTTTTTooooRREEMMKKKK......",
    ".........KKKMMMEEERRoooooooooooRREEMMMKKKK.......",
    "..........KKKKMMMEEEERRRooooRRREEMMMKKKK.........",
    "...........KKKKKMMMEEEERRRREEMMMMMKKKKK..........",
    ".............KKKKKKMMEEEEMMMMMMKKKKKK............",
    "...............KKKKKKKMMMMKKKKKKKKK..............",
    "..................KKKKKKKKKKKKKK.................",
    ".....................KKKKKK......................"
  ] };

  const gold = { x: 9, y: 12, rows: [
    "..............G.............",
    "..............G.............",
    ".............GG.............",
    ".............GGG............",
    ".............GGG............",
    ".............GGG............",
    "............GGGG............",
    "............GGGG............",
    "...........GGYGG............",
    "...........GYYGGG...........",
    "..........GGYYGGG...........",
    ".........GGYYYGGG...........",
    ".........GYYYYGGGG..........",
    "........GGYYYYGGGGG.........",
    "........GYYYYYYGGGGG........",
    "........GYYYYYYYGGGGG.......",
    "........GYYYYYYYYGGGG.......",
    "G......GGYYYYYYYYYGGG.......",
    "GG.....GGYYYYYYYYYYGG.......",
    "GGG....GGYYYYYYYYYYYGG....G.",
    "GGGG.GGGGYYYYYYYYYYYGG...GG.",
    "GGGGGGGGYYYYYYYYYYYYGG.GGGG.",
    "GGYGGGGGYYYYYYYYYYYYGGGGGGGG",
    "GGYYGGGYYYYYYYYYYYYYYGGGGYGG",
    "GGYYYYGYYYYYYYYYYYYYYGGGYYGG",
    "GGYYYYYYYYYYYYYYYYYYYGYYYGGG",
    ".GYYYYYYYYYYYYYYYYYYYYYYYGGG",
    ".GYYYYYYYYYYYYYYYYYYYYYYYGG.",
    "..GYYYYYYYYYYYYYYYYYYYYYGGG.",
    "..GYYYYYYYYYYYYYYYYYYYYYGG..",
    "...GYYYYYYYYYYYYYYYYYYYGGG..",
    "....GYYYYYYYYYYYYYYYYYGGG...",
    ".....YYYYYYYYYYYYYYYYGGG....",
    "......YYYYYYYYYYYYYYGGG.....",
    ".......GYYYYYYYYYYYGG.......",
    "........GGYYYYYGGGGG........",
    "..........GGGGGGGG..........",
    "............GGG............."
  ] };

  const core = { x: 15, y: 25, rows: [
    "........F......",
    "........F......",
    "........FF.....",
    "........FF.....",
    ".......FFF.....",
    ".......FFF.....",
    ".......FFFF....",
    "......FFWFF....",
    ".....FFFWFF....",
    "....FFFWWFFF...",
    "...FFFFWWWFF...",
    "...FFFFWWWFFF..",
    "..FFFFWWWWFFFF.",
    "..FFFFWWWWFFFF.",
    ".FFFFWWWWWWWFFF",
    ".FFFFWWWWWWWWFF",
    "FFFFWWWWWWWWWFF",
    "FFFWWWWWWWWWWF.",
    ".FFWWWWWWWWWFF.",
    "..FFWWWWWWWWFF.",
    "..FFWWWWWWWFF..",
    "...FFFWWWFF....",
    "......FFF......"
  ] };

  const tongue = { x: 7, y: 2, rows: [
    ".KKK.................",
    "KKKKKK...............",
    "KKMKKKKK.............",
    "KKMMMKKKKK...........",
    "KKKMMMMKKKK..........",
    ".KKMEMMMMKKK.........",
    ".KKKEEEMMMKKK........",
    "..KKMEEEEMMKKK.......",
    "..KKMEEREEMMKK.......",
    "..KKKMERREEMKKKK.....",
    "...KKMEERREEMKKKKK...",
    "...KKKMERRREEMMKKKK..",
    "....KKMERRRREEMMMKKK.",
    "....KKMEERRRREEMMMKK.",
    "....KKKMERRRRREEMMKK.",
    ".....KKMEERRRRREMMKK.",
    ".....KKKMERRRRREMMKKK",
    "......KKMERRRRRRMMMKK",
    "......KKMMERRRRRMMMKK",
    "......KKKMERRRRRMMMKK",
    ".......KKMMMMMMMMMMKK",
    ".......KKKKKKKKKKKKKK",
    "........KKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const flicker = Math.sin(phase * 3);
    const split = pulse(t, 4, 11, 14, 26);
    if (split) stretch(tongue, 17, 22, .79 + .26 * split, split, Math.round(2 * split), -2);
    bend(ember, (j, row) => Math.max(0, 43 - row) * (.054 * Math.sin(phase * 2 + row * .19) + .105 * split));

    stretch(gold, 22, 48, 1, .94 + .1 * Math.sin(phase * 2), Math.round(flicker));
    stretch(core, 22, 46, 1 + .09 * flicker, .95 + .14 * flicker);
    return canvas;
  };
})();
return flame_16bit;
},
function(){
const icecube_16bit = (() => {
  // 氷　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171c3b", C: "#d6fdff", W: "#fffefd", a: "#19347f",
    b: "#195ac8", c: "#208df6", d: "#66caff", n: "#a4f3ff"
  };

  const cube = { x: -2, y: -2, rows: [
    "......................KKKKKKKKK........................",
    "....................KKKKKKKKKKKKK......................",
    "..................KKKKKaaaaaaaKKKKK....................",
    "................KKKKKaaabbbbbbaaKKKKKK.................",
    "..............KKKKKaaanWWCCCCCCbaaKKKKKK...............",
    "............KKKKKaaanWWWWCCCCCCCCbaaaKKKKK.............",
    "..........KKKKKaaanWWWWWCCCCCCCCCCCbbaaKKKKKK..........",
    "........KKKKKaaanWWWWWCCCdddddddCCCCCbbaaKKKKKK........",
    "......KKKKKaaanWWWWWCCCdddnnnnddddCCCCCbbaaaKKKKK......",
    "....KKKKKaaanWWWWWCCCdddnnnnnnnnnnddCCCCCCbbaaKKKKK....",
    "..KKKKKaaanWWWWWCCCWWWdnnnnnnnnnnnnnddCCCCCCbbaaKKKK...",
    ".KKKKaaanWWWWWCCCWWWWWnnnnnnnnnnnnnnnnddCCCCCCbbaaKKK..",
    ".KKaaanWWWWWCCCWWWWWnnnnnnnnnnnnnnnnnnnnddCCCCCCbbaKKK.",
    "KKKabWWWWWCCCCdWWWnnnnnnnnnnnnnnnnnnnnnnnnddCCCCCCbaKK.",
    "KKabbWWWCCCCCddddddnnnnnnnnnnnnnnnnnnnnnnnnddCCCCCCaKKK",
    "KKabdnnCCCCCCCCddddddnnnnnnnnnnnnnnnnnnnnddCCCCCCCCbaKK",
    "KKabdnnnWWWCCCCCCddddddnnnnnnnnnnnnnnndddCCCCCCCCnnbaKK",
    "KKabdnnnWWWWWCCCCCCdddddnnnnnnnnnnnndddCCCCCCCCnnccbaKK",
    "KKabdCCnnnWWWWWWCCCCCdddddnnnnnnnddddCCCCWCCnnnccccbaKK",
    "KKabdCCCCWWnWWWWWWWCCCCdddddnnddddCCCCCWWCnnncddcCcbaKK",
    "KKabdCCCCWWnnnnWWWWWWCCCCdddddddCCCCCWWnnnncddddcCcbaKK",
    "KKabdCCCCWWCCnnnnnWWWWWCCCCdddCCCCCWWnnnncdddnddcCcbaKK",
    "KKabdCCCCWWCCCnnnnnnWWWCCCCCCCCCCWWnnnccdddnnnddcCcbaKK",
    "KKabdCCCCWWCCCnnnnnnnnnnCCCCCCCWWnnncddddnnnndddcCcbaKK",
    "KKabdCCCCWWCCCnnnnnnnnnnnWWCCnnnnncddddnnnnnddddcCcbaKK",
    "KKabdCCdCWWCCCCWWnnnnnnnnWWnnnnncddddnnnnnndddddcCcbaKK",
    "KKabdCCddWWCCCCWWnnnnnnnnWWnnncddddnnnnnnnddddddcCcbaKK",
    "KKabdnCddWWCCCCnnnnWnnnnnWWCcccddnnnnnnnndddddddcccbaKK",
    "KKabdnCddWWdCCCCnnWWWnnnnWWWcccddnnnnnnnddddddddcccbaKK",
    "KKabdnCddddddCCCnWWWWWnnnCWWcccddnnnnnnnddddddddcccbaKK",
    "KKabdnCddddddCCCnWWWcWnnnCWWcccddnnnnnndddWWddddcccbaKK",
    "KKabdnCdddWWddCCnWWcccnnnCWWcccddnnnnnddddWWddddcccbaKK",
    "KKabdnCdddWWddCCCnWWcnnnnCWWcccddnnnnddddddddddccccbaKK",
    "KKabdnCdddWWdddCCnnWnnnnnCWWcccddnnnddCddddddddccccbaKK",
    "KKabdnCddddddddCCnnnnnnnnCCCcccddnnddCCcddddddcccccbaKK",
    "KKabdnCdddddddddCCnnnnnnnCCCcccddnddCCcccddddccccccbaKK",
    "KKabdnnCCdddddddCCnnnnnnnCCCcccddddddCCcdddddccccccbaKK",
    "KKabddnnCCCCdddddCCnnnnnnCCCCccdddddddCdddddcccccccbaKK",
    "KKabcddnCCCCCCCddCCnnnnnnCCCCccddddddddddddcccCccccbaKK",
    "KKabbcddnCCCCCCCCCCCnnnnnCCCCccddddddddddcccCCccccbaaKK",
    "KKaabccdddnCCCCCCCCCCnnnnCCCCccddddddddcccCCcccccbaaKKK",
    "KKKabbcccdddnCCCCCCCCCnnnCCCCccdddddddccCCccccccbaaKKK.",
    ".KKKabbbcccdddnCCCCCCCnnnCCCCccdddddccCCcccccccbaaKKK..",
    "..KKKaabbbccccddnCCCCCCnnCCCCccdddccCCcccccccbbaaKKK...",
    "...KKKKaabbbcccccdnCCCCCnCCCCccdccCCcccccccbbaaKKKK....",
    "....KKKKKaabbbcccccdnCCCnnCCCccccCcccccccbbaaKKKKK.....",
    "......KKKKKaabbbccccccnCCnnnCccccccccccbbaaKKKKK.......",
    "........KKKKKaabbbbcccccnnnnddcccccccbbbaKKKKK.........",
    "..........KKKKKaaabbbcccccnndccccccbbbaaKKKK...........",
    "............KKKKKKaabbbccccccccccbbbaaKKKK.............",
    "..............KKKKKKaabbbccccccbbbaaKKKKK..............",
    ".................KKKKKaabbbccbbbaaKKKKK................",
    "...................KKKKKaaaaaaaaKKKKK..................",
    ".....................KKKKKKKKKKKKKK....................",
    ".......................KKKKKKKKKK......................"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(cube);
    const travel = pulse(t, 0, 24, 27, 46);
    if (t > 1 && t < 30) {
      const x = Math.round(9 + travel * 16);
      const y = Math.round(10 + travel * 12);
      span(x - 2, y, 6, "W");
      span(x - 1, y - 1, 6, "W");
    }
    const glint = pulse(t, 20, 26, 27, 35);
    if (glint) {
      disk(25, 22, Math.round(glint * 2), "W");
      shine(25, 22, Math.round(6 * glint));
    }
    if (t > 27 && t < 40) span(24, 24 + (t - 27) * 2, 2, "W");
    return canvas;
  };
})();
return icecube_16bit;
},
function(){
const feather_16bit = (() => {
  // 羽根　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#52527c", S: "#7488bc", A: "#aec6f0",
    C: "#deedff", W: "#fffef5"
  };

  const quill = { x: -1, y: -2, rows: [
    "...............................................KKKKKKK.",
    "........................................KKKKKKKKKKKKKKK",
    "......................................KKKKKKKKKKBBBBBKK",
    "...................................KKKKKKBBBBBBBSSAABKK",
    ".................................KKKKKKBBBBSSSAACCCABKK",
    "...............................KKKKKBBBBSSWWWWWWWCASKKK",
    ".............................KKKKKBBBSSAWWWWWWWWCCABKK.",
    "............................KKKKBBBAAWWWWWWWWWCCSAABKK.",
    "..........................KKKKBBBAAWWWWWWWWWWCCSAASBKK.",
    ".........................KKKKBBBAWWWWWWWWWWCCCSCAASBKK.",
    "........................KKKBBBAAWWWWWWWWWWCCSWWWAASKKK.",
    "........................KKBBBAWWWWWWWWWWCCCSWWWSAABKK..",
    ".......................KKKBSAWWWWWWWWWCCCCSWWWSSASBKK..",
    ".......................KKBAAWWWWWWWWWCCCCSWWWSSAASBKK..",
    "...................KKK.KKAWWWWWWWWWCCCCCSWWWSSWAASBKK..",
    "..................KKKKKKKWWWWWWWWWCCCCSSWWWSSWWASBKKK..",
    "..................KKBKKKKWWWWWCWWCCCCSWWWWSSWWWASBKK...",
    ".................KKKBKKKKWWWWWCWCCCCSWWWWSSWWWASSBKK...",
    ".................KKBBKKKAWWWWCCCCCCSWWWSSSWWWWASBKKK...",
    "................KKKBAKKKAWWWWCCCCCCWWWSSSWWWWASSBKK....",
    "................KKBBAKKKCWWWCCCCSCWWWSSWWWWWASSBKKK....",
    "...............KKKBAWKKKWWWWCCCSCWWWSSWWWWWAASSBKK.....",
    "...............KKBBAWAKKWWWCCCSCWWWSSWWWWAAASSBKKK.....",
    "..............KKKBAWWAKWWWWCCSCWWWSSWWWWAAASSSKKK......",
    "..............KKBBAWWWKWWWCCSCWWWSSWWWAAASSSKKKK.......",
    "..............KKBAWWWWKWWWCCCWWWSSWWAAASSKKKKKK........",
    ".............KKKBAWWWWWWWCCCWWWSSAAAASSKKKKKK..........",
    ".............KKBAWWWWWWWWCCWWWSSAAASKKKKKK.............",
    ".............KKBAWWWWWWWCCWWWSSAAAKKKKKKK..............",
    ".............KKBAWWWWWWCCWWWSSAAKKKKKKKKKK.............",
    "...........KKKKBAWWWWWCCWWWSSAKKKKKKKKKBKK.............",
    "..........KKKKKBAWWWWCCWWWSSAAAAAAAAABBKKK.............",
    "..........KKBKKKSWWWCCWWWSSAACCCCAAABBKKK..............",
    "..........KKBBKKSWWCCWWWSSCCCCCAAASBBKKK...............",
    "..........KKBBBKSWCCWWWSSCCCCAAASSBBKKK................",
    "..........KKBBBBSSCWWWSSCCCAAASSBBKKKK.................",
    "..........KKBBBBSCWWWSSSCAAASSBKKKKKK..................",
    "..........KKBBBSCWWWSSSAASSSKKKKKKK....................",
    "..........KKBBSCWWWSSSSSSKKKKKKK.......................",
    ".........KKKBSCWWWSSSAAKKKKKK..........................",
    "........KKKBBCCWWSSSASSSKKKK...........................",
    "........KKBBCCWWWSSSSSSSBBKK...........................",
    ".......KKKBCCWWWSSBBBBBBBKKK...........................",
    "......KKKBSCWWWSSKKKKKKKKKK............................",
    ".....KKKBSCWWWSSKKKKKKKKKK.............................",
    "....KKKBSCWWWSSKKK.....................................",
    "...KKKBSCWWWSSKKK......................................",
    "...KKBSCWWWSKKKK.......................................",
    "..KKKBCCWWSKKKK........................................",
    ".KKKBSCWWWKKK..........................................",
    "KKKBSCWWWKKK...........................................",
    "KKBSCWWWKKK............................................",
    "KKSCWWWKKK.............................................",
    "KKBBWWKKK..............................................",
    "KKBBKKKK...............................................",
    "KKKKKKK................................................",
    ".KKKK.................................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = Math.sin(t * Math.PI / 30);
    bend(quill, (j, y) => (50 - y) * .05 * a + Math.max(0, 23 - y) * .09 * Math.sin(t * Math.PI / 15 + y * .09));
    return canvas;
  };
})();
return feather_16bit;
},
function(){
const bone_16bit = (() => {
  // 骨　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192a", B: "#825d57", S: "#bd9280", C: "#eed6b8",
    W: "#fff8e0", I: "#ffefd6", F: "#ffffff"
  };

  const bone = { x: -2, y: -2, rows: [
    "..................................KKKKKKK................",
    "................................KKKKKKKKKKK..............",
    "..............................KKKKKSCCCSKKKKK............",
    ".............................KKKKCCWWWCCCCKKKK...........",
    "............................KKKSWWWWWWWWWCCSKKK..........",
    "...........................KKKSWWFFFFFFWWWCCSKKK.........",
    "...........................KKSWWWFFFFFFWWWWCCSKK.........",
    "...........................KKSWWWFFFFFFWWWWCCSKKK........",
    "..........................KKKWWWWWWWWWWWWWWWCSSKKKKK.....",
    "..........................KKSWWWWWWWWWWWWWWWWSSSKKKKK....",
    "..........................KKSWWWWWWWWWWWWWWWSSSSWWSKKK...",
    "..........................KKSCWWWWWWWWWWWWWWSSSSWWWSKKK..",
    "..........................KKBSWWWWWWWWWWWWWWSSSWWWWWSKK..",
    "..........................KKBSCWWWWWWWWWWWWSSSWWWWWWCKKK.",
    "..........................KKKSCCWWWWWWWWWWWSWWWWWWWWCSKK.",
    "...........................KKBSCWWCWWWWWWWWWWWWWWWWWWSKKK",
    "...........................KKKBWWWWCCCWWWWWWWWWWWWWWWCSKK",
    "...........................KKKWWWWWICCWWWWWWWWWWWWWWWCSKK",
    "..........................KKKWWWWIIWCCCWWWWWWWWWWWWWCCSKK",
    ".........................KKKWWWIIIWWCCCWWWWWWWWWWWWWCSSKK",
    "........................KKKWWWIIIWWCCCCWWWWWWWWWWWWWCSSKK",
    "......................KKKKWWWIIIIWCCCCCCWWWWWWWWWWWCCSBKK",
    ".....................KKKKWWWIIIIWCCCCCCCCWWWWWWWWWCCSSKKK",
    "....................KKKSWWWIIIIWCCCCCCSSCCCCWWWCCCCSSBKK.",
    "...................KKKSWWWIIIIWCCCCCCSSSSCCCCCCCCCSSSKKK.",
    "..................KKKSWWWIIIIWCCCCCCSSSKBSSSCCCSSSSSBKK..",
    "................KKKKSWWWIIIIWCCCCCCSSSKKKBSSSSSSSSSBKKK..",
    "........KKKKKKKKKKKSWWWWIIIWCCCCCCSSSKKKKKBBBSSSBBBKKK...",
    "....KKKKKKKKKKKKKSSWWWWIIWWWCCCCCSSSKKK.KKKKKBBBKKKKK....",
    "...KKKKKKCCCCCKKSSWWWWIIWWWCCCCCSSSKKK...KKKKKKKKKKK.....",
    "...KKBBCCWWWCCCCSWWWWIIWWWCCCCCSSSKKK.......KKKKK........",
    "..KKKSWWWWWWWWWCWWWWIIWWWCCCCCSSSKKK.....................",
    ".KKKSWWWWWWWWWWWWWWIIWWWCCCCCSSSKKK......................",
    ".KKSWWWWWWWWWWWWWWIWWWWCCCCCSSSKKK.......................",
    ".KKSWFFFFWWWWWWWWIWWWWCCCCCSSSKKK........................",
    "KKKWWFFFFWWWWWWWWWWWWCCCCCSSSKKK.........................",
    "KKSWWFFFFWWWWWWWWWCWCCCCCSSSKKK..........................",
    "KKSWWFFFFWWWWWWWWWWWWCCCSSSKKK...........................",
    "KKSSWWWWWWWWWWWWWWWWWWWWCSKKK............................",
    "KKBSWWWWWWWWWWSWWWWWWWWWWCSKKK...........................",
    "KKBSSWWWWWWWSSSWWWWWWWWWWWCSKKK..........................",
    "KKKSSSWWWWSSSSWWWWWWWWWWWWCSSKK..........................",
    ".KKBSSSCCWSSSSWWWWWWWWWWWWWSSKK..........................",
    ".KKKBSSSSCSSSWWWWWWWWWWWWWWCSKKK.........................",
    "..KKBBBSSSSSWWWWWWWWWWWWWWWCSSKK.........................",
    "..KKKBBBBSSCCWWWWWWWWWWWWWCCSSKK.........................",
    "...KKKKBBBBSCWWWWWWWWWWWWWCSSSKK.........................",
    "....KKKKKBBBCCWWWWWWWWWWWCCSSBKK.........................",
    "......KKKKKKCCCWWWWWWWWWCCCSSKKK.........................",
    "........KKKKSCCCCCWWWCCCCCSSSKK..........................",
    "..........KKBSCCCCCCCCCCCSSSBKK..........................",
    "..........KKKBSCCCCCCCCCSSSBKKK..........................",
    "...........KKKBBSSCCCSSSSBBKKK...........................",
    "............KKKKBBSSSSSBBKKKK............................",
    ".............KKKKKBBBBBKKKKK.............................",
    "...............KKKKKKKKKKK...............................",
    ".................KKKKKKK................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = Math.max(0, 1 - ((t - 12) / 10) ** 2);
    const settle = Math.sin((t - 18) * Math.PI / 8) * pulse(t, 12, 19, 20, 32);
    bone.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = bone.x + i;
        const y = bone.y + j - Math.round(4 * lift + settle * x * .08);
        dot(x, y, row[i]);
      }
    });
    return canvas;
  };
})();
return bone_16bit;
},
function(){
const ironore_16bit = (() => {
  // 鉄鉱石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#382637", B: "#514e66", S: "#787d95",
    A: "#abb7cd", C: "#d4e7f0", W: "#fffdf6", H: "#5e3532",
    J: "#8e5140", k: "#57404a"
  };

  const lump = { x: -1, y: -1, rows: [
    ".............................KKKK.......................",
    "........................KKKKKKKKKK......................",
    ".......................KKKAAAAAAAKK.....................",
    "...................KKKKKAAAAACAAAAKKK...................",
    ".................KKKKKKAAAACCAAAAAAKKK..................",
    "................KKKKKKAAACCCAAAAAAAAKKKKKKKK............",
    "...............KKKKKAAACCCCCAAAAAAAAABKKKKKKK...........",
    "...............KKKKAACCCCCCAAAAAAAAADDBKDDDDKK..........",
    "..............KKKDKSCCCCCCAAAAAAAADDDBKKkDDDDK..........",
    "..............KKDDKSSCCCCSSSAAADDDDDDBKkkkDDDKK.........",
    ".............KKKDDKSSSCCCSSSSDDDDDDDBKKkkkkDDDKK........",
    ".............KKDDkKBSSSCCCSSSDDDDDDDBKkkkkkkDDDKK.......",
    "...........KKKDDkkKBSSSSCCCSDDDDDDDBKKkkkkkKKDDKK.......",
    ".........KKKKDDkkkKBSSSSSCCCDDDDDDDKKkkkKKKAAKDDKK......",
    ".......KKKKDDDkkkSKKBSSSSSCCDDDDDDSKKKKKAAAAAAKDDKK.....",
    ".....KKKKDDDkkkSACCKKBSSSSSDDDDDDSKKKAACCAAAAAAAKKK.....",
    "....KKKDDDkkkkACCCCCKKBSSSSDDDDSKKACCCCCAAAAAAAAAKKK....",
    "....KDDDkkkkACCCCCCAAKKKBSDDDSBKACCCCCCAAAAAAAAADDKK....",
    "...KKDkkkkACCCCCCCAAAAKKKBDSBKKKSSACCCAAAAAAAADDDDKK....",
    "...KKDkkkACCCCCCAAAAAAAAKKBKKKKBSSSSSAAAAAADDDDDDKKK....",
    "...KDkkkkSACCCCAAAAAAAASSKKKKkkBSSSSSSSSADDDDDDDDKK.....",
    "..KKDkkkkBSAACAAAAASSSSSBBKkkkKSSSSSSSSSBDDDDDDDBKK.....",
    "..KKDkkkkBSSSAASSSSSSSSSBBBBkkBSSSSSSSSBDDDDDDDDBKK.....",
    "..KKkkkkBBBSSSSSSSSSSSSSBBBBkKBSSSSSSSSBDDDDDDDBKKKKK...",
    ".KKDkkkkBBBSSSSSSSSSSSSBBBBBkKKBSSSSSSBBDDDDDDDBKDKKKK..",
    ".KKDkkJJBBBSSSSSSSSSSSSBBBBBBDKKBSSSSSSSDDDDDDBBKHDKKKK.",
    ".KKkJJJJBBBBSSSSSSSSSSBBBBBBBDDKBBSSSSSDDDDDBBBKKHHDDKKK",
    "KKJJJJJJJBBBDDDDDDDDDDDBBBBBBDDDKBSSSSSDDSSSBBBKHHHHHDKK",
    "KHJJJJJJJJBBDDDDDDDDDDDDDBBBBDDHHKBSSSSSSSBBBKKKHHHHHHKK",
    "KHHJJJJJJJJBBDDBBBBDDDDDDDDDBBDDHKKBSSBBBBBKKKHHHHHHHDKK",
    "KHHJJJJJJJJBBDDDBBBBBBBBBBBDDDDDkkKBBBBBKKKHHHHHSSHDDKKK",
    "KHHHJJJJJJJJBBDDDDBBBBBBBBDDDDkkkkkKBBKKKHHHHHHSSSSSDKKK",
    "KHHHHJJJJJJJJBDDDDDBBBBBDDDDkkkkkkkkKKHHHHHHHSSSSSSDDKK.",
    "KHHHHHJJJJJJJJBDDDDDDBDDDDkkkkkkkkkkkHHHHHHHSSSSSSDDDKK.",
    "KHHHHHJJJJJJJJJJBDDDDDDDDDkkkAkkkkkkkkHHHHHHHSSSSSDDKKK.",
    "KHHHHHHHJJJJJJJJDDBDDDDDDDDAAAAkkkkkkkkHHHHHHHSSSDDDKKK.",
    "KKHHHHHHHHHHJJJDDDDDBDDDDAAAAAAAkkkkkkkHHHHHHDDSDDDDKKK.",
    ".KKHHHHHHHHHHHHDDDDDDDDDDDAAAAAAAkkkkkDDHHHHHDDDDDDKKKK.",
    "..KKHHHHHHHHHHDDDDDDDDDDDDDAAAAAkkJJJkDDDDHHDDDDDKKKKK..",
    "...KKKHHHHHHHDDDDHHHDDDDDDDDAAkkkkkkkJJJJDDDDDDDKKKKK...",
    "....KKKKKKHHKKDDDHHHDDDDDDDDDkkkkkkkkDDDDDDDDDKKKKK.....",
    ".....KKKKKKKKKKKDDDDDDDDDDDDDDDDkkkkKKKKKKKKKKKKK.......",
    "............KKKKKKDDDDDDDDDDDDDKKKKKKKKKKKKKKKK.........",
    "..............KKKKKKKKKKDDDDDKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKKKKKK.....................",
    "..................KKKKKKKKKKKKKKK.......................",
    "........................KKKKKKK........................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(lump);
    const glints = [[21, 7, 12, 0], [10, 17, 8, 9], [32, 16, 15, 17], [24, 35, 7, 28]];
    glints.forEach(([x, y, width, start], i) => {
      const age = t - start;
      if (age < 0 || age > width) return;
      const k = x + age;
      const level = y - Math.round(2 * Math.sin(Math.PI * age / width));
      const r = (age > 2 && age < width - 2) ? 1 : 0;
      for (let y1 = level - r; y1 <= level + r; y1++) {
        for (let x1 = k - 1; x1 <= k + 1; x1++) {
          const c = lump.rows[y1 - lump.y][x1 - lump.x];
          if ("BSAC".includes(c)) dot(x1, y1, i === 3 ? "C" : "W");
        }
      }
    });
    return canvas;
  };
})();
return ironore_16bit;
},
function(){
const goldbar_16bit = (() => {
  // 金の延べ棒　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#ef9516", G: "#ffbf13", Y: "#ffdf33",
    I: "#ffeb73", F: "#fff8cd"
  };

  const ingot = { x: -2, y: -2, rows: [
    "..................................KKKKK....................",
    "................................KKKKKKKKK..................",
    ".............................KKKKKKYYYKKKKK................",
    "...........................KKKKKKYFFFYYYKKKKKK.............",
    "........................KKKKKKYYFFFFFYYYYYKKKKKK...........",
    "......................KKKKKKYFFFFFFYYYYYYYYYYKKKKK.........",
    "...................KKKKKKYFFFFFFFGGGGYYYYYYYYYYKKKKK.......",
    ".................KKKKKKYFFFFFFYGGGGGGGGYYYYYYYYYYKKKK......",
    "..............KKKKKKYFFFFFFFYYYYYYYYYGGGYYYYYYGYYYYKKK.....",
    "............KKKKKKYFFFFFFFFFFFFFFYYYYYGGGGYYYYGGGYYHKK.....",
    ".........KKKKKKYFFFFFFFFFFFFFFFFYYYYYYYYGGGGYGWWIIYJKKK....",
    ".......KKKKKKFFFFFFFFFFFFFFFFFYYYYYYYYYYYGGGWWIIYYYJHKK....",
    ".....KKKKKYFFFFFFFFFFFFFFFFFYYYYYYYYYYYYYYWWIIYYYTOJHKK....",
    "....KKKKYFFFFFFFFFFFFFFFFFYYYYYYYYYYYYYYWWIIYYYTTTOJJKKK...",
    "....KKYWWWFFFFFFFFFFFFFFYYYYYYYYYYYYYYWWIIYYYTTTTTOJJHKK...",
    "...KKKYWWWWWFFFFFFFFFFYYYYYYYYYYYYYGYIIYYYYTTTTTTTTOJHKKK..",
    "...KKHYYYWWWWWFFFFFFYYYYYYYYYYYYYGYIIYYYYOOTTTTTTTTOJJHKK..",
    "...KKHYYYYYWWWWWFFYYYYYYYYYYYYGGYIIYYYYOOOOTTTTTTTTOJJHKK..",
    "..KKKOGGYYYYYWWWWWYYYYYYYYYYGYIIIYYYYOOOOOTTTTTTTTTOOJHKKK.",
    "..KKHOGGGGYYYYYWWWWWYYYYYGGYIIYYYYTTOOOOOOTTTTTTTTTTOJJHKK.",
    "..KKHOGGGGGGYYYYYWWWWWYGGYIIYYYYTTTTOOOOOOTTTTTTTTTTOJJHKK.",
    "..KKHYYGGGGGGTYYYYYWWWGYIIYYYYGTTTTOOOOOOTTTTTTTTTTTOOJJKKK",
    ".KKKHYYGGGGGTTTTTYYYYYIIYYYYGGTTTTTOOOOOOTTTTTTTTTTOOOJJHKK",
    ".KKHOYYGGGGGTTTTTTTYIIYYYYGGGGTTTTOOOOOOTTTTTTTTTOTTJJJJHKK",
    ".KKHOYYGGGGGTTTTTTTTIIYYTGGGGTTTTTOOOOOOTTTTTTTOTTJJJJHKKKK",
    "KKKHYYYGGGGTTTTTTTTTIIOTTGGGGTTTTOOOOOOOTTTTTOTTJJJJHKKKKK.",
    "KKHJYYGGGGGTTTTTTTTTIIOTTGGGTTTTTOOOOOOTTTTTTTJJJHHKKKKK...",
    "KKHJYYGGGGTTTTTTTTTTIIOTTGGGTTTTOOOOOOOTTTTJJJJHKKKKKK.....",
    "KKHOYYGGGGTTTTTTTTTTIIJTTGGTTTTTOOOOOOOTTJJJHHKKKKKK.......",
    "KKHOGGGGGGTTTTTTTTTTIIJTTGGTTTTOOOOOOTTJJJHHKKKKK..........",
    "KKHOOGGGGTTTTTTTTTTTIIJTTGTTTTTOOOTTTJJHHKKKKKK............",
    "KKHJJOOGGTTTTTTTTTTTIIJTTTTTTTOOTTJJHHHKKKKKK..............",
    "KKHHHJJJOOOOTTTTTTTTIIJTTTTTOOTTJJHHHKKKKK.................",
    "KKKKHHHHJJJOOOOTTTTTIIJTTOOJTTJJHHKKKKKK...................",
    ".KKKKKKHHHHJJJOOOOTTOOJOOJJJJHHHKKKKKK.....................",
    "...KKKKKKKHHHHJJJOOOOOJJJJJHHHKKKKK........................",
    "......KKKKKKKKHHHJJJOOJJJHHKKKKKK..........................",
    ".........KKKKKKKKHHHJJJHHKKKKKK............................",
    ".............KKKKKKKHHHKKKKK...............................",
    "................KKKKKKKKKK.................................",
    "...................KKKKK..................................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(ingot);
    if (t <= 28) {
      const x = 5 + Math.round(t * 1.51);
      const y = 12 + Math.round(Math.min(x - 5, 14) * .5) - Math.round(Math.max(0, x - 19) * .4);
      shine(x, y, 1);
      if (x > 19) span(x - 3, y, 4, "W");
    }
    const flash = pulse(t, 26, 32, 33, 41);
    if (flash) {
      disk(47, 9, Math.round(2 * flash), "W");
      shine(47, 9, Math.round(5 * flash));
    }
    return canvas;
  };
})();
return goldbar_16bit;
},
function(){
const plank_16bit = (() => {
  // 木の板　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c96a2d", T: "#e69945", I: "#ffc771", F: "#ffeaa7"
  };

  const board = { x: -2, y: -2, rows: [
    "......................................KKKK................",
    "....................................KKKKKKKK..............",
    "..................................KKKKKTTKKKKK............",
    ".................................KKKKTTIITTKKKKK..........",
    "...............................KKKKTTIIIIIITTKKKKKK.......",
    ".............................KKKKKTIIIIIIIIIITTKKKKKK.....",
    "............................KKKKTTIIITTTTTIIIOITTTKKKKK...",
    "..........................KKKKTTIFITTTTTTTTOOTIIITTTKKKKK.",
    "........................KKKKKTIFFTTTTTTTTOOIIIITTIITTTKKKK",
    ".......................KKKKTIIFTTTTTIIIOOIIITTTTIIIIITTTKK",
    ".....................KKKKTTIFFTTTTIIIOOIITTTTTIIIIIITTTjKK",
    "...................KKKKKTIFFTTTTTIIJIITTTTTTIIIIOOTTTOJjKK",
    ".................KKKKKTITFTTTTTIIJJITTTTTTIIIIOOOTTTOOJjKK",
    "................KKKKTTITTTTTTIIJJTTTTTTTIIIIOOOTTTOOOOJjKK",
    "..............KKKKTTITTTTTTIIJJTTOOOOOOIIIOOOOTTTOOOOOJjKK",
    "............KKKKKTITFTTTTIOOITTTOOJJJJOIOOOOTTTOOOOOTOJjKK",
    "...........KKKKTIIFFTTTTOOOITTOOOJJJJOOOOOOTTOOOOOTTOOJjKK",
    ".........KKKKTTIFFTTTTOOOIITTOOOJJJOOOOOOTTTOOOOOTOOOOJjKK",
    ".......KKKKKTIFFTTTTOOOOIITTOOOJJOOOOOOOTTOOOOOTTOOOOOJjKK",
    "......KKKKTIIFTTTTOOOOIIITTTTTOOOOOOOOTTTOOOOTTOOOOOOJjjKK",
    "....KKKKTTIFFTTTTOOOIIIITTTTTIIOOOOOTTTOOOOOTOOOOOOJjjjKKK",
    "..KKKKKTIFFTTTTTOOOIIIITTTTTIIOOOOOTTTOOOOTTOOOOOOJHjKKKK.",
    ".KKKKTIFFTTTTTOOOIIIIITTTTTIOOOOOTTTOOOOOTOOOOOOJHHjKKKK..",
    "KKKTIIFIITTTTOOIIIIITTTTTIOOOOOITTTOOOOOOOOOOOOJHjKKKK....",
    "KKTIIIIIIIIOOIIIIIITTTTOOOOOOITTTOOOOOOOOOOOOJHHjKKKK.....",
    "KKOTTIIIIIOIIIIIITTTTOOOOOIIITTTOOOOOTOOOOOJJHjKKKK.......",
    "KKOTOTTFFIIIIIITTTIOOOIIIIITTTOOOOOTTOOOOOJHHKKKKK........",
    "KKOTTTOTTFFIIITTIOOOIIIIITTTTOOOOTTOOOOOJJHjKKKK..........",
    "KKOTTTTTOTTFFIIIOOIIIIIITTTOOOOOTOOOOOOJHHKKKK............",
    "KKjTTTTTTTTTTFFIIIIIIITTTOOOOOTTOOOOOJJHjKKKK.............",
    "KKjJJJTTTJTTTTTFFIIIITTTOOOOTTOOOOOOJHHKKKK...............",
    "KKjTIIJJJTJTTTTTTIITTTOOOOOTOOOOOOHJHjKKKK................",
    "KKjTTTIIIJTJTTTTTTTTTOOOOTTOOOOOHHjjKKKK..................",
    "KKjOTTTTTIJTJTTTTOTOOOOTTOOOOOOHJjjKKKK...................",
    "KKjJOOTTTTITTJJJJOJOOOTOOOOOOHHjjKKKK.....................",
    "KKKjJJOOTTIJTTTTTOJOOOOOOOOHHJjjKKKK......................",
    ".KKKKjJJOOTIJJJJJOJOOOOOOOHJjjKKKK........................",
    "..KKKKKjJJOOTTTTTOJOOOOOHHJjjKKKK.........................",
    "....KKKKKjJOOOTTTOJOOOOHJjjKKKK...........................",
    "......KKKKjjJOOOTOJOOOJJjKKKKK............................",
    "........KKKKjjJOOOJOJJjjKKKK..............................",
    ".........KKKKKjjJOJJJjKKKK................................",
    "...........KKKKKjjJjjKKKK.................................",
    ".............KKKKKjKKKK...................................",
    "...............KKKKKKK....................................",
    ".................KKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const roll = Math.sin(t * Math.PI / 28);
    const shift = (x) => Math.round((x - 26) * roll * .074);
    board.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = board.x + i;
        dot(x, board.y + j + shift(x), row[i]);
      }
    });
    const x = 5 + Math.round(35 * (1 - Math.cos(t * Math.PI / 28)) / 2);
    const y = 23 - Math.round((x - 5) * .6) + shift(x);
    span(x, y, 4, "F");
    span(x + 3, y - 1, 3, "F");
    return canvas;
  };
})();
return plank_16bit;
},
function(){
const rope_16bit = (() => {
  // ロープ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#6d3425", J: "#904020", O: "#c66b27",
    T: "#eaa844", I: "#ffdd8a"
  };

  const free = { x: 25, y: 27, rows: [
    ".........KKKK..................",
    ".......KKKKKKKKKK..............",
    ".....KKKKKHHKKKKKKKK...........",
    "...KKKKKHHHJJJHHKKKKKK.........",
    ".KKKKKHHHJJTTTHHJHHKKKKK.......",
    "KKKKHHJJJTTIIIHHTTJHHKKKK......",
    "KKHHJJJTTTTIIHHHIITJHHHKKK.....",
    "KKKHHJTTTTTTTHHIIIIIJHHHKKK....",
    ".KKHHJTTTTTTHHHTTIIIHHHHHKK....",
    ".KKKHHJTTTTTHHTTTTTHHHTJHKKK...",
    "..KKHHJTTTTHHHTTTTTHHITTJHKKK..",
    "..KKKHHJJTTHHTTTTTHHHIITHJHKK..",
    "...KKHHJJJJJTTTTTHHHTIIHTJHKKK.",
    "...KKKHHHJJJJJTTHHHTTTHITJJHKK.",
    "....KKKKHHHHHJJTHHTTTHIIITJHKKK",
    ".....KKKKKKKHHHJTTTTHTTIIHOHHKK",
    ".......KKKKKKKKHJTTHTTTTHOOOHKK",
    "...........KKKKHHJTTTTHOOOOOHKK",
    ".............KKKHJJTHHOOOOOHKKK",
    "..............KKKHJHHOOOOOHKKK.",
    "...............KKHHJJHHOOHKKK..",
    "...............KKKHHHHKHHKKK...",
    "................KKKKKKKKKKK....",
    ".................KKKKKKKKK....."
  ] };

  const outer = { x: -2, y: -2, rows: [
    "....................KKK...KKK....................",
    "..................KKHHHKKKHHHKK..................",
    "..............KKKKHHHOOOOJJOHHHKKKK..............",
    "............KKHHHOJJOOOOOOJJOOOOHHHKK............",
    "...........KHHHOOOOJJITTTOJJITTOOJHHHK...........",
    "..........KHHOOOTTTOJJITTTOJITTTOJJOHHK..........",
    ".........KKJJOITTTTTOJIITTOJJITTOJJOOOKK.........",
    ".......KKHOOJJJIIITTTOJIITTJJITTOJJTTOOHKK.......",
    "......KHHOOTOOJJJIITTOJJITTOJITTOJJTTTOJHHK......",
    ".....KHHOOTTTTOOJJIITTOJITTOJIITOJJITTOJJHHK.....",
    ".....KHOOTTTTTTTOJJOOOOJJOOOJOITOJIITTOJOOHK.....",
    "....KHJJJIIIIITTTOJJHHHKKKHHHOOOOJIITTJJIOOHK....",
    "....KHJJJJJJJIIOOOHKKKK...KKKKHOOJITTOJJTTOHK....",
    "....KOOOOOOOJJJOHKK...........KKHJOTTOJITTOOK....",
    "...KHOTTTTTTTOOKK...............KKOOTJJITTTOHK...",
    "..KHOOTTTTTTOOHK.................KHOOJIITTOJJHK..",
    "..KHOTTIIIIIOHK...................KHJJITTTJJOHK..",
    ".KHOOIJJJJJJJK.....................KJOTTTOJJOOHK.",
    ".KHJJJJJJOOOHK.....................KHOTTOJJITOHK.",
    ".KHJOOOTTTOOHK.....................KHOOOJJITTOHK.",
    "..KOTTTTTTOHK.......................KHOJJIITTOK..",
    ".KOOTTTTIIOHK.......................KHJIIITTTOJK.",
    ".KOOTTIIIJJK.........................KOITTTTOJJK.",
    "KHOOTIJJJJOHK.......................KHOTTTOOJJOHK",
    "KHOOJJJOOTOHK.......................KHOTOOJJJOOHK",
    "KHOJJOOTTTOHK.......................KHOJJJJITOOHK",
    ".KJJOTTTTIOK.........................KJJIIITTOOK.",
    ".KJOTTTIIIJHK.......................KHOIITTTTOOK.",
    "..KOTTIIJJOHK.......................KHOTTTTTTOK..",
    ".KHOTTIJJOOOHK.....................KHOOTTTOOOJHK.",
    ".KHOTIJJOTTOHK.....................KHOOOJJJJJJHK.",
    ".KHOOJJOTTTOJK.....................KJJJJJJJIOOHK.",
    "..KHOJJTTTIJJHK...................KHOIIIIITTOHK..",
    "..KHJJOTTIIJOOHK.................KHOOTTTTTTOOHK..",
    "...KHOTTTIJJTOOKK...............KKOOTTTTTTTOHK...",
    "....KOOTTIJOTTOJHKK...........KKHOJJJOOOOOOOK....",
    "....KHOTTJJOTTIJOOHKKKK...KKKKHOOOIIJJJJJJJHK....",
    "....KHOOIJJTTIIJOOOOHHHKKKHHHJJOTTTIIIIIJJJHK....",
    ".....KHOOJOTTIIJOTIOJOOOJJOOOOJJOTTTTTTTOOHK.....",
    ".....KHHJJOTTIJJOTIIJOTTIJOTTIIJJOOTTTTOOHHK.....",
    "......KHHJOTTTJJOTTIJOTTIJJOTTIIJJJOOTOOHHK......",
    ".......KKHOOTTJJOTTIJJTTIIJOTTTIIIJJJOOHKK.......",
    ".........KKOOOJJOTTIJJOTTIIJOTTTTTIOJJKK.........",
    "..........KHHOJJOTTTIJOTTTIJJOTTTOOOHHK..........",
    "...........KHHHJOOTTIJJOTTTIJJOOOOHHHK...........",
    "............KKHHHOOOOJJOOOOOOJJOHHHKK............",
    "..............KKKKHHHOJJOOOOHHHKKKK..............",
    "..................KKHHHKKKHHHKK..................",
    "....................KKK...KKK...................."
  ] };

  const inner = { x: 7, y: 7, rows: [
    "..............KKK..............",
    ".........KKK.KHHHK.KKK.........",
    "........KHHHKJJOOOKHHHK........",
    ".......KHHOOOOJJOOOOJHHK.......",
    "......KHJOOTTTOJITTTJJOHK......",
    ".....KHJJJIITTOJIITTJJOOHK.....",
    "....KHOOOJJIITTOJITTJITOOHK....",
    "...KHOOTTTOJIITOJITTJIITOJHK...",
    "..KHOOTITTTOJOOOJOOOJITTOJJHK..",
    ".KHHJJIIIIOOHKHHHKHOJITTJJOHHK.",
    ".KHJJJJJJJOHK.KKK.KHOOTOJIOOHK.",
    ".KHOTTTTOOHK.......KHOOJIITOHK.",
    "..KOTTTTOHK.........KHJIITTOK..",
    ".KOOTIIIOK...........KOITTTOJK.",
    "KHOOIIJJJHK.........KHOTTOOJJHK",
    "KHOJJJOOOHK.........KHOOOJJJOHK",
    "KHJJOOTTOHK.........KHJJJIIOOHK",
    ".KJOTTTIOK...........KOIIITOOK.",
    "..KOTTIIJHK.........KHOTTTTOK..",
    ".KHOTIIJOOHK.......KHOOTTTTOHK.",
    ".KHOOIJOTOOHK.KKK.KHOJJJJJJJHK.",
    ".KHHOJJTTIJOHKHHHKHOOIIIIJJHHK.",
    "..KHJJOTTIJOOOJOOOJOTTTITOOHK..",
    "...KHJOTIIJTTIJOTIIJOTTTOOHK...",
    "....KHOOTIJTTIJOTTIIJJOOOHK....",
    ".....KHOOJJTTIIJOTTIIJJJHK.....",
    "......KHOJJTTTIJOTTTOOJHK......",
    ".......KHHJOOOOJJOOOOHHK.......",
    "........KHHHKOOOJJKHHHK........",
    ".........KKK.KHHHK.KKK.........",
    "..............KKK.............."
  ] };

  const binding = { x: 2, y: 21, rows: [
    ".............K......",
    "...........KKHK.....",
    ".........KKHOHK.....",
    ".......KKHOOITTK....",
    ".....KKHOOIITTTK....",
    "...KKHHOTITTTTHHK...",
    ".KKHHOTIITTTHHOHKK..",
    "KHHOTIITTTHHOOOTTTK.",
    ".KOTITTTTHOOOIITTTK.",
    "..KTTTTHHOOIITTTTTK.",
    "..KTTHHOOIITTTTTTHK.",
    "...KHOOIITTTTTTOOOHK",
    "....KHTTTTTTTOOOOOHK",
    ".....KTTTTTOOOOOHHK.",
    ".....KTTTOOOOOHHKK..",
    "......KHHOOHHHKK....",
    ".......KHHHHKK......",
    "........KHKK........",
    ".........K.........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const unwind = pulse(t, 4, 21, 25, 49);
    paint(outer);
    paint(inner);
    paint(binding);
    free.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = free.x + i;
        const up = Math.round(Math.max(x - 33, 0) * .33 * unwind);
        dot(x + Math.round(2 * unwind), free.y + j - up, row[i]);
      }
    });
    return canvas;
  };
})();
return rope_16bit;
},
function(){
const brick_16bit = (() => {
  // レンガ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1726", M: "#641b25", E: "#ac3426", R: "#d85236",
    P: "#ef7950", H: "#481721", O: "#bb4426", T: "#ffad79"
  };

  const clay = { x: -2, y: -2, rows: [
    "................................KKKKKKKKKK...............",
    "..............................KKKKKKKKKKKKKK.............",
    "............................KKKKKPPPPRRRHKKKKK...........",
    "..........................KKKKKPPPPPPPPPPRHKKKKK.........",
    ".......................KKKKKKPPPRRRRRRRRRPPRHKKKK........",
    ".....................KKKKKKPPPRRRRRRRRHRRRRPPRHKKKK......",
    "...................KKKKKPPPPRRRRRRRRHMMMHRRRPPPRKKKKK....",
    "................KKKKKKPPPRRRRRRRRRHMMMMMMMHRRPPPPRKKKKK..",
    "..............KKKKKKPPPRRRRRRRRRHMMMMEEEMMMMHRRPPPPRKKKK.",
    "............KKKKKPPPPRRRRRRRHRRRRHMEEEEEEEEHRRRRPPPPPRKKK",
    "..........KKKKKPPPRRRRRRRRHMMMHRRRRHEEEEEERRRRRRRRPPPPRKK",
    ".......KKKKKKPPPRRRRRRRRHMMMMMMMHRRRHHEEHRRRRRRRRRRPPRRKK",
    ".....KKKKKKPPPRRRRRRRRHMMMMEEEMMMMHRRRHRRRRRRRRRRPPPRRRKK",
    "...KKKKKPPPRRRRRRRHRRRRHMEEEEEEEEHRRRRRRRRRRRRRPPPPRRRRKK",
    ".KKKKKPPPRRRRRRRHMMMHRRRRHEEEEEERRRRPPPRRRRRRPPPPPPRREHKK",
    "KKKKPPPRRRRRRRHMMMMMMMHRRRHHEEHRRRRRPPPRRRRPPPPPPRREEEHKK",
    "KKPPPRRRRRRRHMMMMEEEMMMMHRRRHRRRRRRRRRRRRPPPPPPRREEEEEHKK",
    "KKRTTPRRRRRRRHMEEEEEEEEHRRRRRRRRRRRRRRPPPPPPPRREEEEEEEHKK",
    "KKRTTTTPRRRRRRRHEEEEEERRRRRRRRRRRRRRPPPPPPPRREEEEEEEEEHKK",
    "KKRRTTTTTRRRRRRRHHEEHRRRRRRRRRRRRRPPPPPPPRREEEEEEEEEEEHKK",
    "KKHRRRTTTTTRRRRRRRHRRRRRRRRRRRRRPPPPPPPRREEEEEEEEEEEEEHKK",
    "KKHRRRRRTTTTRRRRRRRRRRRRRRRRRPPPPPPPPRREEEEEEEEEEEEEEMHKK",
    "KKHRRRRRRRTTTHHHHRRRRRRRRRRPPPPPPPRREEEEEEEEEEEEEEEEMMHKK",
    "KKHRRRRRRRRTTTTTRHRRRRRRRPPPPPPPRREEEEEEEEEEEEEEEEEMMMHKK",
    "KKHRRRRRRRRRRTTTTTHRRRRPPPPPPPRREERRRREEEEEEEEEEEEMMMHHKK",
    "KKHRRRRRRRRRRRRTTTTTRPPPPPPPRREEEERRRREEEEEEEMMMMMMMMHKKK",
    "KKHRRRRRRRRRRRRRRTTTTPPPPPRREEEEEEEEEEEEEEEEMMMMMMMMHHKK.",
    "KKHRRRRRRRRRRRRRRRRTTPPPRREEEEEEEEEEEEEEEEEMMMHHMMHHHKKK.",
    "KKHRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEEEEEEEMMMMMMMHHHKKKK..",
    "KKHERRRRRRRRRRRRRREERREEEEEEEEEEEEEEEEEMMHHHMMHHHKKKKK...",
    "KKHEORRRRRRRRPPRRREEEEEEEEEEEEEEEEEEEMMMMMMMHHHKKKKK.....",
    "KKHMEOORRRRRRPPRRREEEEEEEEEEEEEEEEEMMMMMMMHHHKKKKK.......",
    "KKHHMEOOORRRRRRRRREEEEEEEEEEEEEEEMMMMMMMHHHKKKKK.........",
    "KKKHHMOOOORRRRRRRREEEEEEEEHEEEMMMMMMMMHHHKKKKK...........",
    ".KKKKHHOOOEERRRRRREEEEEEHHEEMMMMMMMMHHHKKKKK.............",
    "..KKKKHHMOOEEERRRREEEEEEEMMMMMMMMMHHHKKKKK...............",
    "....KKKKHHHHMEEERREEEEEMMMMMMMMMHHKKKKKK.................",
    ".....KKKKKKKHMEEEEEEEMMMMMMMMMHHKKKKKK...................",
    ".......KKKKKHHMMEEEEEMMMMMMMHHKKKKK......................",
    "..........KKKHHHMMEEEMMMMMHHKKKKK........................",
    "...........KKKKHHHMMEMMMHHKKKKK..........................",
    "............KKKKKHHHMMHHKKKKK............................",
    "..............KKKKKHHHKKKKK..............................",
    "................KKKKKKKKK................................",
    "..................KKKKK.................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = Math.max(0, 1 - ((t - 11) / 8) ** 2);
    const knock = pulse(t, 13, 19, 20, 24) - .6 * pulse(t, 24, 26, 27, 30);
    const dy = Math.round(lift * 4);
    clay.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = clay.x + i;
        const tip = Math.max(0, knock > 0 ? x - 16 : 16 - x);
        dot(x, clay.y + j - dy - Math.round(Math.abs(knock) * tip * .1), row[i]);
      }
    });
    return canvas;
  };
})();
return brick_16bit;
},
function(){
const chain_16bit = (() => {
  // 鎖　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };

  const link0 = { x: -2, y: 28, rows: [
    "............KKKKKKK........",
    "..........KKKKKKKKKKKK.....",
    "........KKKKKBSSSSKKKKK....",
    ".......KKKKCCCCCCSSSBKKK...",
    "......KKKBCCCSAAAACCSSKKK..",
    ".....KKKBCCSSSAAAAAACSSKKK.",
    "....KKKBCCSSSBBBBBAAACSBKK.",
    "...KKKBCCSSSBKKKKKBBAACSKK.",
    "..KKKBCCSSSBKKKKKKKBAACSKKK",
    "..KKBCCSSSBKKK...KKKBAASSKK",
    ".KKKCCSSSWWKK.....KKBAACSKK",
    ".KKCCSSSWWWK......KKBAACSKK",
    "KKKCCSSWWWK.......KKBAACSKK",
    "KKBCSSWWWK.......KKKBAASBKK",
    "KKCCSWWWK.......KKKBAACSKKK",
    "KKCCSWWKK......KKKBWAASSKK.",
    "KKCCSSBKK.....KKKBWAACSKKK.",
    "KKCCSSBKKK...KKKBWAACSBKK..",
    "KKKCCSSBKKKKKKKBAAACSBKKK..",
    ".KKCCSSBBKKKKKBAAACSBKKK...",
    ".KKBCCAAABBBBBAAACSBKKK....",
    ".KKKCSCAAAAAAAAACSBKKK.....",
    "..KKKSSCCAAAAACSSBKKK......",
    "...KKKBSSSCCCSSSKKKK.......",
    "....KKKKKSSSSBKKKKK........",
    ".....KKKKKKKKKKKK..........",
    "........KKKKKKK............"
  ] };

  const link1 = { x: 13, y: 13, rows: [
    "............KKKKKKK........",
    "..........KKKKKKKKKKKK.....",
    "........KKKKKBSSSSKKKKK....",
    ".......KKKKCCCCCCSSSBKKK...",
    "......KKKBCCCSAAAACCSSKKK..",
    ".....KKKBCCSSSAAAAAACSSKKK.",
    "....KKKBCCSSSBBBBBAAACSBKK.",
    "...KKKBCCSSSBKKKKKBBAACSKK.",
    "..KKKBCCSSSBKKKKKKKBAACSKKK",
    "..KKBCCSSSBKKK...KKKBAASSKK",
    ".KKKCCSSSWWKK.....KKBAACSKK",
    ".KKCCSSSWWWK......KKBAACSKK",
    "KKKCCSSWWWK.......KKBAACSKK",
    "KKBCSSWWWK.......KKKBAASBKK",
    "KKCCSWWWK.......KKKBAACSKKK",
    "KKCCSWWKK......KKKBWAASSKK.",
    "KKCCSSBKK.....KKKBWAACSKKK.",
    "KKCCSSBKKK...KKKBWAACSBKK..",
    "KKKCCSSBKKKKKKKBAAACSBKKK..",
    ".KKCCSSBBKKKKKBAAACSBKKK...",
    ".KKBCCAAABBBBBAAACSBKKK....",
    ".KKKCSCAAAAAAAAACSBKKK.....",
    "..KKKSSCCAAAAACSSBKKK......",
    "...KKKBSSSCCCSSSKKKK.......",
    "....KKKKKSSSSBKKKKK........",
    ".....KKKKKKKKKKKK..........",
    "........KKKKKKK............"
  ] };

  const link2 = { x: 28, y: -2, rows: [
    "............KKKKKKK........",
    "..........KKKKKKKKKKKK.....",
    "........KKKKKBSSSSKKKKK....",
    ".......KKKKCCCCCCSSSBKKK...",
    "......KKKBCCCSAAAACCSSKKK..",
    ".....KKKBCCSSSAAAAAACSSKKK.",
    "....KKKBCCSSSBBBBBAAACSBKK.",
    "...KKKBCCSSSBKKKKKBBAACSKK.",
    "..KKKBCCSSSBKKKKKKKBAACSKKK",
    "..KKBCCSSSBKKK...KKKBAASSKK",
    ".KKKCCSSSWWKK.....KKBAACSKK",
    ".KKCCSSSWWWK......KKBAACSKK",
    "KKKCCSSWWWK.......KKBAACSKK",
    "KKBCSSWWWK.......KKKBAASBKK",
    "KKCCSWWWK.......KKKBAACSKKK",
    "KKCCSWWKK......KKKBWAASSKK.",
    "KKCCSSBKK.....KKKBWAACSKKK.",
    "KKCCSSBKKK...KKKBWAACSBKK..",
    "KKKCCSSBKKKKKKKBAAACSBKKK..",
    ".KKCCSSBBKKKKKBAAACSBKKK...",
    ".KKBCCAAABBBBBAAACSBKKK....",
    ".KKKCSCAAAAAAAAACSBKKK.....",
    "..KKKSSCCAAAAACSSBKKK......",
    "...KKKBSSSCCCSSSKKKK.......",
    "....KKKKKSSSSBKKKKK........",
    ".....KKKKKKKKKKKK..........",
    "........KKKKKKK............"
  ] };

  const bridge0 = { x: 11, y: 28, rows: [
    "...........KKKKK.",
    "..........KCCCSBK",
    ".........KCCCCCBK",
    "........KCCBBCBBK",
    ".......KWWCABBBBK",
    "......KWWWAASBBBK",
    ".....KWWWAASSBBK.",
    "....KWWWAASSBBK..",
    "...KWWWAASSBBK...",
    "..KCWWAASSBBK....",
    ".KCSCAASSBBK.....",
    "KCSSSASSBBK......",
    "KSSSSSSBBK.......",
    "KBSSSBBBK........",
    "KSBSBBBK.........",
    "KBBBBBK..........",
    ".KKKKK..........."
  ] };

  const bridge1 = { x: 26, y: 13, rows: [
    "...........KKKKK.",
    "..........KCCCSBK",
    ".........KCCCCCBK",
    "........KCCBBCBBK",
    ".......KWWCABBBBK",
    "......KWWWAASBBBK",
    ".....KWWWAASSBBK.",
    "....KWWWAASSBBK..",
    "...KWWWAASSBBK...",
    "..KCWWAASSBBK....",
    ".KCSCAASSBBK.....",
    "KCSSSASSBBK......",
    "KSSSSSSBBK.......",
    "KBSSSBBBK........",
    "KSBSBBBK.........",
    "KBBBBBK..........",
    ".KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wave = Math.sin(t * Math.PI / 30);
    const shift = (y) => Math.round(Math.max(0, y - 12) * wave * .095);
    [link0, link1, link2, bridge0, bridge1].forEach((part) => {
      bend(part, (j, y) => shift(y));
    });
    for (let i = 0; i < 3; i++) {
      const light = pulse(t, i * 11, i * 11 + 6, i * 11 + 7, i * 11 + 13);
      if (!light) continue;
      const y = 36 - i * 15;
      shine(8 + i * 15 + shift(y), y, Math.round(2.5 * light));
    }
    return canvas;
  };
})();
return chain_16bit;
}
]);
