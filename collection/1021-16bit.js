window.pixelBatch("1021-16bit",[
function(){
const warehouse_16bit = (() => {
  // 倉庫　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", G: "#ffbf2f",
    a: "#162b61", b: "#23549e", c: "#318ee2", d: "#82e6ff"
  };

  const shed = { x: -2, y: -2, rows: [
    ".......................KKKKKKKK........................",
    ".....................KKKKKKKKKKKK......................",
    "...................KKKKKccbbaaKKKKK....................",
    "................KKKKKKccbbbbbbaaKKKKKK.................",
    "..............KKKKKKccbbbbaaaabbaaKKKKKK...............",
    "............KKKKKcccbbbbaaDDDaaabbaaaKKKKKK............",
    ".........KKKKKKccbbbbbaaDDDDDDDaaabbbaaKKKKKK..........",
    ".......KKKKKKccbbbbaaaDDDDCCCDDDDDaaabbaaaKKKKK........",
    ".....KKKKKcccbbbbaaDDDDDCCCCCCCDDDDDaaabbaaaKKKKKK.....",
    "...KKKKKccbbbbaaaDDDDCCCCCCCCCCCCCDDDDDaabbaaaKKKKKK...",
    ".KKKKKccbbbbaaDDDDDCCCCCCCCCCCCCCCCCDDDDDaabbbaaaKKKKK.",
    "KKKKccbbbbaaDDDDCCCCCCCCCCCCCCCCCCCCCCCDDDDDaabbaaaKKKK",
    "KKbbbbbaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaabbaaaKK",
    "KKbbbaaDDDDCDcccdDcccdDcccdDcccdDcccdDcccdDCDDDDDabbaKK",
    "KKDaaDDDCCCCDccdcDccdcDccdcDccdcDccdcDccdcDCCCCDDDDaaKK",
    "KKDDDDCCCCCCDbdbbDbdbbDbdbbDbdbbDbdbbDbdbbDCCCCCCDDDDKK",
    "KKKKBSCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCCCCCSBKKKK",
    ".KKKBSSASDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSASSBKKK.",
    "..KKBCSCSDSAWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAASDSCSSBKK..",
    "..KKBCSCSDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASDSCSSBKK..",
    "..KKBCSCSDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDSCSSBKK..",
    "..KKBCSCSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSCSSBKK..",
    "..KKBCSCSDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDBBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKBBCSCSSBKK..",
    "..KKBCSCSDGGKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKGGCSCSSBKK..",
    "..KKBCSCSDGDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDGCSCSSBKK..",
    "..KKBCSCSDDGKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKGDCSCSSBKK..",
    "..KKBCSCSDGGKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKGGCSCSSBKK..",
    "..KKBCSCSDGDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDGCSCSSBKK..",
    "..KKBCSCSDDGKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKGDCSCSSBKK..",
    "..KKBSBBBBGGKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKGGBBBBSBKK..",
    "..KKBSBBBBGGKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKGGBBBBSBKK..",
    "..KKBBBBBBBBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKBBBBBBBBKK..",
    "..KKBBBBBBDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDBBBBBBKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const slat = { x: 10, y: 0, rows: [
    "ACWWWWWWWWWWCCCCCCCCCCCCCCCCCCA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB"
  ] };

  const rail = { x: 10, y: 0, rows: [
    "DSSSSSSSSSSBBBBBBBBBSSSSSSSSSSD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 66;
    paint(shed);
    const rise = Math.round(10 * pulse(t, 7, 22, 34, 53));
    for (let y = 19; y < 37 - rise; y++) {
      const band = (y - 19 + rise) % 3;
      const row = slat.rows[band];
      for (let i = 0; i < row.length; i++) dot(10 + i, y, row[i]);
    }
    paint(rail, 0, 37 - rise);
    return canvas;
  };
})();
return warehouse_16bit;
},
function(){
const station_16bit = (() => {
  // 駅　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#f43c49",
    T: "#ea9647", Y: "#fff28a", L: "#adec55", Q: "#10435b",
    Z: "#036c78", X: "#12b594", z: "#63ffcb", a: "#1d2a47",
    b: "#2a56ae", c: "#3075c1", d: "#62bcfc", n: "#bcf4ff"
  };

  const station = { x: -2, y: -2, rows: [
    "...................KKKKKKKKKKKKKKKKK...................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".................KKKQQQQQQQQQQQQQQQKKK.................",
    "................KKKQQZZZZZZZZZZZZZQQKKK................",
    "...............KKKQQZWWWWWWWWWWWWWZQQKKK...............",
    "..............KKKQQZWWWWaaaaaaaWWWWZQQKKK..............",
    "..............KKQQZWWWWaaaaaaaaaWWWWZQQKK..............",
    "..............KKQZWWWWaccccaccccaWWWWZQKK..............",
    "..............KKQZWWWacdddnaddddcaWWWZQKK..............",
    "..............KKQZWWWacddnnaddddcaWWWZQKK..............",
    "..............KKQZWWWacdnnnaddddcaWWWZQKK..............",
    "..KKKKKKKKKKKKKKQZWWWaccnncacccccaWWWZQKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKQZWWWaaccccaccccaaWWWZQKKKKKKKKKKKKKKK.",
    "KKKCWWWWWWWWWWWWQZWWWaZYYZZZZZYYZaWWWZQWWWWWWWWWWWCCKKK",
    "KKBCWWSSSSSSWWWWQZWWWWZYYZZZZZYYZWWWWZQWWWWSSSSSSWCCBKK",
    "KKBCWWSddddbWWWWQZWWWWWaaaaaaaaaWWWWWZQWWWWSdddbSWCCBKK",
    "KKBCWWSddddbWWWWQZWWWWWaaaaaaaaaWWWWWZQWWWWSdddbSWCCBKK",
    "KKBCWWSbbbbbWWWWQZWWWWaaaaaaaaaaaWWWWZQWWWWSbbbbSWCCBKK",
    "KKBCWWSbbbbbWWWWQQZWWaaaWWWWWWWaaaWWZQQWWWWSbbbbSWCCBKK",
    "KKBCCCQQQQQQQQQQQQQZWaaWWWWWWWWWaaWZQQQQQQQQQQQQQCCCBKK",
    "KKBBBQZXzzzzzzzzzzQQZWWWWWWWWWWWWWZQQzzzzzzzzzXZZQBBBKK",
    "KKBBQZXXXXXXXXXXXXXQQZZZZZZZZZZZZZQQXXXXXXXXXXXXXZQBBKK",
    "KKBBZXXXXXXXXXXXXXXXQQQQQQQQQQQQQQQXXXXXXXXXXXXXXXZBBKK",
    "KKKZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZKKK",
    "KKZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZKK",
    "KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK",
    "KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK",
    "KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK",
    "KKKKDAAADKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDAAADKKKK",
    ".KKKDAAADKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDAAADKKK.",
    "..KKDCCCDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDCCCDKK..",
    "..KKDCCCDKCCCKKKKKKKKCCCKKKKKKKKCCCKKKKKKKKCCCDCCCDKK..",
    "..KKDCCCDSSSSBKKKKKKSSSSBKKKKKKSSSSBKKKKKKSSSSBCCCDKK..",
    "..KKDCCCDAQQQBKKKKKKAQQQBKKKKKKAQQQBKKKKKKAQQQBCCCDKK..",
    "..KKDCCCDAQQQBKKKKKKAQQQBKKKKKKAQQQBKKKKKKAQQQBCCCDKK..",
    "..KKDCCCDAASSBKKKKKKAASSBKKKKKKAASSBKKKKKKAASSBCCCDKK..",
    "..KKDCCCDAASSBKKKKKKAASSBKKKKKKAASSBKKKKKKAASSBCCCDKK..",
    "..KKDCCCDAASSBKKKKKKAASSBKKKKKKAASSBKKKKKKAASSBCCCDKK..",
    "..KKDSSSDAASSBSSSSSSAASSBSSSSSSAASSBSSSSSSAASSBSSSDKK..",
    "..KKDSSSDSSSSBAAAAAASSSSBAAAAAASSSSBAAAAAASSSSBSSSDKK..",
    "..KKDSSSBBBBBAAAAAAAABBBAAAAAAAABBBAAAAAAAABBBBSSSDKK..",
    "..KKDDDBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBDDDKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 52;
    paint(station);
    for (let lane = 0; lane < 3; lane++) {
      const x = 12 + 11 * lane;
      const open = pulse(t, 3 + lane * 4, 12 + lane * 4, 24 + lane * 4, 36 + lane * 4);
      const a = 1.5 * open;
      const u = x + Math.round(4 * Math.cos(a)), v = 33 - Math.round(4 * Math.sin(a));
      stroke(x, 33, u, v, 2, "T");
      stroke(x, 32, u, v - 1, 1, "Y");
      span(x - 4, 31, 3, open > .7 ? "L" : "R");
    }
    return canvas;
  };
})();
return station_16bit;
},
function(){
const stadium_16bit = (() => {
  // スタジアム　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#841d30",
    E: "#c53828", R: "#f36f3d", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", N: "#0d7749", U: "#49b335",
    L: "#81da46", a: "#142549", b: "#215493", c: "#2087ce",
    d: "#5dd3ff"
  };

  const arena = { x: -2, y: -7, rows: [
    ".....KKKKKKKKKK...........................KKKKKKKKKK.....",
    "....KKKKKKKKKKKK.........................KKKKKKKKKKKK....",
    "...KKKDDDDDDDDKKK.......................KKKDDDDDDDDKKK...",
    "...KKDCCSCCSCCDKK.......................KKDCCSCCSCCDKK...",
    "...KKDCCSCCSCCDKK.......................KKDCCSCCSCCDKK...",
    "...KKDCCSCCSCCDKK......KKKKKKKKKKK......KKDCCSCCSCCDKK...",
    "...KKDSSSSSSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSSSSSDKK...",
    "...KKKDDDDDDDDKKKKKKKKKKWWWWWWWWWKKKKKKKKKKDDDDDDDDKKK...",
    "....KKKKKSBKKKKKKAWWWWWWWWWWWWWWWWWWWWWAKKKKKKSBKKKKK....",
    ".....KKKKSBKKKWWWWWWWWWWaaaaaaaaaWWWWWWWWWWKKKSBKKKK.....",
    ".......KKSBWWWWWWaaaaaaabbbbbbbbbaaaaaaaWWWWWWSBKK.......",
    ".....KKKKSBWWWaaaabbbbbcccccccccccbbbbbaaaaWWWSBKKKK.....",
    "....KKKKWSBWaBabbBcccBcccccccccccccBcccBbbaBaWSBWKKKK....",
    "...KKKAWWBBabBcccBcccBcdddddddddddcBcccBcccBbaBBWWAKKK...",
    "..KKKWWWaabbccccccdddddbMMMMMMMMMbdddddccccccbbaaWWWKKK..",
    ".KKKAWWaabbcccddddMMMMMMRRRRRRRRRMMMMMMddddcccbbaaWWAKKK.",
    ".KKAWWaabcccddbMMMERRRRRIIIIIIIIIRRRRREMMMbddcccbaaWWAKK.",
    ".KKAWWabcccdbMMERRRIIIIRNNNNNNNNNRIIIIRRREMMbdcccbaWWAKK.",
    "KKKWWaabccdbMERRIIRNNNNNUUUUUUUUUNNNNNRIIRREMbdccbaaWWKKK",
    "KKAWWabccdbMERIIRNNFFFFFFFFFFFFFFFFFFFNNRIIREMbdccbaWWAKK",
    "KKAWWabcdbMERIRNNUFLLLLLLLLFFFLLLLLLLLFUNNRIREMbdcbaWWAKK",
    "KKAAWWbcdMERIRRNULFLLLLLLLFLFLFLLLLLLLFLUNRRIREMdcbWWAAKK",
    "KKBAWWabdMERIRNUULFLLLLLLFLLFLLFLLLLLLFLUUNRIREMdbaWWABKK",
    "KKKAAWWbcMERIRRNUUFLLLLLLLFLFLFLLLLLLLFUUNRRIREMcbWWAAKKK",
    ".KKACCWWbcMERIRNNUFLLLLLLLLFFFLLLLLLLLFUNNRIREMcbWWWAAKK.",
    ".KKBCCCCWbbMERIIRNNFFFFFFFFFFFFFFFFFFFNNRIIREMbbWWAAABKK.",
    ".KKBBCCCCWbbMERRIIRNNNNNUUUUUUUUUNNNNNRIIRREMbbWWAAAABKK.",
    ".KKBSBACCCCWbMMERRRIIIIRNNNNNNNNNRIIIIRRREMMbWWAAAAABBKK.",
    ".KKKBCBBCCCCWWWMMMERRRRRIIIIIIIIIRRRRREMMMWWWWAAAABSBKKK.",
    "..KKBSCBBACCCCCWWWMMMMMMRRRRRRRRRMMMMMMWWWWCCCAABBSSBKK..",
    "..KKBSCWBBBCCCCCCCCCCWWWMMMMMMMMMWWWWWCCCCCCCCCBBBSSBKK..",
    "..KKBSCCBBBBBBCCCCCCCCWWWWWWWWWWWWWCCCCCCCCCBBBBBSSBBKK..",
    "..KKBBSCBBBWBBBBBAAACCWWWWWWWWWWWWWCCCCABBBBBCSBBSSBKKK..",
    "..KKKBSCWBBWWABBBBBBBBBBAAAAAAAAABBBBBBBBBBBBCSBBSSBKK...",
    "...KKBBCCBBWWAAWWWBBBBBBBBBBBBBBBBBBBBBCCCCBBSBBBSBBKK...",
    "...KKBBSCBBBWAAWWWSSWWWWBBBBBBBBBWWWWSSCCCBBBSBBSBBKKK...",
    "...KKKBBCCBBWAAAWWSSSWWWaaaaaaaaaWWWWSSCCCBBCSBBBBKKK....",
    "....KKKBSSBBCWAAWWWSSWWabcccacccbaWWSSSCCCBBCSBBBKKK.....",
    ".....KKKBBSSCCAAWWWSSWWabcccacccbaWWSSCCCCBBSSBBKKK......",
    "......KKKBBBSSAACCCSSWWabbbbabbbbaWWSSCCCCBBBBBKKK.......",
    ".......KKKKBBBSSSCCSSCCabbbbabbbbaCCSSCCCCBBBKKKK........",
    "........KKKKKBBBBBSSSCCCbbbbabbbbCCCSSSBBBBKKKKK.........",
    "..........KKKKKKBBBBBBBSSaaaaaaaBBBBBBBBKKKKKK...........",
    "............KKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "......................KKKKKKKKKKKKK......................"
  ] };

  const lit = { x: 4, y: -4, rows: [
    "WWYWWYWW",
    "WWYWWYWW",
    "WWYWWYWW",
    "GGGGGGGG"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 20, 1, 1);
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
    const t = frame % 60;
    paint(arena);
    for (let side = 0; side < 2; side++) {
      const x = 37 * side, u = t - side * 11;
      if (u >= 4 && u < 35) paint(lit, x);
      if (u >= 5 && u <= 12) shine(x + 7, -3, Math.round(3 * pulse(u, 5, 8, 9, 12)));
    }
    return canvas;
  };
})();
return stadium_16bit;
},
function(){
const garage_16bit = (() => {
  // 車庫　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5",
    A: "#9dbbdb", C: "#dcf1ff", W: "#fffefc", M: "#74252a",
    E: "#a93425", R: "#dc502c", P: "#ff8760", H: "#7d3b22",
    J: "#ae5530", O: "#ce7546", T: "#e9995b", I: "#f5c78b",
    F: "#ffeac3"
  };

  const garage = { x: -2, y: -2, rows: [
    ".......................KKKKKKK.......................",
    ".....................KKKKKKKKKKK.....................",
    "....................KKKKHRREHKKKK....................",
    "...................KKKHRPRREREHKKK...................",
    ".................KKKKHPPRREEERRHKKKK.................",
    "................KKKKEPRREEMEEEEREKKKK................",
    "...............KKKHRPRREMMHMMEEEREHKKK...............",
    ".............KKKKHPPRREMHHHHHMEEERRHKKKK.............",
    "............KKKKEPRREMMHHHIHHHMMEEEREKKKK............",
    "..........KKKKHRPRREMHHHIIFIIHHHMMEEREHKKKK..........",
    ".........KKKKEPPRREMHHHIFFFFFIHHHMMEERREKKKK.........",
    "........KKKHRPRREMMHHHFFFFFFFFFHHHMMMEEREHKKK........",
    "......KKKKERPRREMHHHIFFFFFFFFFFFIHHHMMEEREEKKKK......",
    ".....KKKKEPPREMMHHHFFHHHHHHHHHHHFFHHHMMMERREKKKK.....",
    "....KKKHRPRREMHHHIFFFHOOOOOOOOOHFFFIHHHMMMEREHKKK....",
    "..KKKKERPRRMMHHHFFFFFHIIIIIIIIIHFFFFFHHHMMMEREEKKKK..",
    ".KKKKEPPREMHHHHFFFFFFHOOOOOOOOOHFFFFFFHHHHMMMRREKKKK.",
    "KKKERPRREMHHHFFFFFFFFHHHHHHHHHHHFFFFFFFFHHHMMMEREEKKK",
    "KKERRRRMMHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHMMMMEEEKK",
    "KKMRREMHHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHHMMMMEKK",
    "KKHEMMHHHWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWHHHMMMHKK",
    "KKHMHHHHWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWHHHHMHKK",
    "KKHHHHWCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAWHHHHKK",
    "KKKKHTWCCBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBAAWTHKKKK",
    ".KKKHTWCCBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBAAWTHKKK.",
    "..KKHTWCCBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBAAWTHKK..",
    "..KKHTWCCBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBAAWTHKK..",
    "..KKHTWCCBDKDKKKKKKKKKKKKKKKKKKKKKKKKKKKDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDKKKKKKKKKKKKKKKKKKKKKKKDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDKKKKKKKKKKKKKKKKKKKKKDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDKKKKKKKKKKKKKKKKKKDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDDDKKKKKKKKKKKKKKDDDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDDDBBBBBBBBBBBBBBBBBDDDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDDDBBBBBBBBBBBBBBBBBBBBBDDDDKDBAAWTHKK..",
    "..KKHTWCCBDKDDBBBBBBBBBBBBBBBBBBBBBBBBBDDKDBAAWTHKK..",
    "..KKHTWCCBDKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKDBAAWTHKK..",
    "..KKHTWCCBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBAAWTHKK..",
    "..KKHTWCCBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAWTHKK..",
    "..KKHHWWWBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBWWWHHKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const door = { x: 7, y: 19, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    "KFFTIIIIIIIIIIIIITTTTTTTTTTTTTTTFFK",
    "KFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFK",
    "KFFOOOOOOOOOOOOOOOOJJJJJJJJJJOOOFFK",
    "KFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFK",
    "KFFHHHHHHHHHHHHHHHHHHHHHHHHHHHHHFFK",
    "KFFTIIIIIIIIIIIIITTTTTTTTTTTTTTTFFK",
    "KFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFK",
    "KFFOOOOOOOOOOOOOOOOJJJJJJJJJJOOOFFK",
    "KFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFK",
    "KFFHHHHHHHHHHHHHHHHHHHHHHHHHHHHHFFK",
    "KFFTIIIIIIIIIIIIITTTTTTTTTTTTTTTFFK",
    "KFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFK",
    "KFFOOOOOOOOOOOOOOOOJJJJJJJJJJOOOFFK",
    "KFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFFK",
    "KFFHHHHHHHHHHHDDDDDDDHHHHHHHHHHHFFK",
    "KFFTIIIIIIIIIIDSSSSSDTTTTTTTTTTTFFK",
    "KFFOOOOOOOOOOODDDDDDDOOOOOOOOOOOFFK",
    "KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK",
    "KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(garage);
    const rise = pulse(t, 7, 23, 34, 55);
    const angle = Math.PI * .46 * rise;
    const height = Math.max(.26, Math.cos(angle));
    const out = Math.sin(angle);
    stretch(door, 24, 20, 1 + .13 * out, height);
    if (out > .35) {
      const y = 20 + Math.round(19 * height), inset = Math.round(2 * out);
      span(8 - inset, y, 33 + inset * 2, "A");
      span(9 - inset, y, 25, "W");
    }
    return canvas;
  };
})();
return garage_16bit;
},
function(){
const controltower_16bit = (() => {
  // 管制塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", Y: "#fff28a",
    a: "#142959", b: "#1765ab", c: "#219ce4", d: "#52d8fa",
    n: "#bbfbff"
  };

  const tower = { x: -2, y: -4, rows: [
    "...................KKKKK...................",
    "..................KKKKKKK..................",
    ".................KKKEEEKKK.................",
    "................KKKPPPRRKKK................",
    "................KKMRRRRRMKK................",
    "................KKKRRRRRKKK................",
    ".................KKKMMMKKK..KKKK...........",
    "............KKKK..KKABBKK..KKKKKK..........",
    "...........KKKKKK.KKABBKK..KKSSKK..........",
    "........KKKKKDDKKKKKABBKKKKKKSSKKKK........",
    ".......KKKKKKDDKKKKKABBKKKKKKSSKKKKK.......",
    ".......KKBCWWWWWWWWWWWWWWCCCCCCCCBKK.......",
    "...KKKKKKBCCCCCCCCCCCCCCCCCCCCCCCBKKKKKK...",
    "..KKKKKKKBCCCCCCCCCCCCCCCCCCCCCCCBKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBCCWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAABKKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKDabbddDADdddnDAddddnDDccccSDDcbbbaDKK..",
    "..KKKDbbcddDAddnnDAdddnnDDccccSDccbbaaKKK..",
    "...KKDabbddDAdnnnDAddnnnDDcccSDDcbbbaDKK...",
    "...KKKDbbcdDADnndDDAnnncDDcccSDDbbbaaDKK...",
    "....KKDabbddADnddDDAnncDDDcccSDDbbbaDKKK...",
    "....KKDDbbccDAccccDAnccDDccccSDbbbaaDKK....",
    "....KKKDabbbDAbbbbDAbbbDDbbbSDDbbbaDKKK....",
    ".....KKDDbbbDDDbbbDDbbbDDbbbSDDbbaaDKK.....",
    ".....KKKDBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.....",
    ".....KKKBCWWWWWWWWWWWWWWAAAAAAAAAABKKK.....",
    ".....KKDBSSSSSSSSSSSSSSSSSSSSSSSSBBDKK.....",
    ".....KKKDBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.....",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKKBAWWWCCCCCCCCAAABBKKKKK.......",
    "........KKKKKBBAWWWWWCCCCCAAABKKKKK........",
    "...........KKBBACWWWWCCCCAAABBKK...........",
    "...........KKKBBACWWWCCCCAAABKKK...........",
    "............KKBBASSSSSSSSSSBBKK............",
    "............KKKBASSSSSSSSSSBKKK............",
    ".............KKBACWWWCCccBABKK.............",
    ".............KKBACWWWCCccBABKK.............",
    ".............KKBACWWWCCBBBABKK.............",
    ".............KKBACWWWCCBBBABKK.............",
    ".............KKBCCCCCCCCCAABKK.............",
    ".............KKBSSSSSSSSSSSBKK.............",
    ".............KKBAWWWWCCCAAABKK.............",
    ".............KKBAWWWWCCccBABKK.............",
    ".............KKBAWWWWCCccBABKK.............",
    ".............KKBAWWWWCCBBBABKK.............",
    ".............KKBAWWWWCCBBBABKK.............",
    ".............KKBAWWWWCCCAAABKK.............",
    "............KKKBAWWWWCCCAAABKKK............",
    "...........KKKBACWWWCCCCCAABBKKK...........",
    "..........KKKBBCCWCCCCCCCCAABBKKK..........",
    "..........KKBBCCCCCCCCCCCCCAABBKK..........",
    "..........KKDDSSSSSSSSSSSSSSDDDKK..........",
    "..........KKDDDDDDDDDDDDDDDDDDDKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const beacon = { x: 16, y: -2, rows: [
    "..RRR..",
    ".RWWYR.",
    "RYWWYYR",
    ".RYYYR.",
    "..RRR.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 12, 1, 1);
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
    const t = frame % 48;
    paint(tower);
    const light = pulse(t, 3, 6, 9, 12) + pulse(t, 13, 16, 19, 22);
    if (light) {
      paint(beacon);
      shine(19, 0, Math.round(4 * light), light < .6 ? "P" : "W");
    }
    return canvas;
  };
})();
return controltower_16bit;
},
function(){
const trafficlight_16bit = (() => {
  // 信号機　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#76182c",
    E: "#cf0c26", R: "#ff303f", P: "#ff9089", H: "#713622",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#13463f", N: "#008e5b", U: "#00d770",
    L: "#61ff82", X: "#63f9b5"
  };

  const housing = { x: -2, y: -1, rows: [
    ".........KKKKKKK.........KKKKKKK.........KKKKKKK.........",
    "......KKKKKKKKKKKKK...KKKKKKKKKKKKK...KKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKBBBBBBBBBKKKKKKKBBBBBBBBBKKKKKKKBBBBBBBBBKKKK....",
    "....KKKBAAAAASSSBBKDDDKBAAAAASSSBBKDDDKBAAAAASSSBBKKK....",
    "...KKKKBCSSSSSSSSBBAAAKBCSSSSSSSSBBSSSKBCSSSSSSSSBBKKK...",
    "..KKKKBCSSSSSSSSSSBKBKBCSSSSSSSSSSBKBKBCSSSSSSSSSSBKKKK..",
    ".KKKDBCSDBBBBBBBDBBBBBCSDBBBBBBBDBBBBBCSDBBBBBBBDBBBDKKK.",
    "KKKDKBSDBBBBBBBBBDBBKBSDBBBBBBBBBDBBKBSDBBBBBBBBBDBBKDKKK",
    "KKKBKBBDKKKKKKKKKDBBKBBDKKKKKKKKKDBBKBBDKKKKKKKKKDBBKDKKK",
    "KKKBKBDKKKKKKKKKKKDBKBDKKKKKKKKKKKDBKBDKKKKKKKKKKKDBKDKKK",
    "KKKBBBKKDBBBBDDDDKKBBBKKDBBBBDDDDKKBBBKKDBBBBDDDDKKBBDKKK",
    "KKKBBKKVDSDDDDDDDVKKBKKHDSDDDDDDDHKKBKKMDSDDDDDDDMKKBDKKK",
    "KKKBBKDDDDDDDDDDDDDKBKDDDDDDDDDDDDDKBKDDDDDDDDDDDDDKBDKKK",
    "KKKBKDVDDDDDDDDDDDVDKDHDDDDDDDDDDDHDKDMDDDDDDDDDDDMDKDKKK",
    "KKKBKDVDDDDDDDDDDDVDKDHDDDDDDDDDDDHDKDMDDDDDDDDDDDMDKDKKK",
    "KKKBKDVVDDDDDDDDDVVDKDHHDDDDDDDDDHHDKDMMDDDDDDDDDMMDKDKKK",
    "KKKBBKDVDDDDDDDDDVDKBKDHDDDDDDDDDHDKBKDMDDDDDDDDDMDKBDKKK",
    "KKKBBKDVVDDDDDDDVVDKBKDHHDDDDDDDHHDKBKDMMDDDDDDDMMDKBDKKK",
    "KKKBBKDDVVVDDDVVVDDKBKDDHHHDDDHHHDDKBKDDMMMDDDMMMDDKBDKKK",
    "KKKDBBKDDVVVVVVVDDKBBBKDDHHHHHHHDDKBBBKDDMMMMMMMDDKBDDKKK",
    "KKKKDBBKDDDVVVDDDKBBBBBKDDDHHHDDDKBBBBBKDDDMMMDDDKBDDKKKK",
    ".KKKKDDDKKKDDDKKKDDDDDDDKKKDDDKKKDDDDDDDKKKDDDKKKDDDKKKK.",
    "..KKKDDDDDDKKKDDDDDDDDDDDDDKKKDDDDDDDDDDDDDKKKDDDDDDKKK..",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const go = { x: 4, y: 8, rows: [
    "....NNNNN....",
    "..UXXLLLUN...",
    ".UXWWWLLLUN..",
    ".XWWWWWLLLNN.",
    "UULWWWLLLLLN.",
    "UULLLLLLLLLNV",
    "UULLLLLLLLLNV",
    "VUULLLLLLYYNV",
    ".UUULLLLLYYV.",
    ".VUUULLLUNVV.",
    "..VVNNNNNVV..",
    "...VVVVVVV...",
    ".....VVV....."
  ] };

  const slow = { x: 20, y: 8, rows: [
    "....JJJJJ....",
    "..OGGYYYOJ...",
    ".OGWWWYYYOJ..",
    ".GWWWWWYYYJJ.",
    "OOYWWWYYYYYJ.",
    "OOYYYYYYYYYJH",
    "OOYYYYYYYYYJH",
    "HOOYYYYYYFFJH",
    ".OOOYYYYYFFH.",
    ".HOOOYYYOJHH.",
    "..HHJJJJJHH..",
    "...HHHHHHH...",
    ".....HHH....."
  ] };

  const stop = { x: 36, y: 8, rows: [
    "....EEEEE....",
    "..RPPPRRRE...",
    ".RPWWWRRRRE..",
    ".PWWWWWRRREE.",
    "RRPWWWRRRRRE.",
    "RRRRRRRRRRREM",
    "RRRRRRRRRRREM",
    "MRRRRRRRRPPEM",
    ".RRRRRRRRPPM.",
    ".MRRRRRRREMM.",
    "..MMERRREMM..",
    "...MMMMMMM...",
    ".....MMM....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 23, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    paint(housing);
    paint(t < 35 ? go : t < 49 ? slow : stop);
    return canvas;
  };
})();
return trafficlight_16bit;
},
function(){
const streetlight_16bit = (() => {
  // 街灯　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", O: "#ca7026",
    G: "#ffba26", Y: "#ffe959", F: "#fff69e"
  };

  const lamp = { x: -1, y: -2, rows: [
    ".........................KKKKKKKKKKKKKKKKKK......",
    "........................KKKKKKKKKKKKKKKKKKKKK....",
    "......................KKKKBBBBBBBBBBBBBBBBKKKKK..",
    "..................KKKKKKKBBWWWWWWWWWWWAAAABBKKKK.",
    "................KKKKKKKBBSCCAAAAAAAAAAAAAAABBBKKK",
    "..............KKKKKBBBBBCCCCAAAAAAAAAAAAAAAASBBKK",
    "............KKKKKBBAABSACCCAAAAAAAAAAAAAAAAAASBKK",
    "..........KKKKKBBAWCBSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    ".........KKKKBBAWWAABSSDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "........KKKBBAWWAAAABBBBDDSAAAAAAAAAAAAAAAAASDKKK",
    ".......KKKBBWWAAAAABBBBBBDDSAACCCCCCCCAAAAASDDKK.",
    "......KKKBWWAAAAABBBKKKKKKDDSSAAAAAAAAAAAASSDKKK.",
    ".....KKKBWAAAAABBBKKKKKKKKKDDSSSSSSSSSSSSSSDDKK..",
    "....KKKBCAAAABBBKKKKK....KKKDDDDDDDDDDDDDDDDKKK..",
    "....KKBCAAAABBKKKKK.......KKKKKKKKKKKKKKKKKKKK...",
    "...KKKBCAAABBKKKK..........KKKKKKKKKKKKKKKKKK....",
    "...KKBCAAABBKKK..................................",
    "..KKKBCAAABKKK...................................",
    "..KKBCAAAABKK....................................",
    "..KKBWASABKKK....................................",
    "..KKBWASABKK.....................................",
    "..KKAAABBBKK.....................................",
    "..KKBBBBBBKK.....................................",
    "..KKDDDDDBKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBWASABKK.....................................",
    "..KKBCASABKK.....................................",
    "..KKBCASABKK.....................................",
    ".KKKBCASABKK.....................................",
    ".KKBACASABKK.....................................",
    ".KKBACASABKK.....................................",
    ".KKBACASABKK.....................................",
    ".KKBACASABKK.....................................",
    ".KKBACASABKK.....................................",
    ".KKBSSSSSBKK.....................................",
    "KKKSAAASSSKKK....................................",
    "KKBSCCASSSBKK....................................",
    "KKBSCCASSSBKK....................................",
    "KKBAAAAABBBKK....................................",
    "KKBBBBBBBBBKK....................................",
    "KKBSCCASSSBKK....................................",
    "KKBSCCASSSBKK....................................",
    "KKBSCCASSSBKK....................................",
    "KKBSCCASSSBKK....................................",
    "KKBSAAASSSBKK....................................",
    "KKDSSSSSSDDKK....................................",
    "KKDDDDDDDDDKK....................................",
    "KKKKKKKKKKKKK....................................",
    ".KKKKKKKKKKK....................................."
  ] };

  const warm = { x: 25, y: 7, rows: [
    "OGGGGGGGGGGGGGGGGGO",
    ".OGGYYYYYYYYYYYGGO.",
    "..OOGGGGGGGGGGGGOO.",
    "...OOOOOOOOOOOOOO.."
  ] };

  const lit = { x: 25, y: 7, rows: [
    "GYWWWWWWWWWWWWWWWWG",
    ".GYWWWWWWWWWWWWWWG.",
    "..GYYWWWWWWWWWWWYG.",
    "...GYYYYYYYYYYYYG.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(lamp);
    const level = pulse(t, 6, 15, 43, 55);
    if (level > .08) paint(level > .48 && t !== 14 ? lit : warm);
    if (level === 1) span(28, 10, 13, "F");
    return canvas;
  };
})();
return streetlight_16bit;
},
function(){
const busstop_16bit = (() => {
  // バス停　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#961834",
    E: "#b62334", R: "#f53d44", P: "#ff8379", Y: "#fff28a",
    a: "#113573", b: "#1362aa", c: "#248bd4", d: "#50c4ff",
    n: "#9deeff"
  };

  const post = { x: -1, y: -4, rows: [
    ".............KKKKKKK.............",
    "..........KKKKKKKKKKKKK..........",
    "........KKKKKKDDDDDKKKKKK........",
    "......KKKKKDDDDDDDDDDDKKKKK......",
    ".....KKKKDDDDDWWWWWDDDDDKKKK.....",
    "....KKKDDDDWWWWWWWWWWWDDDDKKK....",
    "...KKKDDDAWWWWWWWWWWWWWADDDKKK...",
    "...KKDDDAWWaaaaaaaaaaaWWADDDKK...",
    "..KKKDDAWWacccccccccccaWWADDKKK..",
    "..KKDDAWWabbbCCCCCCCbbaaWWADDKK..",
    ".KKKDDWWDbbbbbbbbbbbbbbaDWWDDKKK.",
    ".KKDDAWWDDDDDDDDDDDDDDDDDWWADDKK.",
    ".KKDDAWWDDdddnndaddddncDDWWADDKK.",
    "KKKDDWWWDDddnnndadddndcDDWWWDDKKK",
    "KKDDAWWWDDdnnnddaddnddcDDWWWADDKK",
    "KKDDAWWWDDnnndddadndddcDDWWWADDKK",
    "KKDDAWWWDDnnccccaccccccDDWWWADDKK",
    "KKDDAWWWDDDDDDDDDDDDDDDDDWWWADDKK",
    "KKDDAAWWDbbbbbbbbbbbbbbaDWWAADDKK",
    "KKKDDAWWDaYYYbbbbbbbYYYaDWWADDKKK",
    ".KKDDAWWWDYYYbDDDDDbYYYDWWWADDKK.",
    ".KKDDAAWWDDDDaDDDDDaDDDDWWAADDKK.",
    ".KKKDDAAWDDDDDDDDDDDDDDDWAADDKKK.",
    "..KKDDAAADDDDWWWWWWWDDDDAAADDKK..",
    "..KKKDDAADDDDWWWWWWWDDDDAADDKKK..",
    "...KKDDDAAAWWWWWWWWWWWAAADDDKK...",
    "...KKKDDDAAAAAWWWWWAAAAADDDKKK...",
    "....KKKDDDDAAAAAAAAAAADDDDKKK....",
    ".....KKKKDDDDDAAAAADDDDDKKKK.....",
    "....KKKKKKKDDDDDDDDDDDKKKKKK.....",
    "...KKKSSSSSSSSDDDDDSSSSSSSKKK....",
    "..KKKSRPPPPPPPPPRRRRRRRRRRSKKK...",
    "..KKDSRRRRRRRRRRRRRRRRRRRRSDKK...",
    "..KKDSRRRRRRRRRRRRRRRRRRRRSDKK...",
    "..KKDSEEEEEEEEEEEEEEEEEEEESDKK...",
    "..KKDSCWWWWWAWWWWWAWWWWWWCSDKK...",
    "..KKDSCASSSSAAACCCAAAAAAACSDKK...",
    "..KKDSCWWWWWAWWWWWAWWWWWWCSDKK...",
    "..KKDSCWWWWWAWWWWWAWWWWWWCSDKK...",
    "..KKDSCASSSSAAACCCAAAAAAACSDKK...",
    "..KKDSCWWWWWAWWWWWAWWWWWWCSDKK...",
    "..KKDSCWWWWWAWWWWWAWWWWWWCSDKK...",
    "..KKDSCASSSSAAACCCAAAAAAACSDKK...",
    "..KKDSCWWWWWAWWWWWAWWWWWWCSDKK...",
    "..KKDSCWWWWWAWWWWWAWWWWWWCSDKK...",
    "..KKDSCASSSSAAACCCAAAAAAACSDKK...",
    "..KKDSCCCCCCCCCCCCCCCCCCCCSDKK...",
    "..KKKDSSSSSSSSSSSSSSSSSSSSDKKK...",
    "...KKKDDDDDDDDDDDDDDDDDDDDKKK....",
    "....KKKKKKKKBACAAABBKKKKKKKK.....",
    ".....KKKKKKKBACAAABBKKKKKKK......",
    "..........KKBBBBBBBBKK...........",
    "..........KKKDCCSSDKKK...........",
    "..........KKBACCAABBKK...........",
    "..........KKBACCAABBKK...........",
    "..........KKBACCAABBKK...........",
    "..........KKBBBBBBBBKK...........",
    "..........KKKKKKKKKKKK...........",
    "...........KKKKKKKKKK............"
  ] };

  const rim = { x: 1, y: -2, rows: [
    "............EEEEE............",
    ".........EEERRRRREEE.........",
    ".......EPPPPPPPPPPRREE.......",
    ".....EEPPWRR.....RRRRREE.....",
    "....EEPWW...........RRREE....",
    "...EEPWP.............RRREE...",
    "...EPPP...............RRRE...",
    "..EPPP.................RRRE..",
    "..EPP...................RRE..",
    ".ERR.....................RRE.",
    ".ERR.....................RRE.",
    ".ERR.....................RRE.",
    "ERR.......................RRE",
    "ERR.......................RRE",
    "ERR.......................RRE",
    "ERR.......................RRE",
    "ERR.......................RRE",
    ".ERR.....................RRE.",
    ".ERR.....................RRE.",
    ".ERR.....................RRE.",
    "..ERR...................RRE..",
    "..ERRR.................RRRE..",
    "...ERRR...............RRRE...",
    "...EERRR.............RRREE...",
    "....EERRR...........RRREE....",
    ".....EERRRRR.....RRRRREE.....",
    ".......EMMMMMMMMMMMREE.......",
    ".........EEERRRRREEE.........",
    "............EEEEE............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 12, 1, 1);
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
    const t = frame % 60;
    paint(post);
    paint(rim);
    if (t < 24) reflect(rim, -2 + t * 2);
    return canvas;
  };
})();
return busstop_16bit;
},
function(){
const hydrant_16bit = (() => {
  // 消火栓　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#453049", B: "#4c4966", S: "#777ea1",
    A: "#adc0d8", C: "#daeaff", W: "#fffffb", M: "#9b1136",
    E: "#cd1737", R: "#fa3745", P: "#ff7371", j: "#690f30",
    I: "#ffada0"
  };

  const hydrant = { x: -2, y: -2, rows: [
    "....................KKKKKKKK....................",
    "...................KKKKKKKKKK...................",
    "..................KKKMMMMMMKKK..................",
    ".................KKKMPPPPRRMKKK.................",
    ".................KKjEPPEEEEMjKK.................",
    ".................KKjEPPEEEEMjKKK................",
    "................KKKjEEEEEEEEjKKKK...............",
    "..............KKKKEERRRRRRREEEEKKKK.............",
    ".............KKKKRRRRRRRRRRRRREEKKKK............",
    "............KKKERRPPPPPPPRRRRRREEEKKK...........",
    "............KKMRPPPPPPPPPPPRRRRREEMKK...........",
    "...........KKKRPPPPPPPPPPPPPRRRRREEKKK..........",
    "..........KKKRRPPPPPPPPPPPPPRRRRRREEKKK.........",
    "..........KKMRRPPPPPPPPPPPPPRRRRRREEMKK.........",
    "..........KKRRRPPPPPPPPPPPPPRRRRRRREEKK.........",
    ".........KKKRRRPPPPPPPPPPPPPRRRRRRREEKKK........",
    ".........KKMMMMMMMMMMMMMMMMMMMMMMMMMEMKK........",
    "........KKKMPPPPPPPPPPRRRRRRRRRRRRRRMMKK........",
    ".......KKKMEPPWWWWWWPPPPEEEEEEEEEEEEMMKKK.......",
    ".......KKjMEPPPPPPPPPPPPEEEEEEEEEEEEMMjKK.......",
    "...KKKKKKKjMEEEEEEEEEEEEEEEEEEEEEEEMMjKKKKKKK...",
    "..KKKKKKKKKjMMMMMMMMMMMMMMMMMMMMMMMMjKKKKKKKKK..",
    ".KKKMMMMKKKMjjjjjjjjjRRRRREjjjjjjjjjMKKKMMMMKKK.",
    "KKKMPPPRMKKMMMEERRRRRRRRRRRRERREEEEMMKKMPPPRMKKK",
    "KKjEEEEEMjMMMMMEERRRPPEEEEERREEEEEMMMMjEEEEEMjKK",
    "KKjIIEEEMjEMMEMEERRPEEEPPPEEEREMEEMMMEjIIEEEMjKK",
    "KKjIIEEEMjPMMEMMRRPEEDDDDDDDEEREMMMMMPjIIEEEMjKK",
    "KKjIIEEEMjPMMERPRREEDDWWWWADDEEEEEEMMPjPPEEEMjKK",
    "KKjPPEEEMjRMMERMRREPDAAAAAAADREEEMEMMRjPPEEEMjKK",
    "KKjPPEEEMjRMMERMREEDDAAAAAAABDEEEMEMMRjPPEEEMjKK",
    "KKjPPEEEMjRMMEMMRERDAAAAAAASSDREEMMMMRjPPEEEMjKK",
    "KKjPPEEEMjEMMEMMREDSSSAAASSSBBDEEMMMMEjPPEEEMjKK",
    "KKjPPEEEMjEMMEMMRERDSSSSSSSSBDREEMMMMEjPPEEEMjKK",
    "KKjPPEEEMjEMMEMMEEEDDSSSSSSBBDEEEMMMMEjEEEEEMjKK",
    "KKjEEEEEMjEMMEMMMEERDBBBBBBBDEEEMMMMMEjEEEEEMjKK",
    "KKjEEEEEMjMMMERMMMEEDDBBBBBDDEEMMMEMMMjEEEEEMjKK",
    "KKjMEEEMMjMMMERMMMEEEDDDDDDDEEEMMMEMMMjMEEEMMjKK",
    "KKKjMMMMjKKMMERPMMMMEEEEEEEEEMMMMEEMMKKjMMMMjKKK",
    ".KKKjjjjKKKMMERPMMMMMMEEEEEMMMMMMEEMMKKKjjjjKKK.",
    "..KKKKKKKKKMMERRRMMMMMMMMMMMMMMMEEEMMKKKKKKKKK..",
    "...KKKKKKKKMMEEEEEMMMMMMMMMMMMMEEEEMMKKKKKKKK...",
    ".........KKMMMMMMMMMMMMMMMMMMMMMMMMMMKK.........",
    ".........KKKMMMMMMMMMMMMMMMMMMMMMMMMKKK.........",
    "........KKKMPPPPPPPPPPRRRRRRRRRRRRRRMKKK........",
    ".......KKKMEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK.......",
    ".......KKjEEPPPPPPPPEEEEEEEEEEEEEEEEEMjKK.......",
    ".......KKjEEPPPSSPPPEEEEEEEEEEESSEEEEMjKK.......",
    ".......KKjEEEEDSSDEEEEEEEEEEEEDSSDEEEMjKK.......",
    ".......KKjMEEEDSSDEEEEEEEEEEEEDSSDEEMMjKK.......",
    ".......KKKjMMMDDDDMMMMMMMMMMMMDDDDMMMjKKK.......",
    "........KKKMMMMDDMMMMMMMMMMMMMMDDMMMMKKK........",
    ".........KKKjjjjjjjjjjjjjjjjjjjjjjjjKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const painted = { x: 2, y: 6, rows: [
    "................RRPPPRRR................",
    "..............RRPPPPPPPPRR..............",
    "............RRPPPPPPPPPRRRRR............",
    "...........RRPPPWWPPPRRRRRRRR...........",
    "...........RRPWWWWPRRRRRRRRRRR..........",
    "..........RRPWWWWPRRRRRRRRRRRRR.........",
    "..........RPPWWPPRRRRRRRRRRRRRR.........",
    ".........RRRRRRRRRRRRRRRRRRRRRRR........",
    "........................................",
    "........................................",
    ".........PWWWWWWWPPPPPPPPPRRR...........",
    ".........RRRRRRRRRRRRRRRRRRRR...........",
    "........................................",
    "........................................",
    "........................................",
    "...........................PP...........",
    "..........PP...............PP...........",
    "..........PP...............PP...........",
    "IIRR......PP...............PP.......IIRR",
    "IIRR......PP........................IIRR",
    "IIRR......PP........................IIRR",
    "PPRR......PP........................PPRR",
    "PPRR......PP........................PPRR",
    "PPRR......PP........................PPRR",
    "PPRR................................PPRR",
    "PPRR................................PPRR",
    "RRRR................................RRRR",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........PPIIIIIPPPPPPRRRRRRRR...........",
    "........RRRRRRRRRRRRRRRRRRRRR..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 54;
    paint(hydrant);
    paint(painted);
    if (t >= 3 && t <= 32) reflect(painted, 6 + Math.round(1.8 * (t - 3)));
    return canvas;
  };
})();
return hydrant_16bit;
},
function(){
const trafficcone_16bit = (() => {
  // 三角コーン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#695566", A: "#adb4d5",
    C: "#eeeefe", W: "#fffef9", M: "#80162f", E: "#c92a18",
    R: "#ff541f", P: "#ff8c47", I: "#ffcb8a"
  };

  const cone = { x: -2, y: -2, rows: [
    "......................KKKKKKKKK.....................",
    ".....................KKKKKKKKKKK....................",
    ".....................KKRIIIIREKK....................",
    "....................KKKPPPPPPPKKK...................",
    "....................KKRRIPPPREEKK...................",
    "....................KKRPIIPRRREKK...................",
    "...................KKKRIIIPRRREKKK..................",
    "...................KKERIIPRRRREEKK..................",
    "...................KKRRIIPRRRREEKK..................",
    "...................KKRPPPPRRRREEKK..................",
    "..................KKKRPPPPRRRRREKKK.................",
    "..................KKRRPPPPRRRRREEKK.................",
    "..................KKRRPPPPRRRRREEKK.................",
    ".................KKKRPPPPRRRRRREEKKK................",
    ".................KKERPPPPRRRRRREEEKK................",
    ".................KKRRPPPPRRRRRRREEKK................",
    "................KKKRPPPPPRRRRRRREEKKK...............",
    "................KKERPPPPPRRRRRRREEEKK...............",
    "................KKRRPPPPPRRRRRRREEEKK...............",
    "...............KKKRRPPPPPRRRRRRREEEKKK..............",
    "...............KKERPPPPPRRRRRRRRREEEKK..............",
    "...............KKERPPPPPRRRRRRRRREEEKKK.............",
    "..............KKKRRPPPPPRRRRRRRRREEEMKK.............",
    "..............KKMRRPPPPPRRRRRRRRREEEMKK.............",
    ".............KKKERPPPPPPRRRRRRRRRREEEKKK............",
    ".............KKMRRPPPPPPRRRRRRRRRREEEMKK............",
    ".............KKMRRPPPPPRRRRRRRRRRREEEMKK............",
    "............KKKERRPPPPPRRRRRRRRRRREEEEKKK...........",
    "............KKMRRPPPPPPRRRRRRRRRRREEEEMKK...........",
    "............KKMRRPPPPPPRRRRRRRRRRRREEEMKK...........",
    "...........KKKERRPPPPPPRRRRRRRRRRRREEEEKKK..........",
    "...........KKMERPPPPPPPRRRRRRRRRRRREEEEMKK..........",
    "...........KKMRRPPPPPPPRRRRRRRRRRRREEEEMKK..........",
    "..........KKKERRPPPPPPRRRRRRRRRRRRREEEEEKKK.........",
    "..........KKMERRPPPPPPRRRRRRRRRRRRRREEEEMKK.........",
    "..........KKMRRPPIIPPPRRRRRRRRRRRRRREEEEMKK.........",
    ".........KKKMRRPPIIPPPRRRRRRRRRRRRRREEEEMKKK........",
    "........KKKMERRPIIIPPPRRRRRRRRRRRRRREEEEEMKK........",
    "......KKKKRMERRPIIPPPPRRRRRRRRRRRRRREEEEEMKKKK......",
    ".....KKKKRMMRRPPIIPPPRRRRRRRRRRRRRRRREEEEMMKKKK.....",
    "...KKKKRRMMERRPPPPPPPRRRRRRRRRRRRRRRREEEEEMMRKKKK...",
    "..KKKKRRPMMEERRRPPPPPRRRRRRRRRRRRRRRREEEEEMMRRKKKK..",
    ".KKKRRPPPMMMEEERRRRPPRRRRRRRRRRRRRRREEEEEMMMRRRRKKK.",
    "KKKRPPPPPPMMMMEEEERRRRRRRRRRRRRRRREEEEEMMMMRRRRRRKKK",
    "KKMPPIPPPPPMMMMMMMEEEERRRRRREEEEEEEEEMMMMMRRRRRRRMKK",
    "KKMRPPIIPPPPPMMMMMMMMMMMEEEEEEEEMMMMMMMMRRRRRRRRRMKK",
    "KKMEERPPIIPPPPPPMMMMMMMMMMMMMMMMMMMMMRRRRRRRRRREEMKK",
    "KKMEEEERPPIIPPPPPPPRRRMMMMMMMMMRRRRRRRRRRRRRREEEEMKK",
    "KKMMEEEEERPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMKK",
    "KKKKMMEEEEERPPPPPPPPPPPPPPPPPPPPPPPPPPPPREEEEEMMMKKK",
    ".KKKKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKKKK.",
    "...KKKKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKKKKK..",
    ".....KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const upper = { x: 16, y: 10, rows: [
    "..CWW......CCAA..",
    "..CWWWWCCCCCCAA..",
    ".CWWWWWCCCCCCAAA.",
    ".CWWWWWCCCCCCAAA.",
    ".CWWWWWCCCCCCCAA.",
    "CWWWWWCCCCCCCCAAA",
    "CWWWWWCCCCCCCCAAA",
    "BBAWWWCCCCCCCCABB",
    "..BBBBBBBBBBBBB.."
  ] };

  const lower = { x: 11, y: 23, rows: [
    "...CCC...............AAA...",
    "...CWWWCCC.....AACCCCAAA...",
    "..CCWWWWWWCCCCCCCCCCCAAAA..",
    "..CWWWWWWWCCCCCCCCCCCCAAA..",
    "..CWWWWWWWCCCCCCCCCCCCAAAA.",
    ".CCWWWWWWCCCCCCCCCCCCCAAAA.",
    ".CCWWWWWWCCCCCCCCCCCCCAAAA.",
    "CCWWWWWWWCCCCCCCCCCCCCCAAAA",
    "CCWWWWWWWCCCCCCCCCCCCCCAAAA",
    "BBCCWWWWCCCCCCCCCCCCCCCAABB",
    "..BBBBWWCCCCCCCCCCCCCBBBB..",
    "......BBBBBBBBBBBBBBB......"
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
    const t = frame % 54;
    paint(cone);
    paint(upper);
    paint(lower);
    if (t >= 4 && t <= 16) reflect(upper, 12 + t * 2);
    if (t >= 18 && t <= 35) reflect(lower, 20 + (t - 18) * 2);
    return canvas;
  };
})();
return trafficcone_16bit;
}
]);
