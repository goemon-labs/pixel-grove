window.pixelBatch("1031-16bit",[
function(){
const ambulance_16bit = (() => {
  // 救急車　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", G: "#ffb91d",
    Y: "#ffec76", a: "#122545", b: "#125195", c: "#178ada",
    d: "#54c4f7", n: "#9ceeff"
  };

  const cab = { x: -2, y: -1, rows: [
    "...............................KKKKKKKKKK...............",
    "......KKKKKKK.................KKKKKKKKKKKK..............",
    ".....KKKKKKKKK...............KKKEEEEEEEEKKK.............",
    "....KKKEEEEEKKKKKKKKKKKKKKKKKKKEWWWWWWPPEKKK............",
    "....KKEPPPPPEKKKKKKKKKKKKKKKKKMERRRRRRREEMKK............",
    "....KKMEEEEEMBBBBBBBBBBBBBBBBBBMEEEEEEEEMKKK............",
    "...KKKBMMMMMWWWWWWWWWWWWWWWWWWWWMMMMMMMMBKKKK...........",
    "...KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBBKKK..........",
    "..KKKBAAAAAAAAAAAAAAAAAAAAAAAAASWWWWWWWWWCDDKKK.........",
    ".KKKBWCCCCCCCCCCCCCCCCCCCCCCCCCSWaaaaaaaaWDbDKK.........",
    ".KKBCWCCaaaaaaaaaCCCaaaaaaaaaCCSWacccccbaaCDbKKK........",
    ".KKBCWCaccncddccbaCaccncddccbaCSWacccddcbaWDbDKK........",
    ".KKBCWCacncdddccbaCacncdddccbaCSWaccdddcbaaCDbKKK.......",
    ".KKBCWCancdddcccbaCancdddcccbaCSWacdddcccbaWDbDKK.......",
    ".KKBCWCacdddccccbaCacdddccccbaCSWadddccccbaaCDbKKK......",
    ".KKBCWCacddcccccbaCacddcccccbaCSWaddccccccbaCDbDKK......",
    ".KKBCWCabbbbbbbbbaCabbbbbbbbbaCSWaccccccccbaaCDbKKKK....",
    ".KKBCWCCaaaaaaaaaCCCaaaaaaaaaCCSWabbbbbbbbbbaCDDDKKKKK..",
    "KKKBCWWWWWWWWWWWWWWWWWWWWWWWWWWSWaaaaaaaaaaaaaCDDBBKKKK.",
    "KKBERPPPPPPPPPPPPPPPPPPPPPPPPPPPPDAAARRRRRRRRRRRRRBBBKK.",
    "KKBERRRRRRRRRRRRRRRRRRRRRRRRRRRRRDDDDRRRRRRRRRRRRRCABKK.",
    "KKBERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRWWWYGKK.",
    "KKBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEYYYYGKKK",
    "KKBRRMWWWWWWWWWWWWWWWWWWWWWWWWWSWWWWWWWWWWWWWWWWYYYYGBKK",
    "KKBRRMWWWWWWWWWWWWWWWWWWWWWCCCCSCCCCCCCCCCCCCCCCGGGGGBKK",
    "KKBMMMCCCCCCCCCCCCCCCCCCCCCCCCCSCCCCCCCCCCCCCCCCCCCCABKK",
    "KKAAAAACCCCCCCCCCCCCCCCCCCCCCCCSCCCCCCCCCCCCCCCCCCCCCCKK",
    "KKAAAAASCCCCCCCCCCCCCCCCCCCCCCCSCCCCCCCCCCCCCCCCSCCCCCKK",
    "KKSSSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSKK",
    "KKKSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSKKK",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const wheel = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "...KKDDDKK...",
    "..KDDKKKDDK..",
    ".KDBKAAAKBDK.",
    ".KBKCWWAAKBK.",
    "KDKBCWDAABKDK",
    "KDKBCDDDABKDK",
    "KDKBBADABBKDK",
    ".KDKBBBBBKDK.",
    ".KDDKBBBKDDK.",
    "..KDDKKKDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  const front = { x: 28, y: 1, rows: [
    "..YYYYYYYY..",
    ".YWWWWWWWYY.",
    "RYWWWWWWWYYR",
    ".RYYYYYYYYR.",
    "..RRRRRRRR.."
  ] };

  const back = { x: 3, y: 2, rows: [
    ".YYYYYYY.",
    "RYWWWWWYR",
    "RYWWWWWYR",
    ".RRRRRRR."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(cab);
    const angle = t * Math.PI / 9;
    for (const x of [11, 39]) {
      paint(wheel, x, 28);
      for (let i = 0; i < 3; i++) {
        const a = angle + i * Math.PI * 2 / 3;
        dot(x + Math.round(2 * Math.cos(a)), 28 + Math.round(2 * Math.sin(a)), "D");
      }
    }
    const phase = t % 12;
    if (phase < 4) paint(front);
    else if (phase >= 6 && phase < 10) paint(back);
    return canvas;
  };
})();
return ambulance_16bit;
},
function(){
const fireengine_16bit = (() => {
  // 消防車　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", G: "#ffb91d",
    Y: "#ffec76", I: "#ffdf9e", X: "#3bd7bf", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7", n: "#9ceeff"
  };

  const truck = { x: -2, y: -2, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...................",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..................",
    "KKDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDKK..................",
    "KKDCWBCCCWBCCCWBCCCWBCCCWBCCCWBCCCWBDKK..KKKKKKKK........",
    "KKDDWBDDDWBDDDWBDDDWBDDDWBDDDWBDDDWBDKK.KKKKKKKKKK.......",
    "KKKKWBKKKWBKKKWBKKKWBKKKWBKKKWBKKKWBKKKKKKEEEEEEKKK......",
    "KKKKWBKKKWBKKKWBKKKWBKKKWBKKKWBKKKWBKKKKKEPPPPPPEKKK.....",
    "KKDAWBAAAWBAAAWBAAAWBAAAWBAAAWBAAAWBDKKKMERRRRREEMKK.....",
    "KKDABBAAABBAAABBAAABBAAABBAAABBAAABBDKKKKMEEEEEEMKKK.....",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMMMMMMMMMMMMMKKK....",
    "KKKKKKKDDDDDKKKKKKKKKKKKKKKKDDDDDKMRPPPPPPPPPPPPPMMKKK...",
    ".KKMMMMDDDDDMMMMMMMMMMMMMMMMDDDDDMMRPPPPPPPPPPPPPEMMKK...",
    ".KKMRPPPPPPPPPPPPPPPPPPPPPPPPPPPDDMRRRRRRRRRRRRRRREMKKK..",
    ".KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRDDMRaaaaaaaaaaaaaRREMKKK.",
    ".KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRADMRaccncddcbaaccaRREMKK.",
    ".KKMRRDBBBBBBBBBBDRRDDDDDDDDDDDDADMRacncdddcbaacccaREMKK.",
    ".KKMRDCCCCCCCAAAASDRDBBBBAAABBBDADMRancdddccbaacccaREMKK.",
    "KKKMRDSSSSSSSSSSSSDRDBBBCCCAABBDADMRacdddcccbaaccccaEMKKK",
    "KKDMRDSSSSSSSSSSSBDRDBBCWWDCAABDADMRadddccccbaaccccaEMDKK",
    "KKDMRDCCCCCCCAAAASDRDBDACRRDAADDADMRaddcccccbaaccccaEMDKK",
    "KKDMRDSSSSSSSSSSSSDRDBDADRRDDADDADMRacccccccbaaccccaEMDKK",
    "KKDMRDSSSSSSSSSSSBDRDBDDADDDADDDADMRacccccccbaaccccaEMDKK",
    "KKDMRDCCCCCCCAAAASDRDBBDDADADDBDADERabbbbbbbbaaccccaEMDKK",
    "KKDMRDSSSSSSSSSSSSDRDBBBDDDDDBBDADERaaaaaaaaaaaaaaaaEMDKK",
    "KKDMRDSSSSSSSSSSSBDRDBBBBDDDBBBDADIIIIIIIIIIIIIIIIIIIMDKK",
    "KKDMRDCCCCCCCAAAASDRDBGGBXXBPPBDADIIIDDDDIIIIIIIIIIIIMDKK",
    "KKDGGDSSSSSSSSSSSSDRDBGGBXXBPPBDADERRDDDDRRRRRRRRRRREMDKK",
    "KKDGGDBSSSSSSSSSBBDRDBGGBXXBPPBDADERRRRRRRRRRRRRRRWWWYDKK",
    "KKDGGDDBBBBBBBBBBDDRDBBBBBBBBBBDADERRRRRRRRRRRRRRRWWWYDKK",
    "KKDMEEDDDDDDDDDDDDEEDDDDDDDDDDDDDDERRRRRRRRREEEEEEYYYYDKK",
    "KKDMEEEEEEEEEEEEEEEEEEEEEEEEEEEEDDEEEEEEEEEEEEEEEEEEEMDKK",
    "KKAAAASMMMMMMMMMMMMMMMMMMMMMMMMMDDEEEEEEEEEEEEEEESCCCCCKK",
    "KKSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBMEEEEEEEEEEEEEEESCCCCCKK",
    "KKSSSSSKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMMMMMMMMMMMSSSSSSKK",
    "KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const tyre = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "...KKBBBKK...",
    "..KBBKKKBBK..",
    ".KBDKCCCKDBK.",
    ".KBKWWBCCKBK.",
    "KBKSWBRBCSKBK",
    "KBKSBRRRBSKBK",
    "KBKSSBRBSSKBK",
    ".KBKSSBSSKBK.",
    ".KBDKSSSKDBK.",
    "..KBBKKKBBK..",
    "...KKBBBKK...",
    ".....KKK....."
  ] };

  const beacon = { x: 38, y: 3, rows: [
    "..PPPPPP..",
    ".PYWWWWYP.",
    "RPYWWWWYPR",
    ".RYYYYYYR.",
    "..RRRRRR.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 32;
    paint(truck);
    for (const x of [11, 40]) {
      paint(tyre, x, 31);
      const angle = t * Math.PI / 8;
      const u = Math.round(2 * Math.cos(angle)), v = Math.round(2 * Math.sin(angle));
      dot(x + u, 31 + v, "W");
      dot(x - u, 31 - v, "A");
    }
    const flash = t % 16;
    if (flash < 4 || flash >= 6 && flash <= 8) {
      paint(beacon);
      shine(42, 4, flash < 4 ? 3 : 1);
    }
    return canvas;
  };
})();
return fireengine_16bit;
},
function(){
const patrolcar_16bit = (() => {
  // パトカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", H: "#733828",
    G: "#ffb91d", Y: "#ffec76", I: "#ffdf9e", b: "#125195",
    c: "#178ada", d: "#54c4f7"
  };

  const sedan = { x: -2, y: -1, rows: [
    "...................KKKKKKKKKKKKK........................",
    "..................KKKKKKKKKKKKKKK.......................",
    ".................KKKEEEEEEEEEEEKKK......................",
    "................KKKEIIIIIMPPPPPEKKK.....................",
    "................KKMERRRRRMRRRREEMKK.....................",
    "................KKKMEEEEEMEEEEEMKKKK....................",
    "...............KKKKWMMMMMMMMMMMWWDKKK...................",
    "..............KKKWWWWWWWWWWWWWWWWWDKKK..................",
    ".............KKKWWDDDDDDDDDDDDDDDWWWKKKK................",
    ".............KKWWDDcdccbDDccddcbDDWWWKKKK...............",
    "............KKKWDDcdcccbDDcdddccbDDWWWDKKK..............",
    ".........KKKKKWWDbdcccbbDDdddccccbbDDWWWKKKKK...........",
    ".....KKKKKKKKWWDbdccccbbDDddccccccbbDDWWWKKKKKKKKK......",
    "....KKKKKKWWWWDbcccccbbbDDbbbbbbbbbbbDDWWWWWKKKKKKKKK...",
    "..KKKKWWWWWWWDDDDDDDDDDDDDDDDDDDDDDDDDDDWWWWWWWWDKKKKK..",
    ".KKKKWWWWWCCCCCCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCWWWWWWDKKK.",
    ".KKRPPPMCCCCCCBBBBCCCCCCBCCBBBBCCCCCCCCCCCCCCCCCCWWWDKK.",
    ".KKRRRRMCCCCCCCCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCCHGWWWYKKK",
    ".KKRRRRMCCCCCCCCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCCHGYYYYDKK",
    ".KKMMMMMCCCCCCCCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCCHGGGGGDKK",
    "KKKWWWWWWWWWWWWWWWWWWWWWBWWWWWWWWWWWWWWWWWWWWWWHHHHHHDKK",
    "KKDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK",
    "KKDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK",
    "KKDAAAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAAAKK",
    "KKSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSKK",
    "KKKSSSBBBBBBBBBBBBSSAAAAAAAAAAAASSSSBBBBBBBBBBBBBBSSSDKK",
    ".KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const wheels = { x: 4, y: 19, rows: [
    ".....KKK...........................KKK.....",
    "...KKDDDKK.......................KKDDDKK...",
    "..KDDAAADDK.....................KDDAAADDK..",
    ".KDDCCCAADDK...................KDDCCCAADDK.",
    ".KDCWWSCAADK...................KDCWWSCAADK.",
    "KDBACSSSAABDK.................KDBACSSSAABDK",
    "KDBABBSBBABDK.................KDBABBSBBABDK",
    "KDBBABBBABBDK.................KDBBABBBABBDK",
    ".KDBBABABBDK...................KDBBABABBDK.",
    ".KDDBBBBBDDK...................KDDBBBBBDDK.",
    "..KDDBBBDDK.....................KDDBBBDDK..",
    "...KKDDDKK.......................KKDDDKK...",
    ".....KKK...........................KKK....."
  ] };

  const light = { x: 18, y: 2, rows: [
    "PPPPPPPPPPP",
    "RRRRRRRRRRR",
    "RRRRRRRRRRR"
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const bounce = Math.round(.7 * Math.sin(t * Math.PI / 12));
    paint(sedan, 0, bounce);
    paint(light, 0, bounce);
    const u = t % 16;
    const x = 18 + Math.round(10 * (1 - Math.abs(u - 8) / 8));
    disk(x, 3 + bounce, 2, "Y");
    shine(x, 3 + bounce, 1);
    paint(wheels);
    return canvas;
  };
})();
return patrolcar_16bit;
},
function(){
const motorcycle_16bit = (() => {
  // オートバイ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", O: "#ca7026",
    Y: "#ffec76"
  };

  const wheel = { x: -9, y: -9, rows: [
    ".......KKKKK.......",
    ".....KKKDDDKKK.....",
    "...KKDDDKKKDDDKK...",
    "..KKDKKKSSSKKKDKK..",
    "..KDKKSSDDDSSKKDK..",
    ".KDKKSDDDDDDDSKKDK.",
    ".KDKSDDDDDDDDDSKDK.",
    "KKBKSDDDDDDDDDSKBKK",
    "KDKSDDDDDDDDDDDSKDK",
    "KDKSDDDDDDDDDDDSKDK",
    "KDKSDDDDDDDDDDDSKDK",
    "KKDKSDDDDDDDDDSKDKK",
    ".KDKSDDDDDDDDDSKDK.",
    ".KDKKSDDDDDDDSKKDK.",
    "..KDKKSSDDDSSKKDK..",
    "..KKDKKKSSSKKKDKK..",
    "...KKDDDKKKDDDKK...",
    ".....KKKDDDKKK.....",
    ".......KKKKK......."
  ] };

  const fork = { x: 32, y: 5, rows: [
    "KBBK............",
    "KBBK............",
    "KBABK...........",
    "KKABK...........",
    "KKBABK..........",
    ".KKABK..........",
    ".KKBABK.........",
    "..KKABK.........",
    "..KKBABK........",
    "...KKABK........",
    "...KKBABK.......",
    "....KKABK.......",
    "....KKBAK.......",
    ".....KBABK......",
    ".....KKBCK......",
    ".....KKBACK.....",
    "......KKBCK.....",
    "......KKBACK....",
    ".......KKBCK....",
    ".......KKBACK...",
    "........KKBAAA..",
    "........KKCCCAA.",
    ".........DCCDAAD",
    ".........DCDDDAD",
    ".........DDADADD",
    "..........DDDDD.",
    "...........DDD.."
  ] };

  const bike = { x: 0, y: -1, rows: [
    "............................KKKKK..........",
    "...........................KBBBBBK.........",
    "...........................KBBBBBK.........",
    "............................KKSSSSKK.......",
    "..............................KSSSSSK......",
    "...............................KKSSSSKKK...",
    "..........................KKKK.KAAASDDDDK..",
    ".KKKKKKKKKK............KKKMEEMKAAAKDDDYYYK.",
    "KKKKKKKKKKKKK........KKMMEERRREAAKDDDYWWWYK",
    "KKBSSSSSSBKKKKK.....KMMERRRRRRRREMDDOYWWWYK",
    ".KBBBBBBBBBBKKKKKKKKMMERRPWWWRRRREDDOYWWWYK",
    ".KBBBBBBBBBBBBKKKKKKMERPWWWWWRRRREDDOYYYYYK",
    ".KKKKKKKKKKBBBBBBBBMERPPWWWRRRRRRRDDDOYYYDK",
    ".KDMRRRRPPKKKBBBBBBERRPPRRRRRRRRRREDDDOODK.",
    ".KDMMRRRRRRRKKKKKKMMERRRRRRRRRRRRREEDDDDK..",
    ".KDDMMRRRRRRRRKKKKKMEERRRRRRRRRRREEMKKKK...",
    ".KDDMMMMMRRRRRRRRRRMMEEEEERRRRREEEMDK......",
    "..KKDDDDMMMMMMMRRRRMMMMMEEEEEEEEMMDDK......",
    "....KKKKDDDDDMMMMMMMMKKKKKKKKKMMMDDDK......",
    "........KDDDDDMMMMMMCCCCCSKKKSSSSSDDK......",
    "........KDDDDDBMMMMKKSSSSSSKCCCCSSDK.......",
    "........KDDDDDBBMMKKKSAAAASKSSSSSDDK.......",
    "........KDDDDDBBBMKKKKSSAAASSSSSSDDK.......",
    "........KDDDDDDBBBKKKKSCCCAASSSSKDK........",
    "........KDDDDDDBBBKKKKCWWCCAASSSKDK........",
    "........KDDDDDDDBBKKKDACCCAAADSKKK.........",
    "........KDDDDDDDDDBKKDAAAAAAADSKADK........",
    ".........KKDDDDDDDDBKDDAAAAADDAADDK........",
    "...........KKDDDDDDDBKDDAAADDADDDK.........",
    ".............KKDDDDDDDBDDDDDDDDKK..........",
    "...............KKDDDDDDDDDDDDDK............",
    ".................KKKKKKKKKKKKK............."
  ] };

  const pipe = { x: 2, y: 20, rows: [
    "..KKKK........................",
    ".KDDDDKKKKK...................",
    ".KBBWWDDDDDKK.................",
    ".KBBCCWWWSSDDKK...............",
    "KBBBSCCCCWWSSDDKK.............",
    "KBBSSSSSCCCCCCSDDKKKK.........",
    "KBBDSSSSSSCCCCCCSDDDDKKKK.....",
    ".KKKDDDSSSSSSCCCSSSSSDDDDKKK..",
    "....KKKKDDSSSSSSSSSSSSSSSDDDK.",
    "........KKKKDSSSSSSSSSSSSSSSDK",
    "............KKDDDSSSSSSSSSSDDK",
    "..............KKKDDDDDDDKKKKK.",
    ".................KKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dip = pulse(t, 4, 10, 12, 19) + .6 * pulse(t, 25, 31, 32, 38);
    for (const x of [8, 44]) {
      paint(wheel, x, 28);
      for (let i = 0; i < 5; i++) {
        const a = t * Math.PI / 12 + i * Math.PI * .4;
        stroke(x, 28, x + Math.round(5 * Math.cos(a)), 28 + Math.round(5 * Math.sin(a)), 1, "A");
      }
      disk(x, 28, 2, "B");
    }
    paint(fork);
    paint(bike, 0, Math.round(2 * dip));
    paint(pipe, 0, Math.round(dip));
    return canvas;
  };
})();
return motorcycle_16bit;
},
function(){
const bullettrain_16bit = (() => {
  // 新幹線　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", Y: "#ffec76",
    a: "#101e4a", b: "#103b98", c: "#166bdf", d: "#52b6f6"
  };

  const cars = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKK............................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........................",
    ".KKKKBAAAAAAAAAAAAAAAAAAAAABKKKKKK.......................",
    "KKKBAAWWWWWWWWWWWWWWWWWWWWWCAAAKKKK......................",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWAAAKKKK....................",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWDDDDaaAKKKK...................",
    "KKBWWWWWWWWWWWWWWWWWSCCCCCSDDDDDaaABKKK..................",
    "KKBWaaaaaaWWaaaaaaWWSCaaaCSDDDDDaaaaBKKKK................",
    "KKBWaaaaaaWWaaaaaaWWSCaaaCSDDDDDDaaaaAKKKK...............",
    "KKBWaaaaaaWWaaaaaaWWSCaaaCSaDDDDDaaaaaABKKKK.............",
    "KKBWaaaaaaWWaaaaaaWWSCaaaCSWaaDDDDaaaaaaBKKKKKK..........",
    "KKBWaaaaaaWWaaaaaaWWSCaaaCSWWWaaaaaaaaaaaBBKKKKKKK.......",
    "KKBWaaaaaaWWaaaaaaWWSCaaaCSWSSSWWWaaaaaWWCABBBKKKKKK.....",
    "KKBWWWWWWWWWWWWWWWWWSCCCCCSWWWWSSSSWWWWWWWWCAABBBKKKK....",
    "KKBWWWWWWWWWWWWWWWWWSCCCCCSWWWWWWWWWWWWWWWWWWSSSBBBKKKK..",
    "KKbcccccccccccccccccSbbbbbSbbbbbbbaWWWWWWWWWWSYWWSSBKKKK.",
    "KKbbbbbbbbbbbbbbbbbbSbbbbbSbbbbbbbbbbbbbbbWWWWWSYWWSSBKKK",
    "KKbbbbbbbbbbbbbbbbbbSbbbbbSbbbbbbbbbbbbbbbbbbWWWWWYYSBBKK",
    "KKaaaaaaaaaaaaaaaaaaSCCCCCSaaaaaaaaaaaaaaaaaaaWWWWWWCCBKK",
    "KKBCCCCCCCCCCCCCCCCCSSSSSSSWWWWWWWWWWWWWWWWcccccCCCCCCBKK",
    "KKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccCCCCCCCCCCABKK",
    "KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABBKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBKKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKKK...",
    "KKKKKKKDDDDDDDDDSSSSSSSSSSSSSSSSSDDDDDDDDDKKKKKKKKKK.....",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const glass = { x: 3, y: 4, rows: [
    ".........................bcd......",
    "..........................bcd.....",
    "ddcc....ddcc.....ddc.......bcdc...",
    "ddcc....ddcc.....ddc.......bbccc..",
    "cccc....cccc.....ccc........bbbbb.",
    "bbbb....bbbb.....ccc.........bbbbb"
  ] };

  const wheel = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KBBBK..",
    ".KBBSBBK.",
    "KBBSDSBBK",
    "KBSDDDSBK",
    "KBBSDSBBK",
    ".KBBSBBK.",
    "..KBBBK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 22, 1, 1);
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
    const t = frame % 48;
    for (let x of [6, 15, 32, 40]) {
      paint(wheel, x, 24);
      const a = t * Math.PI / 6;
      dot(x + Math.round(2 * Math.cos(a)), 24 + Math.round(2 * Math.sin(a)), "C");
    }
    paint(cars);
    paint(glass);
    reflect(glass, 43 - 2 * (t % 24));
    return canvas;
  };
})();
return bullettrain_16bit;
},
function(){
const jetliner_16bit = (() => {
  // 旅客機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    Y: "#ffec76", a: "#122545", b: "#125195", c: "#178ada",
    d: "#54c4f7", n: "#9ceeff"
  };

  const far = { x: 7, y: 0, rows: [
    ".KKKKKKK........................",
    "KKKKKKKKKK......................",
    "KKaaaaaKKKKK....................",
    "KKKabbccaKKKKK..................",
    ".KKKabbcccaKKKKK....KKKKKK......",
    "..KKKabbccccaKKKKKKKKKKKKKK.....",
    "...KKKabbcccccaKKKKKKBBBBKKKK...",
    "....KKKabbccccccaKKACCCCCCKKKK..",
    ".....KKKabbcccccccaACCCCCDDDKK..",
    "......KKKabbbbccccBAAAAAADDDKK..",
    ".......KKaabbbbbbbcAAAAAADDDKK..",
    ".......KKKaabbbbbbbbBBBBBDDDKK..",
    "........KKKaabbbbbbbbBBBBaaKKK..",
    ".........KKKaabbbbbbbbbbbbaaKKK.",
    "..........KKKaabbbbbbbbbbbbaaKK.",
    "...........KKKaaaabbbbbbbbbaaKKK",
    "............KKKaaaaaaaaabbbbaaKK",
    ".............KKKKKKKKKKKKKKKKKKK",
    "..............KKKKKKKKKKKKKKKKK."
  ] };

  const plane = { x: -2, y: 1, rows: [
    "..KKKKKKKK...............................................",
    ".KKKKKKKKKK..............................................",
    ".KKaaaaaaKKK.............................................",
    ".KKabbbbbaKKK............................................",
    ".KKKbnnnnbaKKK...........................................",
    "..KKabbcccbaKKK..........................................",
    "..KKabcccccaaKKK.........................................",
    "..KKabbccccbaaKK.........................................",
    "..KKKabbccccbaKKK........................................",
    "...KKabbcccccbaKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...KKabbbcccccbaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".KKKKKaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK.......",
    "KKKKBBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBKKKK......",
    "KKBBBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBBWWWWWWWBBKKK.....",
    "KKKACWWWWWWWWaaaWWaaaWWaaaWWaaaWaaaWBCCBWaaaaaaaABKKKK...",
    ".KKBAbbWWWWWWadaWWadaWWadaWWadaWadaWBCCBWaacccccaCBKKKK..",
    ".KKKBAbbbWAAAAABWWadaWWadaWWadaWadaWBCCBWWaacccccaaABKKK.",
    "..KKBBBbAAWWAABaWWaaaWWaaaWWaaaWaaaWBCCBWWaaaaacccaaABKK.",
    "..KKKBBAWWAABbbbbbbbbbbbbbbbWWWWWWWWBBBBWWWWWaaaaaWWWBKKK",
    ".KKKBAAAAABBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbCCBKK",
    ".KKBAAAABBBAAbbbccccccccccccccccccccccccccccbbbbbbbCAABKK",
    ".KKBBBBBBKBBBAAAbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbAAAABKKK",
    ".KKKKKKKKKKKKBBBBAAAAAAAAAAACCCCCCCCCCCCCCAAAAAAAAABBKKK.",
    "..KKKKKKKKKKKKKKKBBBBAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBKKK..",
    "............KKKKKKKKKBBBBBBBBBBAAAAAAAAAABBBBBBBBKKKKK...",
    "................KKKKKKKKKKKKKKKBBBBBBBBBBBBKKKKKKKKKK....",
    "....................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..............................KKKKKKKKKKKKKK............."
  ] };

  const wing = { x: 1, y: 19, rows: [
    "....................KKKKKKKKKKKKKK.",
    "...................KKKKKKKKKKKKKKKK",
    "..................KKKBCCCCCAAASBBKK",
    "................KKKKBWWCCCAAASBBKKK",
    "...............KKKKBWWWCCAASSBBBKK.",
    "..............KKKBSWWWCCAASSBBBKKK.",
    ".............KKKBWWWWCAAASBBBBKKK..",
    "............KKKBWWWWCAASSBBBKKKK...",
    "..........KKKKBWWWCCAASSBBBKKKK....",
    ".........KKKKBWWWCCAASBBBKKKK......",
    "........KKKBSWWWCCASSBBBKKKK.......",
    ".......KKKBWWWWCAASBBBKKKK.........",
    "....KKKKKBWWWWCAASBBBKKKK..........",
    ".KKKKKKKBbbWCCASSBBKKKK............",
    "KKKKKbbbbbWCAASBBBKKKK.............",
    "KKRRRRbbbbAAASBBKKKK...............",
    "KKRRRRbbbAASBBBKKKK................",
    "KKKbbbbbbASBBKKKK..................",
    ".KKbbbbbSBBBKKKK...................",
    ".KKBBBBBBBKKKK.....................",
    ".KKKKKKKKKKKK......................",
    "..KKKKKKKKK........................"
  ] };

  const engine = { x: 19, y: 24, rows: [
    ".....KKKKKKKKKKK...",
    "....KCCCCCCCASSSK..",
    "...KCWWWWWWWSSDSSK.",
    "..KCCWWWWWWWSADDSK.",
    ".KACCCCCCCCSDADDDSK",
    "KBAACCCCCCCSDADDDSK",
    ".KBbbbbbbbbSDDDDDSK",
    "..KbbbbbbbbbSDDDSK.",
    "...KBAAAAAAASSDSSK.",
    "....KBBBBBBBBSSSK..",
    ".....KKKKKKKKKKK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const flex = Math.round(1.5 * Math.sin(t * Math.PI / 24));
    paint(far, 4, -flex);
    paint(plane);
    stretch(wing, 23, 21, 1, 1 + flex / 15);
    paint(engine);
    if (t % 24 < 5) shine(4, 35 + flex, 2, "Y");
    return canvas;
  };
})();
return jetliner_16bit;
},
function(){
const containership_16bit = (() => {
  // コンテナ船　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", H: "#733828",
    O: "#ca7026", G: "#ffb91d", Y: "#ffec76", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", X: "#3bd7bf",
    a: "#152350", b: "#25477d", c: "#2878c0", d: "#54c4f7"
  };

  const ship = { x: -2, y: -2, rows: [
    ".........KKKK............................................",
    "........KKKKKK...........................................",
    "........KKBBKK...........................................",
    "....KKKKKKBBKKKKK........................................",
    "...KKKKKKKBBKKKKKK.......................................",
    "...KKSAAAAASSSSSKKKKK....................................",
    "..KKKSSSSSSSSSSSKKKKKK...................................",
    "..KKDACCCCCCCCCAAAADKK...................................",
    "..KKDAAAAAAAAAAAAAADKK...................................",
    ".KKKDDDDDDDDDDDDDDDDKK...................................",
    ".KKRRWadddadddaddcaWKKKKKKKKKKKKKKKKKKKK.................",
    ".KKRPWadddadddaddcaWKKKKKKKKKKKKKKKKKKKKK................",
    ".KKRRWacccacccacccaMMMMMMMMMMaaaaaaaaaaKK................",
    ".KKMMWaaaaaaaaaaaaaMPPPPRRRRMaddddccccaKK.....KKKK.......",
    ".KKMMSSSSSSSSSSSSSSMREEREEREMacbbcbbcbaKK....KKKKKKKKK...",
    ".KKDSSSSSSSSSSSSSSSMREEREEREMacbbcbbcbaKK....KKaaKKKKKK..",
    ".KKDSSBCWWWWWWWWCCBMREEREEREMacbbcbbcbaKK...KKKaaKKaaKK..",
    ".KKDSSBCWBBBWWBBBCBMREEREEREMacbbcbbcbaKKKKKKKSSSSSSSKK..",
    ".KKDSSBCWBBBWWBBBCBMEEEEEEEEMabbbbbbbbaKKKKKKKKaaKKaaKK..",
    ".KKDSSBCWBBBWWBBBCBMMMMMMMMMMaaaaaaaaaaMMMMMMMMaaKKaaKK..",
    ".KKDSSBCWWWWWWWWCCBVXXXXUUUUVHYYYYGGGGHMPPPPRRRaaKKaaKKK.",
    ".KKDDDBCWWWWWWWWCCBVUNNUNNUNVHGOOGOOGOHMREEREERaaKKaaKKKK",
    ".KKDDDBCAAAAAAAAAABVUNNUNNUNVHGOOGOOGOHMDDDDDDDDDDDDDDDKK",
    "KKKDDDBCAAAAAAAAAABVUNNUNNUNVHGOOGOODDDDDbAACCCCCCCCCCDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAAAbbbbbbbbbbbaKKK",
    "KKDaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbbbbbbbbbKbbbbbaDKK.",
    "KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKAKbbbaaDKK.",
    ".KKDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKAAAKaaaDKKK.",
    ".KKDaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaKAKaaaaDKK..",
    ".KKDaaaaaaCCCaaaCCCaaaCCCaaaaaaaaaaaaaaaaaaaaaKaaaaDKKK..",
    ".KKKDaaaaaCCCaaaCCCaaaCCCaaaaaaaaaaaaaaaaaaaaRRRaaDKKK...",
    "..KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRRRRRREDDKK....",
    "..KKDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaRRRRRRRRRRRRRRDDKKK....",
    "..KKDDMEPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRREDDKKK.....",
    "..KKKDDMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMDKKK......",
    "...KKDDMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMDDKK.......",
    "...KKKDDMEEERRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMDKKK.......",
    "....KKKDDMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMDKKK........",
    ".....KKKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMDKKKK.........",
    "......KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKKK..........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const heave = Math.round(Math.sin(phase) * .72);
    const pitch = Math.round(1 - Math.cos(phase));
    ship.rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        const x = ship.x + j, y = ship.y + i;
        const dy = heave - (x >= 38 && pitch >= 1 ? 1 : 0) - (x >= 45 && pitch === 2 ? 1 : 0);
        let c = row[j];
        if (t >= 12 && t < 43 && x >= 5 && x <= 15 && y >= 8 && y <= 10 && c !== "a") c = y === 8 ? "F" : "G";
        dot(x, y + dy, c);
      }
    });
    return canvas;
  };
})();
return containership_16bit;
},
function(){
const rowboat_16bit = (() => {
  // 手こぎボート　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const boat = { x: -2, y: -2, rows: [
    "...............................................KKKKKKKK.",
    "................................KKKKKKKKKKKKKKKKKKKKKKKK",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHOKK",
    "..........KKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHTTTTTTTHOTTKK",
    "......KKKKKKKKKKKKKHHHHHHHHHHHHHHTTTTTTTTTTTTTTTTTTTTTKK",
    "....KKKKKKKHHHHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTjjjjjTTTTjKK",
    "..KKKKKHHHHHHOTTTTTIIIIIIITTTTTTTTTTTTjjjjjjjjjOTTTOOKKK",
    ".KKKKHHHJTTTTHITTTTTTTjjjjjjjjHHTITTTTTJJJJjjjTTTTOOjKK.",
    "KKKHHJTTTTTTTTHITTTTTJJJJJJJJJJHHTITTTTHJJjjFFTTTOOjjKK.",
    "KKOHTTTTTTTjJJHHITTTTTJJJJJOOOOOHHTITTTTjjFFTTTOOjjjKKK.",
    "KKOTTTTJJJJJJJHHHITTTTTOOOOOOOOOOHHTITTTFFTTTOOOjjjHKK..",
    "KKHTTTTjJJJJJJJHHHIITTTTOOOOOOOOOOHHTOTTTTTOOOOjjjJHKK..",
    "KKHOTTTTjjJJJJJJHHHOITTTTOOOOOOOJOIIITTTTOOOOjjjOJJHKK..",
    "KKKjOOTTTTjjJJJJJJHHOITTTTOJIIIIIITTTTTOOOOjjjjOOHJKKK..",
    ".KKjOOOTTIIIIITTjjjHHOOOOIIITTTTTTTOOOOOOjjjjjOOHJHKK...",
    ".KKHjjOOOTTTTTIIIIIITTTTTTTTTTTOOOOOOOjjjjjjOOHHJJHKK...",
    ".KKHjjjjOOOOOOOTTTTTTTTTTTOOOOOOOOOOjjjjjjOOOHOOJHKKK...",
    ".KKKHJjjjjjOOOOOOOOOOOOOOOOOOOOOjjjjjjjjTTOOHOOJJHKK....",
    "..KKHJJOjjjjjjjjjjOOOOOOOOjjjjjjjjjjjTTTOOHHOOJJHKKK....",
    "..KKKHHHOOjjjjjjjjjjjjjjjjjjjjjjjOTTTOOOHHOOOJJHHKK.....",
    "...KKHJJHHHTTTTOOjjjjjjjjjjOOOOOTTOOHHHHOOOOJJHHKKK.....",
    "...KKKHJJOOHHHOTTTTTOTTTTTTTTTTOHHHHOOOOOOOJJJHKKK......",
    "....KKHJJOOOOOHHHHHHHHHHHHHHHHHHOOOOOOOOOHHJJHHKK.......",
    "....KKKHJJJOOOOOOOOOOOOOOOOOOOOTTTTOOOOHHJJJHHKKK.......",
    ".....KKHHJJJJOTTTTTTTTTOOOTTTTTOOOOOHHHJJJJHHKKK........",
    ".....KKKHHHHHHHHHOOOOOOOOOOOOHHHHHHHOJJJJHHKKKK.........",
    "......KKKKHHHJJJJHHHHHHHHHHHHJJJJJJJJJJHHHKKKK..........",
    ".......KKKKKHHHJJJJJJJJJJJJJJJJJJJJJJHHHKKKK............",
    ".........KKKKKHHHJJJJJJJJJJJHHHHHHHHHHKKKKK.............",
    "...........KKKKKHHHHHHHHHHHHKKKKKKKKKKKKK...............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKK.................",
    "...............KKKKKKKKKKKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 22, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const roll = Math.sin(t * Math.PI / 27);
    boat.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + boat.x;
        const lift = Math.round(2.3 * roll * (x - 25) / 26);
        dot(x, boat.y + j + lift, row[i]);
      }
    });
    return canvas;
  };
})();
return rowboat_16bit;
},
function(){
const mobilecrane_16bit = (() => {
  // クレーン車　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", H: "#793310",
    J: "#aa5128", O: "#cb7216", T: "#f79917", G: "#ffc516",
    Y: "#ffed64", a: "#122545", c: "#178ada", d: "#54c4f7",
    n: "#9ceeff"
  };

  const crane = { x: -2, y: -2, rows: [
    ".............................................KKKKKKKK...",
    "...........................................KKKKKKKKKKK..",
    "..........................................KKKKDDDDDDKKK.",
    "........................................KKKKDDGGAAADDKK.",
    ".......................................KKKKDGYYCWWAADKKK",
    ".....................................KKKKDDYYYDCWWAADDKK",
    "....................................KKKKDDYYYYDCCCAADDKK",
    "..................................KKKKDDYYYYGGDDAAADDKKK",
    ".................................KKKKDDYYDDGGTTDDDDDKKK.",
    "...............................KKKKDDGYYYDDDHHHHDDDKKK..",
    "..............................KKKKDDYYYYGGDDDDDDDDKKK...",
    "............................KKKKDDGYYYYGGTHDDKKKKKKK....",
    "...........................KKKKDDYYYYGGTHHHDDDKKKKK.....",
    ".........................KKKKDDDYYYYGGTHHDDKDDKK........",
    "........................KKKKDDYYYYGGGTHHDKKKKKKK........",
    "......................KKKKDDDYYHHGGTTHHDKKKKKKK.........",
    ".....................KKKKDDYYYYHHHTTHHDKKK..............",
    "...................KKKKDDDYYYYGGHHHHHDKKK...............",
    "..................KKKKDDYYYYGGGTTHHHDDKK................",
    "................KKKKDDDYYYYGGGTTHHHHDDKK................",
    "...............KKKKDDTYYYGGGGTTHHDHHDKKK................",
    ".............KKKKDDDYYYYGGGTTTHHDDDDKKK.................",
    "............KKKKDDTYYYYGGGTTTHHDDDDKKK..................",
    "..........KKKKDDDYYYYGGGGTTTHHDDDDKKK...................",
    ".........KKKKDDTYYYYGGGTTTHHHDDDDKKK....................",
    ".KKKKKKKKKKDDOOOYYGGGGTTTHHDDDDKKKKKKKKKKKKKK...........",
    "KKKKKKKKKKGGGGGGGOGGGTTTHHDDDDKKKKKKKKKKKKKKKK..........",
    "KKHHHHHHHHGYYAAAGOOTTTTHHDDDDKDDDDDDDDDDDDDDKKK.........",
    "KKHTTTTTTGGYCCCAAGOTTTHHDDDDKKDGGGGGGGGGGGGTDKK.........",
    "KKHGYYYYYGGDCCCAADOHTHHDDDDKKKDGGGGGGGGGGGGGTKKK........",
    "KKHGYYYYYGGDCCCAADOHHHDDDDKKKKDGaaaaaaaaaaaGTDKKK.......",
    "KKHGGGGGGHGDDAAADDOHDDDDDHHHHHDGaccncdacccaaGTDKK.......",
    "KKHGGJJJJJGGDDDDDOHDDDDDTTTTTHDGacncddaccccaGGTKKK......",
    "KKHGGJDDDDHHHDDDHHHDDDDTTTTTTHDGancdddaccccaaGTDKKK.....",
    "KKHGGJDBBBBHHHHHHHDDDTTTTTTTTHDGacdddcacccccaGGTDKK.....",
    "KKHGGJDDDDDDJHHHDDDDTTTTTTTTTDTGadddccacccccaaGTDKKK....",
    "KKHGGJJJJJJJJGDDDDDTTTTTTTTTTDTGaddcccaccccccaGGTDKKK...",
    "KKHGGGGGGGGGGGDDDDTTTTTTTTTTTDTGaaaaaaaaaaaaaaaGTDDKK...",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTDTGHHHHGGGGGGGGGGGCCCDKK...",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTDTGHHHHGGGGGGGGGGGCCCDKK...",
    "KKGGGGDDGGGGGDDGGGGGDDGGGGGDDDTTTTTTTTTTTTTTTTTCCCDKK...",
    "KKGGGDDDGGGGDDDGGGGDDDGGGGDDDDTTTTTTTTTTTTTTTTTTTDDKK...",
    "KKKDDDDBBBBDDDBBBBDDDBBBBDDDBDDDDDDDDDDDDDDDDDDDDDDKK...",
    ".KKDDDSSSSSDDSSSSSDDSSSSSDDSSSSSSSSSSSSSSSSSSSSSSSDKK...",
    ".KKDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKK...",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const tires = { x: 2, y: 38, rows: [
    "....DDDDD.........DDDDD.............DDDDD....",
    "..BSSDDDBD......BSSDDDBD..........BSSDDDBD...",
    ".BSDDDDDDDD....BSDDDDDDDD........BSDDDDDDDD..",
    ".SDDDAAADDDD...SDDDAAADDDD.......SDDDAAADDDD.",
    "BBDDCWWAADDD..BBDDCWWAADDD......BBDDCWWAADDD.",
    "BDDBCWBAABDDK.BDDBCWBAABDDK.....BDDBCWBAABDDK",
    "BDDBCBBBABDDK.BDDBCBBBABDDK.....BDDBCBBBABDDK",
    "KDDBBABABBDDK.KDDBBABABBDDK.....KDDBBABABBDDK",
    ".BDDBBBBBDDK...BDDBBBBBDDK.......BDDBBBBBDDK.",
    ".KDDDBBBDDDK...KDDDBBBDDDK.......KDDDBBBDDDK.",
    "..KDDDDDDDK.....KDDDDDDDK.........KDDDDDDDK..",
    "...KKDDDKK.......KKDDDKK...........KKDDDKK...",
    ".....KKK...........KKK...............KKK....."
  ] };

  const hook = { x: 43, y: -1, rows: [
    "...KKKK.....",
    "..KDDGGK....",
    ".KGDDDGGK...",
    "KHGGDDGGHK..",
    ".KHGDDDHK...",
    "..KHHDDK....",
    "...KBBK..KK.",
    "...KBBK.KCCK",
    "...KSSK.KCCK",
    "...KSSSKSCCK",
    "....KSSSSSSK",
    ".....KSSSKK.",
    "......KKK..."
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
    const t = frame % 66;
    const drop = Math.round(12 * pulse(t, 5, 25, 32, 54));
    stroke(50, 4, 50, 12 + drop, 2, "D");
    stroke(50, 4, 50, 12 + drop, 1, "S");
    paint(crane);
    paint(tires);
    paint(hook, 3, 12 + drop);
    return canvas;
  };
})();
return mobilecrane_16bit;
},
function(){
const van_16bit = (() => {
  // ワゴン車　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#7386aa",
    A: "#9eb1c9", C: "#cfddeb", W: "#fffef9", M: "#86122b",
    R: "#fc3342", P: "#ff8478", G: "#ffb91d", Y: "#ffec76",
    a: "#122545", b: "#125195", c: "#178ada", d: "#54c4f7",
    n: "#9ceeff"
  };

  const van = { x: -2, y: -1, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "...KKKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKKKK.............",
    "..KKKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBDKKKK............",
    "..KKDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBBDKKK...........",
    ".KKKDCCCCCCCCCCCCDDDDDDDDDDDDDDCCCCCCCCCCBDKK...........",
    ".KKDCCCaaaaaaaaCCDKKKKKKKKKKKKDCaaaaaaaaCCBKKK..........",
    "KKKDCCcccncddccbCDKKKKKKKKKKKKDCacccncbaaCDDKKK.........",
    "KKDCCaccncdddccbaDKKKKKKKKKKKKDCaccncddbaCCDDKK.........",
    "KKDCCacncdddcccbaDKKKKKKKKKKKKDCacncdddbaaCDDKKK........",
    "KKDCCaccdddccccbaDKKKKKKKKKKKKDCancdddccbaCCDDKKK.......",
    "KKDBCacdddcccccbaDKKKSKKKKKKKKDCacdddccccaaCDDDKK.......",
    "KKDBCacddccccccbaDKKSSSKKKKKKKDCadddcccccbaCCDDKKK......",
    "KKDBCacccccccccbaDKKSSSKKKKKKKDCaddcccccccaaCDDDKKKK....",
    "KKDBCCbbbbbbbbbbCDKBSSSKKKKKKKDCabbbbbbbbbbaCCDDDKKKK...",
    "KKMMMMCaaaaaaaaCCDKBBSBKKKKKKKDCaaaaaaaaaaaaaCCCBDDKKK..",
    "KKRPPMCCCCCCCCCCCDKBBBBKKKKKKKDCCCCCCCCCCCCCCCCCBBBBKKK.",
    "KKRPPMCCCCCCCCCCCDKBBBBKKKKKKKDCCCCCDCCCCCCCCCCBWWWWGKK.",
    "KKRPPMAAAAAAAAAAADKBBBAAAAABKKDAADDDDAAAAAAAAAABYYYYGKK.",
    "KKRRRMAAAAAAAAAAADKBBBBBBBBBKKDAAAAAAAAAAAAAAAABYYYYGKK.",
    "KKRRRMAAAAAAAAAAADKKBBBBBBBBKKDAAAAAAAAAAAAAAAABGGGGGKKK",
    "KKRRRMAAAAAAAAAAADBBBBBBBBBBBKDAAAAAAAAASSSSSSSSBBBBBDKK",
    "KKMMMMAAAAAAAAAAADBBBBBBBBBBBKDSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSSSDBBBBBBBBBBBKDSSSSSSSSSSSSSSSSSCCCCCSKK",
    "KKDDSSSSSSSSSSSSSDSSSSSSSSSSSSDSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKDDSSSSSSSSSSSSSDSSSSSSSSSSSSDSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const sliding = { x: 13, y: 3, rows: [
    "..DDDDDDDDDDDDD..",
    ".DCWWWWWWWWWWWCD.",
    "DBCaaaaaaaaaaaCBD",
    "DBacccccdncccbaBD",
    "DBaccccdndcccbaBD",
    "DBacccdndccccbaBD",
    "DBaccdndcccccbaBD",
    "DBacdndccccccbaBD",
    "DBadddcccccccbaBD",
    "DBaddccccccccbaBD",
    "DBabbbbbbbbbbbaBD",
    "DBCaaaaaaaaaaaCBD",
    "DBCCCCCCCCCCCCCBD",
    "DBAAAAAAAACCCDABD",
    "DBAAAAAAAADDDDABD",
    "DBAAAAAAAAAAAAABD",
    "DBAAAAAAAAAAAAABD",
    "DBAAAAAAAAAAAAABD",
    "DBAAAAAAAAAAAAABD",
    "DBSSSSSSSSSSSSSBD",
    "DBSSSSSSSSSSSSSBD",
    ".DBBBBBBBBBBBBBD.",
    "..DDDDDDDDDDDDD.."
  ] };

  const tyre = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "...KKDDDKK...",
    "..KDDBBBDDK..",
    ".KDBBCCCBBDK.",
    ".KBBWWWCCBBK.",
    "KDBSWWBCCSBDK",
    "KDBSWBBBCSBDK",
    "KDDSSCBCSSDDK",
    ".KDDSSSSSDDK.",
    ".KDDDSSSDDDK.",
    "..KDDDDDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const open = pulse(t, 4, 19, 35, 53);
    paint(van);
    paint(sliding, -Math.round(11 * open), Math.round(pulse(t, 3, 6, 51, 55)));
    paint(tyre, 10, 26);
    paint(tyre, 40, 26);
    return canvas;
  };
})();
return van_16bit;
}
]);
