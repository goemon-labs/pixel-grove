window.pixelBatch("1041-16bit",[
function(){
const kickscooter_16bit = (() => {
  // キックボード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    P: "#ff8478", a: "#142260", b: "#174db2", c: "#1989f2",
    d: "#69dbff"
  };

  const handle = { x: 16, y: -3, rows: [
    "...KKKKKKK..........KKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbKKKKKKKKKKKKbbbbbKKK.",
    "KKKbdddddbDDDDDDDDDDbdddddbKKK",
    "KKaccccccbaCWWWWWCCaccccccbaKK",
    "KKaccccccbaCCCCCCCCaccccccbaKK",
    "KKabccccbbaSSSSSSSSabccccbbaKK",
    "KKKabbbbbaSSSSSSSSSSabbbbbaKKK",
    ".KKKaaaaaDDDDDDDDDDDDaaaaaKKK.",
    "..KKKKKKKKKKBWASSBKKKKKKKKKK..",
    "...KKKKKKKKKKWASSSBKKKKKKKK...",
    "...........KKWAASSBKK.........",
    "...........KKBWASSBKK.........",
    "...........KKBWASSBKK.........",
    "...........KKBWASSBKK.........",
    "...........KKBWASSBKKK........",
    "...........KKKWAASSBKK........",
    "............KKBWASSBKK........",
    "............KKBWASSBKK........",
    "............KKBWASSBKK........",
    "............KKBWASSBKK........",
    "............KKBCCAABKKK.......",
    "............KKBAAAABBKK.......",
    "............KKBBBBBBBKK.......",
    "............KKBBBBBBBKK.......",
    "............KKKBbbbSBKK.......",
    ".............KKBcbbSBKK.......",
    ".............KKBcbbSBKKK......",
    ".............KKKbcbbSBKK......",
    "..............KKbcbbSBKK......",
    "..............KKBcbbSBKK......",
    "..............KKBcbbSBKK......",
    "..............KKBbcbbBKK......",
    "..............KKBbcbbBKKK.....",
    "..............KKKBcbbSBKK.....",
    "...............KKBcbbSBKK.....",
    "...............KKBbcbSBKK.....",
    "...............KKBbcbbBKK.....",
    "...............KKBbcbbBKK.....",
    "...............KKBSbbbBKKK....",
    "...............KKKBbbbSBKK....",
    "................KKBbbbSBKK....",
    "................KKBSSSSBKK....",
    "................KKBSSSSBKK....",
    "................KKKKKKKKKK....",
    ".................KKKKKKKK....."
  ] };

  const deck = { x: -2, y: 34, rows: [
    ".....KKKKK.........................KKKKKK.....",
    "....KPPPPPK.......................KDDDDDDK....",
    "...KKPPPPPDKK....................KDDdcccDK....",
    "..KDRRRaaaaaDKK.................KDDdccBBBK....",
    "..KRRRaaaaaaaaDK...............KDDdcccBAABK...",
    ".KRRRDaaaaaaaaaDK.............KDddcccbBAAAK...",
    ".KRRDDDDaaaaaaaDKKKKKKKKKKKKKKDdccccbbbBAABK..",
    "KDDDDDDDDaaccdddWWWWWWWWdddddddccccbbbaBAAAK..",
    "KDDDDKKDDaaaccccccccccccccccccccccbbbaaDBAABK.",
    ".KKKK.KDDbbbbcccccccccccbbbbbbbbbbbbaaDDBAAAK.",
    ".......KDbbbbbbbbbbbbbbbbbbbbbbbbbbaaDDKKBAABK",
    ".......KDaaaaaaaaaaaaaaaaaaaaaaaaaaaDDK.KBAABK",
    ".......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...KBBBK",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....KBBBK",
    "..........................................KKK."
  ] };

  const wheel = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "...KKDDDKK...",
    "..KDDBBBDDK..",
    ".KDDBSSSBDDK.",
    ".KDBSSASSBDK.",
    "KDBSSADASSBDK",
    "KDBSADDDASBDK",
    "KDBSSADASSBDK",
    ".KDBSSASSBDK.",
    ".KDDBSSSBDDK.",
    "..KDDBBBDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  const axle = { x: 3, y: 39, rows: [
    ".................................SC.....",
    ".................................SSC....",
    "..................................SC....",
    "..................................SSC...",
    "..K...CCBB.........................SBBB.",
    ".KCKCCBBBB.........................CWWA.",
    "KCCCKBBB...........................DAAAD",
    ".KCK................................AAA.",
    "..K..................................D.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const sway = Math.sin(t * Math.PI / 24);
    bend(handle, (i, y) => 2.1 * sway * (38 - y) / 38);
    paint(deck);
    for (const x of [5, 40]) {
      paint(wheel, x, 45);
      const a = t * Math.PI / 8;
      for (let j = 0; j < 3; j++) {
        const angle = a + j * Math.PI * 2 / 3;
        dot(x + Math.round(Math.cos(angle) * 3), 45 + Math.round(Math.sin(angle) * 3), "W");
      }
    }
    paint(axle);
    return canvas;
  };
})();
return kickscooter_16bit;
},
function(){
const tricycle_16bit = (() => {
  // 三輪車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", H: "#733828",
    O: "#ca7026", G: "#ffb91d", Y: "#ffec76", F: "#fff2ce"
  };

  const rear = { x: 6, y: 31, rows: [
    "............KKK......",
    ".........KKKDDDKKK...",
    "........KKDDBBBDDKK..",
    ".......KKDBBSSSBBDKK.",
    ".......KDBBSHHHSBBDK.",
    ".......KDBSHHGHHSBDK.",
    "......KDBSHHGGGHHSBDK",
    "...CCCKDBSHGGGGGHSBDK",
    "BCCBBBKDBSHHGGGHHSBDK",
    "BBBBBBBKDBSHHGHHSBDK.",
    "BBBBB..KDBBSHHHSBBDK.",
    ".......KKDBBSSSBBDKK.",
    "........KKDDBBBDDKK..",
    ".........KKKDDDKKK...",
    "............KKK......"
  ] };

  const chassis = { x: 0, y: -4, rows: [
    ".....................................KKKKKK.....",
    "......................KKKKKK........KKKKKKKK....",
    ".....................KKKKKKKKKKKKKKKKKHHHHKKK...",
    "....................KKKHHHHKKKKKKKKKKHYYYYHKKK..",
    "...................KKKHYYYYHPPPPPPPPHGYYYYGHKK..",
    "...................KKHGYYYYGHRRRRRRRHGGGGGGHKK..",
    "...................KKHGGGGGGHMMMMMMMHGGGGGGHKK..",
    "...................KKHGGGGGGHMMMMMMMMHGGGGHKKK..",
    "...................KKKHGGGGHKDCCSDKKKKHHHHKKK...",
    "....................KKKHHHHKKDCCSDDKKKKKKKKK....",
    ".....................KKKKKKKKDCCCSDKKKKKKKK.....",
    "......................KKKKKKKDSCCSDDKK..........",
    ".KKKKKKK...................KKDDCCCSDKKK.........",
    "KKKKKKKKK..................KKKDSCCSDDKK.........",
    "KKHHHHHKKK..................KKDDCCCSDKK.........",
    "KKHGYYOHKKK...KKKKKKKK......KKKDSCCSDKKKK.......",
    "KKHGYYGOHKKKKKKKKKKKKKK......KKDDCCSSDKKKK......",
    "KKKHYYYOOKKKKKKHHHHHHKKK.....KKKDCCCSMMMKK......",
    ".KKHGYYGOHHHHHHOOGGGOHKK......KKDDMMMRRMKKK.....",
    ".KKHGYYYOOOGGGGYYYYGOHKKK....KKKDDMRRRRMMKK.....",
    ".KKHOGYYGGWWWWWGGGGGGOHKK...KKKKMDDRRRRMMKK.....",
    ".KKKHGYYGGGGGGGGGGGGGOHKK...KKMMMDDMRRRRMKK.....",
    "..KKHOGGGGGGGGGGGGGOOHKKK..KKKMEERDMRRRRMKKK....",
    "..KKHOOOGGGGGGGGGOOOHHKK...KKMMERRDMRRRRMMKK....",
    "..KKKHOOOOOOOOOOOOOHHKKK..KKKMEERRRDMRRRMMKK....",
    "...KKKKHOOOOOOHHHHHHKKK...KKMMEPRRRDMRRRRMKK....",
    "....KKKKKHHHHHHRREMKKK...KKKMEPRRRRMMRRRRMKKK...",
    "......KKKKKMERRPREMKKK...KKMMEPRRRMMMRRRRMMKK...",
    "........KKKMEERPRRMMKK..KKKMEPRRRRMKKMRRRMMKK...",
    ".........KKMEERPRREMKKK.KKMMEPRRRMMKKMRRRRMKKK..",
    ".........KKMEEERPREMMKKKKKMEPRRRRMKKKMRRRRMMKK..",
    ".........KKKMEERPRREMKKKKMMEPRRRMMKKKMMRRRMMKK..",
    "..........KKMEERRPREMMMKKMEPRRRRMKKKKKMRRRMMKK..",
    "..........KKMEEERPRREMMMMMEPRRRMMKK.KKMRRRRMKKK.",
    "..........KKMEEERRRREEEMMEPRRRRMKKK.KKMMRRRMMKK.",
    "..........KKKMEEERRREEEEMERRRRMMKK..KKMMRRRMMKK.",
    "........KKKKKMEEERRRRRRRRRRRRRMKKK..KKKMRRRMMKK.",
    "......KKKKKMEERRERRRRRRRRRRRRMMKK....KKMRRRRMKKK",
    "....KKKKKMEERRRRERRRRRRRRRRRMMKKK....KKMMRRRMMKK",
    "...KKKKMEERRRRREEEEEEEEEEEEMMKKK.....KKMMRRRMMKK",
    "..KKKMEERRRRREEEEEEEEEEEEMMKKKK......KKKMMMMKKKK",
    "..KKMEEERRREMMMMMMMMMMMMMKKKKK........KKMMKKKKK.",
    "..KKKMEEEEEMMKKKKKKKKKKKKKKK..........KKKKKKK...",
    "...KKKMEEEMMKKKKKKKKKKKKKK.............KKKK.....",
    "....KKKMEMKKKK..................................",
    ".....KKKMKKKK...................................",
    "......KKKKK.....................................",
    ".......KKK......................................"
  ] };

  const little = { x: -2, y: 31, rows: [
    ".......KKK.......",
    "....KKKDDDKKK....",
    "...KDDDBBBDDDK...",
    "..KDDBBSSSBBDDK..",
    ".KDDBSSAAASSBDDK.",
    ".KDBSSAHHHASSBDK.",
    ".KDBSAHYGHHASBDK.",
    "KDBSAHYYYGHHASBDK",
    "KDBSAHGYGGGHASBDK",
    "KDBSAHHGGGHHASBDK",
    ".KDBSAHHGHHASBDK.",
    ".KDBSSAHHHASSBDK.",
    ".KDDBSSAAASSBDDK.",
    "..KDDBBSSSBBDDK..",
    "...KDDDBBBDDDK...",
    "....KKKDDDKKK....",
    ".......KKK......."
  ] };

  const front = { x: 29, y: 23, rows: [
    "..........KKKKK..........",
    ".......KKKDDDDDKKK.......",
    ".....KKDDDDDDDDDDDKK.....",
    "....KKDDDDKKKKKDDDDKK....",
    "...KKDDDKKKCCCKKKDDDKK...",
    "..KKDDKKCCCSSSCCCKKDDKK..",
    "..KDDKKCSSSFFFSSSCKKDDK..",
    ".KDDDKCSSFFFFFFFSSCKDDDK.",
    ".KDDKCSSFFFFFFFFFSSCKDDK.",
    ".KDDKCSFFFFFFFFFFFSCKDDK.",
    "KDDKKCSFFFFFFFFFFFSCKKDDK",
    "KDDKCSFFFFFFFFFFFFFSCKDDK",
    "KDDKCSFFFFFFFFFFFFFSCKDDK",
    "KDDKCSFFFFFFFFFFFFFSCKDDK",
    "KDDKKCSFFFFFFFFFFFSCKKDDK",
    ".KDDKCSFFFFFFFFFFFSCKDDK.",
    ".KDDKCSSFFFFFFFFFSSCKDDK.",
    ".KDDDKCSSFFFFFFFSSCKDDDK.",
    "..KDDKKCSSSFFFSSSCKKDDK..",
    "..KKDDKKCCCSSSCCCKKDDKK..",
    "...KKDDDKKKCCCKKKDDDKK...",
    "....KKDDDDKKKKKDDDDKK....",
    ".....KKDDDDDDDDDDDKK.....",
    ".......KKKDDDDDKKK.......",
    "..........KKKKK.........."
  ] };

  const guard = { x: 27, y: 20, rows: [
    "...........KKKKKKKK.........",
    ".........KKMMMMMMMMKK.......",
    ".......KKMRPPPRRRRRMMKK.....",
    ".....KKMRPPPPPRRRRRRRMMK....",
    "....KMRPPPPPRRRRRRRRRRRMK...",
    "...KMRRPPPRMMMMRRRRRRRRRMK..",
    "...KMRRRRMMMKKKKMMMMRRRRRK..",
    "..KMRRRMMMKK....KKKKKMRRRMK.",
    ".KMRRMMMKK...........KKMRRK.",
    ".KMMMMKK...............KKMMK",
    "KMMMKK...................KK.",
    ".KKK........................"
  ] };

  const pedal = { x: -5, y: -2, rows: [
    "..KKKKKKK..",
    ".KHOOOOOHK.",
    "KHYYYYYYYHK",
    "KHHOOOOOHHK",
    ".KHHHHHHHK.",
    "..KKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(rear);
    paint(chassis);
    paint(little);
    paint(front);
    const angle = t * Math.PI / 12;
    for (let i = 0; i < 6; i++) {
      const theta = angle + i * Math.PI / 3;
      stroke(41, 35, 41 + Math.round(7 * Math.cos(theta)), 35 + Math.round(7 * Math.sin(theta)), 2, "S");
    }
    disk(41, 35, 4, "E");
    disk(41, 35, 3, "R");
    paint(guard);
    const x = 41 + Math.round(7 * Math.cos(angle)), y = 35 + Math.round(7 * Math.sin(angle));
    stroke(41, 35, x, y, 3, "D");
    stroke(41, 35, x, y, 1, "C");
    paint(pedal, x, y);
    disk(41, 35, 1, "W");
    disk(6 + Math.round(4 * Math.cos(angle * 1.5)), 39 + Math.round(4 * Math.sin(angle * 1.5)), 1, "W");
    return canvas;
  };
})();
return tricycle_16bit;
},
function(){
const wheelchair_16bit = (() => {
  // 車椅子　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7"
  };

  const chair = { x: 1, y: -1, rows: [
    "...KKKKKK............................................",
    "..KBBBBBBKKKKK.......................................",
    ".KSSSSSSSSDDDDK......................................",
    "KBSSSSSSSSBSSSDK.....................................",
    "KBBBBBBBBBBSCCSDK....................................",
    ".KBBBBBBBBSSCCSDDK...................................",
    "..KBBBBBBSSSCCSSDDKKKKK..............................",
    "..KDDDDDDDaaaaaaaaaaaaaK.............................",
    "...KKKKKKKabbbbbbbbbbbaK.............................",
    ".........KabcccccccccbaK.............................",
    "..........KbcdddddddcbaaK............................",
    "..........KacdddddddcbbaK............................",
    "..........KabcccccccccbaK............................",
    "..........KabcccccccccbaKKKKKKKKK....................",
    "..........KabccccccDDDDDDDDDDDDDDK...................",
    "...........KacccccBAAAAAAAAAAAAABBK..................",
    "...........KaccccDBBBBBBBBBBBBBBBBDK.................",
    "...........KaccccDBBBBBBBBBBBBBBBBDK.................",
    "...........KabccbbDDDDDDDDDDDDDDDDK..................",
    "...........KaabbcccDDDDDDDDDDDDDDK...................",
    "............KacccccccbbbbaKKKKSDDK...................",
    "............KacccbbbbbbbbaKKKKSDDK...................",
    "............KabbbaaaaaaaaaaaaaSDDaKK.................",
    "............KaDDccddddddddddddSDDcaDK................",
    "............KaDaccccccccccccccDDDcbaDK...............",
    "............KDaaccccccccccccccDDDcbaaDK..............",
    "............KDaaabbbbbbbbbbbbbDDDbaaCDK..............",
    ".............KaDaaaaaaaaaaaaaaaaaaaCCCDK.............",
    ".............KDDDDDDDDDDDDDDDDDDDDBBCCDDK............",
    ".............KDDDDDDDDDDDDDDDDDDDDDBCCCDDK...........",
    ".............KDDDDDDDDDDDDDDDDDAADDDBCCCDK...........",
    ".............KDDDDDDDDDDDDDDDAAAADDDDBCCCDK..........",
    "..............KDDDDDDDDDDDAAAAAAADDDDBBCCDDK.........",
    "..............KDDDDDDDDDAAAAAADAAADDDDBCCCDK.........",
    "..............KDDDDDDAAAAAADDKKDAADDKDDBCCCDK........",
    "..............KDDDDAAAAAADDKK..KAADDKKDDBCCBDK.......",
    "..............KDDAAAAADDDKK....KAADDK.KDBCCCBDK......",
    "...............KDAAADDDKK......KAAADDK.KDBCCCBK......",
    "...............KDDDDDKK........KDAADDK.KDDBCCCDK.....",
    "................KKKKK..........KDAADDK..KDDBCCBDKKK..",
    "................................KAADDK...KDBCCCBSSSK.",
    "................................KAADDK...KKDSSSCCCSK.",
    "................................KAAADK..KSSCCCCSSSSDK",
    "................................KDAABBKKKKSSSSSSSDDDK",
    "................................KDBBAABBBKDSSDDDDDDDK",
    "................................KDBBBBAABBBDDDDDDDKK.",
    ".................................KDDBBBBBBBDDDKKKK...",
    ".................................KDDDDKBBBBKKK.......",
    ".................................KDDDDKKKKK..........",
    "..................................KKKK..............."
  ] };

  const rim = { x: -2, y: 20, rows: [
    ".............KKKKKKK.............",
    "..........KKKDDDDDDDKKK..........",
    "........KKDDDDDDDDDDDDDKK........",
    ".......KDDDDDDCCCCCDDDDDDK.......",
    ".....KKDDDDCCCSSSSSCCCDDDDKK.....",
    "....KKDDDCCSSS.....SSSCCDDDKK....",
    "....KDDDCSS...........SSCDDDK....",
    "...KDDDCSS.............SSCDDDK...",
    "..KDDDCSS...............SSCDDDK..",
    "..KDDCSS.................SSCDDK..",
    ".KDDDCS...................SCDDDK.",
    ".KDDCS.....................SCDDK.",
    ".KDDCS.....................SCDDK.",
    "KDDDCS.....................SCDDDK",
    "KDDCS.......................SCDDK",
    "KDDCS.......................SCDDK",
    "KDDCS.......................SCDDK",
    "KDDCS.......................SCDDK",
    "KDDCS.......................SCDDK",
    "KDDDCS.....................SCDDDK",
    ".KDDCS.....................SCDDK.",
    ".KDDCS.....................SCDDK.",
    ".KDDDCS...................SCDDDK.",
    "..KDDCSS.................SSCDDK..",
    "..KDDDCSS...............SSCDDDK..",
    "...KDDDCSS.............SSCDDDK...",
    "....KDDDCSS...........SSCDDDK....",
    "....KKDDDCCSSS.....SSSCCDDDKK....",
    ".....KKDDDDCCCSSSSSCCCDDDDKK.....",
    ".......KDDDDDDCCCCCDDDDDDK.......",
    "........KKDDDDDDDDDDDDDKK........",
    "..........KKKDDDDDDDKKK..........",
    ".............KKKKKKK............."
  ] };

  const hub = { x: 9, y: 31, rows: [
    "....BBB....",
    ".SSSSSSSB..",
    ".SACCAASBB.",
    "SSACCAASSB.",
    "SSAAAAASSBD",
    "SSSDDADDSBD",
    "DSSSDDDSBBD",
    ".SSSSDSSBD.",
    ".DDDBBBDDD.",
    "..DDDDDDD..",
    "....DDD...."
  ] };

  const castor = { x: 34, y: 42, rows: [
    "....KKK....",
    "..KKDDDKK..",
    ".KKDAAADKK.",
    ".KDCWWAADK.",
    "KDBCWDAABDK",
    "KDBCDDDABDK",
    "KDBBADABBDK",
    ".KDBBBBBDK.",
    ".KKDBBBDKK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const travel = Math.round(1.4 * Math.sin(t * Math.PI / 30));
    const angle = Math.PI * t / 30;
    paint(chair, travel);
    paint(castor, travel);
    for (let i = 0; i < 10; i++) {
      const a = angle + Math.PI * i / 5;
      const x = 14 + travel;
      const u = Math.round(12 * Math.cos(a)), v = Math.round(12 * Math.sin(a));
      stroke(x, 36, x + u, 36 + v, 2, "S");
      stroke(x, 36, x + u, 36 + v, 1, "A");
    }
    paint(rim, travel);
    paint(hub, travel);
    disk(39 + travel + Math.round(2 * Math.sin(3 * angle)), 47 - Math.round(2 * Math.cos(3 * angle)), 1, "W");
    return canvas;
  };
})();
return wheelchair_16bit;
},
function(){
const skateboard_16bit = (() => {
  // スケートボード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#272031", B: "#454255", S: "#656785",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    R: "#fc3342", P: "#ff8478"
  };

  const board0 = { x: -2, y: -2, rows: [
    ".............................................KKKKKKKKK...",
    "...........................................KKKKKKKKKKKK..",
    ".........................................KKKKKDDDDDDDKKK.",
    ".......................................KKKKKDDSSSSSSBDKKK",
    "..................................KKKKKKKKDDBDBBBBBBDDDKK",
    ".......KKKK................KKKKKKKKKKKKKDDBDDDDBBBBDDDMKK",
    ".....KKKKKKKKKK....KKKKKKKKKKKKKKKKDDDDDBDDDDDDBBBDDDRMKK",
    "....KKKKDDKKKKKKKKKKKKKKKKKKDDDDDDDSSSSDDDDAADBBBDDDRRKKK",
    "..KKKKDDDDBDDDKKKKKKDDDDDDDDSSSSSSSDDDDAADDDBBBBDDDRRMKK.",
    ".KKKKDBBDDDDDDBDDDDDSSSSSSSSDDDDDDDDDDDDDDBBBBDDDRRRRKKK.",
    "KKKDBBBBBDDDDDDDSSSSDDDDDDDDDDDDDDDDDBBBBBBBDDDPRRRRMKK..",
    "KKDDDDBBBDDDDAADDDDDDDDDDDDDDDDBBBBBBBBDDDDDDPRRRRMMKKK..",
    "KKMDDDDDBBBDDDDDDAADDDDDBBBBBBBBDDDDDDDDPPPPPRRRMMKKKK...",
    "KKKRRDDDDDBBBDDDDDBBBBBBDDDDDDDDPPPPPPPPPRRRRRMMMKKKK....",
    ".KKRRRPPDDDDBBBBBDDDDDDDDPPPPPPPPPPRRRRRRMMMMMMKKKK......",
    ".KKMRRRPPPPPDDDDDPPPPPPPPPPPPRRRRRRMMMMMMMMMMASSKKK......",
    ".KKKMMRRRPPPPPPPPPPPPPRRRRRRRMMMMMMMMMMMMBACCAASSKKK.....",
    "..KKKKMMMRRPPPPPRRRRRRRMMMMMMMMMMAAAAAABDDSAADSSSDKK.....",
    "...KKKKKMMMMRRRRRMMMMMMMMMKKKKKKACWWCCABBDSSDDDSSDKK.....",
    ".....KKKKKDMMMMMMMDACCAASSKKKKKAACWWBCAABDDSSDSSDDKK.....",
    ".......KKAAAAAAABDDSAADSSSDKKKKAACCBSBAABDDDSSSDDKKK.....",
    "......KKKACWWCCABBDSSDDDSSDKKKKAAABSSSBABDDDDDDDKKK......",
    "......KKAACWWBCAABDDSSDSSDDKKKKDAAABSBABBDKKDDDKKK.......",
    "......KKAACCBSBAABDDDSSSDDKKKKKKAAAABAABDKKKKKKKK........",
    "......KKAAABSSSBABDDDDDDDKKK..KKDDDBBBDDDKKKKKKK.........",
    "......KKDAAABSBABBDKKDDDKKK...KKKDDDDDDDKKK..............",
    "......KKKAAAABAABDKKKKKKKK.....KKKKDDDKKKK...............",
    ".......KKDDDBBBDDDKKKKKKK.......KKKKKKKKK................",
    ".......KKKDDDDDDDKKK..............KKKKK..................",
    "........KKKKDDDKKKK......................................",
    ".........KKKKKKKKK.......................................",
    "...........KKKKK........................................."
  ] };

  const board1 = { x: -3, y: -4, rows: [
    "..............................................KKKKKKKK...",
    "............................................KKKKKKKKKKK..",
    "...........................................KKKKMMMDDDKKK.",
    ".........................................KKKKMDDDSSSBDKKK",
    ".......................................KKKKKDDSSSBBBDDDKK",
    "...................................KKKKKKKDDBDBBBBBDDDMKK",
    ".............................KKKKKKKKKKKDDBDDDDBBBDDDRMKK",
    ".......KKKK.............KKKKKKKKKKKKDDDDBDDDDDDBBDDDRRKKK",
    "......KKKKKKKKK...KKKKKKKKKKKKDDDDDDSSSDDDDAADBBDDDRRMKK.",
    ".....KKKDDKKKKKKKKKKKKKKKDDDDDSSSSSSDDDAADDDBBDDDDRRRKKK.",
    "...KKKKDDDBDDDKKKKKDDDDDDSSSSSDDDDDDDDDDDDBBBDDDRRRRMKK..",
    "..KKKKBBDDDDDDBDDDDSSSSSSDDDDDDDDDDDDDBBBBBDDDPRRRMMKKK..",
    ".KKKBBBBBDDDDDDDSSSDDDDDDDDDDDDDDBBBBBBBDDDDPPRRRMMKKK...",
    "KKKDDDBBBDDDDAADDDDDDDDDDDDDBBBBBBDDDDDDDPPPPRRMMMKKK....",
    "KKDDDDDDBBBDDDDDDAADDDBBBBBBBDDDDDDPPPPPPPRRRMMMKKKK.....",
    "KKKMRDDDDDDBBDDDDBBBBBBDDDDDDPPPPPPPPRRRRRMMMMMSKKK......",
    ".KKMRRRPPDDDDBBBBDDDDDDPPPPPPPPPRRRRRMMMMMMMMMASSKKK.....",
    ".KKKMRRRPPPPPDDDDPPPPPPPPPRRRRRRMMMMMMMMMMMACCAASSKKK....",
    "..KKKMMRRRPPPPPPPPPPPRRRRRRMMMMMMMMMMAAABDDSAADSSSDKK....",
    "...KKKKMMMRRPPPPRRRRRRMMMMMMMMMKKACWWCCABBDSSDDDSSDKK....",
    "....KKKKKMMMMRRRRMMMMMMMMSKKKKKKAACWWBCAABDDSSDSSDDKK....",
    "......KKKKKDMMMMMMMDACCAASSKKKKKAACCBSBAABDDDSSSDDKKK....",
    "........KKAAAAAAABDDSAADSSSDKKKKAAABSSSBABDDDDDDDKKK.....",
    ".......KKKACWWCCABBDSSDDDSSDKKKKDAAABSBABBDKKDDDKKK......",
    ".......KKAACWWBCAABDDSSDSSDDKKKKKAAAABAABDKKKKKKKK.......",
    ".......KKAACCBSBAABDDDSSSDDKKK.KKDDDBBBDDDKKKKKKK........",
    ".......KKAAABSSSBABDDDDDDDKKK..KKKDDDDDDDKKK.............",
    ".......KKDAAABSBABBDKKDDDKKK....KKKKDDDKKKK..............",
    ".......KKKAAAABAABDKKKKKKKK......KKKKKKKKK...............",
    "........KKDDDBBBDDDKKKKKKK.........KKKKK.................",
    "........KKKDDDDDDDKKK....................................",
    ".........KKKKDDDKKKK.....................................",
    "..........KKKKKKKKK......................................",
    "............KKKKK........................................"
  ] };

  const board2 = { x: -3, y: -5, rows: [
    "............................................KKKKKKKKK...",
    "..........................................KKKKKKKKKKKKK.",
    ".........................................KKKKDDDDDDDKKKK",
    ".......................................KKKKDDSSSSSSBDDKK",
    ".....................................KKKKKDBDBBBBBBDDMKK",
    "..................................KKKKKKDDDDDDBBBBDDRMKK",
    "..............................KKKKKKKKDDDDDDDDBBBDDDRMKK",
    "..........................KKKKKKKKKDDDDDDDAADBBBDDDRMKKK",
    "......................KKKKKKKKKDDDDSSSDDDDDDBBBDDDRRMKK.",
    "......KKKKKKK.....KKKKKKKKKDDDDSSSSDDDAADDBBBDDDDRRMMKK.",
    ".....KKKKKKKKKKKKKKKKKKDDDDSSSSDDDDDDDDDDBBDDDDRRMMMKKK.",
    "...KKKKDDBBDKKKKKKKDDDDSSSSDDDDDDDDDDDBBDDDDDPRRMMMKKK..",
    "..KKKKDBDDDDBBBDDDDSSSSDDDDDDDDDDDBBDDDDDPPPPRRMMKKKK...",
    ".KKKDBBBBDDDDDDDSSSDDDDDDDDDDDBBDDDDDPPPPPPRRMMMKKKK....",
    "KKKDBBBBBDDDDAADDDDDDDDDDBBBDDDDDPPPPPPRRRRMMMMKKK......",
    "KKDDDDBBBBBDDDDDDAADDBBBDDDDDPPPPPPRRRRMMMMMMASSKKK.....",
    "KKMDDDDDDBBBBDDDDBBBDDDDPPPPPPPRRRRMMMMMMMACCAASSKKK....",
    "KKKRRDDDDDDDBBBBDDDDPPPPPPPRRRRMMMMMMMBSDDSAADSSSDKK....",
    ".KKRRRPPPPDDDDDDPPPPPPPRRRRMMMMMMMAAAAAABDSSDDDSSDKK....",
    ".KKMRRRPPPPPPPPPPPPRRRRMMMMMMMKKKACWWCCABBDSSDSSDDKK....",
    ".KKKKMRRRRPPPPPRRRRMMMMMMMKKKKKKAACWWBCAABDDSSSDDKKK....",
    "..KKKKKMMMRRRRRMMMMMMMCAASSKKKKKAACCBSBAABDDDDDDKKK.....",
    "....KKKKKKKDMMMMMMDDSAADSSSDKKKKAAABSSSBABDKDDDKKK......",
    "......KKKKAAAAAAABDDSSDDDSSDKKKKDAAABSBABBDKKKKKK.......",
    ".......KKKACWWCCABBDDSSDSSDDKKKKKAAAABAABDKKKKKK........",
    ".......KKAACWWBCAABDDDSSSDDKKK.KKDDDBBBDDDKK............",
    ".......KKAACCBSBAABDDDDDDDKKK..KKKDDDDDDDKKK............",
    ".......KKAAABSSSBABDKKDDDKKK....KKKKDDDKKKK.............",
    ".......KKDAAABSBABBDKKKKKKK......KKKKKKKKK..............",
    ".......KKKAAAABAABDKKKKKKK.........KKKKK................",
    "........KKDDDBBBDDDKK...................................",
    "........KKKDDDDDDDKKK...................................",
    ".........KKKKDDDKKKK....................................",
    "..........KKKKKKKKK.....................................",
    "............KKKKK......................................."
  ] };

  const board3 = { x: -4, y: -7, rows: [
    "................................................KKKKK...",
    "............................................KKKKKKKKKK..",
    "..........................................KKKKKKKDDDKKK.",
    ".........................................KKKKDDDSSSBDKKK",
    ".......................................KKKKDDSSSBBBDDDKK",
    ".....................................KKKKKDBDBBBBBDDDMKK",
    "...................................KKKKKDDDDDDBBBDDDRMKK",
    "...............................KKKKKKKDDDDDDDDBBDDDRRMKK",
    "............................KKKKKKKKDDDDDDAADBBDDDRRRKKK",
    "........................KKKKKKKKDDDDSSDDADDBBBDDDRRRRKK.",
    ".....................KKKKKKKKDDDSSSSDDDADBBBDDDPRRRRMKK.",
    ".......KKKKKK....KKKKKKKKDDDDSSSDDDDDDDBBBBDDDPRRRMMKKK.",
    "......KKKKKKKKKKKKKKKKDDDSSSSDDDDDDDBBBBBDDDPPRRRMMKKK..",
    ".....KKKDDDDKKKKKKDDDDSSSDDDDDDDBBBBBDDDDDPPPRRMMKKKK...",
    "...KKKKDDDDDBDDDDDSSSSDDDDDDDBBBBBDDDDPPPPPRRMMMKKKK....",
    "..KKKKBBDDDDDDDDSSDDDDDDDDBBBBDDDDPPPPPRRRRMMMMSKKK.....",
    ".KKKBBBBBDDDDAADDDADDDDBBBBDDDDPPPPPRRRRMMMMMAASSKKK....",
    "KKKDDDBBBDDDDDDDDADBBBBDDDDPPPPPRRRRMMMMMMMACCAASSKKK...",
    "KKDDDDDDDBBBDDDDBBBBDDDDPPPPPRRRRMMMMMMSSADSAADSSSDKK...",
    "KKKMRDDDDDDDDBBBDDDDPPPPPPRRRRMMMMMAAAAABBDSSDDDSSDKK...",
    ".KKMRRRPPPPDDDDDPPPPPPRRRRMMMMMMKACWWCCABBDDSSDSSDDKK...",
    ".KKKMRRRPPPPPPPPPPPRRRRMMMMMKKKKAACWWBCAABDDDSSSDDKKK...",
    "..KKKMMRRRRPPPPRRRRRMMMMMSSKKKKKAACCBSBAABDDDDDDDKKK....",
    "...KKKKMMMMRRRRRMMMMMACCAASSKKKKAAABSSSBABDKKDDDKKK.....",
    "....KKKKKMMMMMMMMSDADSAADSSSDKKKDAAABSBABBDKKKKKKK......",
    "......KKKKKAAAAAAABDDSSDDDSSDKKKKAAAABAABDKKKKKKK.......",
    "........KKKACWWCCABBDDSSDSSDDKKKKDDDBBBDDDKK............",
    "........KKAACWWBCAABDDDSSSDDKKKKKKDDDDDDDKKK............",
    "........KKAACCBSBAABDDDDDDDKKK..KKKKDDDKKKK.............",
    "........KKAAABSSSBABDKKDDDKKK....KKKKKKKKK..............",
    "........KKDAAABSBABBDKKKKKKK.......KKKKK................",
    "........KKKAAAABAABDKKKKKKK.............................",
    ".........KKDDDBBBDDDKK..................................",
    ".........KKKDDDDDDDKKK..................................",
    "..........KKKKDDDKKKK...................................",
    "...........KKKKKKKKK....................................",
    ".............KKKKK......................................"
  ] };

  const board4 = { x: -4, y: -9, rows: [
    "..............................................KKKKK....",
    "..........................................KKKKKKKKKKK..",
    ".........................................KKKKKKDDDKKKK.",
    "........................................KKKDDDDSSSDDKKK",
    "......................................KKKKDDSSSBBDDDDKK",
    ".....................................KKKKDDDBBBBBDDDMKK",
    "....................................KKKDDDDDDBBBDDDRMKK",
    "..................................KKKKDDBDDDDBBBDDDRMKK",
    "...............................KKKKKKDDDDDDDBBBDDDRRKKK",
    "............................KKKKKKKDDDDDDAABBBDDDRRRKK.",
    ".........................KKKKKKKDDDSSDDADBBBBDDDRRRMKK.",
    "......................KKKKKKKDDDSSSDDDADBBBDDDPRRRMKKK.",
    "...................KKKKKKKDDDSSSDDDDDDBBBBDDDPRRMMKKK..",
    "......KKKKKK....KKKKKKKDDDSSSDDDDDDBBBBBDDDPPRRMMKKK...",
    ".....KKKKKKKKKKKKKKKDDDSSSDDDDDDDBBBBDDDDPPPRRMKKKK....",
    "....KKKDDDDKKKKKKDDDSSSDDDDDDDBBBBDDDDPPPPRRMMSKKK.....",
    "...KKKDDDDDBDDDDDSSSDDDDDDDBBBBDDDPPPPPRRRMMMASSKKK....",
    "..KKKDDBDDDDDDDSSDDDDDDDBBBBDDDPPPPPRRRMMMMCCAASSKKK...",
    ".KKKDBBBDDDDDAADDAADDBBBDDDDPPPPPRRRMMMMDDSAADSSSDKK...",
    "KKKDBBBBBDDDDDDDDDDBBDDDDPPPPPRRRMMMMBBSDDSSDDDSSDKK...",
    "KKDDDDDBBBBBDDDDBBDDDDPPPPPRRRMMMMAAAAAABDDSSDSSDDKK...",
    "KKKRDDDDDDDBBBBDDDPPPPPPRRRRMMMKKACWWCCABBDDSSSDDKKK...",
    ".KKRRRPPPPDDDDDPPPPPPRRRRMMMMKKKAACWWBCAABDDDDDDKKK....",
    ".KKRRRRPPPPPPPPPPPRRRRMMMMKKKKKKAACCBSBAABDDDDDKKK.....",
    ".KKKMMRRRRPPPPPRRRRMMMMAASSKKKKKAAABSSSBABDKKKKKK......",
    "..KKKKMMMMMRRRRRMMMMSAADSSSDKKKKDAAABSBABBDKKKKK.......",
    "...KKKKKMMMMMMMMMSDDSSDDDSSDKKKKKAAAABAABDKKK..........",
    ".....KKKKKKAAAAAAABDDSSDSSDDKK.KKDDDBBBDDDKK...........",
    ".......KKKKACWWCCABBDDSSSDDKKK.KKKDDDDDDDKKK...........",
    "........KKAACWWBCAABDDDDDDKKK...KKKKDDDKKKK............",
    "........KKAACCBSBAABDDDDDKKK.....KKKKKKKKK.............",
    "........KKAAABSSSBABDKKKKKK........KKKKK...............",
    "........KKDAAABSBABBDKKKKK.............................",
    "........KKKAAAABAABDKKK................................",
    ".........KKDDDBBBDDDKK.................................",
    ".........KKKDDDDDDDKKK.................................",
    "..........KKKKDDDKKKK..................................",
    "...........KKKKKKKKK...................................",
    ".............KKKKK....................................."
  ] };

  const board5 = { x: -5, y: -10, rows: [
    "..............................................KKKKK....",
    "..........................................KKKKKKKKKKK..",
    ".........................................KKKKKKDDDKKKK.",
    "........................................KKKDDDSSSBDDKKK",
    "......................................KKKKDSSSBBBDDRMKK",
    ".....................................KKKKDBDBBBBBDDRMKK",
    "....................................KKKDDBDDDBBBDDRRMKK",
    "..................................KKKKDDBDDDDBBDDDRRKKK",
    "................................KKKKKDDDDDADBBDDDRRRKK.",
    ".............................KKKKKKDDDDDDADBBDDDRRRRKK.",
    "...........................KKKKKKDDSSDAADBBBDDDRRRRKKK.",
    "........................KKKKKKDDDSSDDDDDBBBDDDRRRMKKK..",
    "......................KKKKKKDDSSSDDDDDBBBBDDPRRRMKKK...",
    "...................KKKKKKDDDSSDDDDDDBBBBDDDPRRRMKKK....",
    ".................KKKKKKDDSSSDDDDDBBBBDDDDPRRRMMKKK.....",
    "......KKKKKKKKKKKKKKDDDSSDDDDDDBBBBDDDPPRRRMMMSSKKK....",
    ".....KKKKKKKKKKKKKDDSSSDDDDDBBBBDDDDPRRRRMMMMAASSKKK...",
    "....KKKDBBBBDDDDDDSSDDDDDDBBBDDDDPPRRRMMMMMACCAASSKKK..",
    "...KKKDDDDDDDDDDSSDDDDDBBBBDDDPPRRRRMMMMMDDSAADSSSDKK..",
    "..KKKBBBDDDDDAADDAADDBBBDDDPPPRRRRMMMMBBDBDSSDDDSSDKK..",
    ".KKKBBBBBDDDDDDDDDBBBDDDPPPRRRRMMMMMAAAAABDDSSDSSDDKK..",
    "KKKDDDDBBBBBDDDDBBBDDDPPPRRRRMMMMKACWWCCABBDDSSSDDKKK..",
    "KKDDDDDDDDDDBBBBDDDPPPRRRRMMMMMKKAACWWBCAABDDDDDDKKK...",
    "KKKRRDDDDDDDDDDDPPPPRRRRMMMMKKKKKAACCBSBAABDDDDDKKK....",
    ".KKMRRRPPPPPPPPPPRRRRRMMMSSKKKKKKAAABSSSBABDKKKKKK.....",
    ".KKKRRRRPPPPPPPRRRRMMMMCAASSKKKKKDAAABSBABBDKKKKK......",
    "..KKMMRRRRRRRRRRRMMMDSAADSSSDKKKKKAAAABAABDKKK.........",
    "..KKKKKMMMMMMMMMMMSDDSSDDDSSDKK.KKDDDBBBDDDKK..........",
    "...KKKKKKKKKAAAAAAABDDSSDSSDDKK.KKKDDDDDDDKKK..........",
    "......KKKKKKACWWCCABBDDSSSDDKKK..KKKKDDDKKKK...........",
    ".........KKAACWWBCAABDDDDDDKKK....KKKKKKKKK............",
    ".........KKAACCBSBAABDDDDDKKK.......KKKKK..............",
    ".........KKAAABSSSBABDKKKKKK...........................",
    ".........KKDAAABSBABBDKKKKK............................",
    ".........KKKAAAABAABDKKK...............................",
    "..........KKDDDBBBDDDKK................................",
    "..........KKKDDDDDDDKKK................................",
    "...........KKKKDDDKKKK.................................",
    "............KKKKKKKKK..................................",
    "..............KKKKK...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 28, 1, 1);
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
    const pop = pulse(t, 5, 11, 14, 22);
    const bounce = .26 * pulse(t, 22, 25, 26, 32);
    paint([board0, board1, board2, board3, board4, board5][Math.round(5 * (pop + bounce))]);
    return canvas;
  };
})();
return skateboard_16bit;
},
function(){
const stroller_16bit = (() => {
  // ベビーカー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", a: "#10193d",
    b: "#213771", c: "#385da2"
  };

  const base = { x: -1, y: 7, rows: [
    "...KKKKKKK......................................",
    "..KDDDDDDDK.....................................",
    ".KBSSSSSSBDKKKK.................................",
    "KDBBBBBBBBDDDDDK................................",
    "KDBBBBBBBBDDSDDDK...............................",
    ".KDDDDDDDDDSCSDDK...............................",
    "..KDDDDDDDDDSCDDDK..............................",
    "...KKKKKKKKKSCSDDDK.............................",
    "...........KDSCSDDDK............................",
    "............KDSCSDDK............................",
    ".............KDSCDDDK...........................",
    "..............KSCSDDDKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".............KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "..............KaaaaaaaaaaaaaaaaaAAAAACCCCCAAAADK",
    "..............KDabAAAAAAAAAAAAACCCCCCAAAAAAAAAK.",
    "...............KaaAAAAAAAAAAAAAAAcccccccccccaDK.",
    "................KaabcccccccccccccccccccccccaDK..",
    "................KDabbcccccccccccccccccccccaaDK..",
    ".................KaabcccccccccccccccccccbaaDK...",
    "..................KaabccccccccccccccbbbbaaDDK...",
    "..................KDaabcccccbbbbbbbbbbbaaaDK....",
    "...................KaabbbbbbbbbbbbbbbbaaaDDK....",
    "...................KDaabbbbbbbbbbbbbaaaaDDK.....",
    "....................KDaaAAAbbbbbbbaaaaDDDK......",
    ".....................KaCCCAAaaaaaaaaaDDKK.......",
    ".....................KDCCCAADaaaaaaDDDK.........",
    ".....................KDCCCAADDDDDDDDKK..........",
    ".....................KDDAAADDDDDKKKK............",
    ".....................KSDDDDDDCDDDK..............",
    ".................KKKKSCSDDDDSCSDDKKKK...........",
    "................KaaaaaaaaaaaaaaaaaaaaK..........",
    "................KaaaaaaaaaaaaaaaaaaaaK..........",
    "..........KKK....KbbbbbbbbbbbbbbbbDKKKKK........",
    "........KKDDDKK.KSCSDDDDKKKKKKDSCSDDKDDDKK......",
    ".......KDDBBBDDKSCSDDDDK......KDSCSDDBBBDDK.....",
    "......KDBBBBBBBDCSDDDDK.......KDDSDBBBBBBBDK....",
    ".....KDBBBCCCBBBDDDDDK.........KDDBBBCCCBBBDK...",
    ".....KDBBWWWCCBBDDDDK...........KDBBWWWCCBBDK...",
    "....KDBBSWWDCCSBBDDK...........KDBBSWWDCCSBBDK..",
    "....KDBBSWDDDCSBBDK............KDBBSWDDDCSBBDK..",
    "....KDBBSSCDCSSBBDK............KDBBSSCDCSSBBDK..",
    ".....KDBBSSSSSBBDK..............KDBBSSSSSBBDK...",
    ".....KDBBBSSSBBBDK..............KDBBBSSSBBBDK...",
    "......KDBBBBBBBDK................KDBBBBBBBDK....",
    ".......KDDBBBDDK..................KDDBBBDDK.....",
    "........KKDDDKK....................KKDDDKK......",
    "..........KKK........................KKK........"
  ] };

  const lining = { x: 14, y: 6, rows: [
    "......DDDDDDDDDD...........",
    ".....DBBBBDDDDDDDD.........",
    "....DBBBBBBBBBBBDDDD.......",
    "....DBBBBBBBBBBBBBDDDD.....",
    "...DBBBBBBBBBBBBBBBBDDD....",
    "..DBBBBBBBBBBBBBBBBBBBDD...",
    ".DDBBBBBBBBBBBBBBBBBBBDD...",
    ".DBBBBBBBBSSSSBBBBBBBBBDD..",
    ".DBBBBBBBBSSSSSSSSSBBBBDD..",
    ".DBBBBBBBBSSSSSSSSSSBBBBDD.",
    "DBBBBBBBBBBSSSSSSSSSSBBBDD.",
    "DBBBBBBBBBBSSSSSSSSSSSBBBDD",
    "DBBBBBBBBBBSSSSSSSSSSSSBBDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDD.",
    "............DDDDDDDDDDDD..."
  ] };

  const hood = { x: 11, y: -1, rows: [
    "................KKKKKK...............",
    "...........KKKKKaaaaaaKKK............",
    ".........KKaaaaaabbbbbaaaKK..........",
    "........KaaabaabcccbbaabbaaK.........",
    ".......KaabbaaacccbbbaabbbbaKK.......",
    ".....KKabbccaacccbbbaaabbbbbaaK......",
    "....KabbbcAaaaccbbbbaabbbbccbaaK.....",
    "...KabbccAAaaccbbbbaaabbbcccbbaaK....",
    "...KabcAAAaaacbbbbbaabbccccbbbbaaK...",
    "..KabbAAAAaaccbbbbaaabccccbbbbbbaK...",
    "..KabcAAcaaacbbbbbaabcccbbbbbbbbDaK..",
    ".KabbccccaaccbbbbaaabccbbbbbbbDDCSDK.",
    ".KabbccccaaccbbbbaabbbbbbbbbDDCCSSSDK",
    "KabbcccccaaccbbbbaabbbbbbbDDCCSSSSDK.",
    "KabbcccccaacbbbbbaabbbbbDDCCSSSSDKK..",
    "KabccccccaaabbbbaaabbbDDCCSSSSDKK....",
    "KabcccccccaabbbbaabbDDCCSSSSDKK......",
    "KabbbcccccaabbbbaaDDCCSSSSDDK........",
    "KabbbbbbbcaabbbbDDCCSSSSSDKK.........",
    "KabbbbbbbbaabbDDCCSSSSSDKK...........",
    "KabbbbbbbbaaDDDCSSSSSDDK.............",
    "KaaaaaaaabaDDSSSSSSDDKK..............",
    ".KKKKKKKKaaaaDDSSDDKK................",
    ".........KKKKKKDDKK..................",
    "...............KK...................."
  ] };

  const hinge = { x: 21, y: 18, rows: [
    "..AAA..",
    ".CWWAA.",
    "DCWWAAD",
    "DCCCAAD",
    "DDAAADD",
    ".DDDDD.",
    "..DDD.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const t = frame % 72;
    const unfold = pulse(t, 4, 24, 38, 62);
    stretch(lining, 13, 19, .53 + .47 * unfold, .8 + .2 * unfold);
    paint(base);
    const width = .55 + .45 * unfold;
    stretch(hood, 12, 20, width, .92 + .08 * unfold);
    paint(hinge);
    return canvas;
  };
})();
return stroller_16bit;
},
function(){
const toothbrush_16bit = (() => {
  // 歯ブラシ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#183783", b: "#1957b7",
    c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const bristles = { x: 27, y: -2, rows: [
    "..........KKKKK..........",
    ".........KKKKKKK.........",
    "........KKKWCAKKK........",
    ".......KKKWWWCAKKK.......",
    "......KKKWWWWWCAKKKK.....",
    ".....KKKWWSSWWWCAKKKK....",
    "....KKKWWWSSSWWWCABKKK...",
    "...KKKWWWWWSSSWWWCABKKK..",
    "..KKKWWWWWWWSSSWCCCABKKK.",
    ".KKKWWSSWWWWWSSSCCCCABKKK",
    "KKKWWWSSSWWWWWSSSCCAAABKK",
    "KKWWCWWSSSWWWCCSSSAAABKKK",
    "KKKWWCWWSSSCCCCCSSAABKKK.",
    ".KKKCWCWWSSSCCCAAABBKKK..",
    "..KKKCCCWCSSSCAAABBKKK...",
    "...KKBBCCCCSSSAABBKKK....",
    "...KKKBACCCASSABBKKK.....",
    "....KKKBACAAAABKKKK......",
    ".....KKKBAAABBKKKK.......",
    "......KKBBABBKKK.........",
    "......KKKBBBKKK..........",
    ".......KKKBKKK...........",
    "........KKKKK............",
    ".........KKK............."
  ] };

  const brush = { x: -2, y: 3, rows: [
    "..............................................KKKKKKK...",
    ".............................................KKKKKKKKK..",
    "............................................KKKaaaaaKKK.",
    "...........................................KKKaaWWccaKKK",
    "..........................................KKKaaWWWdcaaKK",
    ".........................................KKKaaWWWdccbaKK",
    "........................................KKKabWWWdccbbaKK",
    ".......................................KKKabWWWdccbbaaKK",
    ".....................................KKKKabWWWdccbbaaKKK",
    "...................................KKKKKabWWWdccbbaaKKK.",
    "..................................KKKKabdWWWdccbbaaKKK..",
    ".................................KKKabdddWWdccbbaaKKK...",
    "................................KKKabddddddccbbaaKKK....",
    "...............................KKKacWdddddccbbaaKKK.....",
    ".............................KKKKacWdddccccbbaaKKK......",
    "............................KKKKacWdccccccbbaaKKK.......",
    "...........................KKKaacWdccccbbbbaaKKK........",
    "..........................KKKaadWdccbbbbbbaaKKK.........",
    "........................KKKKaadWdcnbbbbaaaaKKK..........",
    ".....................KKKKKKaadWdcnbaaaaaKKKKK...........",
    "...................KKKKKKaaadWdcncaaaKKKKKKK............",
    "..................KKKKaaaacdWdcncaaaKKKKK...............",
    ".................KKKaaabcddddcccabaKKK..................",
    "...............KKKKaabddddddcccbbaKKK...................",
    "..............KKKKaadddddddcccbbaKKK....................",
    ".............KKKaaadnnddddcccbbaKKK.....................",
    "............KKKaabdnnndddccccbaaKK......................",
    "...........KKKaabdnnndddccccbbaKKK......................",
    "..........KKKaabdnnndddcacccbaaKK.......................",
    "........KKKKaaddnnndddaacccbbaKKK.......................",
    ".......KKKKaadWWnnddaabaccbbaaKK........................",
    "......KKKaaadWWWndaabbacccbbaKKK........................",
    ".....KKKaabdWWWndabbbacccbbaKKK.........................",
    "....KKKaabdWWWddabbbbcccbbaKKK..........................",
    "...KKKaabdWWWddabbbbaccbbaKKK...........................",
    "...KKaabdWWWddabbbbaccbbaKKK............................",
    "..KKKabcnWWddabbdbaccbbaKKK.............................",
    "..KKaabnnnddaabdbaccbbaKKK..............................",
    ".KKKabdnnddaabdbbacbbaKKK...............................",
    ".KKabdddddaabdbbacbbaKKK................................",
    "KKKabddddaabdbbabbaaKKK.................................",
    "KKabddddaabdbaabbaaKKK..................................",
    "KKabbddaabdaacbbaaKKK...................................",
    "KKaabcddaaaacbbaaKKK....................................",
    "KKKabbcdcaccbbaaKKK.....................................",
    ".KKabbcccccbbaaKKK......................................",
    ".KKaabbbbbbbaaKKK.......................................",
    ".KKKaaabbbaaaKKK........................................",
    "..KKKKaaaaKKKKK.........................................",
    "...KKKKKKKKKKK..........................................",
    ".....KKKKKK............................................."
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
    const t = frame % 42;
    const brushOut = pulse(t, 2, 6, 8, 13) + pulse(t, 15, 19, 21, 26);
    const dx = Math.round(3 * brushOut);
    const flex = pulse(t, 2, 5, 7, 10) - pulse(t, 8, 11, 13, 16)
               + pulse(t, 15, 18, 20, 23) - pulse(t, 21, 24, 26, 29);
    bend(bristles, (i, y) => dx - Math.max(0, 14 - y) * flex * .15, -dx);
    paint(brush, dx, -dx);
    return canvas;
  };
})();
return toothbrush_16bit;
},
function(){
const toothpaste_16bit = (() => {
  // 歯磨き粉　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", X: "#24cab9", z: "#92ffdc",
    a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc",
    n: "#9afaff"
  };

  const tube = { x: -2, y: -2, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAKK",
    "KKACWWAWWWAWWWAWWWAWWWAWWWAWWWAWWWACCAKK",
    "KKACWWAWWWAWWWAWWWAWWWAWWWAWWWAWWWACCAKK",
    "KKACCCACCCACCCACCCACCCACCCACCCACCCACCAKK",
    "KKASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAKK",
    "KKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK",
    "KKKKAAACCCWWWWWWWWWWWWWWWWWWWWCCCAASKKKK",
    ".KKKAAACCCWWWWWWWWWWWWWWWWWWWWCCCASBKKK.",
    "..KKBAAACCAWWWWWWWWWWWWWWWWWWCCCAASBKK..",
    "..KKBAAACCAWWWWWWWWWWWWWWWWWWCCCAASBKK..",
    "..KKBAAACCCWWWWWWWWWWWWWWWWWWCCCAASBKK..",
    "..KKBAAAACCWWWWWWWWWWWWWWWWWWCCCAccBKK..",
    "..KKBAAAACCAWWWWWWWWWWWWWWWWWCCccccKKK..",
    "..KKBSAAACCAWWWWWWWWWWWWWWWWccddcccKK...",
    "..KKKBAAACCAWWWWWWWWWWWWWWccddddccBKK...",
    "...KKBAAAACAWWWWWWWWWWWWWcdddddcccBKK...",
    "...KKBAAAACCAWWWWWWWWWWWcddndddcccBKK...",
    "...KKBAAAACCAWWWWWWWWWWcddnddddcccBKK...",
    "...KKBAAAAACAWWWWWWWWWcddnndddcccSKKK...",
    "...KKBSAAAACWWWWWWWWWcddnnddddcccBKK....",
    "...KKBSAAAAAWWWWWWWWcddnnddddccccBKK....",
    "...KKBSAAAAWWWWWWWcdddnnddddccccBBKK....",
    "...KKKBAAAWWWWWWcdddnnnnddcccccBSBKK....",
    "....KKBcddddddddWWWnnnnddcccccBBSBKK....",
    "....KKBcdnnnnWWWnnnnndddcccccBBBSKKK....",
    "....KKBSddnnnnnnnnddddccccccXXBSBKK.....",
    "....KKBScdnnnnnnddddccccccXXXXASBKK.....",
    "....KKBScddnndddccccccccXXXXXCASBKK.....",
    "....KKBSCdddccccccccccXXXXXCCAASBKK.....",
    "....KKBBAccccccccccczzXXXBCCCAASBKK.....",
    "....KKKBABBBccccczzzXXXBWWCCCAASKKK.....",
    ".....KKBSBBBBBzzzXXXXXWWWWCCCASBKK......",
    ".....KKBSCCXzzXXXXXWWWWWWCCCAASBKK......",
    ".....KKBSACXXXXWWWWWWWWWWCCCAASBKK......",
    ".....KKBBSACCWWWWWWWWWWWWCCAASSBKK......",
    ".....KKBBSAACCWWWWWWWWWWCCCAASBKKK......",
    ".....KKKBSSACCCWWWWWWWWWCCAASSBKK.......",
    "......KKBBSSACCCCCCCCCCCCCASSBKKK.......",
    "......KKKBSSAACCCCCCCCCCCAASSBKK........",
    ".......KKBBSSAAAAAAAAAAAAASSBKKK........",
    ".......KKKBBSSSSSSSSSSSSSSSBKKK.........",
    "........KKKKBBSSSSSSSSSSSBBKKK..........",
    ".........KKKKKBBBBBBBBBBBKKKK...........",
    "...........KKKKKKKKKKKKKKKKK............",
    ".............KKKKKKKKKKKKK.............."
  ] };

  const cap = { x: 6, y: 38, rows: [
    "....KKKKKKKKKKKKKKK....",
    "...KbbbbbbbbbbbbbbbK...",
    "..KcddnnndddcccccccbK..",
    ".KbcddWWWdddcccccccbbK.",
    "KaccddWWWdddccccccccbaK",
    "KaccddnnndddccccccccbaK",
    "KabbbbbbbbbbbbbbbbbbbaK",
    "KabbbbbbbbbbbbbbbbbbbaK",
    "KaccCCCCCCddccccccccbaK",
    "KaccddnnndddccccccccbaK",
    "KabcddddddddcccccccbbaK",
    ".KaaaaaaaaaaaaaaaaaaaK.",
    ".KaaaaaaaaaaaaaaaaaaK..",
    "..KKaaaaaaaaaaaaaaaK...",
    "....KKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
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
    const t = frame % 54;
    const squeeze = pulse(t, 4, 14, 21, 37);
    tube.rows.forEach((row, i) => {
      const y = tube.y + i;
      const inset = Math.round(3.6 * squeeze * Math.max(0, 1 - Math.abs(y - 21) / 14));
      const width = row.length - 2 * inset;
      for (let j = 0; j < width; j++) {
        const u = Math.round(j * (row.length - 1) / (width - 1));
        dot(tube.x + j + inset, y, row[u]);
      }
    });
    paint(cap);
    return canvas;
  };
})();
return toothpaste_16bit;
},
function(){
const soap_16bit = (() => {
  // 石けん　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351b32", D: "#453049", C: "#ffede6", W: "#fffcfa",
    F: "#ffdee1", m: "#923855", r: "#cb627a", p: "#ef90a0",
    u: "#ffbdc8"
  };

  const bar = { x: -2, y: -2, rows: [
    "..............................KKKKKKKKK.................",
    "..........................KKKKKKKKKKKKKKKKKK............",
    "......................KKKKKKKKKmmmmmmmKKKKKKK...........",
    ".................KKKKKKKKKKmmmmmmmFFFFupmmmKKKK.........",
    ".............KKKKKKKKKKmmmmmmFFFFFFFFFFFFFumKKKK........",
    "..........KKKKKKKKmmmmmuuFFFFFFuuuuuuFFFFFFFurKKK.......",
    ".........KKKKKmmmuuuFFFFFWWWWuuuuuuuuuuuuuFFFurKKKK.....",
    ".......KKKKmmpuFFFFFFWWWWWWWWuuuuuuuuuuuuuuFFFurKKKK....",
    "......KKKKmpFFFFFWWWWWWWWWuuuuuuuuuuuuuuuuuuFFFurmKKK...",
    ".....KKKmmFFFFWWWWWWWWuuuuuuuuuuuuuuuuuuuuuuuuFFurmKKK..",
    "...KKKKmuFFuWWWWWWuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFurmKK..",
    "..KKKKuuFFWWWWWuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFurKKK.",
    ".KKKuuFFFWWWWuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFuurKK.",
    ".KKmuFFuuWWuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFuurKKK",
    ".KKmuFuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFuurmKK",
    ".KKmuuFFuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFuurmKK",
    ".KKmuuFFuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFFuprmKK",
    ".KKmuFFFuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFFFuuprmKK",
    ".KKmuFFFuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFFFuuuprmKK",
    ".KKmuuFFuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFFFuuuuuprmKK",
    "KKKmuuFFuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFFFFuuuuupprmKK",
    "KKmmuuuFuuuuuuuuuuuuuuuuuuuuuuuuuuuuFFFFFFFuuuuuuppprmKK",
    "KKmmuuuuFFuuuuuuuuuuuuuuuuuuuuuuFFFFFFFuuuuuuuuupppprmKK",
    "KKmmuuuuuFFFuuuuuuuuuuuuuuuuFFFFFFFuuuuuuuuuuuppppprrmKK",
    "KKmmpuuuuuuFFFuuuuuuuuuuFFFFFFFuuuuuuuuuuuuuupppppprrmKK",
    "KKmmppuuuuuuFFFFFFFFFFFFFFFuuuuuuuuuuuuuuuuppppppprrrmKK",
    "KKmmpppuuuuuuuFFFFFFFFFuuuuuuuuuuuuuuuuppppppppppprrmKKK",
    "KKmmppppuuFFuuuuuuuuuuuuuuuuuuuuuuuppppppppppppppprrmKK.",
    "KKmmpppppuFFFFuuuuuuuuuuuuuuuuuppppppppppppppppprrrmKKK.",
    "KKmmrppppppFFFFFuuuuuuuuFFuppppppppppppppppppprrrrrmKK..",
    "KKKmrrpupppppFFFFFuuFFFFpppppppppppppppppppprrrrrrmKKK..",
    ".KKmmrrpuppppppFFFFFpppppppppppppppppppppprrrrrrmmKKK...",
    ".KKmmmrrpuupppppppppppppppppppppppppppprrrrrrrmmKKKK....",
    ".KKKmmmrrppuppppppppppppppppppppppprrrrrrrrmmmKKKKK.....",
    "..KKKmmmrrpppppppppppppppppppppprrrrrrrmmmmKKKKKK.......",
    "...KKKKmmrrrpppppppppppppppprrrrrrrmmmmKKKKKKKK.........",
    "....KKKKmmmrrrpppppppppprrrrrrrmmmmKKKKKKKKK............",
    "......KKKmmmrrrrrrrrrrrrrrrmmmmKKKKKKKKK................",
    ".......KKKKmmmrrrrrrrrrmmmmKKKKKKKKK....................",
    "........KKKKKmmmmmmmmmmKKKKKKKKK........................",
    "..........KKKKKKKKKKKKKKKKKK............................",
    "............KKKKKKKKKKKK................................"
  ] };

  const inset = { x: 13, y: 7, rows: [
    ".............rrrrrrrrrr...",
    "..........rrrrpppppppppr..",
    "......rrrrrpppppuuuuupppr.",
    "....rrrrppppuuuuuuuuuuuupr",
    "...rrrpppuuuuuuuuuuuuuuuup",
    "..rrpppuuuuuuuuuuuuuuuuuFF",
    ".rpppuuuuuuuuuuuuuuuuuuFFF",
    "rppuuuuuuuuuuuuuuuuuuFFFF.",
    "rpuuuuuuuuuuuuuuuuuuFFFF..",
    "rppuuuuuuuuuuuuuupWWFF....",
    ".rpppuuuuuuuupWWWWWWW.....",
    "...rFFFFFFFFWWWWWWW.......",
    "....FFFFFFFFWWW..........."
  ] };

  const gloss = { x: 4, y: 2, rows: [
    "............................FFFF..............",
    ".......................FFFFFFFFF..............",
    "..................FFFFFFFFFFF.................",
    ".............FFFFFFFFFFF......................",
    "..........WWWFFFFFF...........................",
    "........WWWWWF................................",
    "......WWWWW...................................",
    "....WWWWW.....................................",
    "....WWW.......................................",
    "..............................................",
    "..............................................",
    "..............................................",
    "..............................................",
    "..............................................",
    "..............................................",
    "uu............................................",
    "uuu...........................................",
    ".uu...........................................",
    ".uuu..........................................",
    "..uu................................uuu.....pp",
    "..uu............................uuuuuuu...pppp",
    "............................uuuuuuuuu....pppp.",
    "........................uuuuuuuuu.......ppp...",
    ".....uuu............uuuuuuuuu.........pppp....",
    ".....uuuuuu....FFFuuuuuuu............pppp.....",
    ".......uuuuFFFFFFFuuu................pp.......",
    "..........uFFFFF.............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    paint(bar);
    paint(inset);
    paint(gloss);
    if (t < 34) reflect(gloss, t * 2);
    const glint = Math.round(2 * pulse(t, 25, 30, 31, 38));
    if (glint) shine(36, 13, glint);
    return canvas;
  };
})();
return soap_16bit;
},
function(){
const shampoo_16bit = (() => {
  // シャンプー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", Q: "#123b53", Z: "#027681",
    X: "#15c6ba", z: "#87f6de"
  };

  const pump = { x: 8, y: -1, rows: [
    "....KKKKKKKKKKKKKKKKKKKKK............",
    "..KKBBBBBBBBBBBBBBBBBBBBBKKKK........",
    ".KACWWWWWWWWWWWWWWWWWWCCABBBBKKK.....",
    ".KACWWWWWWWWWWWWWWWWWWCCWWWCABBBK....",
    ".KACCCCCCCCCCCCCCCCCCCCCCCCWWWCABKK..",
    "KBBCCCCCCCCCCCCCCCCCCAAAACCCCCCCAABK.",
    "KBBCCCCCCCCCCCCCCCAAABBBBBAAAACCCAABK",
    ".KBAAAAAAAAAAAAAAAABBKKKKBBBBBAAAAABK",
    "..KBBBBBBBBBBBBBBBBKK....KKKKBBAAABBK",
    "...KKKKKSCWWCCSKKKK..........KBAAABK.",
    ".......KSCWWCCSK.............KBBBBBK.",
    ".......KSCWWCCSK..............KKKKK..",
    ".......KSCWWCCSK.....................",
    ".......KSCWWCCSK.....................",
    ".......KSCWWCCSK.....................",
    ".......KSCWWCCSK.....................",
    ".......KSCWWCCSK.....................",
    ".......KSCWWCCSK.....................",
    "........KKKKKKK......................"
  ] };

  const bottle = { x: -2, y: 10, rows: [
    "..............KKKKKKKKKKKKKKK..............",
    ".............KKKKKKKKKKKKKKKKK.............",
    "............KKKZZZZZZZZZZZZZKKK............",
    "...........KKKZzzzzzzzzzzzzzZKKK...........",
    "..........KKKZXXzzzzXXXXXXXXXZKKK..........",
    "..........KKQXXXzzzzXXXXXXXXXZQKK..........",
    "..........KKQQQQQQQQQQQQQQQQQQQKK..........",
    ".........KKKQQQQQQQQQQQQQQQQQQQKKK.........",
    "........KKKQZZZZZZZZZZZZZZZZZZQQKKK........",
    "......KKKKQQQQQQQQQQQQQQQQQQQQQQKKKK.......",
    ".....KKKKQZXXXXXXXXXXXXXXXXXXXXZQQKKKK.....",
    "....KKKQQZXXXXzzzzzzzzzzzzzzXXXXZQQKKKK....",
    "...KKKQZXXXzzzzzzWWWWzzzzzzzzzZXXZZQQKKK...",
    "...KKQZXXzzzzzWWWWWWWXXXXXXXzzzzXXZZQQKK...",
    "..KKKQZXXzzzWWWWWWXXXXXXXXXzXXZZXXXZZQKKK..",
    "..KKQZXXzzzWWWWXXXXXXXXXXXXXXXZZZXXXZZQKK..",
    ".KKKQZXXzzWWWWWXXXXXXXXXXXXXXXZZZZXXZZQKKK.",
    ".KKQZXXzzzWWWWXXXXXXXXXXXXXXXXZZZZXXZZZQKK.",
    "KKKQZXXzzWWWWXXXXXXXXXXXXXXXXXZZZZZXZZZQKKK",
    "KKQZXXzzWWWWWXXXXXXXXXXXXXXXXXZZZZZXXZZZQKK",
    "KKQZXXzzWWWWXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZXXzzWWWXXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZXXzWWzXXXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZXXzWWzXXXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZXXzWWzXXXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZXXXWWzXXXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZXXXWWzXXXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZZXXzzXXXXXXXXXXXXXXXXXXXXXXZZZZXXZZZQKK",
    "KKQZZXXzzXXXXXXXXXXXXXXXXXXXXXZZZZZXXZZZQKK",
    "KKQZZXXzzXXXXXXXXXXXXXXXXXXXXZZZZZZXZZZZQKK",
    "KKQZZXXXzXXXXXXXXXXXXXXXXXXXZZZZZZZzXXZZQKK",
    "KKQZZXXXXzzXXXXXXXXXXXXXXXXXZZZZZZZzXXQZQKK",
    "KKQZZXXXzzzXXXXXXXXXXXXXXXXZZZZZZZzXXQZZQKK",
    "KKQZZXXXzzzXXXXXXXXXXXXXXXZZZZZZZZXXXQZZQKK",
    "KKQQZZXXXzzzXXXXXXXXXXXXZZZZZZZZZXXXQZZZQKK",
    "KKQQZZZXXXzzzXXXXXXXXZZZZZZZZZZZZXXZQZZQQKK",
    "KKKQZZZZXXXzzzXXXXXZZZZZZZZZZZZZXXZQZZQQKKK",
    ".KKQQZZZZXXXzzzzzzzzzzzZZZZZZZZXXZZZZZQQKK.",
    ".KKKQZZZZZXXXXZZZZZZZZZZZZZZZXXXZZZZZQQKKK.",
    "..KKQQZZZZZXXXXXXXXXXXXXXXXXXXXZZZZZQQKKK..",
    "..KKKQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQKK...",
    "...KKKKQQQZZZZZZZZZZZZZQQQQQQQQQQQQQQKKK...",
    "....KKKKKQQQQQQQQQQQQQQQQQQQQQQQQQQKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 8, 1, 1);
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
    const press = pulse(t, 5, 10, 14, 26);
    paint(pump, 0, Math.round(5 * press));
    paint(bottle);
    return canvas;
  };
})();
return shampoo_16bit;
},
function(){
const toiletpaper_16bit = (() => {
  // トイレットペーパー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#536182", S: "#7686ac", A: "#a1b4d4",
    C: "#deefff", W: "#fffef9", j: "#3e2224", H: "#663727",
    J: "#995224", O: "#c8793b", T: "#ea9647"
  };

  const roll = { x: -2, y: -2, rows: [
    ".................KKKKKKKKK.................",
    "...........KKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKWWWWWWWKKKKKKKKK.........",
    "......KKKKKKAWWWWWWWWWWWWWWWWWAKKKKKK......",
    ".....KKKKKWWWWWWWCCCCCCCCCWWWWWWWKKKKK.....",
    "....KKKAWWWWWCCCCWWWWWWWWWCCCCWWWWWAKKK....",
    "...KKKAWWWCCCWWWWWWWWWWWWWWWWWCCCWWWAKKK...",
    "..KKKAWWWCWWWWWWWWWHHHHHWWWWWWWWWCWWWAKKK..",
    ".KKKAWWWCWWWWWWWHHHjjjjjHHHWWWWWWWCWWWAKKK.",
    ".KKACWWCWWWWWWHHHjjjjjjjjjHHHWWWWWWCWWCAKK.",
    "KKKAWWCWWWWWWHHHjjjjjjjjjjjHHHWWWWWWCWWAKKK",
    "KKACWWCWWWWWSHHjjjjjjjjjjjjjHHSWWWWWCWWCAKK",
    "KKACWWCWWWWWSHJJjjOOOOOOOjjJJHSWWWWWCWWCAKK",
    "KKACCWWCWWWWSSHJOTTTOOOOOOOJHSSWWWWCWWCCAKK",
    "KKBACWWWCWWWWSSSJJOOOOOOOJJSSSWWWWCWWWCABKK",
    "KKBACCWWWCWWWWSSSSSJJJJJSSSSSWWWWCWWWCCAKKK",
    "KKBBACCWWWCCCWWWSSSSSSSSSSSWWWCCCWWWCCABKK.",
    "KKBSBACCWWWWWCCCCWWWWWWWWWCCCCWWWWWCCABSKK.",
    "KKBSBBACCCWWWWWWWCCWWWWWWWWWWWWWWCCCABBSKK.",
    "KKBSCBBACCCCCWWWWWWWWWWWWWWWWWCCCCCABBSSKK.",
    "KKBSCCBBBBCCCCCCCCWWWWWWWCCCCCCCCBBBBASSKK.",
    "KKBSCCWWBBBBACCCCCCCCCCCCCCCCCABBBBAAASSKK.",
    "KKBSCCWWCCBBBBBBBBCCCCCCCBBBBBBBBAAAAASSKK.",
    "KKBSCCWWCCWWWBBBBBBBBBBBBBBBBBAAAAAAAASSKKK",
    "KKBSCCWWCCWWWWWWWWBBBBBBBCCCCCAAAAAAAASSBKK",
    "KKBSCCWWCCWWWWWWWWWWWWCCCCCCCCAAAAAAAASSBKK",
    "KKBSCCWWCCWWWWWWWWWWWWCCCCCCCCAAAAAAAASSBKK",
    "KKBSCCWWCCWWWWWWWWWWWWCCCCCCCCAAAAAAAASSBKK",
    "KKBSCCWWCCWWWWWWWWWWWWCCCCCCCCAAAAAAAASSBKK",
    "KKBSCCWWCCWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSCCWWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSCCWWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSCCWWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSCCAWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSCCAWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSCCAWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSACAWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSACAWWWWWWWWWWWWWWWCCCCCCCAAAAAAAAASSBKK",
    "KKBSSACWWWWWWWWWWWWWWWCCCCCCCAAAAAAAASSBKKK",
    "KKBBSACCWWWWWWWWWWWWWWCCCCCCCAAAAAAASSSBKK.",
    "KKKBBSACCWWWWWWWWWWWWWCCCCCCCAAAAAASSSBKKK.",
    ".KKKBSAAACCWWWWWWWWWWWCCCCCCAAAAAASSSBKKK..",
    "..KKBBSAAAACCWWWWWWWWWCCCCAAAAAAASSSSBKK...",
    "..KKKBBSSAAAACCCCCWWWWCCAAAAAAASSSSSBKKK...",
    "...KKKBBSSSAAAAAACCCCCAAAAAASSSSSSBBKKK....",
    "....KKKBBBSSSAAAAAAAAAAASSSSSSSBBBKKKK.....",
    ".....KKKKBBBSSSSSSSSSSSSSSSSSBBBKKKKK......",
    "......KKKKKBBBBBBBBSSSSSSSBBBKKKKKK........",
    "........KKKKKKKKKBBBBBBBBKKKKKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKKKK................."
  ] };

  const sheet = { x: 20, y: 10, rows: [
    "..................K............",
    ".................KBK...........",
    ".................KBK...........",
    "................KBBK...........",
    "...............KKCBK...........",
    "..............KCWCBK...........",
    "............KKCWWCBK...........",
    "..........KKBWWWWCBBK..........",
    "........KKBCWWWWWCBBK..........",
    "....KKKKBCWWWWWWWCABK..........",
    ".KKKBBBCWWWWWWWWWCABK..........",
    "KBBBCWWWWWWWWWWWWCABK..........",
    "KBCWWWWWWWWWWWWWWCABK..........",
    "KBCWWWWWWWWWWWWWWCABK..........",
    "KBCWWWWWWWWWWWWCCCCBK..........",
    "KBCWWWWWWWWWWWWWWCCBK..........",
    "KBCCWWWWWWWCCCWWWCCBK..........",
    "KBBCWWWWWWWWWWWWWCCBK..........",
    "KBBCWWWCCCWWWWWWWCCBBK.........",
    ".KBCCCWWWWWWWWWWWCCABK.........",
    ".KBCWWWWWWWWWWWWWCCABK.........",
    ".KBCWWWWWWWWWWWWWCCABK.........",
    ".KBCWWWWWWWWWWWWWCCABK.........",
    ".KBCWWWWWWWWWWWWWCCABK.........",
    ".KBCCWWWWWWWWWWWWCCAABK........",
    ".KBACWWWWWWWWWWWWWCCABK........",
    ".KBBCWWWWWWWWWWWWWCCAABK.......",
    ".KBBCWWWWWWWWWWWWWWCCABK.......",
    ".KBBCWWWWWWWWWWWWWWCCAABK......",
    ".KBBCCWWWWWWWWWWWWWWCCABKK.....",
    "..KBACWWWWWWWWWWWWCWCCCAABKK...",
    "..KBBCCWWWWWWWWWWWWCCWCCCAABKK.",
    "..KBBACWWWWWWWWWWWWWWCWWCCCABBK",
    "..KBBBCCWWWWWWWWWWWWWWCCCAABBK.",
    "...KBBACWWWWWWWWWWWCCCCAAABBK..",
    "....KBBCWWWWWWWWWCCCCAAABBKK...",
    ".....KBACWWWWWCCCCAAAABBBK.....",
    ".....KBBAAAWWCCCAAAABBBKK......",
    "......KBBBAAAAAAAABBBKK........",
    ".......KBBBBBAAABBBKK..........",
    "........KKKKBBBBBKK............",
    "............KKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 60;
    paint(roll);
    const wave = pulse(t, 4, 16, 18, 33) + .48 * pulse(t, 33, 40, 42, 52);
    sheet.rows.forEach((row, j) => {
      const y = sheet.y + j;
      const tail = Math.max(0, y - 26) / 24;
      const x = sheet.x + Math.round(wave * 5 * tail * tail);
      const lift = Math.round(wave * 6 * tail * tail);
      for (let i = 0; i < row.length; i++) dot(x + i, y - lift, row[i]);
    });
    return canvas;
  };
})();
return toiletpaper_16bit;
}
]);
