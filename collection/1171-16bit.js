window.pixelBatch("1171-16bit",[
function(){
const tennisball_16bit = (() => {
  // テニスボール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", C: "#cddeca", W: "#fffff5", Y: "#ebff42",
    F: "#faff94", V: "#5c6a1d", N: "#879909", U: "#abcd0d",
    L: "#d3f51c"
  };

  const felt = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKK......................",
    "................KKKKKKKKKKKKKKKKKKK..................",
    ".............KKKKKKKKLLLLLLLUNKKKKKKKK...............",
    "...........KKKKKKLLLLLLLLLLLLLLLUNKKKKKK.............",
    "..........KKKKLLLLLLYYYYYLLLLLLLLLLUNKKKK............",
    ".........KKKLLLLYYYYYYYYYYYYYLLLLLLLLUNKKKK..........",
    ".......KKKKLLLYYYYYYYYYYYYYYYYYLLLLLLLUNKKKK.........",
    "......KKKKLLYYYYYYYYYYYYYYYYYYYYYLLLLLLUNNKKK........",
    ".....KKKLLLYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLUNKKK.......",
    ".....KKLLLYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLUNKKK......",
    "....KKKLLYYYYYYFFFFFYYYYYYYYLLYYYYYYLLLLLLUUNKKK.....",
    "...KKKLLYYYYYFFFFFFFFFYYYYYYLLYYYYYYYLLLLLLUNNKKK....",
    "...KKLLYYYYYFFFFFFFFFFFYYYYYYYYYYYYYYYLLLLLLUNNKK....",
    "..KKKLLYYYYFFFFFFFFFFFFFYYYYYYYYYYYYYYLLLLLLUUNKKK...",
    "..KKLLYYYYYYFFFFFFFFFFFYYYYYYYYYYYYYYYYLLLLLLUNNKK...",
    ".KKKLLYYYYYYYFFFFFFFFFYYYYYYYYYYYYYYYYYLLLLLLUUNKKK..",
    ".KKLLLYYYYYYFYYFFFFFYYYYYYYYYYYYYYYYYYYLLLLLLLUNNKK..",
    ".KKLLYYYYYYFFFYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLUUNKKK.",
    ".KKLLYYYYYFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLUUNNKK.",
    "KKKLLYYYYYYFFFYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLUUNNKK.",
    "KKLLLYYYYYYYFYYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLUNNKK.",
    "KKLLLYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLUUNKKK",
    "KKLLLLYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLUUNNKK",
    "KKLLLLYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLUUNNKK",
    "KKLLLLYYYYLLLLLLYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLUUNNKK",
    "KKULLLLYYYLLLLLLLYYYYYYYYYYYYYYYYYYYYYLLLLLLLLUUUNNKK",
    "KKULLLLYYLLLLLLLLLYYYYLLLYYYYYYYYYYYYYLLLLLLLLUUUNNKK",
    "KKULLLLLYLLLLLLLLLLLLLLLLLYYYYYYYYYYYLLLLLLLLLUUUNNKK",
    "KKNLLLLLLLLLLLLLLLLLLLLLLLYYYYYYYYYLLLLLLLLLLLUUNNNKK",
    "KKVULLLLLLLLLLLLLLLLLLLLLLLYYYYYYLLLLLLLLLLLLUUUNNVKK",
    "KKKULLLLLLLLLLLLLLLLLLLLLLLLYYYLLLLLLLLLLLLLLUUUNNKKK",
    ".KKUULLLLLLLLLLLLLLLLLLLLLLLYLLLLLLLLLLLLLLLUUUUNNKK.",
    ".KKNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUNNNKK.",
    ".KKVUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNVKK.",
    ".KKKNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNNKKK.",
    "..KKVUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNVKK..",
    "..KKVNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNNVKK..",
    "..KKKVNUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNVKKK..",
    "...KKVNUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNVKK...",
    "...KKKVNUUUULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNVKKK...",
    "....KKKVNUUUUULLLLLLLLLLLLLLLLLLLLLUUUUUUUNNNVKKK....",
    ".....KKVVNNUUUUUULLLLLLLLLLLLLLLUUUUUUUUNNNNVVKK.....",
    ".....KKKVVNNUUUUUUUYYLLLLLLLUUUUUUUUUUUNNNNVVKKK.....",
    "......KKKVVNNUUUUUUYYUUUUUUUUUUUUUUUUUNNNNVVKKK......",
    ".......KKKVVVNNUUUUUUUUUUUUUUUUUUUUUNNNNVVVKKK.......",
    "........KKKVVVNNNNUUUUUUUUUUUUUUUNNNNNNVVVKKK........",
    ".........KKKKVVVNNNNNNUUUUUUUNNNNNNNNVVVKKKK.........",
    "..........KKKKVVVVVNNNNNNNNNNNNNNNVVVVVKKKK..........",
    "............KKKKVVVVVVVNNNNNNNVVVVVVVKKKK............",
    ".............KKKKKKVVVVVVVVVVVVVVVKKKKKK.............",
    "...............KKKKKKKKVVVVVVVKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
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
    const air = Math.max(0, 1 - ((t - 14) / 12) ** 2);
    const squash = pulse(t, 24, 27, 28, 32);
    const y0 = 24 - Math.round(5 * air) + Math.round(2 * squash);
    const angle = -0.5 + Math.PI * (1 - Math.cos(t * Math.PI / 48)) / 2;
    const c = Math.cos(angle), s = Math.sin(angle);
    const sx = 1 + .09 * squash, sy = 1 - .12 * squash;
    for (let j = -26; j <= 26; j++) {
      const y = Math.round(j / sy);
      if (Math.abs(y) > 26) continue;
      for (let i = -29; i <= 29; i++) {
        const x = Math.round(i / sx);
        if (Math.abs(x) > 26) continue;
        const color = felt.rows[y + 26][x + 26];
        if (color === "." || color === "K") {
          dot(i + 24, j + y0, color);
          continue;
        }
        const u = c * x + s * y, v = c * y - s * x;
        const seam = Math.abs(u) - 7.5 - .031 * v * v;
        const edge = seam > 1.1 && seam <= 2.6;
        const light = color === "N" || color === "V" ? "C" : "W";
        dot(i + 24, j + y0, Math.abs(seam) <= 1.25 ? light : edge ? "U" : color);
      }
    }
    return canvas;
  };
})();
return tennisball_16bit;
},
function(){
const volleyball_16bit = (() => {
  // バレーボール　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbd15", Y: "#ffdc29", a: "#192961",
    b: "#1949ac", c: "#187be1", d: "#2ba3ff"
  };

  const ball = { x: -2, y: -2, rows: [
    "...................KKKKKKKKKKKKK.......................",
    "...............KKKKKKKKKKKKKKKKKKKKK...................",
    ".............KKKKKKKWWWWWWWCCCSKKKKKKKK................",
    "...........KKKKKWWWWWWWWWWWWWWWCCCSKKKKKK..............",
    "..........KKKKWWWWWWWWWWWWWWWWWWWCCCCSKKKKK............",
    "........KKKKWWWWWWWWWWWWWWWWWWWWWWWCCCCSKKKK...........",
    ".......KKKKWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSSKKK..........",
    "......KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSKKK.........",
    ".....KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSKKK........",
    ".....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSKKK.......",
    "....KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSKKK......",
    "...KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSKKK.....",
    "...KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASKKK....",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSSKK....",
    "..KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSKKK...",
    "..KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSSKK...",
    "..KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASKKK..",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSKK..",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASKKK.",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSKK.",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSKK.",
    "KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSKK.",
    "KKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCASKKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCASSKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCASSKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCASSKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCASSKK",
    "KKAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAASSKK",
    "KKAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAASSKK",
    "KKSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCASSSKK",
    "KKBAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAASSBKK",
    "KKKAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAASSKKK",
    ".KKAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAASSKK.",
    ".KKSAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAASSSKK.",
    ".KKBAAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAASSBKK.",
    ".KKKSAACCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAASSSKKK.",
    "..KKBAAACCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAASSBKK..",
    "..KKBSAAACCCCCCCWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAASSSBKK..",
    "..KKKBAAAACCCCCCCCCCWWWWWWWCCCCCCCCCCCCCCCCAAAASSBKKK..",
    "...KKBSAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAASSSBKK...",
    "...KKKBSAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSBKKK...",
    "....KKKBSAAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSBKKK....",
    ".....KKBBSAAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAASSSBBKK.....",
    ".....KKKBBSAAAAAAAACCCCCCCCCCCCCCCAAAAAAAASSSBBKKK.....",
    "......KKKBBSSAAAAAAAAAACCCCCCCAAAAAAAAAASSSSBBKKK......",
    ".......KKKBBSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBKKK.......",
    "........KKKBBSSSAAAAAAAAAAAAAAAAAAAAASSSSSBBKKK........",
    ".........KKKBBBSSSSAAAAAAAAAAAAAAASSSSSSBBBKKK.........",
    "..........KKKKBBBSSSSSSAAAAAAASSSSSSSSBBBKKKK..........",
    "...........KKKKBBBBBSSSSSSSSSSSSSSSBBBBBKKKK...........",
    ".............KKKKBBBBBBBSSSSSSSBBBBBBBKKKK.............",
    "..............KKKKKKBBBBBBBBBBBBBBBKKKKKK..............",
    "................KKKKKKKKBBBBBBBKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const dy = -Math.round((1 - Math.cos(phase)) * 2);
    const turn = phase / 3;
    const sector = 2 * Math.PI / 3;
    const tones = ["B", "S", "A", "C", "W"];
    const blue = ["a", "a", "b", "c", "d"];
    const gold = ["H", "O", "T", "G", "Y"];
    ball.rows.forEach((row, j) => {
      const y = ball.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = ball.x + i, light = tones.indexOf(row[i]);
        if (light === -1) {
          dot(x, y + dy, row[i]);
          continue;
        }
        const u = x - 25, v = y - 25;
        const r = Math.hypot(u, v);
        const a = (Math.atan2(v, u) - turn + .27 + (r / 25) ** 1.8 * .82 + sector * 4) % sector;
        const width = r * Math.sin(Math.min(a, Math.PI / 2));
        const seam = Math.min(width, r * (sector - a), Math.abs(width - 8), Math.abs(width - 16));
        const tone = width < 8 ? blue[light] : width < 16 ? gold[light] : tones[light];
        dot(x, y + dy, seam < .75 ? "B" : tone);
      }
    });
    return canvas;
  };
})();
return volleyball_16bit;
},
function(){
const rugbyball_16bit = (() => {
  // ラグビーボール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", S: "#9a8390", A: "#cbbab9", C: "#f4e4d8",
    W: "#fffaf2", H: "#572020", J: "#842e1d", O: "#af4621",
    T: "#ce6330", I: "#ffb267", F: "#fff3bc"
  };

  const oval = { x: -2, y: -2, rows: [
    ".......................................KKKKKKKKK..........",
    "................................KKKKKKKKKKKKKKKKKK........",
    ".............................KKKKKKKKKKKHHHHHHHKKKKK......",
    "...........................KKKKKKHJAWWWTTTJJJJJHHKKKKK....",
    "........................KKKKKKHJJWWWWWWWWATTTTOOOHHKKKK...",
    "......................KKKKKKHJJWWWWWWWWWWWWAATTTTOJHHKKK..",
    "....................KKKKKHJJOOTTWWWWWWWWWWWWWATTOOOJJHKK..",
    "...................KKKKHJJOTTTIIIAWWWWWWWWWWWWAOOOOOJHKKK.",
    "..................KKKHJJOTTIIIIIITTWWWWWWWWWWWWAOOOOOJHKK.",
    "................KKKKHJOTTIIIIIITTTTTAWWWWWWWWWWWAOOOOJJKKK",
    "...............KKKKHOTTIIIIIITTTTTTTTAAWWWWWWWWWWAJJJJJHKK",
    ".............KKKKHOTTIIIIIITTTTTTTTTTTTAWWWWWWWWWWAJOOJHKK",
    "............KKKKOTTIIIIIIITTTTTTTTTTTOOOAWWWWWWWWWWAOOJHKK",
    "...........KKKHOTIIIIIIITTTTTTTTTTTOOOOOOAWWWWWWWWWAOOJHKK",
    "..........KKKHOTIIIIIITTTTTTTTTTTTOOOOOOJAAWWWWWWWWWAOJHKK",
    "..........KKHOTIIIIIITTTTTTTTTTTTOOOOOJAAHAAWWWWWWWWCJHHKK",
    ".........KKKOTTIIIIIITTTTTTTTTTTOOOOOJAAAHJAAWWWWWWCCCHHKK",
    "........KKKHTTIIIIIITTTTTTTTTTTOOOFFJAAAHHJOAAWWWWCCCCHKKK",
    ".......KKKHTTTIIIIITTTTTTTTTTTOOOOFFFAAHHJOOAAAWWCCCCCCKK.",
    "......KKKSWWSSSIIIITTTTTTTTTTTOOOJAFFFHHJOOOOAAWWWCCCCCKK.",
    "......KKSWWWWWSSIITTTTTTTTTTTOFFJAAAFFHOOOOOOOAAWWCCCCCKK.",
    ".....KKKCWWWWWWWSTTTTTTTTTTTOOFFFAAHFFFOOOOOOOAAAWACCCHKK.",
    "....KKKSWWWWWWWWWSTTTTTTTTTOJJJFFFHHJFFFOOOOOOOAAAACCCHKK.",
    "....KKHCWWWWWWWWWCTTTTTTTTFFJAAAFFHJOOFFOOOOOOOAAAAACAKKK.",
    "...KKKCWWWWWWWWWWWCTTTTTTJFFFAAAFFFOOOOOOOOOOOOOAAAACHKK..",
    "...KKHOTWWWWWWWWWWCCTTTTJJJFFFHHHFFFOOOOOOOOOOOOAAAAAKKK..",
    "..KKKHOTTTWWWWWWWWWCSTTJJJAAFFHJJOFFOOOOOOOOOOOOOAAAHKK...",
    "..KKHOTTTTTTWWWWWWWCCTFFJAAAFFFJOOOOOOOOOOOOOOOOOAJHKKK...",
    "..KKHOTTTTTTTSWWWWWWCSFFFAAHHFFFOOOOOOOOOOOOOOOOJJHHKK....",
    "..KKOTTTTTTTTTWWWWWCCCAFFFHHJOFFOOOOOOOOOOOOOOOOJJHKKK....",
    ".KKKOTTTTTTTTTSWWWWCCAAAFFHJOOOOOOOOOOOOOOOOOOOJJHHKK.....",
    ".KKOTTTTTTTTTTTWWWCCAAAHFFFOOOOOOOOOOOOOOOOOOOJJJHKKK.....",
    ".KKOTTTTTTTTTTTSWCCCAAHHJFFFOOOOOOOOOOOOOOOOOJJJHHKK......",
    "KKKOTTTTTTTTTTTTCCCCHHHSJOFFOOOOOOOOOOOOOOOOJJJJHKKK......",
    "KKHOOTTTTTTTTTTOSCCCCCCSOOOOOOOOOOOOOOOOOOOJJJJHKKK.......",
    "KKHOOTTTTTTTTOOJSCCCCCCSSOOOOOOOOOOOOOOOOJJJJJHKKK........",
    "KKHOOTTTTTTTOJJJJCCCCCCCSOOOOOOOOOOOOOOOJJJJJHHKK.........",
    "KKHOOTTTTTOJJJJJJSCCCCCCSOOOOOOOOOOOOOOJJJJJHHKKK.........",
    "KKHOOOTTJJJJJJJJJSCCCCCCSOOOOOOOOOOOOOJJJJJHHKKK..........",
    "KKHOOOJJJJJJJJJOOOCCCCCCSSOOOOOOOOOOJJJJJHHHKKK...........",
    "KKHOJJJJOOOOOOOOOOCCCCCCSSOOOOOOOOJJJJJJHHHKKK............",
    "KKHJOOOOOOOOOOOOOOCCCCCCSSOOOOOOJJJJJJJHHHKKK.............",
    "KKHHJOOOOOOOOOOOOOSCCCCSSSOOOJJJJJJJJJHHKKKK..............",
    "KKKHJJOOOOOOOOOOOOSCCCCSSSOJJJJJJJJJHHHKKKK...............",
    ".KKHHJJOOOOOOOOOOOSCCCCSSSJJJJJJJJHHHKKKK.................",
    ".KKKHHJJJOOOOOOOOOSCCCCSSSJJJJJJHHHKKKKK..................",
    "..KKHHJJJJJJJOOOOJSCCSSSSJJJJJHHHHKKKK....................",
    "..KKKHHJJJJJJJJJJJSSSSSSSJJJHHHHKKKK......................",
    "...KKKKHHJJJJJJJJJSSSSSSSHHHHHKKKKK.......................",
    "....KKKKKHHHHJJJJJSSSSSSSHKKKKKKK.........................",
    "......KKKKKKKKKHHHSSSSKKKKKKKKK...........................",
    "........KKKKKKKKKKKKKKKKKKK...............................",
    "..............KKKKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const bounce = Math.max(0, 1 - ((t - 13) / 10) ** 2);
    const tap = Math.max(0, 1 - ((t - 29) / 6) ** 2);
    oval.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = oval.x + i;
        const height = Math.round(bounce * (2 + x * .073) + tap * (3.7 - x * .055));
        dot(x, oval.y + j - height, row[i]);
      }
    });
    return canvas;
  };
})();
return rugbyball_16bit;
},
function(){
const tabletennis_16bit = (() => {
  // 卓球ラケット　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#2e2136", B: "#45394e", S: "#655d73",
    A: "#acbfe0", M: "#88162d", E: "#ca142e", R: "#fb283a",
    P: "#ff766a", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const grip = { x: -1, y: 26, rows: [
    "...................K........",
    "..................KHK.......",
    ".................KHJHK......",
    "................KHTJJHK.....",
    "...............KHTTTJJHK....",
    "..............KHTIITTJJHK...",
    ".............KHTIIITTTJJHK..",
    "............KHTIIITTTOOJJHK.",
    "...........KHTIIITTTOOOOJJHK",
    "..........KHTIIITTTOOOOJJHK.",
    ".........KHTIIITTTOOOOJJHK..",
    "........KHTIIITTTOHOOJJHK...",
    ".......KHTIIITTTOHOOJJHK....",
    "......KHTIIITTTOHOOJJHK.....",
    ".....KHTIIITTTTHOOJJHK......",
    "....KHTIIITTTTHOOJJHK.......",
    "...KHTIIITTTTHOOJJHK........",
    "..KHTIIITTTTHOOJJHK.........",
    ".KHTIIITTTTHOOJHHK..........",
    "KHTIIITTTTHOOJHHK...........",
    ".KHIITTTTHOOJHHK............",
    ".KHHTTTTHOOJHHK.............",
    "..KHIOTHOOJHHK..............",
    "..KHHIOOOJHHK...............",
    "...KHHIOJHHK................",
    "...KHHHIHHK.................",
    "....KKHHHK..................",
    "......KKK..................."
  ] };

  const redFace = { x: 12, y: -2, rows: [
    ".................KKKKKK...................",
    ".............KKKKRRRRREKKKK...............",
    "...........KKRRRRRRRPPPRRREKK.............",
    ".........KKRRRRRPPPPPPPPPRRREKK...........",
    "........KRRRRPPPPPPPPPPPPPPRRREK..........",
    ".......KRRRPPPPPPPPPPPPPPPPPRRREKK........",
    "......KRRRPPPFFPPPPPPPPPPRRRRRRREEK.......",
    ".....KRRRPPPFFFPPPPRRRRRRRRRRRRRREEK......",
    "....KRRPPPFFFFPRRRRRRRRRRRRRRRRRRREHK.....",
    "...KRRPPPFFFFPRRRRRRRRRRRRRRRRRRRRREHK....",
    "...KRRPPFFFPPRRRRRRRRRRRRRRRRRRRRRREEK....",
    "..KRRPPPFFPRRRRRRRRRRRRRRRRRRRRRRRRREHK...",
    "..KRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEHK..",
    "..KRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEHK..",
    ".KRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRETK..",
    ".KRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRETHK.",
    ".KRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEHK.",
    ".KRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEHK.",
    ".KRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREETHK",
    ".KERPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEETHK",
    ".KERPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEETHK",
    ".KMRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMTHK",
    ".KHERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEETTHK",
    ".KHERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEETOHK",
    ".KHEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEETHHK",
    "..KMEERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMTHK.",
    "..KHHEERRRRRRRRRRRRRRRRRRRRRRRRREEEEETTHK.",
    "..KHHHEERRRRRRRRRRRRRRRRRRRRRRREEEEEMTOHK.",
    "..KTHHHEERRRRRRRRRRRRRRRRRRRRREEEEEMTTHK..",
    "..KTTHHHEEERRRRRRRRRRRRRRRRREEEEEEEMTOHK..",
    ".KTITTHHHEEEERRRRRRRRRRRRREEEEEEEEMTTHHK..",
    ".KIIITTHHHEEEEEEERRRRREEEEEEEEEEMMTTOHK...",
    "KIIIIITTHHHEEEEEEEEEEEEEEEEEEEEMMTTOHK....",
    ".KIIIIIITHHHEEEEEEEEEEEEEEEEEMMMTTOHHK....",
    "..KIIIIIITTHHMEEEEEEEEEEEEEMMMMTTOHHK.....",
    "...KIIIIIITTHHMMMMEEEEEMMMMMMTTTOHHK......",
    "....KIIIIIITTHHMMMMMMMMMMMMTTTOOHHK.......",
    "....KTIIITTTTTHHTTMMMMMTTTTTOOHHKK........",
    ".....KTTTTTTTTTHHOOTTTTTOOOOHHKK..........",
    "......KTTTTTTTTTHHHOOOOOHHHHKK............",
    ".......KTTTTTTHHKKKHHHHHKKKK..............",
    "........KTTHHHKK...KKKKK..................",
    ".........KHHKK............................",
    "..........KK.............................."
  ] };

  const blackFace = { x: 12, y: -2, rows: [
    ".................KKKKKK...................",
    ".............KKKKBBBBBDKKKK...............",
    "...........KKBBBBBBBSSSBBBDKK.............",
    ".........KKBBBBBSSSSSSSSSBBBDKK...........",
    "........KBBBBSSSSSSSSSSSSSSBBBDK..........",
    ".......KBBBSSSSSSSSSSSSSSSSSBBBDKK........",
    "......KBBBSSSAASSSSSSSSSSBBBBBBBDDK.......",
    ".....KBBBSSSAAASSSSBBBBBBBBBBBBBBDDK......",
    "....KBBSSSAAAASBBBBBBBBBBBBBBBBBBBDHK.....",
    "...KBBSSSAAAASBBBBBBBBBBBBBBBBBBBBBDHK....",
    "...KBBSSAAASSBBBBBBBBBBBBBBBBBBBBBBDDK....",
    "..KBBSSSAASBBBBBBBBBBBBBBBBBBBBBBBBBDHK...",
    "..KBBSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBDDHK..",
    "..KBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBDDHK..",
    ".KBBSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBDIK..",
    ".KBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDIHK.",
    ".KBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDHK.",
    ".KBSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDHK.",
    ".KBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDIHK",
    ".KDBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDIHK",
    ".KDBSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDIHK",
    ".KKBBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKIHK",
    ".KHDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDIIHK",
    ".KHDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDIOHK",
    ".KHDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDIHHK",
    "..KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKIHK.",
    "..KHHDDBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDIIHK.",
    "..KHHHDDBBBBBBBBBBBBBBBBBBBBBBBDDDDDKIOHK.",
    "..KTHHHDDBBBBBBBBBBBBBBBBBBBBBDDDDDKIIHK..",
    "..KTTHHHDDDBBBBBBBBBBBBBBBBBDDDDDDDKIOHK..",
    ".KTITTHHHDDDDBBBBBBBBBBBBBDDDDDDDDKIIHHK..",
    ".KIIITTHHHDDDDDDDBBBBBDDDDDDDDDDKKIIOHK...",
    "KIIIIITTHHHDDDDDDDDDDDDDDDDDDDDKKIIOHK....",
    ".KIIIIIITHHHDDDDDDDDDDDDDDDDDKKKIIOHHK....",
    "..KIIIIIITTHHKDDDDDDDDDDDDDKKKKIIOHHK.....",
    "...KIIIIIITTHHKKKKDDDDDKKKKKKIIIOHHK......",
    "....KIIIIIITTHHKKKKKKKKKKKKIIIOOHHK.......",
    "....KTIIITTTTTHHIIKKKKKIIIIIOOHHKK........",
    ".....KTTTTTTTTTHHOOIIIIIOOOOHHKK..........",
    "......KTTTTTTTTTHHHOOOOOHHHHKK............",
    ".......KTTTTTTHHKKKHHHHHKKKK..............",
    "........KTTHHHKK...KKKKK..................",
    ".........KHHKK............................",
    "..........KK.............................."
  ] };

  const side = { x: 12, y: 4, rows: [
    "...............................KKKKKK.",
    "..............................KKKKKKKK",
    ".............................KRHHHHKKK",
    "............................KRHTTHHKKK",
    "...........................KRHTTTHHKKK",
    "..........................KRHTTTHHHKKK",
    ".........................KRHTTTHHHKKKK",
    "........................KRHTTTHHHKKKK.",
    ".......................KRHTTTHHHKKKK..",
    "......................KRHTTTHHHKKKK...",
    ".....................KRHTTTHHHKKKK....",
    "....................KRHTTTHHHKKKK.....",
    "...................KRHTTTHHHKKKK......",
    "..................KRHTTTHHHKKKK.......",
    ".................KRHTTTHHHKKKK........",
    "................KRHTTTHHHKKKK.........",
    "...............KRHTTTHHHKKKK..........",
    "..............KRHTTTHHHKKKK...........",
    ".............KRHTTTHHHKKKK............",
    "............KRHTTTHHHKKKK.............",
    "...........KRHTTTHHHKKKK..............",
    "..........KRHTTTHHHKKKK...............",
    ".........KRHTTTHHHKKKK................",
    "........KRHTTTHHHKKKK.................",
    ".......KRHTTTHHHKKKK..................",
    "......KRHTTTHHHKKKK...................",
    ".....KRHTTTHHHKKKK....................",
    "....KRHTTTHHHKKKK.....................",
    "...KRHTTTHHHKKKK......................",
    "..KRHTTTHHHKKKK.......................",
    ".KRHTTTHHHKKKK........................",
    "KKHTTTHHHKKKK.........................",
    "KKHTTHHHKKKK..........................",
    "KKHHHHHKKKK...........................",
    "KKHHHHKKKK............................",
    "KKKKKKKKK.............................",
    "KKKKKKKK..............................",
    ".KKKKKK..............................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const turn = pulse(t, 6, 23, 30, 47);
    const angle = Math.PI * turn;
    const width = Math.abs(Math.cos(angle));
    paint(grip);
    if (width < .33) paint(side);
    else {
      const face = turn < .5 ? redFace : blackFace;
      for (let y = -3; y <= 42; y++) {
        for (let x = 9; x <= 55; x++) {
          const delta = (x + y - 51) * (.5 / width - .5);
          const i = Math.round(x + delta) - face.x, j = Math.round(y + delta) - face.y;
          const row = face.rows[j];
          if (row && i >= 0 && i < row.length) dot(x, y, row[i]);
        }
      }
    }
    return canvas;
  };
})();
return tabletennis_16bit;
},
function(){
const dumbbell_16bit = (() => {
  // ダンベル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f172a", D: "#30263b", B: "#45425e", S: "#686981",
    A: "#979db9", C: "#daefff", W: "#fffef9"
  };

  const bar = { x: -1, y: 14, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "..KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK...",
    "..KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBK..",
    ".KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCABK.",
    "KBBCCCCCCCCCCCCCCCCCCCBCCCBCCCBCCCCCCCCCCCCCCCCCCCCCCABBK",
    "KBBAAAAAAAAAAAAAAAAAAAABAAABAAABAAAAAAAAAAAAAAAAAAAAAABBK",
    "KDBAAAAAAAAAAAAAAAAAAAAABAAABAAABAAAAAAAAAAAAAAAAAAAAABDK",
    "KDDBAAAAAAAAAAAAAAAAASSSSBSSSBSSSBSSAAAAAAAAAAAAAAAAABDDK",
    ".KDDBAAAAAAAAAAAAAAAASSSSSSSSSSSSSSSAAAAAAAAAAAAAAAABDDK.",
    "..KDDBBBBBBBBBBBBBBBBSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBDDK..",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const discs0 = { x: 2, y: 0, rows: [
    "...........KKKKK....",
    "..........KKKKKKK...",
    ".........KKDDDDDKK..",
    "........KKDBBBDDDKK.",
    ".......KKDBBBBBDDDKK",
    ".......KKBAAAASDDDKK",
    "....KKKKKBAAAASDDDKK",
    "...KKKKKKBSSSSSDDDKK",
    "..KKDDDDKBSSSSSDDDKK",
    ".KKDBBBDKBSSSSSDDDKK",
    "KKDBBBBBKBBBBBBDDBKK",
    "KKBAAAASKBBBBBBDDBKK",
    "KKBAAAASKBBBBBBDDBKK",
    "KKBSSSSSKBBBBBBDDBKK",
    "KKBSSSSSKBBBBBBDDBKK",
    "KKBSSSSSKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBBBBBBKBBBBBBDDBKK",
    "KKBSSSSSKBBBBBBDDBKK",
    "KKBSSSSSKBBBBBBDDBKK",
    "KKDBBBBBKBBBBBBDDBKK",
    "KKDDBBBDKBBBBBBDDDKK",
    ".KKDDDDDKBBBBBBDDDKK",
    "..KKDDDDKBBBBBBDDDKK",
    "...KKKKKKBSSSSSDDDKK",
    "....KKKKKBSSSSSDDDKK",
    ".......KKDBBBBBDDDKK",
    ".......KKDDBBBDDDDKK",
    "........KKDDDDDDDKK.",
    ".........KKDDDDDKK..",
    "..........KKKKKKK...",
    "...........KKKKK...."
  ] };

  const discs1 = { x: 33, y: 0, rows: [
    "....KKKKK...........",
    "...KKKKKKK..........",
    "..KKDDDDDKK.........",
    ".KKDDDBBBDKK........",
    "KKDDDBBBBBDKK.......",
    "KKDDDSAAAABKK.......",
    "KKDDDSAAAABKKKKK....",
    "KKDDDSSSSSBKKKKKK...",
    "KKDDDSSSSSBKDDDDKK..",
    "KKDDDSSSSSBKDBBBDKK.",
    "KKBDDBBBBBBKBBBBBDKK",
    "KKBDDBBBBBBKSAAAABKK",
    "KKBDDBBBBBBKSAAAABKK",
    "KKBDDBBBBBBKSSSSSBKK",
    "KKBDDBBBBBBKSSSSSBKK",
    "KKBDDBBBBBBKSSSSSBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKBBBBBBKK",
    "KKBDDBBBBBBKSSSSSBKK",
    "KKBDDBBBBBBKSSSSSBKK",
    "KKBDDBBBBBBKBBBBBDKK",
    "KKDDDBBBBBBKDBBBDDKK",
    "KKDDDBBBBBBKDDDDDKK.",
    "KKDDDBBBBBBKDDDDKK..",
    "KKDDDSSSSSBKKKKKK...",
    "KKDDDSSSSSBKKKKK....",
    "KKDDDBBBBBDKK.......",
    "KKDDDDBBBDDKK.......",
    ".KKDDDDDDDKK........",
    "..KKDDDDDKK.........",
    "...KKKKKKK..........",
    "....KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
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
    const t = frame % 48;
    const lift = pulse(t, 6, 16, 26, 41);
    const y = -Math.round(lift * 6);
    const shake = t >= 16 && t < 27 ? [1, 0, -1, 0][t % 4] : 0;
    paint(bar, shake, y);
    paint(discs0, shake, y);
    paint(discs1, shake, y);
    return canvas;
  };
})();
return dumbbell_16bit;
},
function(){
const whistle_16bit = (() => {
  // ホイッスル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const whistle = { x: -2, y: -2, rows: [
    "........................KKKKKKKK..........................",
    ".....................KKKKKKKKKKKKKKKKKKKKK................",
    "...................KKKKKKDDDDDDKKKKKKKKKKKKKKKKKKKKK......",
    "..................KKKKDDSAAAAADDDDDDDDDDDKKKKKKKKKKKKKKKK.",
    ".................KKKDDSACCCCCCCCAAAAAAAADDDDDDDDDDDKKKKKKK",
    "...............KKKKDSAACCCDDDDDDDDDDDDDCCCCCCCAAAADDDDDDKK",
    "..............KKKKSAAACWWDKKKKKKKKKKKDWWWCCCCCCCCCCCCCADKK",
    ".............KKKDSSAWWWWWKKKKKKKKKKKDDCCCCCCCCCCCCCCCCADKK",
    "............KKKDDSWWWWWWDKKKKKKBBBKKDCCCCCCCCCCCCCCCDDDDKK",
    "............KKDDSSACCCCDKKKKBBBBBBKDDCCCCCCCCCCCCCCCDDDDKK",
    "...........KKKDDSACCCCCCCCADBBBBBBDDCCCCCCCCCWWWWWWWDDDDKK",
    "...........KKDDSSCCCWWWWWCCCCADDBBDDWWWWWWWWWAAADDDDDDDDKK",
    "...........KKDDSCWWWWWWWWWWWCCCADDDDDDDDDDDDDDDDDBBBBBBDKK",
    "..........KKKDSCWWWWWWWWWWWWWCCCAADDDDBBBBBBBBBBSSSSSBBDKK",
    "..........KKDCWWWWWWWWBBBBBWWWWCCCADBBSSSSSSSSSSSSSSSBBDKK",
    "..........KKDWWWWWWWBBBBBBBBBBWWCCAADSSSSSSSSSSSSSSSSBBDKK",
    ".........KKKCWWWWWWBBBSSSSSBBBBWCCCASDSSSSSSSSSSSSSSSBBDKK",
    ".........KKCWWWWWWBBSSSSSSSSSBBBWCCCADDSSSSSSSSSSSBBBBBDKK",
    "......KKKKKCWWWWBBSSSSAAAAASWSSBBCCCASDDSSSSBBBBBBBBDDDDKK",
    "....KKKKKKSWWWWBBSSSAAAAAAWWWWSSBBCCAASDBBBBBBBDDDDDDDDDKK",
    "...KKKKCCCCWWWBBSSAAAAAAAWWWWWWSSBBCCASDDBDDDDDDDDDDDKKKKK",
    "..KKKCCCAACWWWBBSAAAAAAAWWWWWWCCCBBCCASDDDDDDDDDKKKKKKKKK.",
    ".KKKCCAAAACWWWBSSAAAAAWWWWWWWCCCCSBCCAADDDDKKKKKKKKKKK....",
    ".KKACAAABSCWWBBSAAAAAWWWWWWWCCCCCSBBCAASDDKKKKKKK.........",
    "KKKCAABBKSCCWBSSAAAWWWWWWWWCCCCCCSSBCAASDDKK..............",
    "KKACABBKKSACWBSAAAWWWWWWWWCCCCCCCASBAAASDDKK..............",
    "KKACABKKKSACCBSAAAWWWWWWWCCCCCCCCASBAAASDDKK..............",
    "KKAACBKKKSSCCBSAAAWWWWWWCCCCCCCCAASBAASSDDKK..............",
    "KKBACCKKKDSACCSAAWWWWWWCCCCCCCCAAASAAASDDDKK..............",
    "KKBAACCCKKSAACBACWWWWCCCCCCCCCCAAABAAASDDKKK..............",
    "KKKBAAACCCSSACBSAWWCCCCCCCCCCCAAASBAASSDDKK...............",
    ".KKBBAAAAASSAAABAACCCCCCCCCCCAAAABAAASSDDKK...............",
    ".KKKBBBAAADSSAAASAACCCCCCCCCAAAASAAASSDDDKK...............",
    "..KKKBBBBBBDSAAAAAAAACCCCCAAAAAAAAAASDDDKKK...............",
    "...KKKKBBBBDSSAAAAAAAACCAAAAAAAAAAASSDDDKK................",
    "....KKKKKKKKDSSAAAABAAAAAAAAABAAAASSDDDKKK................",
    "......KKKKKKKDSSSAAAAAAAAAAAAAAASSSDDDDKK.................",
    "...........KKKDSSSSAAAAAAAAAAASSSSDDDDKKK.................",
    "............KKKDDSSSSSAAAAASSSSSDDDDDDKK..................",
    ".............KKKDDDSSSSSSSSSSSDDDDDDDKKK..................",
    "..............KKKDDDDDSSSSSDDDDDDDDKKKK...................",
    "...............KKKKDDDDDDDDDDDDDKKKKKK....................",
    "................KKKKKKKDDDDDKKKKKKKK......................",
    "..................KKKKKKKKKKKKKKK.........................",
    "......................KKKKKKK............................."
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
    const blow = pulse(t, 3, 5, 10, 13) + pulse(t, 16, 19, 24, 27);
    const offset = Math.round(Math.sin(t * Math.PI / 2) * 1.4 * blow);
    paint(whistle, 0, offset);
    const light = pulse(t, 19, 25, 26, 34);
    if (light) shine(27, 29 + offset, Math.round(3 * light));
    return canvas;
  };
})();
return whistle_16bit;
},
function(){
const bowlingpin_16bit = (() => {
  // ボウリングのピン　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#a7a5be", A: "#ccc8dc",
    C: "#eeeef7", W: "#fffefe", M: "#7e1933", R: "#f43c49",
    P: "#ff8980"
  };

  const pin = { x: -2, y: -2, rows: [
    "...............KKKKKKKKK..............",
    ".............KKKKKKKKKKKK.............",
    "...........KKKKKSSSBBBBKKKK...........",
    "..........KKKKBAAAACCAABKKKK..........",
    ".........KKKBBAWWWWWWCAABBKKK.........",
    ".........KKBBCWWWWWWWWCCASBKK.........",
    "........KKKBSCWWWWWWWWWCCSSKKK........",
    "........KKBSCWWWWWWWWWWWCASBKK........",
    ".......KKKSAWWWWWWWWWWWWCAABKKK.......",
    ".......KKBSCWWWWWWWWWWWWCCASBKK.......",
    ".......KKBSCWWWWWWWWWWWWCCASBKK.......",
    ".......KKBSCCWWWWWWWWWWCCCASBKK.......",
    ".......KKKSACWWWWWWWWWWCCAASBKK.......",
    "........KKSACWWWWWWWWWWCCASBKKK.......",
    "........KKBSCWWWWWWWWWCCAASBKK........",
    "........KKKBACWWWWWWWCCCASBBKK........",
    ".........KKKRRRRRWWWWCCMMMMKKK........",
    "..........KKMRRPPPRRRRRMMMMKK.........",
    "..........KKKRRPPPRRRRRMMMKKK.........",
    "...........KKMRPPPRRRRMMMMKK..........",
    "...........KKMRRRRRRRRMMMKKK..........",
    "...........KKBSCWWWCCASSBKK...........",
    "...........KKBCCWWWWCASSBKK...........",
    "...........KKMRPPPRRRRMMMKK...........",
    "..........KKKMRPPPRRRRMMMKKK..........",
    "..........KKBMRPPPRRRRMMMMKK..........",
    ".........KKKBMRRRRRRRRMMMMKK..........",
    ".........KKBSCWWWWWWCCASSBKKK.........",
    "........KKKBCWWWWWWWWCCASSBKK.........",
    ".......KKKBSCWWWWWWWWCCCASBKKK........",
    ".......KKBSCWWWWWWWWWWCCCSSBKKK.......",
    "......KKKBCWWWWWWWWWWWCCCASSBKKK......",
    ".....KKKBSWWWWWWWWWWWWWCCCASSBKKK.....",
    "....KKKBSWWWWWWWWWWWWWWCCCCASSBKK.....",
    "....KKBSCWWWWWWWWWWWWWWWCCCAASBKKK....",
    "...KKKBAWWCCCWWWWWWWWWWWCCCCASSBKKK...",
    "..KKKBSCWWCCCWWWWWWWWWWWWCCCAASSBKKK..",
    "..KKBSAWWWCCCWWWWWWWWWWWWCCCCAASSBKK..",
    ".KKKBSCWWWCCCWWWWWWWWWWWWCCCCAAASBKKK.",
    ".KKBSAWWWWCCCWWWWWWWWWWWWCCCCCAASSBKK.",
    ".KKBSAWWWWCCCWWWWWWWWWWWWCCCCCAASSBKK.",
    ".KKBACWWWWWWWWWWWWWWWWWWCCCCCCCAASBKKK",
    "KKKSACWWWWWWWWWWWWWWWWWWCCCCCCCAASSBKK",
    "KKBSACWWWWWWWWWWWWWWWWWWCCCCCCCAASSBKK",
    "KKBSSAWWWWWWWWWWWWWWWWWCCCCCCCAAASSBKK",
    "KKBBSACWWWWWWWWWWWWWWWCCCCCCCCAAASBKKK",
    "KKKBSAACCWWWWWWWWWWWWWCCCCCCCAAASSBKK.",
    ".KKBBSACCCCWWWWWWWWWWCCCCCCCCAAASSBKK.",
    ".KKKBSAACCCCCWWWWWWWCCCCCCCCAAASSSBKK.",
    "..KKBBSAAACCCCCCCCCCCCCCCCAAAAASSBKKK.",
    "..KKKBSSAAACCCCCCCCCCCCCCAAAAASSSBKK..",
    "...KKBBSSAAAACCCCCCCCCCAAAAAASSSBKKK..",
    "...KKKBBSSAAAAAAAAAAAAAAAAAASSSBKKK...",
    "....KKKBSSSAAAAAAAAAAAAAAASSSSBBKK....",
    ".....KKKBSSSSSSSSSSSSSSSSSSSSBBKKK....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBKKK.....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 10, 1, 1);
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
    const t = frame % 56;
    const rock = Math.sin(t * Math.PI / 10) * pulse(t, 0, 6, 10, 45);
    bend(pin, (j, row) => (53 - row) * rock * .097);
    return canvas;
  };
})();
return bowlingpin_16bit;
},
function(){
const guitar_16bit = (() => {
  // アコースティックギター　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#482426", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9", y: "#795142",
    w: "#997759"
  };

  const guitar = { x: -2, y: -4, rows: [
    ".............................................KKK.............",
    "............................................KKKKK............",
    "...........................................KKKAKKKKKK........",
    ".........................................KKKKAWWKKKKKKKK.....",
    "........................................KKKKAAWWAJJJKKKKK....",
    ".......................................KKKADDDAADOOJJJJKK....",
    "......................................KKKAWDDDADDDTTOOJKKK...",
    ".....................................KKKAAWWAKJODDDTOOOJKK...",
    "....................................KKKADDDADDOOTDDOOOOJKK...",
    "...................................KKKWWDDDJDDDTTTOOOOOOKKK..",
    "...................................KKAWWAAJJODDDTOOOOOOOJKK..",
    "...................................KKKAAADJOOTDDOOOOOOOJJKK..",
    "....................................KKKADDDOTTTOOOOOODDJKKK..",
    ".....................................KKJJDDDTTOOOOOOODDDAKKK.",
    ".....................................KKFFJDDOOOOOOOOJJDAAAKKK",
    "....................................KKKFFFJOOOOOOODDJKAAAAAKK",
    "....................KKKKKK.........KKKHHFFFJOOOOOODDDADDDAKKK",
    "...................KKKKKKKKKKKK...KKKHHODFFFJJOOOJJDAADDDKKK.",
    ".................KKKKHHIIKKKKKKKKKKKHHDDOBFFFJJDDJJAAAAAKKK..",
    "................KKKKHIIOOIIIIHKKKKKHHDDDBODFFFJDDDADDDAKKK...",
    "...............KKKHHIOOTTOOOOIIHKKHHODDBDDODBFFJDAADDDKKK....",
    "..............KKKHIOOOTTIIITTOOIJHHDDOBDDDDBDFFFAAAAAKKK.....",
    "..............KKHIOOIIIIIITTTTTOHHDDDBODDDBDDKFFKAAAKKK......",
    ".............KKKHIOTIIIIITTTTTTHHDDDBDDODBDDKKKKKKAKKK.......",
    ".............KKHIOTIIIIITTTTTTHHODDBDDDDBDDKKKKKKKKKK........",
    ".............KKHIOTIIIIITTTTTHHDDOBDDDDBDDKKK....KKK.........",
    ".............KKIOTIIIIITTTTTHHDDDBODDDBDDKKK.................",
    "............KKKIOTIIIITTTTTHHDDDBDDODBDDKKK..................",
    ".........KKKKKIOOIIIITTTTTHHODDBDDDDBDDIHKK..................",
    ".......KKKKKKIOOTIIIITTTTHHDDOBDDDDBDDOIJKKK.................",
    "......KKKKIIOOOTIIIIIHHHHHDDDBODDDBDDTOIJHKK.................",
    ".....KKKIIOOOTTIIIHHHIIHHDDDBDDODBDDTTTOJHKKK................",
    "....KKKIOOTFFIIIIHIIIJJJHDDBDDDDBDDTTTTOIJHKK................",
    "...KKKIOTFFIIIIIHIIJJKKKJDDDDDDBDDTTTTTOIJHKK................",
    "..KKKIOFFIIIIIIHIIJKKKKKKDDDDDBDDTTTHTTOIJKKK................",
    ".KKKIOTTIIIIIIIHIJKKKKKKKDDDDDDDTTTHHTOIJJKK.................",
    ".KKIOTTIIIIIIIIHIJKKKKKKKDDDDDDTTTHHHTOIJHKK.................",
    ".KKIOTTIIIIIIIHIJKKKKKKKKKKKJHHTHHHHHOIJJHKK.................",
    ".KKIOTIIIIIIIIHIJKKKKKKKKKKKJIHHHHHHOIIJHKKK.................",
    "KKKITTIIHJHITTHIJKKKKKKKKKKKJIHHHHHIIIJJHKK..................",
    "KKIOTIIIHHJHTTTHIJKKKKKKKKKJIHHHHIIIJJJHKKK..................",
    "KKIOTTIIHHHJHTTHIJKKKKKKKKKJIHHHIIJJJJKKKK...................",
    "KKIOOTTIIHHHJHTHIIJKKKKKKKJIIHHIJJJJHKKKK....................",
    "KKIIOTTTTIHHHJHTHIIJJKKKJJIIHHHJJJHKKKK......................",
    "KKHIOOTTTTIHHHJHTHIIIJJJIIIHHHJJJHHKKK.......................",
    "KKKIIOTTTTTTHHHJHTHHHIIIHHHHHIJJJHKKK........................",
    ".KKHIOOTTTTTTHHHJHTTTHHHHHHHOIJJHHKK.........................",
    ".KKKHIOTTTTTTTHHHJHTTIHHHHHOIIJJHHKK.........................",
    "..KKHHOOTTTTTTTHHHJHIIIIHHTOIJJJHHKK.........................",
    "..KKKHIOOOTTTTTTHHHJHIIITTOIIJJJHKKK.........................",
    "...KKHHIIOOOTTTTTHHHJHTTTOIIJJJHHKK..........................",
    "...KKKHHIIOOOOTTTTHHHHHOOIIJJJJHKKK..........................",
    "....KKHHHJIIOOOOOOTHHHHOIIJJJJHKKK...........................",
    "....KKKHHHHJIIOOOOOOHHHIJJJJHHKKK............................",
    ".....KKKHHHHJJIIIIIIIIIJJJJHHKKK.............................",
    "......KKKKHHHJJJJJJJJJJJJJHHKKK..............................",
    ".......KKKKHHHHHHHJJJJJJHHHKKK...............................",
    ".........KKKKHHHHHHHHHHHHHKKK................................",
    "..........KKKKKHHHHHHKKKKKKK.................................",
    "............KKKKKKKKKKKKKKK..................................",
    "..............KKKKKKKK......................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const t = frame % 48;
    paint(guitar);
    for (let i = 0; i < 6; i++) {
      const wave = pulse(t, 3 + i * 4, 5 + i * 4, 7 + i * 4, 17 + i * 4);
      const color = i % 2 ? "w" : "y";
      for (let j = 0; j <= 30; j++) {
        const x = 9 + i + j;
        const y = 40 + i - j;
        const bend = Math.round(wave * Math.sin(j * Math.PI / 30) * Math.sin(t * 2.1 + i));
        if (i === 0 || i === 5 || wave > .3) {
          dot(x, y + bend, wave > .32 && j < 18 ? "I" : color);
        }
      }
    }
    return canvas;
  };
})();
return guitar_16bit;
},
function(){
const violin_16bit = (() => {
  // バイオリン　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#32202c", B: "#60414c", H: "#5f1d19",
    J: "#922517", O: "#bf3616", T: "#e96422", I: "#ffae55",
    F: "#ffe7a4", k: "#634442", y: "#94755f"
  };

  const body = { x: -1, y: -1, rows: [
    "...............................................KKKK.....",
    ".............................................KKHOOOKK...",
    "............................................KHOOTTTOOK..",
    "...........................................KHOOTTHHHOOK.",
    "..........................................KHHOTTHHOHHOK.",
    ".......................................KK.KHOTTHHOOOHHOK",
    "......................................KDDKHHOTTHHOOOHHOK",
    "......................................KDDDHHOTTHHOOOHHOK",
    ".......................................KDDHHHOTTHHOHHOHK",
    ".......................................KDDDHHOOTTHHHOOK.",
    ".............................KK........KDDDHHHOOTTTOOHK.",
    "............................KHHKKK....KDBBDDHHHDDOOHHK..",
    "..........................KKHJJHHHKK.KDBBBDDDHHDDDHHK...",
    ".........................KHHJJTTJJHHKDBBBDDDDDHHDDDK....",
    ".......................KKHHJTTTOTTJJDBBBDDDDDDDHHDDDK...",
    "...................KKKKHHHJTTTOTOOTDBBBDDDDDDDDDKKDDK...",
    ".................KKHHHHJJJTTTOTTTODBBBDDDDDDDDDK..KK....",
    "................KHHJJJJJTTTOTTTTTDBBBDDDDDDDDDDK........",
    ".................KHHJJJTTTOTTTTTDBBBDDDDDDDDDDDDK.......",
    "..................KKHJJTTOTTTTTTBBBDDDDDDDDDKKDDK.......",
    "...................KHHHTTOTTTTTBBBDDDDDDDDDK..KK........",
    ".............K......KHHJOOTTTTBBBDDDDDDDDDJHK...........",
    "............KHK.....KHJJOOTTTBBBDDDDDDDDDTJJK...........",
    "............KHHK....KHJJOOTTBBBDDDDDDDDDOTTJHK..........",
    "...........KHHHK...KHJJJOTTBBBDDDDDDDDDOOTTJHK..........",
    "...........KHJHHKKKKHJJOTTBBBDDDDDDDDDOOOTTJHHK.........",
    "...........KHJJHHHHJJJTTTBBBDDDDDDDDDOOOOTTJHHK.........",
    "..........KHHJJJHKKTTTTTBBBDDDDDDDDDOOOOOOTJHHK.........",
    ".........KKHJJJJTKKKTTTTBBDDDDDDDDDOOOOOOOTJHK..........",
    ".......KKHHHJTTTTTKKTTTTDDDDDDDDDDOOOOOOOOTJHK..........",
    ".....KKHHHJTTTTTTKKKTTTDDDDDDDDDDOOOOOOOOOTJHK..........",
    "....KHHHJTTTOTTTKKKTTTTTDDDDDDTDOOOOOOOOOTJJK...........",
    "...KHHJTTTOOKKTKKKTTTTTOODDDDTTOOOOOOOOTTJJHK...........",
    "...KHTTTOOOTKKKKKTTTTTTOOOODTTTTOOOOOOTTJJHK............",
    "..KHHTOOOIITTKKKTTTTTTOOOOOTTTTTTOOOTTJJJHK.............",
    "..KHTTOIIIITTTTTIITTTOOOOOTTTOOOOJTTTJJHKK..............",
    "..KHTOOIIIITTTTTIIITOOOOTTTTOKKOOJJJJJHK................",
    ".KHTTOIIIIIDTKKKTIIIOOOTTTTOKKKKOHHJJJHK................",
    ".KHTOOIIIIDDKKKKKTIIIOTTTTOKKKKKOHHHHJHK................",
    "KHTTOIIIIDDKKKKKKKOIIITTTOKKKOOOKKKHHHHK................",
    "KHTOOTTDDDKKKKKKKKKOIIITOKKKOOOK...KKHHK................",
    "KHHTOODDDKKKKKKKKKKKTIIOKKKOOOK......KK.................",
    ".KHTODDDKKKKKKKKKKKOTTIOKKKOOK..........................",
    ".KHHDDDKKKKKKKKKKDDTTTTOOKKOHKK.........................",
    "..KHDDDKKKKKKKKKDDDTTTOOOOOJJJHKK.......................",
    "..KHJDDKKKKKKKKDDDDOOOOTJJJHHHHHHK......................",
    "..KHHDDDDDDDKDDDDDOOOOTTHHHHHHKKK.......................",
    "...KHDDDBBBDDDKKDOOOOTTJHHKKKK..........................",
    "...KDBBBDDDDDDDKKOOOTTJHHHK.............................",
    "..KDDDDDDDDDDDDDKKOTTTHHHK..............................",
    "..KKDDDDDDDDDDDKKKTTTHHHHK..............................",
    "..KKKDDDDDDDDDKKKKTJJHHHK...............................",
    "...KKKKDDDDDKKKKKJJJHHHK................................",
    "....KKKKKKKKKKKKHHHHHKK.................................",
    ".....KKKKKKKKHHHHHHHK...................................",
    "........KKKKKKHHHHKK....................................",
    "..............KKKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    const t = frame % 56;
    paint(body);
    for (let s = 0; s < 4; s++) {
      const chord = pulse(t, s * 4, 5 + s * 4, 15 + s * 4, 29 + s * 4);
      for (let i = 0; i <= 28; i++) {
        const vibration = Math.round(chord * Math.sin(i * Math.PI / 28) * Math.sin(t * 2.3 - s));
        dot(11 + s + i, 39 + s - i + vibration, chord > .55 && s === Math.floor(t / 6) % 4 ? "I" : (s === 0 || s === 3) ? "y" : "k");
      }
    }
    const glow = pulse(t, 17, 25, 28, 40);
    if (glow > 0) {
      const x = 6 + Math.round(5 * glow);
      span(x, 38 - Math.round(5 * glow), 3, "F");
    }
    return canvas;
  };
})();
return violin_16bit;
},
function(){
const saxophone_16bit = (() => {
  // サックス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#352033", B: "#735361", W: "#fffeff",
    H: "#6d2f1a", J: "#b44b15", O: "#db7510", G: "#ffbd19",
    Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd"
  };

  const sax = { x: -2, y: -2, rows: [
    "..........KKKKKK...........................................",
    ".......KKKKKKKKKKKKK.......................................",
    "....KKKKKKKHHHHKKKKKK......................................",
    "..KKKKKKHHDDHGGHHHHKKK.....................................",
    ".KKKKHDDDDDDHHGGGOOHKKKK...................................",
    ".KKHHDDDDBBBHHGGGGOOHKKKK..................................",
    ".KKODDDBBBBBBHHGGGGGOHHKKK.................................",
    "KKKDDBBBBBBDDHHGGGGGGGHHKKK................................",
    "KKDBBBBDDDDDDDHHGGGGGGGHHKK................................",
    "KKDDDDDDDDDDDOHHGGGGGGGOHKK................................",
    "KKDDDDDDDDDHHHHOOGGGGFGOHKK................................",
    "KKDDDDKKKKKKKKKHOOGGGFGGHKK......KKKKK.....................",
    "KKKKKKKKKKKKKKKHOOGGYFGGHKK....KKKKKKKKKKKK................",
    ".KKKKKK......KKKOOOGYFGGHKK..KKKKKHHHKKKKKKKKK.............",
    "..............KKHOOGFYGGHKK.KKKKHHGGGHHHHHKKKKKK...........",
    ".............KKKHOOYFYGOHKKKKKHHGGYYYYGGGGHHHKKKK..........",
    ".............KKHHOOYFGGOHKKKKHGGYYYYYJJJJYYYGHHKKKK........",
    ".............KKHOOOYYGGOHKKKKHGYYJHHHHHHHJJYYYGHKKKKK......",
    "............KKKHOOGYYGGOHKKKKHGGYJHHDDDHHHHHJYYYHHKKKK.....",
    "............KKHHOOYYYGOOHKKKKKHGYJJHHDDDDDDHHHJYYYHHKKK....",
    "............KKHOOGYYGGOOHKK.KKHGWWJHHDDDDDDDHHHJYYYYHKKK...",
    "...........KKKHOOGYYGGHHKKK.KKHGWWWJHHDDDDDDDHHHJYYYYHKK...",
    "...........KKHHOOGYYGHHHKKK.KKKHGWWWWJHHDDDDDDDHHJJYYGKKK..",
    "...........KKHOOGYYHHHHHHKK..KKKHHWWWWJHHHDDDDDDHHJJYYHKKK.",
    "..........KKKHOOGYHHOOHHHKK...KKKHHYWWWJJHHHDDDDDHHJJYGHKK.",
    "..........KKHHOGGYHHOOHHKKK....KKKHHGWWYJJJHHHHHHHHJJYYHKKK",
    ".........KKKHOOGGYHOOOHHKKK.....KKHOHHGYYYJJJHHHHHHJJYYGHKK",
    ".........KKHHOOGYHHOOHHHIKK.....KKKOGHHHGYYYJJJJJHHJJYYGHKK",
    ".........KKHOOGGYHHOOHHHIKK......KKHOYHHHHGYYYJJJJJJJYGHKKK",
    "........KKKHOOGGYHHOOHHIHKK.....KKKHOGYYHHHHGYYYYYYYYYGHKK.",
    "........KKHHOGGGYHOOOHHIKKK.....KKHHOGYYYYGHHHGGYYYYYGHKKK.",
    "........KKHOOGGYYHOOHHHIKK......KKHOGGYYYYGGOHHHGGGGHHHKK..",
    ".......KKKHOOGGYYHOOHHHIKK.....KKKHOGGYYYGGOOOOOHHHHKKKKK..",
    ".......KKHHOGGGYHHOOHHIHKK.....KKHHOGGYYGGOOHHHHHKKKKKKK...",
    ".......KKHOOGGGYHOOOHHIKKK....KKKHHOGGYYGGOOHHKKKKKKK......",
    "......KKKHOGGGYYHOOHHHIKK.....KKHHOGGGYGGOOOHHKKKK.........",
    "......KKHHOGGGYYHOOHHIHKK.....KKHHGFFGGGGOOHHHKK...........",
    "......KKHHOGGGYYHOOHHIKKK.....KKKGGFFGGGOOOHHHKK...........",
    "......KKHHOGGGGHOOOHHIKK......KKJGGGGGGGJOOHOHKK...........",
    "......KKHHOGGGGHOOHHHIKK......KKJGGGGGGGJGHHHHKK...........",
    "......KKHOGYGGGHOOHHIHKK.....KKKJJGGGGGJJOOOHHKK...........",
    "......KKHOGYYYGGGHHHIKKK...KKKKHHJJGGGJJGOOHHKKK...........",
    "......KKHOGGYYYGGOOHHKK...KKKKGGGOJJJJJGOOOHHKK............",
    "......KKHOOGYYYGGOOHKKK..KKKJGYYYGJJJJGGOOHHKKK............",
    "......KKHHOGYYYYGOOHKKKKKKKJGGGGGGGJGGGOOOHHKK.............",
    "......KKKHOOYYYYGOOOHKKKKKKJJGGGGGJJGGOOOHHKKK.............",
    ".......KKKHOOYYYYGOOOOHHHKKJJJGGGJJJGOOOOHHKK..............",
    "........KKHHOYYYYGGGOOOOOHHOJJJJJJJGOOOOHHKKK..............",
    "........KKKHOOYYYYYGGOOOOOGGGGJJJGOOOOOHHKKK...............",
    ".........KKKHOOGYYYYYGGGGGGGGGGGGOOOOHHHKKK................",
    "..........KKKHOOGYYYYYYGGGGGGGGGOOOOHHKKKK.................",
    "...........KKHHHOOGYYYYYYGGGGGOOOOOHHKKKK..................",
    "...........KKKHHHHOOGGGGGGGGOOOOOHHHKKK....................",
    "............KKKKHHHHOOGGGOOOOOHHHHKKKK.....................",
    ".............KKKKKKHHHOOOHHHHHHHHKKKK......................",
    "...............KKKKKKKHHHHHHKKKKKKK........................",
    "..................KKKKKKKKKKKKKKKK.........................",
    ".....................KKKKKKKK.............................."
  ] };

  const key = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKOOOKK..",
    ".KOOIIIOOK.",
    "KOOWWIIIOOK",
    "KOYWWIIYYOK",
    "KOOYYYYYOOK",
    "KHOOYYYOOHK",
    ".KHHOOOHHK.",
    "..KKHHHKK..",
    "....KKK...."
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
    paint(sax);
    [[19, 15], [17, 22], [15, 29], [13, 36]].forEach(([x, y], i) => {
      const press = pulse(t, 3 + i * 6, 6 + i * 6, 10 + i * 6, 14 + i * 6);
      stretch(key, 0, 0, 1 - press * .24, 1 - press * .23, x - Math.round(press), y + Math.round(press));
    });
    return canvas;
  };
})();
return saxophone_16bit;
}
]);
