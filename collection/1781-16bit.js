window.pixelBatch("1781-16bit",[
function(){
const tamagoyaki_16bit = (() => {
  // 卵焼き　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#8e3920", J: "#b2501e", O: "#e67418",
    T: "#ffa01c", G: "#ffc537", Y: "#ffe765", I: "#fff29c",
    F: "#fff2c8"
  };

  const roll = { x: -26, y: -20, rows: [
    ".................KKKKKKKKK...........................",
    "...............KKKKKKKKKKKKKKKKKKK...................",
    "............KKKKKKHHHHHHHKKKKKKKKKKK.................",
    ".........KKKKKKKHHHYYYYYYGGGGGJJHKKKKK...............",
    ".......KKKKKKHHHYYYYTTTTTTTYYYYYJJHKKKKK.............",
    ".....KKKKKHHHYYYYTTTTTTTTTTTTYYYYYGJHKKKKKK..........",
    "....KKKKHHYYYYYTTTTTOOTTTTTTTTYYYYYYGJHKKKKKK........",
    "...KKKHGYYYYTTTTTOOOTTTTTTTTTYYYYYYYYYYGHHKKKKK......",
    "..KKKGGYYYFFFTTOOTTTTTTTTTTYYYYYYYYYTTYYYGGHKKKKK....",
    "..KKHGGFFFFFFTTTTTTTTTTTTYYYYYYYYYYTTTTTTYYOOHKKKK...",
    ".KKKGGYFFFFTTTTTTTYYYYYYYYYYYYYYYTTTTTTTYOOYYOOHKKK..",
    "KKKHGYYTTTTTTTTTYYYYYYYYYYYYYTTTTTTTTTYOOYYYYYYYOKKK.",
    "KKHGGGYYYYTTTTYYYYYYYYYTTTTTTTTTTTTTYOOYYFFYYYYYYOKK.",
    "KKHTGGGGYYYYYYYYYYYYTTTTTTTTTTTTYYYOOYYFFTTTTTTYYOKKK",
    "KKHTTGGGGGIIIYYYYYTTTTTTTTTYYYYYOOOYFFFTTOOOOOTYYYOKK",
    "KKHGGTGGGGIIIIIIYYYTTTTTTYYYYYOOOFFFTTTOOTTTTOTTYYOKK",
    "KKHGGGGGGGGGIIIIIIIIYTTYYYYYOOOFFTTTOOOTTTYYTTOTYYOKK",
    "KKHTGGGGGGGGGGGIIIIIIIYYYYOOOFFTTTOOTTTTYYYYFTOTYYOKK",
    "KKHTGGGGGGGGGGGGGGYIIIYYOOOFFTTOOOTTTYTTTTYYFTOTYYOKK",
    "KKHTTTGGGGGGGGGGGGGGYYOOOFFTTOOTTTTYTTTOOTTTFTOTYYOKK",
    "KKHYOOTTTGGGGGGGGGGGGGOFFTTOOTTTYYTTTOOTTOOTFTOTYYOKK",
    "KKHYYYOOOTTTGGGGGGGGGGOTTTOTTTYYTTTOOTTTTTOTTOTTYOHKK",
    "KKHYYYYYYOOTTTTGGGGGGGTTOOTTYYTTTOOTTTYYTOTTTOTYYOHKK",
    "KKHTYIIIYYYOOOTTTGGGGGTOTTTYTTTOOTTTTTTTTOTYTOTYYOHKK",
    "KKHTYIIIIIYYYYOOOTTTGGTTTYTTTOOTTTTTTOTOOTTTTOTYYOHKK",
    "KKHTYYYIIIIIIYYYYOOTTTOYYTTOOTTTTTTOOOOTTTTTOTTYYOHKK",
    "KKHJTTYYYIIIIIIYYYYOOOYYYTOTTTTTTOOOOTTTTTTOTTYYYOHKK",
    "KKKHTTTTTYYYIIIIIYYYYOYYTTOTYYTOOOOTTTTTTOIITYYYOJHKK",
    ".KKHJTTTTTTTYYIIIIIIYOYYTOTTYTTOOTTTTTTOIITTYYYOOHKKK",
    ".KKKHJJTTTTTTTTYIIIIIOYYTOTTYTOTTTTTTIIITTYYYYOOHKKK.",
    "..KKHHHJJTTTTTTTTYYIIOYYTTOTYTTTTTOIITTTYYYYOOOHKKK..",
    "..KKKKHHHJJTTTTTTTTTYOYYYTOTYTTTOIITTTYYYYOOOHHKKK...",
    "...KKKKKHHHHJTTTTTTTTOOYYTOTTTIIITTYYYYYOOOHHKKKK....",
    ".....KKKKKHHHHJTTTTTTTOOYTTOIITTTYYYYYOOHHHKKKKK.....",
    ".......KKKKKKHHHJTTTTTTOYYIITTTYYYYOOOHHHKKKKK.......",
    ".........KKKKKKHHHHTTTTOOYYYYYYYYOOOHHHKKKKK.........",
    "............KKKKKKHHHTTTOOOYYYYOOHHHKKKKKK...........",
    "..............KKKKKKHHHHHJJOOOOHHHKKKKKK.............",
    ".................KKKKKHHHHHHHHHHKKKKK................",
    "...................KKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const puff = pulse(t, 1, 12, 16, 31);
    const lower = pulse(t, 9, 20, 23, 39);
    for (let y = -23; y <= 21; y++) {
      const lift = Math.round(Math.max(0, 16 - y) * .09 * puff + Math.max(0, 1 - Math.abs(y - 5) / 14) * 2 * lower);
      const row = roll.rows[y + lift - roll.y];
      if (row) for (let i = 0; i < row.length; i++) dot(i + roll.x, y, row[i]);
    }
    return canvas;
  };
})();
return tamagoyaki_16bit;
},
function(){
const salmonroe_16bit = (() => {
  // いくら　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#5a1421", W: "#fffefa", M: "#9c131f", E: "#da1c16",
    R: "#ff3a0c", P: "#ff9653", T: "#ff9926", Y: "#ffe579",
    F: "#fff2c8", o: "#fe6011"
  };

  const base = { x: -23, y: -5, rows: [
    ".......KKK.......",
    "....KKKEEEKKK....",
    "...KMERRREEEMK...",
    "..KMRRPPRRREEMK..",
    ".KMRWWFPooRREEMK.",
    ".KMRWWFTEERoEEMK.",
    ".KRRPPPEERRRoEEK.",
    "KMRPPPEERRRRREEMK",
    "KMRPPTEEERRREoEMK",
    "KMMoTTEEEEREEoMMK",
    ".KMoTTTEEEEEToMK.",
    ".KMMoTTTEEEToMMK.",
    ".KMMooTTTYYYoMMK.",
    "..KMMooTTTooMMK..",
    "...KMMMoooMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  const core = { x: -12, y: -9, rows: [
    "........KKK........",
    ".....KKKEEEKKK.....",
    "....KEERRREEEEK....",
    "...KERRRRRRREEEK...",
    "..KERRRPPooRREEEK..",
    ".KMRRWWFPTTooREEMK.",
    ".KMRRWWFTEERToEEMK.",
    ".KRRoPPPEERRRToEEK.",
    "KMRRPPPEERRRRRoEEMK",
    "KMRoPPTEEERRREToEMK",
    "KMMoTTTEEEEREEToMMK",
    ".KMoTTTTEEEEETToMK.",
    ".KMEoTTTTEEETToEMK.",
    ".KMMoTTTTTYYYToMMK.",
    "..KMMoTTTTTTToMMK..",
    "...KMMooTTTooMMK...",
    "....KMMMoooMMMK....",
    ".....KKKMMMKKK.....",
    "........KKK........"
  ] };

  const back = { x: 1, y: -9, rows: [
    "........KKK........",
    ".....KKKEEEKKK.....",
    "....KEERRREEEEK....",
    "...KERRRRRRREEEK...",
    "..KERRRPPooRREEEK..",
    ".KMRRWWFPTTooREEMK.",
    ".KMRRWWFTEERToEEMK.",
    ".KRRoPPPEERRRToEEK.",
    "KMRRPPPEERRRRRoEEMK",
    "KMRoPPTEEERRREToEMK",
    "KMMoTTTEEEEREEToMMK",
    ".KMoTTTTEEEEETToMK.",
    ".KMEoTTTTEEETToEMK.",
    ".KMMoTTTTTYYYToMMK.",
    "..KMMoTTTTTTToMMK..",
    "...KMMooTTTooMMK...",
    "....KMMMoooMMMK....",
    ".....KKKMMMKKK.....",
    "........KKK........"
  ] };

  const side = { x: 8, y: 1, rows: [
    ".......KKK.......",
    "....KKKEEEKKK....",
    "...KMERRREEEMK...",
    "..KMRRPPRRREEMK..",
    ".KMRWWFPooRREEMK.",
    ".KMRWWFTEERoEEMK.",
    ".KRRPPPEERRRoEEK.",
    "KMRPPPEERRRRREEMK",
    "KMRPPTEEERRREoEMK",
    "KMMoTTEEEEREEoMMK",
    ".KMoTTTEEEEEToMK.",
    ".KMMoTTTEEEToMMK.",
    ".KMMooTTTYYYoMMK.",
    "..KMMooTTTooMMK..",
    "...KMMMoooMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  const left = { x: -24, y: 3, rows: [
    ".......KKK.......",
    "....KKKEEEKKK....",
    "...KMERRREEEMK...",
    "..KMRRPPRRREEMK..",
    ".KMRWWFPooRREEMK.",
    ".KMRWWFTEERoEEMK.",
    ".KRRPPPEERRRoEEK.",
    "KMRPPPEERRRRREEMK",
    "KMRPPTEEERRREoEMK",
    "KMMoTTEEEEREEoMMK",
    ".KMoTTTEEEEEToMK.",
    ".KMMoTTTEEEToMMK.",
    ".KMMooTTTYYYoMMK.",
    "..KMMooTTTooMMK..",
    "...KMMMoooMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  const middle = { x: -3, y: 2, rows: [
    "........KKK........",
    ".....KKKEEEKKK.....",
    "....KEERRREEEEK....",
    "...KERRRRRRREEEK...",
    "..KERRRPPooRREEEK..",
    ".KMRRWWFPTTooREEMK.",
    ".KMRRWWFTEERToEEMK.",
    ".KRRoPPPEERRRToEEK.",
    "KMRRPPPEERRRRRoEEMK",
    "KMRoPPTEEERRREToEMK",
    "KMMoTTTEEEEREEToMMK",
    ".KMoTTTTEEEEETToMK.",
    ".KMEoTTTTEEETToEMK.",
    ".KMMoTTTTTYYYToMMK.",
    "..KMMoTTTTTTToMMK..",
    "...KMMooTTTooMMK...",
    "....KMMMoooMMMK....",
    ".....KKKMMMKKK.....",
    "........KKK........"
  ] };

  const front = { x: -15, y: 4, rows: [
    "........KKK........",
    ".....KKKEEEKKK.....",
    "....KEERRREEEEK....",
    "...KERRRRRRREEEK...",
    "..KERRRPPooRREEEK..",
    ".KMRRWWFPTTooREEMK.",
    ".KMRRWWFTEERToEEMK.",
    ".KRRoPPPEERRRToEEK.",
    "KMRRPPPEERRRRRoEEMK",
    "KMRoPPTEEERRREToEMK",
    "KMMoTTTEEEEREEToMMK",
    ".KMoTTTTEEEEETToMK.",
    ".KMEoTTTTEEETToEMK.",
    ".KMMoTTTTTYYYToMMK.",
    "..KMMoTTTTTTToMMK..",
    "...KMMooTTTooMMK...",
    "....KMMMoooMMMK....",
    ".....KKKMMMKKK.....",
    "........KKK........"
  ] };

  const high = { x: -19, y: -15, rows: [
    "........KKK........",
    ".....KKKEEEKKK.....",
    "....KEERRREEEEK....",
    "...KERRRRRRREEEK...",
    "..KERRRPPooRREEEK..",
    ".KMRRWWFPTTooREEMK.",
    ".KMRRWWFTEERToEEMK.",
    ".KRRoPPPEERRRToEEK.",
    "KMRRPPPEERRRRRoEEMK",
    "KMRoPPTEEERRREToEMK",
    "KMMoTTTEEEEREEToMMK",
    ".KMoTTTTEEEEETToMK.",
    ".KMEoTTTTEEETToEMK.",
    ".KMMoTTTTTYYYToMMK.",
    "..KMMoTTTTTTToMMK..",
    "...KMMooTTTooMMK...",
    "....KMMMoooMMMK....",
    ".....KKKMMMKKK.....",
    "........KKK........"
  ] };

  const upper = { x: 1, y: -16, rows: [
    ".......KKK.......",
    "....KKKEEEKKK....",
    "...KMERRREEEMK...",
    "..KMRRPPRRREEMK..",
    ".KMRWWFPooRREEMK.",
    ".KMRWWFTEERoEEMK.",
    ".KRRPPPEERRRoEEK.",
    "KMRPPPEERRRRREEMK",
    "KMRPPTEEERRREoEMK",
    "KMMoTTEEEEREEoMMK",
    ".KMoTTTEEEEEToMK.",
    ".KMMoTTTEEEToMMK.",
    ".KMMooTTTYYYoMMK.",
    "..KMMooTTTooMMK..",
    "...KMMMoooMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  const peak = { x: -8, y: -22, rows: [
    ".......KKK.......",
    "....KKKEEEKKK....",
    "...KMERRREEEMK...",
    "..KMRRPPRRREEMK..",
    ".KMRWWFPooRREEMK.",
    ".KMRWWFTEERoEEMK.",
    ".KRRPPPEERRRoEEK.",
    "KMRPPPEERRRRREEMK",
    "KMRPPTEEERRREoEMK",
    "KMMoTTEEEEREEoMMK",
    ".KMoTTTEEEEEToMK.",
    ".KMMoTTTEEEToMMK.",
    ".KMMooTTTYYYoMMK.",
    "..KMMooTTTooMMK..",
    "...KMMMoooMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  const face = { x: -7, y: -8, rows: [
    ".......KKK.......",
    "....KKKEEEKKK....",
    "...KMERRREEEMK...",
    "..KMRRPPRRREEMK..",
    ".KMRWWFPooRREEMK.",
    ".KMRWWFTEERoEEMK.",
    ".KRRPPPEERRRoEEK.",
    "KMRPPPEERRRRREEMK",
    "KMRPPTEEERRREoEMK",
    "KMMoTTEEEEREEoMMK",
    ".KMoTTTEEEEEToMK.",
    ".KMMoTTTEEEToMMK.",
    ".KMMooTTTYYYoMMK.",
    "..KMMooTTTooMMK..",
    "...KMMMoooMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 31, 1, 1);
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
    const t = frame % 40;
    disk(-16, 5, 6, "M");
    paint(base);
    paint(core);
    paint(back);
    paint(side);
    disk(-17, 6, 5, "E");
    paint(left);
    const wave = Math.sin(t * Math.PI / 20);
    paint(high, -Math.round(wave), 0);
    paint(upper, Math.round(wave), 0);
    paint(peak, Math.round(2 * wave), Math.round(Math.sin(t * Math.PI / 10)));
    paint(middle);
    paint(front);
    paint(face, 0, Math.round(wave));
    for (const [x, y, s] of [[-13,-10,0], [-2,-17,7], [6,-12,14], [-2,-3,21], [3,7,28]]) {
      const flash = pulse(t - s, 0, 4, 5, 9);
      if (flash) shine(x, y, Math.round(2.5 * flash));
    }
    return canvas;
  };
})();
return salmonroe_16bit;
},
function(){
const driedplum_16bit = (() => {
  // 梅干し　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", M: "#5f1026", E: "#aa182c", R: "#df2c3a",
    P: "#f96b63", j: "#391327", F: "#fff2c8", m: "#811329"
  };

  const plum = { x: -24, y: -22, rows: [
    ".................KKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKKKKKKKKKKKK................",
    ".............KKKKKjjjjjMMMMMMMjKKKKKK.............",
    "...........KKKKKjMMMmmmmmmMMMMMMjKKKKKK...........",
    ".........KKKKKjMMMmmEEEEEEmmmmmmMMMjKKKKK.........",
    "........KKKKjjMMmmERRREEEEEEEEEmmmMMMjKKKK........",
    ".......KKKjjMMmEERRRRRRRRRRPPPEEEmmmMMMjKKK.......",
    ".......KKjjMMERRRRRRRRRRPPPPPPRRREEmmmMMjKKK......",
    "......KKKjMMRRRRFFPRRRRRPPPPRRRRRREEEmmmMjKKK.....",
    ".....KKKjjMRRRFFFFPmRRRRRRRRRRRRRREEEEEmmmjKKK....",
    ".....KKjjMERmFFFFPmmRRRRRRRRRRRRRRREEEEmmmMjKKK...",
    "....KKKjMERRPFFPmRRRERRRRRRRRRRRRRREEEEEmmmMjKKK..",
    "...KKKjMmRRRPPRRREEEERRRRRRRRRRRRREEEMEEmmmMMjKK..",
    "...KKjjmERRRRRREEEEERPPRRRRRRRRMEEEMMMMMEmmMMjKK..",
    "..KKKjmmMRRRRRREEEEPPRRREjjjRRMMMMMMMMMMMMmmMjKKK.",
    "..KKjMMMMMMRRREEMMMMMMjjjjjjjjMMMMMMMMMMmmmmMMjKK.",
    "..KKjmEMMMMRREMMMMMMjjjjjjmjjjjjMMMMEEEmmmmmMMjKK.",
    ".KKKMmRMMMPPEMMMMMMMMjjjmmjjjjjMMMEEEERRmmmmMMjKK.",
    ".KKjMERRMMPPMMMMMMMMMMjjjjjjjjjMMMEEERRRmmmmmMjKK.",
    ".KKjmRRRMPPPMMMMMMMMMMMMMMjjjjMMMMERRRRmmmmmmMMKKK",
    ".KKjEERRRPPREEEEEERRMMMMMMMMMMMRRMMRRRmmmmmmMMMjKK",
    ".KKMEERRRPPREEEERPPRRRMMMMEEMRRRRMMMmmmmmmmmMMMjKK",
    ".KKmEEERRRRRREEPPRRRRREEEEERRRRREEMMMmmmmmmMMMMjKK",
    "KKKmEEERRRRRRERRRRRRREEEEERRRRMEEEmMMMmmmmmMMMjjKK",
    "KKjmEEEERRREERRRRRRREEEEEMRRMMEEEEmmMMMMMmMMMMjKKK",
    "KKMmEEEEEEEERRRRRREEEEEEEMMMMEEEEmmmmMMMMmMMMMjKK.",
    "KKMmmEEEMEEEERRRREEEMMEEMMMMMEEEEmmmMMMMmMMMMMjKK.",
    "KKMMmmmEEMRREERRREMMMMMMMMMMEEEmmmMMMMmmmMMMMjjKK.",
    "KKjMmmmmEEMMRRMMMMMMMMMMMMMEEmmmmMMMMmmmMMMMMjKKK.",
    "KKjMmmmmmEEMMMMMMMMMMMMMMMmmmmmmmMMmmmmmMMMMMjKK..",
    "KKjMmmmmmEEmMMMMMMMEMMMMmmmmmmRmmmmmmmmmMMMMMjKK..",
    "KKjjMmmmmEEmmmEEEEEMMEEmmmmmRRmmmmmmmmmmMMMMjKKK..",
    "KKjjMMmmmmEEmmmEEEEEEEmmmmmRmmmmmmEEmmmMMMMMjKK...",
    "KKjjMMMmmmmmEmmEEEEEmmmmEmmmmmmmmEEEmmmMMMMjKKK...",
    "KKKjjMMMMmmmmmmmEEEmmmmEmmmmmmmmEEEmmmmMMMjKKK....",
    ".KKKjMMMMMMmmmmmEEmmmmEmmmmmmmmEEEmmMMMMMjjKK.....",
    "..KKKjjMMMMMMMmmmmmmmEmmmmmmmmEEEMMMMMMjjjKKK.....",
    "...KKKjjjMMMMMMMMmmmmmmmmmmmmMEEMMMMMMjjjKKK......",
    "....KKKjjjjMMMMMMMMmmmmmmmmMMMMMMMMMjjjjKKK.......",
    ".....KKKjjjjjjMMMMMMMMmmmMMMMMMMMjjjjjjKKK........",
    "......KKKKjjjjjjMMMMMMMMMMMMMMMjjjjjjKKKK.........",
    ".......KKKKKKjjjjjjjjjMMMMMMjjjjjjjKKKKK..........",
    ".........KKKKKKKjjjjjjjjjjjjjjjjjKKKKK............",
    "............KKKKKKKjjjjjjjKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKKKK................",
    "..................KKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 31, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const pucker = pulse(t, 4, 14, 18, 36);
    const sx = 1 - .08 * pucker;
    for (let y = -24; y <= 24; y++) {
      const yy = Math.round(y * (1 - .05 * pucker));
      const row = plum.rows[yy - plum.y];
      if (!row) continue;
      for (let x = -25; x <= 25; x++) {
        const xx = Math.round(x / sx + Math.sign(x) * Math.max(0, 1 - Math.abs(x) / 15) * pucker);
        const color = row[xx - plum.x];
        if (color) dot(x, y, color);
      }
    }
    if (pucker > .5) span(-9, -14, 3, "F");
    return canvas;
  };
})();
return driedplum_16bit;
},
function(){
const hamburgsteak_16bit = (() => {
  // ハンバーグ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#351121", j: "#581620", H: "#7d291a",
    J: "#ae421f", O: "#d96529", T: "#f59330", G: "#ffbb37",
    I: "#ffcf78", F: "#fff2c8"
  };

  const patty = { x: -26, y: -18, rows: [
    ".....................KKKKKKKKKKKKKKK.................",
    "................KKKKKKKKKKKKKKKKKKKKKKK..............",
    ".............KKKKKKKKKJJJJJJJJJDDDDKKKKKKK...........",
    "..........KKKKKKKJJJJJJHHHHHHHJJJJJJDDKKKKKK.........",
    "........KKKKKKJJJHHHHHHHHjjjjjHHHHHHJJJDDKKKK........",
    ".......KKKKJJJHHHHHHDjjjjjjHHHHjjjjDDHHJJJDKKK.......",
    "......KKKOJJHHHHDjjjjjjjJJJHJHHHHHHHjjDHHJJOKKKK.....",
    ".....KKKJJJHHHjjjjjjHJJJJHHHJJJJJHHHHHHjDHJJJKKKK....",
    "....KKKJJHHHDjjjjJJJJJJJHHHTTTTTTHHHHHHHjjDHJJDKKK...",
    "...KKKJJHHHDjjjJJJOOJJHHHHHTTTTTTHHJIIHHHjjDHJJDKKK..",
    "..KKKJJJHDDHHjJJJIIOJHHHHHHHHHHHJJJHHHHHHjjjHJJJDKK..",
    "..KKOJJHHDjjjJJIIIIHHHHHHHHHHHHHHHHHHHHHHHjjDHJJOKKK.",
    "..KKOJJHDjjjJJIIIHHHHHHJHHHHHHHHHHHHHHHHjjjjjHJJODKK.",
    ".KKKJJHDjjjJJJIIHHHHHJJJHHHHHHHHHHHHHTOOjjjjjDHJJDKK.",
    ".KKOJJHjjjHHJHHHHHHHJJJJHHHHHHHHHHHjTOOOjjjjjjDJJOKKK",
    ".KKOJJDDjHHHHJJJHHJJJJJHHHHHHHHHHHjTOOOjjjjjjjDJJODKK",
    ".KKOOJDDjjHHHHJHJJJJJHHHHHHHHHHHHjOOOOjjjjjjjDDDOODKK",
    "KKKJOJJDDjHHHHHHJJJHHHHHHHHHHHHHHjOOjjOOHHjjDDDDOHDKK",
    "KKDJOJJDDjjJJHHHHHHHHHHHHHHjjHHHHjjjOOHHjjjDDDDJOHDKK",
    "KKDJOOJJDDjJTJHHHHHHJJHHHjjjjOOOOjjjHHjjjjDDDDDOOHDKK",
    "KKDJJOOOODjjJTTHHHJJHHHjjjjjjjjjjjjjjjjjjDDDDDOOHHDKK",
    "KKDDJHOOOODjjJJHHHHHHjjjjjjjjjjjjjjjjjjjDDJDDDOHHDDKK",
    "KKDDHHHOOODjjjjjjHJJjjjjjjjjDDjjjjjjjjjDDJJJOOHHHHKKK",
    "KKDHHHHHOOODjjjjjHHHjjjjjjjDDDDDjjjjDDDDDJJOOHHJHjKK.",
    "KKDjHHHHHOODjjjjDDDjjjTTjjDDDDDDDDDDDDDOOOOOOJJHHHKK.",
    "KKDDjHHHjHDDDDDDDDDDjjTTDDDDDHJJDDDDDOOOOOHHHJJHHjKK.",
    "KKKDDjjjHjHDDDDOOOODDDjDDDDDJJTTTOOOOOOHHHOJJHJHjDKK.",
    ".KKDDjjjjJHjHHHJJOOODDDDDDDDOOOOOOOOHHHHHHHJJHHjDKKK.",
    ".KKKDDjHHHjJHjHHHHHHDDDDDDDOOOOJJHHHOJJHHHHHJHjDKKK..",
    "..KKKDDjjjHHjHHOOOHJJDDDDDHHHHHHHOJJHJJHHHHjHjDKKK...",
    "...KKDDDDjjjHHHHjJHHJHHJJHHHHHJJHJJJHHJHjHjjjDKKK....",
    "...KKKDDDDDjHHHjJJHjJHjJJHHHHHHJHHJJHjHjjjDDDKKK.....",
    "....KKKKDDDDjjjHHHjHHjJJJHjHHHjJHjHHjjjDDDDKKKK......",
    ".....KKKKKDDDDDjjjjjjjHHHjHHHjHHjjjjDDDDDKKKKK.......",
    ".......KKKKKDDDDDDDDDDjjjHjjjjjjDDDDDDDKKKKK.........",
    ".........KKKKKDDDDDDDDDDDDDDDDDDDDDDKKKKKK...........",
    "...........KKKKKKKKKKDDDDDDDDDKKKKKKKKKK.............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKKKK......................"
  ] };

  const juice = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KTTTK..",
    ".KIFFTTK.",
    "KJIFFTTJK",
    "KJIIITTJK",
    "KJJTTTJJK",
    ".KJJJJJK.",
    "..KJJJK..",
    "...KKK..."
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
    paint(patty);
    for (const [x, y, delay] of [[-7, -5, 0], [8, -3, 11], [-1, 4, 26]]) {
      const age = t - delay;
      const heat = pulse(age, 0, 6, 8, 11);
      if (heat > .23) stretch(juice, 0, 2, heat, heat, x, y);
      if (age > 9 && age <= 16) {
        for (const side of [-1, 1]) {
          const dx = side * Math.round((age - 8) * .65);
          const dy = Math.round(6 - (age - 13) ** 2 * .39);
          disk(x + dx, y - dy, 1, side > 0 ? "G" : "I");
        }
      }
    }
    return canvas;
  };
})();
return hamburgsteak_16bit;
},
function(){
const soba_16bit = (() => {
  // ざるそば　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#553429", W: "#fffefa", H: "#8e3920",
    J: "#b2501e", O: "#d9711a", T: "#f59330", I: "#ffcf78",
    F: "#fff3c8", y: "#a87b5c", w: "#dfc297"
  };

  const basket = { x: -26, y: -14, rows: [
    ".....................KKKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKKIIIIIIIIIKKKKKKKKKK............",
    "..........KKKKKKIIIIIIHHHHHHHHHIIIIIIKKKKKK..........",
    "........KKKKKIIIIHHHHITHITHITHIHHIHHIIIIKKKKK........",
    "......KKKKKIIIHHHHITHITHITHITHITHITHIHHIIIKKKKK......",
    ".....KKKKIIHHHHITHITHITHITHITHITHITHITHIHHIIKKKK.....",
    "....KKKIIIHHITHITHITHITHITHITHITHITHITHITHIIIIKKK....",
    "...KKKIIHHTHITHITHITHITHITHITHITHITHITHITHIHHIIKKK...",
    "..KKKIIHHITHITHITHITHITHITHITHITHITHITHITHITHIIIKKK..",
    ".KKKIIHTHITHITHITHITHITHITHITHITHITHITHITHITHIHIIKKK.",
    ".KKIIHHTHITHITHITHITHITHITHITHITHITHITHITHITHIHHIIKK.",
    ".KKIIHTTHITHITHITHITHITHITHITHITHITHITHITHITHITHIIKK.",
    "KKKIIHTTHITHITHITHITHITHITHITHITHITHITHITHITHITHIIKKK",
    "KKIIHTTTHITHITHITHITHITHITHITHITHITHITHITHITHITTHIIKK",
    "KKIIHTTTHITHITHITHITHITHITHITHITHITHITHITHITHITTHIIKK",
    "KKIIOTTTHITHITHITHITHITHITHITHITHITHITHITHITHITTOIIKK",
    "KKTIOHTTHITHITHITHITHITHITHITHITHITHITHITHITHITHOITKK",
    "KKJIOHTTHITHITHITHITHITHITHITHITHITHITHITHITHITHOIJKK",
    "KKHIOOHTHITHITHITHITHITHITHITHITHITHITHITHITHIHOOIHKK",
    "KKHTIOHTHITHITHITHITHITHITHITHITHITHITHITHITHIHOITHKK",
    "KKKJTOIHHITHITHITHITHITHITHITHITHITHITHITHITHIIOTJKKK",
    ".KKHJOIOHHTHITHITHITHITHITHITHITHITHITHITHIHHOIOJHKK.",
    ".KKKHTTOIIHHITHITHITHITHITHITHITHITHITHITHIIIOTTHKKK.",
    "..KKHJTOTIOHHHHITHITHITHITHITHITHITHITHIHHOITOTJHKK..",
    "..KKKHJOTTOIIIHHHHITHITHITHITHITHITHIHHIIIOTTOJHKKK..",
    "...KKKHHJTOTTIIOIHHHHITHITHITHIHHIHHIOIITTOTJHHKKK...",
    "....KKKHHJOTTTTOIIIIIIHHHHHHHHHIIIIIIOTTTTOJHHKKK....",
    ".....KKKHHHJJTTOTTTTOTIIIIOIIIITOTTTTOTTJJHHHKKK.....",
    "......KKKKHHHJJOJTTTOTTTTTOTTTTTOTTTJOJJHHHKKKK......",
    ".......KKKKKHHHHHJJJOJTTTTOTTTTJOJJJHHHHHKKKKK.......",
    ".........KKKKKHHHHHHOHJJJJOJJJJHOHHHHHHKKKKK.........",
    "...........KKKKKKHHHHHHHHHHHHHHHHHHHKKKKKK...........",
    ".............KKKKKKKKKHHHHHHHHHKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKK................",
    ".....................KKKKKKKKKKK....................."
  ] };

  const noodles = { x: -21, y: -18, rows: [
    "...............KKKKKKKKKKKKK...............",
    "............KKKDDDDDDDDDDDDDKKK............",
    "..........KKDDDDwwwwwwwwwwwDDDDKK..........",
    "........KKDDDwwwwyyyyyyyyywwwwDDDKK........",
    ".......KDDDDDyyyyDDDDDDDDDyyyywwDDDK.......",
    "......KDDwDwDDDDwwwwwwwwwwwDDDyywwDDK......",
    "......KDwyDywDDwyyyyyyyyyyywwwwDyywDK......",
    ".....KDDyDDDywDyDDDDDDDDDDDyyywwwDyDDK.....",
    "....KDDDDwDDDwDDwwwwwwwwwwwwDDyyywDDDDK....",
    "...KDDDDDywDDyIIyyyyyyyyyyywwwDDDyDwwDDK...",
    "..KDDDDDDDywDDDwIIDDDDDDDDDyyyDwwwDyyDDDK..",
    ".KDDwDDDwwDywDDyDwwwDDDDDDDDDwwyyyDwwDDDDK.",
    ".KDDDwDDyyDDywwDDyyyDwwwwwwwDyyDDwwyyDDDDK.",
    ".KDDDwDDwwwDDyywDDDwwyyyyyyywwDDDyyDDDDDDK.",
    "KDDDDywDyyyDHHDyDwwyyDDDDDDDyyDDDwDDDwDDDDK",
    "KDDDwDywFFDDHDDwwyyDDDwwwwwwDDDwwyDDDwDDDDK",
    "KDDDwDDyDwFFDDDyyDDDwwyyyyyyDwwyyDDDDwDDDDK",
    ".KDDwDDwDyDwwwwwDDDDyyDDDwwwwyyDDwDDwDDDDK.",
    ".KDDwDDwwDDyyyyywwwwwwwwwyyyyDDwDywDwDDDDK.",
    ".KDDDwDyywwDDwDDyyyyyyyyyDDDwwDyDDyDyDDDDK.",
    "..KDDywDDyyDwyDDwDDDDDDDwwwwyyDDDwDDDDDDK..",
    "...KDDywwDDDyDDDwDwwwwwwyyyyDDDwwyDDDDDK...",
    "....KDDyywwwDDDwyDyyyyyyDDDDDwwyyDDDDDK....",
    ".....KDDDyyywwDyDwDDDDDDDwwwwyyDDDDDDK.....",
    "......KKDDDDyyDDDywwwwwwwyyyyDDDDDDKK......",
    "........KKDDDDDDDDyyyyyyyDDDDDDDDKK........",
    "..........KKKDDDDDDDDDDDDDDDDDKKK..........",
    ".............KKKKKDDDDDDDKKKKK.............",
    "..................KKKKKKK.................."
  ] };

  const strand = { x: -17, y: -1, rows: [
    "DwD..............................",
    "DwwD.............................",
    "DywwD.........................DwD",
    "DDywwD.......................DwwD",
    ".DDywFFD...................DwwwyD",
    "..DDyyFFFD...............DwwwyyDD",
    "...DDDyyFFFFFD........DwwwwyyDDD.",
    ".....DDDyyyyFwwwwwwwwwwyyyyDDD...",
    ".......DDDDDyyyyyyyyyyyDDDDD.....",
    "...........DDDDDDDDDDDDD........."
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
    const t = frame % 62;
    paint(basket);
    paint(noodles);
    const slide = pulse(t, 3, 18, 25, 49);
    bend(strand, (_, y) => .24 * y * slide, Math.round(3 * slide));
    if (t < 34) {
      const x = t - 17;
      const level = Math.round(3 * Math.sin(t * Math.PI / 17));
      shine(x, level - 7, Math.round(1.6 * Math.abs(Math.sin(t / 4))), "F");
    }
    return canvas;
  };
})();
return soba_16bit;
},
function(){
const kamaboko_16bit = (() => {
  // かまぼこ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefd", F: "#fff6df", m: "#961f45",
    r: "#d03c6a", p: "#ff80a2", u: "#ffccd5", t: "#ffdaaf"
  };

  const slice = { x: -26, y: -20, rows: [
    "....................KKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKKKKK................",
    "...............KKKKKKmmmmmmmmmmmmmKKKKK..............",
    ".............KKKKKmmmrrrruuuuuuurrrmKKKKK............",
    "............KKKKmmrruuuuuuuuuuuuuuuupmKKKKK..........",
    "...........KKKmmrruuuuuuuuuuuuuuuppppppmKKKKK........",
    ".........KKKKmmruuuuuuuuuuuuuppppppppppprmKKKK.......",
    "........KKKKmruuWWuuuuuuupppppppppppppppprrmKKK......",
    ".......KKKmmuuWWWWuuuuppppppppppppppppppppprmKK......",
    "......KKKmmuWWWWpppppprrrrrpppppppppppppppppmKKK.....",
    "......KKmruWWWpppprrrrrrrrrrrrrppppppppppppprmKKK....",
    ".....KKKruuWWpprrrrrrruuuurrrrrrrrppppppppppprmKKK...",
    ".....KKmpuuuprrrrruuuuuuuuuuuurrrrrpppppppppprrmKK...",
    "....KKKruupprrruuuuuFFFFFFFuuuuuurrrpprppppppprmKKK..",
    "...KKKmuuprrruuuFFFFFFWWWWWFFFFuuurrrrprrrrppprrmKK..",
    "...KKmuuprrruuFFFWWWWWWWWWWWWFFFFuurrrrprrrrrrrrmKKK.",
    "..KKKmpprruuuFFWWWWWWWWWWWWWWWWWFFuuurrrprrrrrrrrmKK.",
    "..KKmrppruuuFWWWWWWWWWWWWWWWWWWWWWFFuurrrprrrrrrrmKK.",
    "..KKmppruuFFWWWWWWWWWWWWWWWWWWWWWWWFFuurrpprrrrrrmKK.",
    ".KKKrprruFFWWWWWWWWWWWWWWWWWWWWWWWWWFFurrrprrrrrrmKKK",
    ".KKmrrruuFFWWWWWWWWWWWWWWWWWWWWWWWWWFFuurrpprrrrrrmKK",
    ".KKmprruFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFurrrprrrrrrmKK",
    ".KKmrruuFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFuurrprrrrrrmKK",
    "KKKprruFWWWWWWWWWWWWWWWWWWWWWWWWFWWWWWFFurrprrrrrrmKK",
    "KKmpruuFWWWWWWWWWWWWWWWWWWWWWWWFFFWWWWWFuurrprrrrrmKK",
    "KKmrruFWWWWWWWWWWFWWWWWWWWWWWWWWFWWWWWWFFurrprrrrrmKK",
    "KKmrruFWWWWWWWWWFFFWWWWWWWWWWWWWWWWWWWWFFuurprrrrrmKK",
    "KKmrruFWWWFFFWWWWFWWWWWWWWWWWWWWWWWWWWWWFuurprrrrrmKK",
    "KKprruFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFuurprrrrrmKK",
    "KKpruuWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFuurprrrrrmKK",
    "KKrruFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFurrrrrrrmKK",
    "KKrruFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFurrrrrrmKKK",
    "KKrruFFFFttttttttttttttttttttttttttttttttFurrrrmmKKK.",
    "KKrruFFFFttttttttttttttttttttttttttttttttFurrrmmKKK..",
    "KKKrrrFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFurrmKKKK...",
    ".KKrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrKKKK....",
    ".KKKKKKmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmKKK......",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const t = frame % 44;
    const wobble = Math.sin(t * Math.PI / 17) * pulse(t, 0, 6, 12, 41);
    bend(slice, (_, y) => Math.max(0, 15 - y) * .105 * wobble);
    return canvas;
  };
})();
return kamaboko_16bit;
},
function(){
const porkbun_16bit = (() => {
  // 肉まん　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", A: "#b2907c", C: "#ddc6aa", W: "#fffefa",
    I: "#ffdeb3", F: "#fff6df", y: "#b0734d", w: "#dda77d"
  };

  const bun = { x: -25, y: -22, rows: [
    ".......................KKKK........................",
    ".....................KKKKKKKK......................",
    "...................KKKKKyyKKKKK....................",
    "..................KKKKyyywFyKKKKK..................",
    "..................KKyyWWWWWWWyKKKK.................",
    ".................KKKyyWWWWWyFWIIKKKK...............",
    "...............KKKKIFFFyyyFFFyWFIKKKK..............",
    "..............KKKKIFFFFyFFFFywwWFFyKKKK............",
    ".............KKKwIFFywwyFFFFyywwwwFyKKKK...........",
    "...........KKKKIFFwwwwywFFyyyyWwwwwwIyKKKK.........",
    ".........KKKKKIwwwwwwywwywwyWWWWwwwwwIwKKKK........",
    "........KKKKwwwwwwwWWIwyyywwwwWWWwwwwFIwwKKK.......",
    ".......KKKyIwwwwwwIIIIwWWWwwwwWWWWwwwwFIwwKKK......",
    "......KKKywwwwwwIIIIIIWWWWWwwwwWWWWwwwwIIwwKKK.....",
    ".....KKKFwwwwWIIIIIwIIWWWWWWwwwWWWWWWwwwIIwyKKK....",
    "....KKKFwwWWIIIIIWWwIIWWWWWWwwwWWWWIIWwwFIwwyKK....",
    "....KKIFFWIIIIIWWWwwIIWWWWWWWwwwWWWIIIWFwFIwwKKK...",
    "...KKKFFWWIIIWWWWwwwIIWWWWWWWwwwWWWWIIIWFFIIwwKKK..",
    "...KKIFWIIIWWWWWWwwIIIWWWWWWWwwwWWWFFIIWFFIIwwyKK..",
    "..KKKFWWIIIWWWWWwwwIIWWWWWWWWWwwWWFFFIIIFFIIIwwKKK.",
    "..KKIWWWWWWWWWWWwwIIIWWWWWWWWWwWWWFFFFIIIFFIIwwyKK.",
    "..KKFWWWWWWWWWWWwwIIWWWWWWWWWWwWWFFFFFFIIFFIIIwyKK.",
    ".KKKFFWWWWWWWWWWwIIWWWWWWWWWWWwWWFFFFFFFFFFIIIwyKK.",
    ".KKFFFWWWWWWWWWwwIWWWWWWWWWWWWWWFFFFFFFFFFFIIIwyKKK",
    "KKKIFFWWWWWWWWWwIIWWWWWWWWWWWWWFFFFFFFFFFFFIIIwyyKK",
    "KKIIIFFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIIIwyyKK",
    "KKIIIIFFFFFFWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFIIIIwyyKK",
    "KKwIIIFFFFFFFFFWWWWWWWWWWWFFFFFFFFFFFIIIFIIIIIwyyKK",
    "KKwwIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIwyyKK",
    "KKywwIIIFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIFFIIIIIIwyKKK",
    "KKywwIIIIIFFFFFFFFFFFFFFFFFFFFFFIIIFFFFIIIIIIwwyKK.",
    "KKKwwwIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIwwyyKK.",
    ".KKywwwIIIIIIIFFFFFFFFFFFFFFFFFFFFFFIIIIIIIwwwyyKK.",
    ".KKyywwwIIIIIIIIFFFFFFFFFFFFFFFFFFIIIIIIIwwwwyyKKK.",
    ".KKyyywwwwIIIIIIIIFFFFFFFFFFFFFFIIIIIIIIwwwwwyyKK..",
    ".KKKyyywwwwwIIIIIIIIIIIIIIIIIIIIIIIIIIwwwwwwyyKKK..",
    "..KKKyyywwwwwwIIIIIIIIIIIIIIIIIIIIIwwwwwwwyyyKKK...",
    "...KKKyyyywwwwwwwwwwwwwwwwwwwwwwwwwwwwwwyyyyyKK....",
    "....KKKyyyyywwwwwwwwwwwwwwwwwwwwwwwwwwyyyyyyKKK....",
    ".....KKKKyyyyywwwwwwwwwwwwwwwwwwwwwwyyyyyyKKKK.....",
    "......KKKKKyyyyyyyyyyyyyyyyyyyyyyyyyyyyyKKKKK......",
    "........KKKKKyyyyyyyyyyyyyyyyyyyyyyyyyKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const vapor = { x: -2, y: -10, rows: [
    "...CWW",
    "..CWWW",
    "..CWW.",
    ".CWWW.",
    "CWWW..",
    "CWCC..",
    "..CCC.",
    "..ACC.",
    ".AACC.",
    ".AAW..",
    "AAW...",
    "AA...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 38, 1, 1);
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
    const t = frame % 60;
    const fluff = pulse(t, 2, 17, 21, 39);
    stretch(bun, 0, 16, 1 + .03 * fluff, 1 + .08 * fluff);
    for (const start of [5, 32]) {
      const age = t - start;
      const steam = pulse(age, 0, 8, 12, 24);
      if (steam < .28) continue;
      const x = Math.round(Math.sin(age / 4) * 3) + (start < 20 ? -2 : 3);
      stretch(vapor, 0, 0, steam, steam, x, -19 - Math.round(age * .22));
    }
    return canvas;
  };
})();
return porkbun_16bit;
},
function(){
const creambun_16bit = (() => {
  // クリームパン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#8e3920", J: "#b2501e", O: "#d9711a",
    T: "#f59330", G: "#ffbb37", Y: "#ffe579", I: "#ffcf78",
    F: "#fff2c8"
  };

  const bread = { x: -26, y: -20, rows: [
    ".....................KKKKKKKKKK......................",
    "....................KKKKKKKKKKKK.....................",
    "..................KKKKHHHHHHHHKKK....................",
    ".................KKKKHHHHTTOHHHKKKK..................",
    "................KKKHHHTTIITTTHHHKKKK.................",
    "...............KKKHHTTIIIIIIITHHHHKKKKKKKKK..........",
    "...............KKHHOIIIFFIIIIIITHHHKKKKKKKKK.........",
    "...............KKHHTIFFFFIIIIITTTHHHHHHHHHKKKK.......",
    "..............KKKHOTFFFFIIIITTTTTHHHHHJJJJHKKKK......",
    ".........KKKKKKKHHOTFFIIIIITTTTTTHHHJOOOIOJHHKKK.....",
    ".......KKKKKKKKKHHOIIIIIITTTTTTTJHHJOTTIIIIJHHKKK....",
    ".....KKKKKHHHHHHJHTIIIITTTTTTTTTHHHJTTIIIIIIJHHKK....",
    "....KKKKHHHJJJJHHHTIITTTTTTTTTTTHHJTTIIIIITTJHHKK....",
    "...KKKHHJIIIJOJJHHJTTTTTTTTTTTTTHJJTIITTTTTTTJHKKK...",
    "...KKHJJIIIIIIIJHHHTTTTTTTTTTTTTJJTTTTTTTTTTTOJHKK...",
    "..KKKHIIIFFIIIIJJHHTTTTTTTTTTTTJJJTTTTTTTTTTTOJHKK...",
    "..KKHIIFFFFIIIIJJHHJTTTTTTTTTTTJJTTTTTTTTTTTJJJHKKK..",
    ".KKKIIIFFFIIIIIJJJHJTTTTTTTTTTTJJTTTTTTTTTTJJJJHHKK..",
    ".KKHIIIIIIIIITTTJJJJTTTTTTOOOOTJTTTTTTTTTTJJJJJHHKKK.",
    "KKKHIIIIIIITTTTTJJJTTTOOOOTTTTJJTTTTTTTTTJJJOJJJHHKK.",
    "KKHJTIIIITTTTTTTJJJTTTTTTTTTTTJTTTTTTTTJJJJTTTTJHHKKK",
    "KKHOTIIITTTTTTTTJJJTTTTTTTTTTTTTTTTTTJJJJJTTTTTJJHHKK",
    "KKJOOITTTTTTTTTTTJJTTTTTTTTTTTTTTTTJJJJJTTTTTTTOJHHKK",
    "KKHOOTTTTTTTTTTTTJTTTTTTTTTTTTTTTTJJTTTTTTTTTTTOOJHKK",
    "KKHJOTTTTTTTTTTTTJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHKK",
    "KKKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHKK",
    ".KKHOOOOTTTTTTTTTGIIGTTTTTTTTTTTTTTTTTTTTTTTTOOOJJHKK",
    ".KKHHOOOOOTTTTTTTGGGIIIGGGTTTTTTTTTTTTTTTTTOOOOOJJHKK",
    ".KKHHJOOOOOOTTTTTTTTGGGGGGGGGTTTTTTTTTTTOOOOOOOOJJHKK",
    ".KKKHIIJOOOOOOTTTTTTTTTTTGGGGTTTTTTTTTOOOOOOOOOJJHKKK",
    "..KKKHIIIIOOOOOOOOTTTTTTTTTTTTTTTTOOOOOOOOOOOJJJHKKK.",
    "...KKKIIIIIIIOOOOOOOOOOOTTTTTTOOOOOOOOOOOOOJIIJHHKK..",
    "....KKKIIIIIIIIIIOOOOOOOOOOOOOOOOOOOOOOOOIIIIHHHKKK..",
    ".....KKKHIIIIIIIIIIIIIIOOOOOOOOOOIIIIIIIIIIIHHHKKK...",
    "......KKKKHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJHHKKKK....",
    ".......KKKKKHHIIIIIIIIIIIIIIIIIIIIIIIIIIIHHKKKKK.....",
    ".........KKKKKHHIIIIIIIIIIIIIIIIIIIIHHHHHKKKKK.......",
    "...........KKKKKHHHHHHHHHHHHHHHHHHHHHHHKKKKK.........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const custard = { x: -12, y: -11, rows: [
    ".G.....",
    ".YYG...",
    ".YYGG..",
    "GYYYG..",
    "GFFYGG.",
    "GFFYYGH",
    "GFFYYGH",
    "GYYYYGH",
    "GYYYGGH",
    "HGYYGHH",
    ".HHGHH.",
    "...H..."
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
    const show = pulse(t, 3, 17, 21, 37);
    paint(bread);
    if (show > .08) stretch(custard, -9, -4, show, show, 0, Math.round(show * 2));
    return canvas;
  };
})();
return creambun_16bit;
},
function(){
const yokan_16bit = (() => {
  // ようかん　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#320e21", M: "#621630", E: "#962940",
    R: "#ce6163", P: "#de8584", j: "#421024", H: "#4f1427",
    m: "#812339", r: "#aa3c48", u: "#ffe1b9"
  };

  const block = { x: -25, y: -19, rows: [
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "............KKKKrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrKK.",
    "...........KKKDrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrjKK.",
    ".........KKKKrrruuuuummmmmmmmmmmmmmmmmmmmmmmrrjjKK.",
    "........KKKKrrrPPPmmmmmmmmmmmmmmmmmmmmmmmmmrrjjjKK.",
    "......KKKKDrrPPPPmmmmmmmmmmmmmmmmmmmmmmmmrrrjjjjKK.",
    ".....KKKKrrrPPPPmmmmmmmmmmmmmmmmmmmmmmmmrrjjjMjjKK.",
    "....KKKDrrrPPPmmmmmmmmmmmmmmmmmmmmmmmmmrrjjjRMjjKK.",
    "..KKKKDrrrmPPmmRRRRRRRRmmmmmmmmmmmmmmrrrjjjRMMjjKK.",
    ".KKKKrrrrmmmmmmmmmmmmmmmmmmmmmmmmmmmrrrjjRRMMMjjKK.",
    "KKKDrrrrmmmmmmmmmmmmmmmmmmmmmmmmmmrrrjjjRMMMMMjjKK.",
    "KKDPPuuuuuuuuuuPPPPPPPPPPPPPPPPPPPPrjjjRMMMMMMjjKK.",
    "KKDPPuuuuuuuuuuPPPPPPPPPPPPPPPPPPPPHjRRMMMMMMMjjKK.",
    "KKDmmmRRRRRRRRRRRRmmmmmmmmmmmmmmmmmHRjMMMMMMMMjjKKK",
    "KKDPPPPPPmmmmmmmmmmmmmmmmmmmmmmmmmmHjMMMMMMMMMjjDKK",
    "KKDPRRPPPmmmmmmmmmmmmmmmmmmmmEEEEmmHjMMMMMMMMMMjDKK",
    "KKDPRRRRmmmmmmmmmmmmmmmmmmmmmEEEEmmHjMMMMMMMMMMjDKK",
    "KKDPRRRRmmmmmmmmmmmmmmmmmmmmmEEEEmmHEEMMMMMMMMMjDKK",
    "KKDPRREEmmmmmmmmmmmmmmmmmmmmmEEEEmmHEEMMMMMMMMMjDKK",
    "KKDPRREEmmmmmmmmmmmmEEmmmmmmmEEEEmmHEEMMMMMMMMMjDKK",
    "KKDPRREEmmmmMMmmmmmmmmmmmmmmmEEEEmmHEEMMMMMMMMMjDKK",
    "KKDPEEEEmmmmmmmmmmmmmmmmmmmmmEEEEmmHEEMMMMMMMMMjDKK",
    "KKDPEEEEmmmmmmmmEEEmmmmmmmEEEEEEEmmHEEMMMMMMMMMjDKK",
    "KKDPEEEEmmmmmmmmmmmmmmmmmmmmmEEEEmmHEEMMMMMMMMMjDKK",
    "KKDPmmmmmMMmmmmmmmmmmmmmmmmmmEEEEmmHEEMMMMMMMMjjDKK",
    "KKDPmmmmmEEmmmmmmmmmmmmmmmmmmEEEEmmHEEMMMMMMMjjjDKK",
    "KKDmmmmmmmmmmmmmmmmEEmmmmmmmmEEEEmmHEEMMMMMjjjjDDKK",
    "KKDmmmmmmmmmmmmmmmmmmmmmmmmmmEEEEmmHEEMMMMjjjjDDKKK",
    "KKDmmmmmmmmmRRRmmmmmmmmmmmmmmRRREmmHjMMMMjjjDDDKKK.",
    "KKDmmmmmmmrrrrrmmmmmmmMMMmmmmEEEEmmHjMMjjjjDDKKKK..",
    "KKDmmmmmmmmmmmmmmmmmmmmmmmmmmEEEEmmHjMjjjjDDKKKK...",
    "KKDmmmMMMMMMMMMMMMMMMMMMMMMMMMMMMmmHjjjjDDDKKK.....",
    "KKDmmmMMMMMMMMMMMMMMMMMMMMMMMMMMMmmHjjjDDKKKK......",
    "KKDmmmMMMMMMMMMMMMMMMMMMMMMMMMMMMmmHjjDDKKKK.......",
    "KKDmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmjDDDKKK.........",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..........",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...........",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 32, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const shake = pulse(t, 1, 9, 13, 31) * Math.sin(t * Math.PI / 8);
    bend(block, (_, y) => (15 - y) * shake * .075);
    const pos = t * 2 - 28;
    if (pos < 24) {
      for (let y = -15; y <= -9; y++) {
        const x = pos - (y + 12);
        if (x > -26 - y && x < 1 - y) span(x, y, 3, "u");
      }
    }
    return canvas;
  };
})();
return yokan_16bit;
},
function(){
const flatbread_16bit = (() => {
  // ナン　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#8e3920", J: "#b45a22", O: "#db832f",
    T: "#faad4d", Y: "#ffe579", I: "#ffce85", F: "#ffe9ac"
  };

  const bread = { x: -26, y: -25, rows: [
    "..........................................KKKKK......",
    "........................................KKKKKKKKKKK..",
    ".......................................KKKKHHOKKKKKK.",
    ".....................................KKKKHHOIIIIIHKK.",
    "...................................KKKKKHHIIIFFFIHKKK",
    "..................................KKKKHHIIFFFFFFIIHKK",
    "................................KKKKHHOIFFFFFFFFFIHKK",
    "..............................KKKKKHHIFFFFTTTTFFFIHKK",
    "............................KKKKKHHIFFFFTTTTTFFFIHHKK",
    "..........................KKKKKHHIFFFFTTOOOTFFFFIHKKK",
    ".........................KKKKHHIFFFFTTTOOOOOFFFIOHKK.",
    ".......................KKKKHHIFFFFTTTTTTOOOFFFIIOKKK.",
    ".....................KKKKKHIFFFFTTTOJOTTTTFFFFIOHKK..",
    "...................KKKKKHIFFFFTOTTOJJJOTTFFFFIIOKKK..",
    ".................KKKKKHIFFFFFTOOOOJHHJJOTFFFIIOHKK...",
    "................KKKKHIFFFFFTTTTOIYOJJJOOFFFFIIOKKK...",
    "...............KKKHIFFFFFFTIIIIIIOOOJOOOFFFIIOHKK....",
    "..............KKKIFFFFFFTIJJJIIIIIOOOOOFFFFIIOHKK....",
    "............KKKKIFFFFFFIJJHHJJJIIIIOOOTFFFIIOHKKK....",
    "...........KKKKIFFFFFIIYOOJJJOOOIIIITTTFFFIIOHKK.....",
    "..........KKKIIFFFFIIIIIOOOOOOOIIIIITTTFFFIIHHKK.....",
    ".........KKKIFFFFIIIIIIIIIOOOIIOOOIITTTFFIIOHKKK.....",
    "........KKKIFFFFIIIIIIIIIIIIIIOOOOOIITFFFIIHHKK......",
    "......KKKKIFFFFIIIIIIIIIIIIIIIIOOOIIIIIFIIIHHKK......",
    ".....KKKKIFFFTIIIIIIIIIIIIIIIIIIIIIIIIIFIIOHKKK......",
    "....KKKIIFFTTIIIIIIIIIIIIIIIIIIIIIIIIIFFIIHHKK.......",
    "...KKKIIFFTTIIIJJJIIIIIIIIIIIIIIIIIIIIFIIIHHKK.......",
    "...KKIIFFFTIIIJHHJJIIIIIIIIIIIIIIIIIIFFIIOHKKK.......",
    "..KKKIFFFFIIIYOJJJOOIIIIIIIIIIIIIIIIIFFIIHHKK........",
    "..KKIFFFFIIIIIOOOOOIIIIIIIIIIJJJIIIIFFIIIHHKK........",
    ".KKKFFFFFJJJIIIOOOIIIIIIIIIIJHHJJIIIFFIIOHKKK........",
    "KKKHIFFOJJJJJOIIIIIIIIIIIIIYOJJJOOIFFFIIHHKK.........",
    "KKHIIFOJJHHJJJOIOIIIIIIIIIIIOOOOOIFFFIIOHHKK.........",
    "KKHIIIYOJJJJJOOOOOIIIIIIIIIIIOOOTTFFFIIOHKKK.........",
    "KKHOIIOOOJJJOOOIOIIIIIIIIIIIIITTTFFFFIOHHKK..........",
    "KKKOIIIOOOOOOOIIIIIJJJIIIIIIITTTFFFFIIOHKKK..........",
    ".KKHOIIFFOOOITTTIJJHHJJJIIITTTTFFFFFIOHHKK...........",
    ".KKHOOIIFFFFTTTTYOOJJJOOOITTTTFFFFFIIOHHKK...........",
    ".KKHHOIIFFFFFTTTTOOOOOOOTTTTFFFFFIIIOHHKKK...........",
    ".KKKHOOIIFFFFFFTTTTOOOTTOTTFFFFFIIIOOHHKK............",
    "..KKKHOIIIIFFFFFFFFFTTTOOOFFFFFIIIOOHHKKK............",
    "...KKKOOIIIIIFFFFFFFFFFFOFFFFIIIIOOHHKKK.............",
    "....KKHOOOIIIIIFFFFFFFFFFFIIIIIOOHHHKKK..............",
    "....KKKHHOOOIIIIIFFFIIIIIIIIIIOOHHHKKK...............",
    ".....KKKHHHHOOIIIIIIIIIIIIIOOOOHHKKKK................",
    "......KKKHHHHHHHIIIIIOOOOOOOOHHHKKKK.................",
    ".......KKKKHHHHHHHHHHHHHHHHHHHHKKK...................",
    "........KKKKKKKHHHHHHHHHHHHHKKKKK....................",
    "..........KKKKKKKKKHHHHHKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKK........................",
    "..................KKKKKKK............................"
  ] };

  const air = { x: -9, y: -3, rows: [
    "....TTTTT....",
    "..TTJJJTTTT..",
    ".TTOJJJOTTTT.",
    "ITOOOOOOOTIT.",
    "IIIOOOOOTTITO",
    "IIITOOOTTIITO",
    "OIIITTTIIITTO",
    ".OIIIIIIITTO.",
    ".OOOTTTTTOOO.",
    "..OOOOOOOOO..",
    ".....OOO....."
  ] };

  const crust = { x: -3, y: 10, rows: [
    "...IIIIIT....",
    ".IFFFFFIIIT..",
    "IFFFFFFOOOIT.",
    "IIFFFFOOOOOTO",
    "IIIIIIIOOOITO",
    "OIIIIIIIIITOO",
    ".OOIIIIITOOO.",
    "..OOOOOOOOO..",
    ".....OOO....."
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
    const dough = pulse(t, 1, 13, 20, 32);
    const edge = pulse(t, 15, 27, 33, 48);
    paint(bread);
    stretch(air, -3, 4, .55 + dough * .55, .5 + dough * .6);
    stretch(crust, 3, 16, .7 + edge * .4, .55 + edge * .7);
    return canvas;
  };
})();
return flatbread_16bit;
}
]);
