window.pixelBatch("151-16bit",[
function(){
const beekeeper_16bit = (() => {
  // 養蜂家　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    w: "#dec0a1"
  };

  const keeper = { x: -2, y: -1, rows: [
    ".............KKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKKKKK.............",
    "...........KKKOGGGGGGGGGGGGGGOOKKK............",
    "..........KKKOGGGGGGGGGGGGGGGGOOKKK...........",
    ".........KKKOGGGGGGGYYYYYYGGGGGOOKKK..........",
    ".......KKKKOGGYYYYYYYYYYYYGGGGGGOOKKK.........",
    "......KKKKFGGGYYYYYYYGGGGGGGGGGGGOCKKK........",
    "...KKKKKFFGGGGGGGGGGGGGGGGGGGGGGGGOCKKKKKK....",
    "..KKKKKKFGGGGGGGGGGGGGGGGGGGGGGGGGGOCKKKKKK...",
    ".KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK..",
    "KKKOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOKKK.",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHKK.",
    "KKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKK.",
    "KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK.",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "..KKKFFFFFDBBBBBBBSSBBSSSSSSSBSSBBBDDCCCKKK...",
    "..KKAFFFFDBBBBBBBSSSBBwwwwwwwwBSwBBBDDCCAKK...",
    "..KKAFFFKBBBBBBBSSSBwwBwwwwwwwSwwwBBBDKCAKK...",
    "..KKAFFFKBBBBBBSSSwBwwwBwwwwwSwBwwwBBDKCAKK...",
    "..KKACFFKBBBBBSSSwBwwKKBwwwwwSwwBKwwBDKCAKK...",
    "..KKACFFKBBBBSBSwBwwKWWKBwwwSwwKWBKwwDKCAKK...",
    "..KKKCCFKBBBBSSBBwwwKWWKwBwSwwwKWBKwwDBCKKK...",
    "...KKACCKBBBBSSBBwwwKDDKwBSwwwwKDDBwwBKAKK....",
    "...KKACCKDBBBBSBBwwwwKKwwSBwwwwwKKwBBDKAKK....",
    "...KKKACCKDBBBBSSBwwwwwwSwwBwwwwwwwDBKAKKK....",
    "....KKACCCKDBBBBSSBwwwwwSwHHBwwwwwDBBCAKK.....",
    "....KKKACCCKDBBBBSSBwwwSwwwwBwwwwDBKCBKKK.....",
    ".....KKAACCCKDBBBBSBSSSSSSSSSBSSDBKCAAKKKKK...",
    ".....KKKAACCCKDBDDDDBDDDDDDDDDDDDKCAAKKKKKKK..",
    "......KKKAACCCKKKKKKKKKKKKKKKKKKKCAAAAAAAAKKK.",
    ".....KKKKAAAACCCCCCCCCCCCCCCCCCCAAAWWWWWWWAKKK",
    "....KKKCCCCCAAACCCCCCCCCCCCCCCAAACCCCCCCCCASKK",
    "...KKKCFFFFFCAAAAAACCCCCCCAAAAAACCCCCCCCCCASKK",
    "..KKKCWWWWWWCCCCAAAAAAAAAAAAACCSCCCCCCCCCCASKK",
    ".KKKCWWWWWWWWCCCCCCCAAAAACCCCCCSCCCCCCCCCCASKK",
    ".KKAWWWWWWWWWWCACCCCCCAACCCCCCCSCCCCCCCCCCASKK",
    ".KKAWWWWWWWWWWCACCCCCCAACCCCCCCSCCCCCCCCCCASKK",
    ".KKAWWWWWWWWWWCACCCCCCAACCCCCCCSACCCCCCCCAASKK",
    ".KKAWWWWWWWWWWCACCCCCCAACCCCCCCCSAAAAAAAAASKKK",
    ".KKACWWWWWWWWCCACCCCCCAACCCCCCCCCSSSSSSSSSKKK.",
    ".KKKACWWWWWWCCACCCCCCCAACCCCCCCCCCCCASKKKKKK..",
    "..KKKACWWSSSSSSCCCCCCCAACCCCCCCCCCCCASKKKKK...",
    "...KKKACCSSSSSSCCCCCCCAACCCCCCCCCCCAASKK......",
    "....KKKAASSSSSSCCCCCGGGGGGCCCCCCCCAASKKK......",
    ".....KKKKSACHHHHHHHHGGGGGGHHHHHHHHASKKK.......",
    "......KKKKSAHHHHHHHHGGGGGGHHHHHHHHSKKK........",
    "........KKKSACCCCCCCGGGGGGCCCCCAASJJKKK.......",
    "........KKHTSAAAAAAAAAAAAAAAAAAASTTJHKK.......",
    "........KKHTTSSSSSSSSSSSSSSSSSSSTTTJHKK.......",
    "........KKHTTTTTTTTJHKKKKKHTTTTTTTTJHKK.......",
    "........KKHTTTTTTTTJHKKKKKHTTTTTTTTJHKK.......",
    "........KKHTTTTTTTTJHKK.KKHTTTTTTTTJHKK.......",
    "........KKHJTTTTTTJJHKK.KKHJTTTTTTJJHKK.......",
    "........KKKHJJJJJJJHKKK.KKKHJJJJJJJHKKK.......",
    ".........KKKHHHHHHHKKK...KKKHHHHHHHKKK........",
    "..........KKKKKKKKKKK.....KKKKKKKKKKK.........",
    "...........KKKKKKKKK.......KKKKKKKKK.........."
  ] };

  const comb = { x: 9, y: 29, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK..",
    "....KHYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHK.",
    "....KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KKKOOOJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHjK...",
    ".KGGGGGGGOOOOGGGGOOYYYYOOGGGGOOYYYYOOOOGGGK...",
    ".KGGGGGGGOOOGGGGGGYYYYYYGGGGGGYYYYYYOOGGGGGK..",
    "KGGGGGGGGGOOGGGGGGYYYYYYGGGGGGYYYYYYOGGGGGGGK.",
    "KGGGGGGGGGOHGGGGGGYYYYYYGGGGGGYYYYYYHGGGGGGGHK",
    "KGGGGGGGGGOHOGGGGOOYYYYOOGGGGOOYYYYOHGGGGGGGHK",
    "KHGGGGGGGOOHOOOOYYYYOOGGGGOOYYYYOOGGHHGGGGGHHK",
    ".KGGGGGGGOHOOOOYYYYYYGGGGGGYYYYYYGGGGHHGGGHHK.",
    ".KHHHOOOHHHOOOOYYYYYYGGGGGGYYYYYYGGGGGHHHHHK..",
    "..KHHHHHHHOOOOOYYYYYYGGGGGGYYYYYYGGGGGOHHHK...",
    "...KKHHHJJOOOOOOYYYYOOGGGGOOYYYYOOGGGOOJHjK...",
    ".....KKjJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHjK...",
    "......KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK...",
    "......KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjK...",
    ".......KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const bee = { x: 41, y: 11, rows: [
    "...KKK..K...",
    "..KCCCKKWK..",
    ".KCCCCCWWWK.",
    "KCCCCCWWWWWK",
    ".KCCGGGWWWK.",
    ".KGKKGGKKK..",
    "KGGKKGGKKGK.",
    ".KGKKGGKKK..",
    "..KKGGGKK...",
    "....KKK....."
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
    const t = frame % 56;
    const lift = Math.round(6 * Math.max(0, Math.sin(t * Math.PI / 28)));
    paint(keeper);
    paint(comb, 0, -lift);
    const angle = t * Math.PI / 28;
    paint(bee, Math.round(4 * Math.cos(angle)), Math.round(7 * Math.sin(angle * 2)));
    return canvas;
  };
})();
return beekeeper_16bit;
},
function(){
const kraken_16bit = (() => {
  // 小さなクラーケン　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", Q: "#0b5263",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const arms = { x: -1, y: 18, rows: [
    "...............................................KKKKK.....",
    ".............................................KKKKKKKKK...",
    ".....KKKKK..................................KKKKhhhKKKK..",
    "...KKKKKKKKK...............................KKKfhhhfhfKKK.",
    "..KKKKhhhKKKK..............................KKfhhhfffhfKK.",
    ".KKKfhfhhhfKKK........KKKKKKKKKKKKKKKKKKKKKKKhhhfffffhKKK",
    ".KKfhfffhhhfKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKfhhhhfffhhfKK",
    "KKKhfffffhhhKKKKKKKKKKKgggggggggggggggggggggfhhhhhfhhhfKK",
    "KKfhhfffhhhhfKggggggggggggggggggggggggggggggffhhhhhhhffKK",
    "KKfhhhfhhhhhfggggggggggggggggggggggggggggggggffhhuhhffKKK",
    "KKffhhhhhhhffggggggggggggggggggggggggggggggggfffhhhfffKK.",
    "KKKffhhuhhffgggggggggggggggffffffffffffffffffffffffffKKK.",
    ".KKfffhhhfffgggggfffffgggggffffffffffffffffffffffffffKK..",
    ".KKKffffffffhhhfffffgggggggfffffgggggggghhhfffffhKKKKKK..",
    "..KKKKfffffhfhhhfffgggggggggfgffffgggggfhhhhfffhhfKKKK...",
    "...KKKKKKfhfffhhhfggghhhggggfggfffffgggfhhhhhfhhhfKK.....",
    ".....KKKKhfffffhhhgfhfhhhfgggffhhhffffgffhhhhhhhffKK.....",
    "......KKfhhfffhhhhfhfffhhhfggfhhhfffffffffhhuhhffKKK.....",
    "......KKfhhhfhhhhhhfffffhhhggfhhhhfffhfffffhhhfffKK......",
    "......KKffhhhhhhhfhhfffhhhhfgfhhhhhfhhhfffffffffKKK......",
    "......KKKffhhuhhffhhhfhhhhhfgffhhhhhhhffKKffffffKK.......",
    ".......KKfffhhhffffhhhhhhhffffffhhuhhffKKKKKKKKKKK.......",
    ".......KKKffffffffffhhuhhffgfffffhhhfffKKKKKKKKKK........",
    "........KKKKfffffffffhhhfffgffKfffffffKKK................",
    ".........KKKKKKKKKKfffffffffffKKffffffKK.................",
    "...........KKKKKKKKKKfffffffffKKKKKKKKKK.................",
    "..................KKKKKKKKKKKKKKKKKKKKK..................",
    "....................KKKKKKKKKKK.........................."
  ] };

  const head = { x: 9, y: -2, rows: [
    "...............KKKKKKKKK................",
    "............KKKKKKKKKKKKKKK.............",
    ".........KKKKKKKgggggggKKKKKK...........",
    ".......KKKKKKhhhhhhhhhggggKKKKK.........",
    "......KKKKhhhhhhhhhhhhhhhgggKKKK........",
    ".....KKKhhhhhiiiiihhhhhhhhhgggKKK.......",
    "....KKKhhhiiiiiiiiiiiihhhhhhgggKKK......",
    "...KKKhhhiiiiiWWiiiiiihhhhhhhgggKKK.....",
    "...KKhhhiiiiiWWWiiiiiiihhhhhhhgggKKK....",
    "..KKKhhiiiiWWWWiiiiiiiiihhhhhhggggKK....",
    "..KKhhhiiiWWWWiiiiiiiiiihhhhhhhgggKKK...",
    ".KKKhhhiiiWWiiiiiiiiiiiihhhhhhhggggKKK..",
    ".KKhhhhiiiiiiiiiiiiiiiiihhhhhhhhgggfKK..",
    ".KKhhhhiiiiiiiiiiiiiiiiihhhhhhhhggggKK..",
    ".KKhhhhhiiiiiiiiihhhhhhhhhhhhhhhggggKK..",
    "KKKhhhhhhiiiihhhhhhhhhhhhhhhhhhhggggKKK.",
    "KKfhhhhhhhihhhhhhhhhhhhhhhhhhhhhggggfKK.",
    "KKfhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggggfKK.",
    "KKfhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgggfKK.",
    "KKfghhhhhhhhhhhKKKKhhhhhhhhhhhKKKhggfKK.",
    "KKfghghhhhhhhhKKKWWKhhhhhhhhhKKWWKhgfKK.",
    "KKKggghhhhhhhhKKKWWKhhhhhhhhhKKWWKhgKKK.",
    ".KKfghhhhhhhhhKKKKKKhhhhhhhhhKKKKKhhgKK.",
    ".KKfghhhhhhhhhKKKKKKhhhhhhhhhKQQQKhhgKKK",
    ".KKgghhhhhhhhhKQQQQKhhDDDhhhhhKKKhhhggKK",
    ".KKggghhhhhhhhhKKKKhhDDDDDhhhhhhhhhgggKK",
    ".KKggghhhhhhhhhhhhhhDDDrDDDhhppppphgggKK",
    ".KKKggghhhppppphhhhhDDrrrDDhhpppppgggKKK",
    "..KKgggghhppppphhhhhDrrrrrDhhhhhhggggKK.",
    "..KKKgggghhhhhhhhhhhhDrrrDhhhhhhggggKKK.",
    "...KKgggggghhhhhhhhhhhDrDhhhhhggggggKK..",
    "...KKKKgggggghhhhhhhhhhhhhhhggggggKKKK..",
    "....KKKKggggggggghhhhhhhgggggggggKKKK...",
    "......KKKKgggggggggggggggggggggKKKK.....",
    ".......KKKKKgggggggggggggggggKKKKK......",
    ".........KKKKKKKKgggggggKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKKKK..........",
    "................KKKKKKKKK..............."
  ] };

  const left = { x: -2, y: 26, rows: [
    "......................KKKK.",
    "..................KKKKKKKKK",
    "...............KKKKKKKKffKK",
    "..............KKKKKffffgfKK",
    ".............KKKfffffgggfKK",
    "....KKK......KKffffgggggfKK",
    "..KKKKKK....KKKffggghhhffKK",
    ".KKKKfKK....KKfffgghhhhffKK",
    "KKKfffKKK..KKKffggghhhhfKKK",
    "KKfffffKK..KKfffgghhhhgfKK.",
    "KKfffffKK.KKKffgghhhhhgfKK.",
    "KKfffffKKKKKfffghhphhgffKK.",
    "KKffffffKKKKffgghpppggffKK.",
    "KKfgffffffffffghpppppgfKKK.",
    "KKffgffffffffghhhpppgfKKK..",
    "KKffggfpffffguhhhhpgfKKK...",
    "KKfffgpppggguuuhhggfKKK....",
    "KKKffpppppguuuuugffKKK.....",
    ".KKKffpppggguuugffKKK......",
    "..KKKKfpffgggugffKKK.......",
    "...KKKKfffffffffKKK........",
    ".....KKKKKKKKKKKKK.........",
    "......KKKKKKKKKKK.........."
  ] };

  const right = { x: 30, y: 27, rows: [
    ".KKKKK.....................",
    "KKKKKKKKKKKK...............",
    "KKfffKKKKKKKKKK.....KKK....",
    "KKfggffffffKKKKK...KKKKKK..",
    "KKfgghhhgfffffKKK..KKfKKKK.",
    "KKKfghhhhhggfffKK.KKKfffKKK",
    ".KKfghhhhhhggffKKKKKfffgfKK",
    ".KKfgghhhhhhhgffKKKKffggfKK",
    ".KKfgggghhhhhhfffKKfffggfKK",
    ".KKKfgggghhhhhhhffKffgggfKK",
    "..KKfggggguhhhhhhffffpggfKK",
    "..KKfgggguuuhhhhhfffpppgfKK",
    "..KKKfgguuuuughhhffpppppfKK",
    "...KKKffguuugggpggfgpppffKK",
    "....KKKffgugggpppggggpffKKK",
    ".....KKKKfgggpppppgggffKKK.",
    "......KKKKffggpppggffffKK..",
    "........KKKffffpggffffKKK..",
    ".........KKKKKKKfffffKKK...",
    "..........KKKKKKKKKKKKK....",
    "...............KKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const phase = t * Math.PI / 20;
    paint(arms);
    paint(head, 0, Math.round(Math.sin(phase * 2)));
    tilt(left, 20, 31, 0.63 * Math.max(0, Math.sin(phase)));
    tilt(right, 34, 31, 0.63 * Math.min(0, Math.sin(phase)));
    return canvas;
  };
})();
return kraken_16bit;
},
function(){
const seal_16bit = (() => {
  // ボール遊びのアザラシ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", Y: "#fff28a"
  };

  const seal = { x: -1, y: 15, rows: [
    "............................KKKKKKKKK.......KKKKKKK...",
    ".........................KKKKKKKKKKKKKKK...KKKKKKKKK..",
    ".......................KKKKKKAAAAAAAKKKKKKKKKBBBBBKKK.",
    ".....................KKKKKCCCCCCCCCCCAAKKKKKBBBBBBBKKK",
    "....................KKKKCCWWWWWCCCCCCCCWWWWKBBBBBBBKKK",
    "...................KKKAWWWWWWWWWWWCCWWWWWWWKBBBBBBBKKK",
    "..................KKKAWWWWWWWWWWWWWWWWWWWWWKKBBBBBKKKK",
    "..................KKSCWWWWWWWWWWWWWWWWWWWWWWKKKKKKKKKK",
    ".................KKKCWWWWWWWWWWWWKKKWWWWWWWWWWKDKWWKK.",
    ".................KKACCWWWWWWWWWWKKWWKWWWWWWWWWDWWWWKKK",
    "................KKKCCCWWWWWWWWWWKKWWKWWWWWWWWWDWWWWWKK",
    "................KKSCCCCWWWWWWWWWKKKKKWWWWWWWWDWWWWWWKK",
    "................KKSCCCCCCCWWWWWWKBBBBBBBBWWDDWWWWWWWKK",
    "................KKSACCCCCCCCCCCCWKKKWWWWDDDWWWWWWWWKKK",
    "................KKSACCCCCCCCCCCCWWWWWWWWBBWWWWWWWWWKK.",
    "...............KKKSAACCCCCCPPPPPPWWWWWBBWWWWWWWWWWKKK.",
    "..............KKKKCSAACCCCCPPPPPPCWWBBWWWWWWWWWWWKKK..",
    ".............KKKCCCSSAACCCCCCCCCCCCCWWWWWWWWWWWKKKK...",
    ".............KKCCCWSSAAACCCCCCCCCCCCCCCWWWWWSKKKKK....",
    "............KKKCCWSSSSAAAACCCCCCCCCCCAAAAAASSKKK......",
    "............KKCCCSSSSSSSAAAAAAAAAAAAAAAAASSSKKK.......",
    "............KKCCCWSSSSSSSSAAAAAAAAAAAAASSSWKKK........",
    "...........KKKCCCCWSWWSBSSSSSAAAAAAASSSSSWWKKK........",
    "...........KKSCCCCCWWAABWWSSSSSSSSSSSSSWWWWSKK........",
    "...........KKSCCCCCCAAABWWWWWWSSSSSWWWWWWWWWKK........",
    "..........KKKSCCCCAACCABBCCWWWWWWWWWWWWWWWWWKK........",
    "..KKKKKKKKKKBSCCCAACCCABBCCWWWWWWWWWWWWWWWWWKK........",
    ".KKKKKKKKKKBBSACAACCCAABBCCWWWWWWWWWWWWWWWWWKK........",
    ".KKBBBBBBBBBBBSAAACCAAABBCCWWWWWWWWWWWWWWWWWKK........",
    ".KKSSSSSSBBBBBBAACCCAABBCCCCWWWWWWWWWWWWWWWKKK........",
    ".KKKSSSSSSSSSSBACCCAABBCCCCCWWWWWWWWWWWWWWWKK.........",
    "..KKSSSSSSSSSBBCCCABBBCCCCCCWWWWWWWWWWWWWWWKK.........",
    "..KKKSSSSSSSSBACCABBBACCCCCCCWWWWWWWWWWWWWKKK.........",
    "..KKKSSSSSSSBBAAABBBAAAAAAAAAWWWWWWWWWWWWWKK..........",
    ".KKKKBSSSSSSBBABBBBSSSAAAAAAAAWWWWWWWWWWWKKK..........",
    "KKKBBBSSSSSBBBBBBBSSSSSSSAAAAAAAWWWWWWWKKKK...........",
    "KKBBBBBBKKKBBBBBBBBBBBSSSSSSSSSSSSWWWKKKKK............",
    "KKKKKKKKKKKKKKKKKBBBBBBBBBSSSSSBBKKKKKKK..............",
    ".KKKKKKKK.KKKKKKKKKKBBBBBKKKKKKKKKKKKK................",
    "................KKKKKKKKKKKKKKKKKK....................",
    "...................KKKKKKK............................"
  ] };

  const ball = { x: 35, y: -2, rows: [
    ".......KKKKKK........",
    ".....KKRRRRREKK......",
    "....KRRRRRRRRREKK....",
    "...KRRPPPPPCCCCCEK...",
    "..KRRPPPPPPCCCCCEMK..",
    ".KRRPPPPPPPCCCCRREK..",
    ".KRRPPPPPPPCCCCRREEK.",
    ".KRRPWWWPPCCCCCRREEK.",
    "KMWWWWWWWWYCCCRRREEMK",
    "KMWWWWWWWYYYCCRRREEMK",
    "KMWWWWWWYYYYYWRRREEMK",
    "KMWWWWWWWYYYCWWRREEMK",
    "KMWWWWWWCCYCWWWWEEEMK",
    ".KWWWRRRCCCCWWWWEEMK.",
    ".KMMERRCCCCWWWWWWMMK.",
    "..KMEECCCCRRWWWWWMK..",
    "..KMMCCCCEEEEWWWMMK..",
    "...KMMCCEEEEEMMWMK...",
    "....KKMMMMMMMMMKK....",
    "......KKMMMMMKK......",
    "........KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 18, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const age = t % 20;
    const height = Math.round(8 * age * (20 - age) / 100);
    paint(seal);
    tilt(ball, 45, 8, t * Math.PI / 20, 0, -height);
    return canvas;
  };
})();
return seal_16bit;
},
function(){
const leatherarmor_16bit = (() => {
  // 旅人の革鎧　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a"
  };

  const vest = { x: 4, y: 1, rows: [
    ".............KKKK............KKKK...........",
    "..........KKKKKKKK.........KKKKKKKK.........",
    "......KKKKKKKKjjKKK.......KKKKjjKKKKK.......",
    "...KKKKKKKKjjjJJjKKK....KKKKjjjjjjKKKKK.....",
    ".KKKKKKjjjjJJJJJJjKKK..KKKKjjjjJjjjjKKKKK...",
    "KKKKjjjjJJJJJJJJGGjKKKKKKjjjGGJJJJjjjjKKKKK.",
    "KKjjjJJJJJJJJJOJGGGjKKKKjjGGGGJJJJJJjjjjKKKK",
    "KKjJJJJJJJJJOOOOJGGGjKjjjGGGGJJJJOOJJJjjjjKK",
    "KKjJJJJJJJOOOOOOOJGGGjjjGGGJJJJOTHHjjJJJjjKK",
    "KKKJJJJJOOOOOOOOOOJGGGGGGGJJJOOTHHHjjJJJjjKK",
    ".KKjJJOOOOOOOOOOOOOJGGGGGJJOOOTHHHHjjJJJjjKK",
    ".KKjJJOOOOTTTOOOOOOOJGGJJOOOOTHHHHjjjJJJjKKK",
    ".KKjJJJOOOTTTTTTOOOOOJJOOOOOTHHHHjjjjJJjjKK.",
    ".KKjJJJOOOOHTTTTTTTOOOOOOOOTHHHHjjjjJJJjjKK.",
    ".KKjJJJOOOOHHHHTTTTTTOOOOOOTHHHjjjjJJJJjjKK.",
    ".KKKJJJJOOOOHHHHHHTTTOOOHHTHHHjjjjOJJJJjjKK.",
    "..KKjJJJOOOOHHHHHHHHHHHHHTHHHHjjjOOJJJJjjKK.",
    "..KKjJJJOOOOHHHHHHHHHHHHOOOOHjjjHOOJJJJjjKK.",
    "..KKjJJJJOOOOHHHHHHHHHHYYYYYYHjjOOOJJJJjKKK.",
    "..KKjJJJJOOOOHHHHHHHHHHGjjjjOHjHOOOJJJjjKK..",
    "..KKjJJJJOOOOOHHHHHHHTHGjjjjOHHHOOOJJJjjKK..",
    "..KKKjJJJJOOOOHHHHHHTHHOjjjjOHHHOOJJJJjjKK..",
    "...KKjJJJJOOOOHHHHHTHHHHOOOOHHHOJJJJJJjjKK..",
    "...KKjJJJJJJOOOHHHTHHHHHHHHHHHJJJJJJJJjjKK..",
    "...KKjJJJJJJJJJHHTHHHHjjjjHHJJJJJJJJJJjjKK..",
    "...KKjJJJJJJJJJJTHHHHjjjjHHJJJJJJJJJJjjKKK..",
    "...KKjJJJJJJJJJJTHHHjjjjHHJJJJJJJJJJJjjKK...",
    "...KKKjJJJJJJJJTHHHjjjjHJJJJJJJJJJJJJjjKK...",
    "....KKjJJJJJJJTHHHHjjjHJJJJJJJJJJJJJJjjKK...",
    "....KKjJJJJJJTHHHHjjjJJJJJJJJJJJJJJJJjjKK...",
    "....KKjJJJJJTHHHHjjjjJJJJJJJJJJJJJJJJjjKKK..",
    "....KKjJJJJTHHHHjjjjOOOOOOHJJJJJJJJJJJjjKK..",
    "...KKKjJjjjHHHHjjjjYYYYYYYYHjjjjjjjjjJjjKK..",
    "...KKjJJjHHHHHjjjjGGGGGGGGOHHHHHHHHHjJjjKK..",
    "...KKjJJjHHjjjjjjHGGHHHHHGOHHHHHHHHHjJjjKK..",
    "...KKjJJjHHjjjjjHHGGHHHHHGOHHHHHHHHHjJjjKK..",
    "...KKjJJjHHHHHHHHHGGHHHHHGOHHHHHHHHHjJJjKKK.",
    "..KKKjJJjHHHHHHHHHGGHHHHHGOHHHHHHHHHjJJjjKK.",
    "..KKjjJJjjjjjjjjjHOGGGGGGOOHjjjjjjjjjJJjjKK.",
    "..KKjjJJjjjjjjjjjHHOOOOOOOHHjjjjjjjjjJJjjKK.",
    "..KKjjJJJJJJJJJJJJHHHHHHHHHJJJJJJJJJJJJjjKK.",
    "..KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjKK.",
    ".KKKjJJJOOOJJJJJJJJJJJJJJJJJJJJJJJJOOOJJjKKK",
    ".KKjjJJJOOOOOJJJJJJJJJJJJJJJJJJJOOOOOOJJjjKK",
    ".KKjjJJJJJOOOOOOJJJJJJJJJJJJJOOOOOOOJJJJjjKK",
    ".KKjjjjJJJJJOOOOOOOJJJJJJJOOOOOOOJJJJJjjjjKK",
    ".KKKKjjjjJJJJJJOOOOOOJJOOOOOOOJJJJJJjjjjKKKK",
    "..KKKKKKjjjjJJJJJJOOOOOOOOOJJJJJJJjjKKKKKKK.",
    "....KKKKKKKKjjJJJJJJOOOOJJJJJJJJKKKKKKKKK...",
    ".......KKKKKKKjjjJJJJJJJJJJJJjKKKKKKK.......",
    "...........KKKKKjjjjJJJJJJJjKKKKK...........",
    ".............KKKKKjjjjJJJjjKKKK.............",
    "...............KKKKKjjjjjKKKK...............",
    ".................KKKKKjKKKKK................",
    "...................KKKKKKK..................",
    ".....................KKK...................."
  ] };

  const guard = { x: -2, y: -1, rows: [
    ".............KKKKK.......",
    ".........KKKKKKKKKKK.....",
    "......KKKKKKKKHHHKKKK....",
    ".....KKKKKHHHHHOOJHKKKK..",
    "....KKKHHHHJJOOOOOJHKKKK.",
    "....KKHHJJOOOTTTOOOJHHKKK",
    "...KKKHJOOTTTTTTOOOJJHHKK",
    "...KKHHJTTTTTTOOOOOOJJHKK",
    "..KKKHJOTTTOOOOYOJJJJJKKK",
    "..KKHHJOOOOOOJYYYJJJJHKK.",
    ".KKKHJOOOOJJJYYYYYJJJHKK.",
    ".KKHHJOOYJJJJJYYYJJJHKKK.",
    "KKKHJOJYYYJJJJJYJJJJHKK..",
    "KKHHJJYYYYYJJJJJJJJHKKK..",
    "KKHJJJJYYYJJJJJJGGGHKK...",
    "KKHJJJJJYJJJJJGGGGGHKK...",
    "KKHJJJJJJJJGGGGGGHHKKK...",
    "KKHJJJJJGGGGGGGHHHHKK....",
    "KKKJJJGGGGGGHHHHHKKKK....",
    ".KKJGGGGGHHHHHHKKKKK.....",
    ".KKJGGGHHHHHKKKKKK.......",
    ".KKHHHHHHHKKKKKK.........",
    ".KKHHHHKKKKKK............",
    ".KKHHKKKKKK..............",
    ".KKKKKKK.................",
    "..KKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 40;
    const lift = Math.round(3 * Math.max(0, Math.sin(t * Math.PI / 20)));
    paint(vest);
    paint(guard, 0, -lift);
    guard.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(52 - guard.x - i, guard.y + j - lift, row[i]);
    });
    if (t >= 12 && t < 24) shine(20 + t - 12, 33, 3 - Math.abs(3 - (t - 12) % 6));
    return canvas;
  };
})();
return leatherarmor_16bit;
},
function(){
const tempura_16bit = (() => {
  // えび天　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const shrimp = { x: -2, y: -2, rows: [
    ".............................................KKKK.........",
    "...........................................KKKKKKK........",
    ".........................................KKKKKMMKK........",
    ".......................................KKKKKMMMMKK........",
    ".....................................KKKKKMMMRMKKK........",
    "...................................KKKKKMMMRRRMKK.........",
    "..................................KKKKMMMRRPPMMKK...KKKKK.",
    ".................................KKKMMMRRRPPPMKKKKKKKKKKKK",
    ".................................KKMMMRRRPPPMMKKKKKKKMMMKK",
    "................................KKKMMRRRRPPRMKKKKMMMRRRMKK",
    "................................KKMMMRRRPPPMMMMMRRRRRRMKKK",
    "..............................KKKKMMRRRPPPRMRRRRRRTTRMMKK.",
    ".............................KKKKTTTTTPPPRRRRRRRTTTTRMMKK.",
    "....................KKKKKKKKKKKGYYYGGGTPRRRRRRTTTTTRMMKKK.",
    "...................KKKKKKKKKKKGYYYYYGGGTRRRRTTTTTRRMMMKK..",
    "..................KKKGGGGGGTKKYYYYYYYGGTTRTTTTTRRRMMMKKK..",
    ".................KKKYYYGGGGGGGGYYYYFFGGGTRTTTRRRMMMMMKK...",
    "................KKKOYYYGGOYGGGGGYFFFFGGGTORRRRMMMMMKKKK...",
    "................KKGOYYYGGOYGGGGGGFFFOOGGTOHRMMMKKKKKKK....",
    ".............KKKKKGOOGGGOOYYGOGGGGGGOOGTTOHKKKKKKKKK......",
    "...........KKKKKKKGGOOOOOYYGGGGGGGGGGGGTOHKKKKKK..........",
    "..........KKKKGGGGGGYOOOYFFGGGOGGGGGGGTOOHKK..............",
    ".........KKKGGYYYOGGGGYFFFFGGYYOOTTTTTOOHKKK..............",
    "........KKKGGGYYYOGGGGGFFFOOYYYYOOOOOOOHHKK...............",
    ".......KKKYYYGGYYOGGGGGGGGOOGYYYYYOOOGTHKKK...............",
    ".......KKOYYYGGOYYTGGGGGGGGGGGYYYGGGGGTOKK................",
    ".......KKOYYYGGOYYOTGGGGGGGGGGGGGGGGGGTOKK................",
    ".......KKOOGGGOOYYOOTTGGGGGOGGGGGGGGGTTOKK................",
    "......KKKOOOOOOYYGFFOTTTTTTTGGFFGGGGGTOKKK................",
    "....KKKKKOGOOOGGFFFFOOOTTTTTFFFFGGGGTOOKK.................",
    "...KKKKTTOGGGGGGFFFOOOOOOOOOFFFOOTTTOOKKK.................",
    "..KKKGYYYGTGGGGGGGGOOGYYOOOGTTOOOOOOOKKK..................",
    "..KKGYYYYYOTGGGGGGGGGGYYYYYGGTTTOOOKKKK...................",
    ".KKKYYYYYYOOTTGGFFGTGGYYYYYGGTOHKKKKKK....................",
    ".KKGGYYYYYGOOTFFFFTTGGGGGGGGGTOKKKKK......................",
    ".KKGGGYYYGGGOOFFFOOTOGGGGGGGTTOKK.........................",
    ".KKGGGGGGGGGGOOOOOOOOGGGGGGGTOKKK.........................",
    ".KKOGGGGGGGGYYYYOOOGGOOOTTTOOOKK..........................",
    ".KKKGGGGGGGGGYYYYYGGGGOOOOOOOKKK..........................",
    "..KKOGGGGGGGGGYYYGGGFFTOOOOKKKK...........................",
    ".KKKGOOTTTTGGGGGGGFFFFTOHKKKKK............................",
    ".KKHGGGOOOOOGGGGGGFFFOOOKKKK..............................",
    "KKKYYYGGOFFYGGGGGGGGGOOKKK................................",
    "KKOYYYGFFFFGOGGGGGGGTOOKK.................................",
    "KKOYYYGFFFOOGOOTTTTTOOKKK.................................",
    "KKOOGGGOOGOOGGOOOOOOOKKK..................................",
    "KKKOOOOOGGGGGGGTOOOKKKK...................................",
    ".KKKOOOGGGGGGGTTOHKKKK....................................",
    "..KKOOTGGGGGTTTOOKKK......................................",
    "..KKHOOOTTTTTOOOKKK.......................................",
    "..KKHTOOOOOOOOOKKK........................................",
    "..KKHHHHHOOOHKKKK.........................................",
    "..KKKKKKHHHHKKKK..........................................",
    "...KKKKKKKKKKK............................................",
    ".......KKKKKK............................................."
  ] };

  const steam = { x: 10, y: 3, rows: [
    "...CC",
    "..CCC",
    "..CC.",
    ".CCC.",
    "CCC..",
    "CCW..",
    ".WW..",
    ".WWW.",
    "..WW.",
    "..WWW",
    "..CWW",
    ".CCC.",
    "CCC..",
    "CC..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 36;
    paint(shrimp);
    for (const [x, y, start] of [[4,27,3],[21,16,11],[33,29,21]]) {
      const age = t - start;
      if (age < 0 || age > 10) continue;
      const dy = Math.round(age * (age - 10) / 3);
      disk(x, y + dy, 2, "O");
      disk(x, y + dy - 1, 1, "Y");
    }
    steam.rows.forEach((row, j) => {
      const age = t % 18;
      if (j < 8 - age || j > 23 - age) return;
      const x = Math.round(Math.sin((age + j) / 3));
      for (let i = 0; i < row.length; i++) dot(steam.x + x + i, steam.y + j - Math.floor(age / 3), row[i]);
    });
    return canvas;
  };
})();
return tempura_16bit;
},
function(){
const bicycle_16bit = (() => {
  // 街乗り自転車　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7"
  };

  const tire = { x: -1, y: 20, rows: [
    "..........KKKKK..........",
    ".......KKKDDDDDKKK.......",
    "......KDDDDDDDDDDDK......",
    ".....KDDDDBBBBBDDDDK.....",
    "....KDDDBBKKKKKBBDDDK....",
    "...KDDBBKK.....KKBBDDK...",
    "..KDDBBK.........KBBDDK..",
    ".KDDDBK...........KBDDDK.",
    ".KDDBK.............KBDDK.",
    ".KDDBK......K......KBDDK.",
    "KDDBK......KBK......KBDDK",
    "KDDBK.....KBBBK.....KBDDK",
    "KDDBK....KBBBBBK....KBDDK",
    "KDDBK.....KBBBK.....KBDDK",
    "KDDBK......KBK......KBDDK",
    ".KDDBK......K......KBDDK.",
    ".KDDBK.............KBDDK.",
    ".KDDDBK...........KBDDDK.",
    "..KDDBBK.........KBBDDK..",
    "...KDDBBKK.....KKBBDDK...",
    "....KDDDBBKKKKKBBDDDK....",
    ".....KDDDDBBBBBDDDDK.....",
    "......KDDDDDDDDDDDK......",
    ".......KKKDDDDDKKK.......",
    "..........KKKKK.........."
  ] };

  const cycle = { x: 9, y: 3, rows: [
    "....................KKKKKK.....................",
    "...................KHHHHHHKKKK.................",
    "...................KHHHHHHBBBBK................",
    "...................KHHHHHHBBBBKKKKKKKKKKKKKKKK.",
    "...................KHHHHHHBWBBGGGGGGGGGGGGGGGGK",
    "....................KKKKKKKWBBGGGGGGGGGGGGGGGGK",
    "..........................KWBBHTTTTHTTTTHTTTTHK",
    "...KKKKKKKKKK.............KWBBBHTTTHTTTTHTTTTK.",
    "..KHHHHHHHHHHK............KWBBBOOOOHOOOOHOOOOOK",
    ".KHOOOOOOOOOOHK...........KQBBBOOOOHOOOOHOOOOOK",
    "KjHJJJJJJJJJHHjK..........KQBBBHTTTTHTTTHTTTHK.",
    ".KjHHHHHHHHHHjK...........KQBBBHHTTTHTTTHTTTHK.",
    "..KjjjjjjjjjjK............KQBBBHHTTTHTTTHTTHHK.",
    "...KKKKKQXXQK.............KQBBBXHTTTHTTTHTTHK..",
    ".......KQXXXQK.............KQQXXHHHHHHHHHHHHK..",
    ".......KQQXXQK.............KQQXXHHHHHHHHHHHHK..",
    ".......KQQXXXQKKKKKKKKKKKKKKQQQXXQKKKKKKKKKK...",
    "........KQQzzzzzzzzzzzzzzzzzzzzQQXQK...........",
    ".......KZQQQQQQQQQQQQQQQQQQQQQQQQXQK...........",
    ".......KZQQQQQQQQQQQQQQQQQQQQQQQQXXQK..........",
    "......KZQQQQXXXQKKKKKKKKQXXXQQQQQXXQK..........",
    ".....KZQQQQQQXXQK.....KQXXXQQQKQQXXXQK.........",
    "....KZQQQQKQQXXXK....KQXXXQQQK.KQQXXQK.........",
    "....KZQQQK.KQQXXQK...KQXXQQQK..KQQXXXQK........",
    "...KZQQQK..KQQXXXK..KQXXXQQK....KQQXXQK........",
    "..KZQQQQK..KQQQXXQKKQXXXQQK.....KQQXXXQK.......",
    ".KZQQQQK....KQQXSSSQXXXQQQK......KQQXXQK.......",
    ".KZQQQKK....KAAAAAAASXQQQK.......KQQXXXQK......",
    "KZXXXXXQKKKKKACCCCCASSQQK.........KQQXXQK......",
    "KQXXXXXXXXXXAACCCCCAASQK..........KQQXXQK......",
    "KQQQQQXXXXXXAACCCCCAASBK...........KQQQQK......",
    ".KKKKKQQQQQQAAAAAAAAASBK...........KQQQQK......",
    "......KKKKKKBAAAAAAASSBK............KKKK.......",
    "............KAAAAAAASBK........................",
    "............KBBBSSSBBBK........................",
    ".............KBBBBBBBK.........................",
    "..............KKBBBKK..........................",
    "................KKK............................"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const angle = t * Math.PI / 12;
    for (const dx of [0, 35]) {
      paint(tire, dx);
      for (let j = 0; j < 5; j++) {
        const a = angle + j * Math.PI * 2 / 5;
        for (let r = 2; r < 9; r++) dot(11 + dx + Math.round(r * Math.cos(a)), 32 + Math.round(r * Math.sin(a)), "S");
      }
    }
    paint(cycle);
    for (let i = 0; i <= 7; i++) {
      const x = 26 + Math.round(i * Math.cos(angle));
      const y = 34 + Math.round(i * Math.sin(angle));
      disk(x, y, 1, "D");
      if (i === 7) span(x - 3, y, 6, "H");
    }
    return canvas;
  };
})();
return bicycle_16bit;
},
function(){
const bambooshoot_16bit = (() => {
  // 顔を出すたけのこ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const sprout = { x: -1, y: 0, rows: [
    "......................KKK.........................",
    ".....................KKKKK........................",
    "....................KKKNKKK.......................",
    "...................KKKNNNKKK......................",
    "..................KKKHNNNNKKK.....................",
    ".................KKKHNNNNNHKKK....................",
    "................KKKHHNNGNNNHKKK...................",
    "...............KKKHHNNNGNNNNHKKK..................",
    "..............KKKHHNNNGGGNNNNHKKK.................",
    ".............KKKHHONNNGGGNNNNNHKKK................",
    ".............KKHHONNNNGGGGNNNNHHKKK...............",
    "............KKKHONNNNGGGGGNNNNNHHKKK..............",
    "..........KKKKHHONNNNGGGGGNNNNNNHHKK..............",
    ".........KKKKKHONNNNNGGGGGGNNNNNOHKKK.............",
    ".........KKHKHHTNNNNGGGGGGGNNNNOOOHKKK............",
    "........KKKHJHTNNNNNGGGGGGGGNNNOOOOHKK............",
    "........KKHHJJJTNNNNGGGGGGGGNNNOOOOOKKK...........",
    "........KKHJJJJJJTNGGGGGGGNNNNNOOOOOHKKK..........",
    ".......KKKHJTTTJJJHGGGNNNNNNNNOOOOOOOHKK..........",
    ".......KKHHJTTTTJJJJTTNNNNNNNNOOOOOHHHKKK.........",
    "......KKKHJGTTTTTTJJJHTTNNNNNNOOOHHHHJHKK.........",
    "......KKHHJJGGTTTTTJJJJTTTNNNOOOHHHHJJHKKK........",
    "......KKHHJJJJGTTTTTJJJJJTTTNOHHHHHJJJHHKKK.......",
    ".....KKKHJJJJJJGGTTTTJJJJJHTHHHHHJJJJHJHHKK.......",
    "....KKKHHJJJJJJJJGGTTTTJJJJJHHHHJJJJHHJHHKKK......",
    "....KKHHHHJJJJJJJJTGTTTTJJJJJJHJJJHHHJHHHHKK......",
    "....KKHHHHHJJJJJJJJTTTTTTJJJJJJJJHHHOJHHHHKKK.....",
    "....KKHHHHHHJJJJJJJJJTTTTTTJJJJJHHOOOJJHHHHKK.....",
    "...KKKHJHHHHHJJJJJJJJJTTTTTTJJHHHOOOOJJHHHHKK.....",
    "...KKHHJJJHHTHHJJJJJJJJTTTTTTHHOOOOOOJJHHHHKKK....",
    "...KKHHJJJJHHTHHJJJJJJJJJTTTHOOOOOOOJJJJHHHHKK....",
    "...KKHHJJJJJJHHTHJJJJJJJJJHHOOOOOOOOJJJJHHHHKK....",
    "...KKHJJJJJJJJHHTHJJJJJJJHOOOOOTTOOOJJJJHHHHKKK...",
    "...KKHJJJJJJJJJJHTTJJJJJHOOOOOTTTOOOJJJJJHHHHKK...",
    "..KKKHJJJJJJJJJJJHHTJJHOOOOOTTTTOOOOJJJJJHHHHKK...",
    "..KKHHJJJJJJJJJJJJJHTOOOOOOTTTTOOOOOJJJJJJHHHKKK..",
    "..KKHHJJJJJJJJJJJJJJOOOOOOTTTOOOOOOJJJJJJJHHHHKK..",
    ".KKKHHJJJJJJJJJJJJOOOOOOOTTTOOOOOOOJJJJJJJHHHHKK..",
    ".KKHHHJJJJJJJJJJJOOOOOOTTTTOOOOOOOOJJJJJJJJHHHKKK.",
    ".KKHHHJJJJJJJJJOOOOOOOTITTOOOOOOOOOJJJJJJJJHHHHKK.",
    ".KKHHJJJJJJJJOOOOOOOOIITOOOOOOOOOOJJJJJJJJJHHHHKK.",
    "KKKHHJJJJJJJOOOOOOOOITTOOOOOOOOOOJJJJJJJJJJJHHHKKK",
    "KKHHHJJJJJOOOOOOOOTITTOOOOOOOOOOJJJJJJJJJJJJHHHHKK",
    "KKHHHJJJJOOOOOOOOIITTOOOOOOOOOOJJJJJJJJJJJJHHHHHKK",
    "KKKHHHJJJJOOOOOOITTIIIIIIIIIIIOJJJJJJJJJJJHHHHHKKK",
    ".KKKHHHHJJJJIIIIIIIIIIIIIIIIIIIIIIIIIJJJJHHHHHKKK.",
    "..KKKKHHIIIIIIIIIFFFFFFFFFFFFFIIIIIIIIIIIHHHHKKK..",
    "...KKKKIIIIFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIHHKKK...",
    "....KKIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIKKK....",
    "....KKKIIIIFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIKKK.....",
    ".....KKKIIIIIIIIIFFFFFFFFFFFFFIIIIIIIIIIIKKK......",
    "......KKKKKKIIIIIIIIIIIIIIIIIIIIIIIIIKKKKKK.......",
    ".......KKKKKKKKKKKKIIIIIIIIIIIKKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKKKKKK..................."
  ] };

  const blade = { x: 10, y: -2, rows: [
    ".KK..............",
    "KVVKK............",
    "KVVVVKKK.........",
    ".KVVUVVVKK.......",
    ".KVVVLUVVVK......",
    "..KVVULUUVVK.....",
    "..KVVVULUUVVK....",
    "...KVVVULUUVVK...",
    "...KVVVUULUVVVK..",
    "....KVVVUULUVVVK.",
    "....KVVVVUUUUVVK.",
    ".....KVVVUUUUUVK.",
    "......KVVVUUUUVVK",
    ".......KKVVVUUUVK",
    ".........KVVVVVVK",
    "..........KKKVVVK",
    ".............KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const spread = (1 - Math.cos((t + 30) * Math.PI / 30)) / 2;
    const sproutHeight = 39 + Math.round(16 * spread);
    const base = 54;
    for (let i = 0; i < sproutHeight; i++) {
      const row = sprout.rows[Math.floor(i * sprout.rows.length / sproutHeight)];
      for (let j = 0; j < row.length; j++) dot(sprout.x + j, base - sproutHeight + i, row[j]);
    }
    const dy = 55 - sproutHeight;
    tilt(blade, 22, 11, 0.52 - spread, 0, dy);
    tilt(blade, 22, 11, 0.86 + 0.88 * spread, 0, dy);
    return canvas;
  };
})();
return bambooshoot_16bit;
},
function(){
const anvilstone_16bit = (() => {
  // 砥石の研磨台　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const bench = { x: -2, y: 20, rows: [
    "...............................................KKKKK...",
    "..............................................KKKKKKK..",
    ".............................................KKKJJJKKK.",
    "............................................KKKJOOJJKKK",
    "..........KKKKKKKK.............KKKKKKK......KKHOOOOJHKK",
    ".........KKKKKKKKKK...........KKKKKKKKKKKKK.KKHOOOOJHKK",
    ".........KKHHHHHHKK...........KKHHHHHKKKKKKKKKHOOOOJHKK",
    "........KKKHHHHHHKK...........KKHHHHHHHHHHKKKKHJOOJJHKK",
    "........KKHHJJHHHKK...........KKKHHHHHHHHHKKKKKHJJJHKKK",
    ".......KKKHHJJJJHKK............KKHHHHHHHHHHKKKKKHHHKKK.",
    ".......KKHHJJJJJHKK............KKHHHJJJJHHHKKKKKKKKKK..",
    ".......KKHHJJJJJHKK............KKHHHTJJJHHHHKK.KKKKK...",
    "......KKKHJTTJJHHKK............KKKHHTJJJJHHHKK.........",
    "......KKHHJTTJJHKKK.............KKHHJTJJJHHHKKK........",
    ".....KKKHHTTTJJHKK..............KKHHJTJJJJHHHKK........",
    ".....KKHHJTTJJJHKK..............KKKHHJTJJJHHHKKK.......",
    ".....KKHHTTTJJJHKK...............KKHHJTJJJJHHHKK.......",
    "....KKKHJTTJJJHHKKKKKKKKKKKKKKKKKKKHHHJTJJJHHHKK.......",
    "....KKHHJTTJJJHHKKKKKKKKKKKKKKKKKKKKHHJTJJJJHHKKK......",
    "....KKHHTTTJHHHHHHHHHHHHHHHHHHHHHHHHHHHHTJJJHHHKK......",
    "...KKKHJTTJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJJJHHHKK......",
    "...KKHHJTTjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjJJJHHKKK.....",
    "..KKKHJTTTjHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjJJJHHHKK.....",
    "..KKHHJTTJJjHHHHHHHHHHHHHHHHHHHHHHHHHHHHjJTJJJHHKKK....",
    "..KKHHTTTJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJTJJJHHHKK....",
    ".KKKHJTTJJJJJHHKKKKKKKKKKKKKKKKKKKKKKKHHHJJJJJJHHKK....",
    ".KKHHJTTJJJJHHHKKKKKKKKKKKKKKKKKKKKKKKHHHHJJJJJHHKKK...",
    "KKKHJJJJJJJJHHHKK...................KKHHHHJJJJJHHHKK...",
    "KKHHJJJJJJJJHHHKK...................KKHHHHHJJJJHHHKKK..",
    "KKHHHHHHHHHHHHHKK...................KKKHHHHJJJJHHHHKK..",
    "KKKKKKKKHHHHHHHKK....................KKHHHHHHHHHHHHKK..",
    ".KKKKKKKKKKKKKKKK....................KKKKKKKKKKKKKKKK..",
    ".......KKKKKKKKK......................KKKKKKKKKKKKKK..."
  ] };

  const stone = { x: 2, y: 0, rows: [
    "..................KKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKBBBBBBBKKKKKKK............",
    "..........KKKKKSSSSSSSSSSSBBBBKKKKK..........",
    "........KKKKSSSSSSSSSSSSSSSSSBBBKKKK.........",
    ".......KKKKSSSSSSSSSSSSSSSSSSSBBBBKKK........",
    "......KKKSSSSAAAAAAABBBBBSSSSSSSBBBKKK.......",
    ".....KKKSSSAAAAABBBBBBBBBBBBBSSSSBBBKKK......",
    "....KKKSSSAAAABBBBBBSSSSSBBBBBBSSSBBBKKK.....",
    "....KKSSSAAAABBCCCCCCCSSSSSSBBBBSSSBBBKKK....",
    "...KKKSSAAAABBACCCCCCCSSSSSSSSBBBSSBBBBKK....",
    "...KKSSSAAABBAAASSSSSSSSSSSSSSSSBBSSBBBKKK...",
    "..KKKSSSAABBAAASSSSSSSSSSSSSSSSSSBBSBBBBKKK..",
    "..KKSSSAABBAAASSSSSSSSSSSSSSSSSSSSBBSBBBDKK..",
    "..KKSSSSBBAAASSSSSSSSSSSSSSSSSSSSSBBBBBBBKK..",
    ".KKKSSSSBAAASSSSSSSSSSSSSSSSSSSSSSSBBBBBBKKK.",
    ".KKSSSSBBAASSSSSSSSSBBBBBSSSSSSSSSSBBBBBBBKK.",
    ".KKSSSSBBSSSSSSSSSSAAASSSBSSSSSSSSSSBBBBBBKK.",
    "KKKSSSSBBSSSSSSSSSAAAAASSSBSSSSSSSSSBBBBBBKKK",
    "KKDSSSSBBSSSSSSSSAACDDDASSBBSSSSSSSSBBBBBBDKK",
    "KKDSSSBBSSSSSSSSSSADDDDDSSSBSSSSSSSSSBBBBBDKK",
    "KKDBSSBBSSSSSSSSSSDDDDDDDSSBKSSSSSSSSBBBBBDKK",
    "KKDBSSBBSSSSSSSSSSDDDDDDDSSBKSSSSSSSSBBBBBDKK",
    "KKDBSSBBSSSSSSSSKSDDDDDDDSBBKSSSSSSSSBBBBBDKK",
    "KKDBBSBBSSSSSSSSSSSDDDDDSSBKSSSSSSSSSBBBBBDKK",
    "KKDBBSSBBSSSSSSSSKSSDDDSSBKKSSSSSSSSBBBBBBDKK",
    "KKKBBBSBBSSSSSSSSSKKBBBBBKKSSSSSSSSSBBBBBBKKK",
    ".KKDBBSBBSSSSSSSSSSKKKKKKKSSSSSSSSSSBBBBBDKK.",
    ".KKDBBBBBBSSSSSSSSSSSKKKSSSSSSSSSSSBBBBBBDKK.",
    ".KKKDBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDKKK.",
    "..KKDBBBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBBBDKK..",
    "..KKDDBBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBBDDKK..",
    "..KKKDBBBBBBSSSSSSSSSSSSSSSSSSSSSBBBBBBDKKK..",
    "...KKKDBBBBBBSSSSSSSSSSSSSSSSSSSBBBBBBDKKK...",
    "....KKDDBBBBBBBSSSSSSSSSSSSSSSBBBBBBBDDKK....",
    "....KKKDDBBBBBBBBSSSSSSSSSSSBBBBBBBBDDKKK....",
    ".....KKKDDBBBBBBBBBBSSSSSBBBBBBBBBBDDKKK.....",
    "......KKKDDBBBBBBBBBBBBBBBBBBBBBBBDDKKK......",
    ".......KKKDDDBBBBBBBBBBBBBBBBBBBDDDKKK.......",
    "........KKKKDDDBBBBBBBBBBBBBBBDDDKKKK........",
    ".........KKKKDDDDDDBBBBBBBDDDDDDKKKK.........",
    "...........KKKKKDDDDDDDDDDDDDKKKKK...........",
    "............KKKKKKKKDDDDDKKKKKKKK............",
    "...............KKKKKKKKKKKKKKK...............",
    "...................KKKKKKK..................."
  ] };

  const knife = { x: -2, y: -2, rows: [
    "..KKKK.........................",
    ".KKKKKKKKK.....................",
    "KKKAAKKKKKKKKK.................",
    "KKHHHHHAAKKKKKKKKK.............",
    "KKHTTTHHHHAAKKKKKKKKKKKK.......",
    "KKHTTTTTTHHHHAAAKKKKKKKKKKKKKK.",
    "KKHHHTTTTTTHHHHAAAAAAAKKKKKKKKK",
    "KKKKHHHHTTTHHHHWAAAAAAAAAAAKKKK",
    ".KKKKKKHHHHHHHHAWWWWWAAAAAKKKKK",
    "...KKKKKKKHHHHHAAAAAAAAAKKKKKK.",
    "....KKKKKKKKKKKKKKAAAAKKKKKKK..",
    "......KKKKKKKKKKKKKKKKKKKKK....",
    "..........KKKKKKKKKKKKKKKK.....",
    "..............KKKKKKKKKK.......",
    "..................KKKK........."
  ] };

  const handle = { x: 38, y: 17, rows: [
    "...........KKKK...",
    "..........KJJJJK..",
    ".........KJTTTTJK.",
    "........KHOOOOOJHK",
    "........KHOOOOOJHK",
    "...KKKKKKHOOOOOJHK",
    "..KOOOOOOHJOOOJJHK",
    ".KOYYYYYYYHJJJJHK.",
    "KHGGGGGGGGGHHHHK..",
    "KHOGGGGGGGGOOHK...",
    ".KHOOOOOOOOOHK....",
    "..KHHHHHHHHHK.....",
    "...KKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const angle = t * Math.PI / 18;
    paint(bench);
    tilt(stone, 24, 22, angle);
    paint(knife);
    paint(handle, 0, Math.round(Math.sin(angle) * 3));
    for (let i = 0; i < 5; i++) {
      const age = (t + i * 5) % 12;
      if (age < 7) {
        const x = 23 + age * 2;
        const y = 6 - Math.round((i + 1) * age / 4);
        disk(x, y, 1, "o");
        dot(x, y, "Y");
      }
    }
    return canvas;
  };
})();
return anvilstone_16bit;
},
function(){
const chessknight_16bit = (() => {
  // チェスのナイト　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", H: "#733828", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce", y: "#9b7d71"
  };

  const knight = { x: -2, y: -2, rows: [
    "........................KKK........................",
    ".......................KKKKK.......................",
    "......................KKKBKKK......................",
    ".....................KKKBBBKKK.....................",
    "....................KKKBBBBBKKK....................",
    "...................KKKBBBIBBBKK....................",
    ".................KKKKBBBBFIBBKKKKK.................",
    "...............KKKKKBBBAIFFIBBKKKKKKKK.............",
    "..............KKKKBBAAAAFFFIIBBBBKKKKKK............",
    "............KKKKBBAAAAAIFFFFIIBBBBBBBKKK...........",
    "..........KKKKKBAAAAAAAIFFFFFIIIIIIIABKKK..........",
    ".........KKKKBBAAAAAAAIIFFFFFIIIIIIIIABKKK.........",
    "........KKKBBBAAAAAABBIFFFFFFFFFFFFIIIABKK.........",
    ".......KKKBBBBAAAABBBBIFFFFWWFFFFFFFIIIAKKK........",
    ".......KKBBBBAAAABBBBIIFFFFWWWWWFHFFFIIABKKK.......",
    "......KKKBBBAAABBBBAAIFFFFWWWWWWWWHFFFIIABKKK......",
    ".....KKKBBBAAABBBBAAIIFFFFWWWWWHHHHHFFFIIABKKK.....",
    ".....KKBBBAAAABBAAAAIIFFFWWFFWWFHHHFFFFFIIABKKK....",
    "....KKKBBAAAAAAAAAAIIFFFFWWFFFFFFHFFFFFFIIIABKKK...",
    "...KKKBBBAAAAAAAASSIIFFFWWFFFFFFFFFFFFFFFIIIABKK...",
    "...KKBBBAAAAAAAASSSIIFFFWWFFIIFFFFFFFFFFFFIIIBKKK..",
    "..KKKBBAAABAAAASSSAIIFFWWFFFIIIIIIFFFFFFFFFIIABKKK.",
    ".KKKBBBBBBAAASSSSAIIFFFWFFFIIIIIIIIIIIIFFFFFIIABKKK",
    ".KKBBBBBBBAASSSSAAIIFFWWFFFIIIIIIIIIIIIIIIIIIIIABKK",
    "KKKBBBBBBAASSSAAAAIIFFWFFFIIIIAAIIIIIIIIIIIHHHIIBKK",
    "KKBBBKBBAASSSAAAAAIFFFFFFFIIAABAAAIIIIIIIIIHHHIABKK",
    "KKKKKBBAAASSAAAAAAIFFFFFFIIAAABBBAAAIIIIIIIIIIABBKK",
    ".KKKKBBAAAAAAAAAAAIFFFFFIIAAABBBBBBAAAIIIIIIIAABBKK",
    "..KKKBAAAABAAAAAAIFFFFFFIIAABBBKKKBBAAAAIIIIAAABBKK",
    "..KKBAABBBBAAAAAAIFFFFFIIAAABBBKKKKBBBAAAAIAAABBBKK",
    ".KKKBBBBBBBBAAAAAIFFFFFIIAABBBKKKKKKKBBBAAAAABBBKKK",
    ".KKBBBBBKBBBAAAAAFFFFFIIAAAABBKK..KKKKKBBBABBBKKKK.",
    ".KKBBKKKKBBBAAAAAFFFFFIIAAAAAKKK....KKKKBBBBBKKKK..",
    ".KKKKKKKKKBBAAAAIFFFFFIIIAAAAAKK......KKKKBKKKK....",
    "..KKKK..KKBBBAAAIFFFFFIIIIAAAAKKK......KKKKKKK.....",
    "........KKBBBAAAFFFFFFFIIIAAAAAKKK.......KKK.......",
    "........KKBBBAAIFFFFFFFIIIIAAAAAKKK................",
    "........KKBBAAAIFFFFFFFIIIIIAAAAAKKK...............",
    "........KKKAAAIFFFFFFFFIIIIIIAAAAAKKKKKK...........",
    "........KKKAAIIFFFFFFFFIIIIIIAAAAAAKKKKKK..........",
    ".......KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.........",
    "......KKKAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIAKKK........",
    ".....KKKATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTAAKKK.......",
    ".....KKBATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTAABKK.......",
    ".....KKKBATTTTTTTTTTTTTTTTTTTTTTTTTTTTAABKKK.......",
    ".....KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKK.......",
    "....KKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKK......",
    "...KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.....",
    "..KKKAWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFAKKK....",
    ".KKKAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIAAKKK...",
    ".KKBIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIABKK...",
    ".KKBAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIAABKK...",
    ".KKKBAyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyABKKK...",
    "..KKKByyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyBKKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const lift = t < 14 ? Math.round(t * (14 - t) / 8) : 0;
    const dx = Math.round(2 * Math.sin(t * Math.PI / 20));
    knight.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const sweep = Math.abs(i + j / 2 - (t - 14) * 4);
        const c = row[i];
        const glint = sweep < 2 && (c === "F" || c === "I");
        dot(knight.x + i + dx, knight.y + j - lift, glint ? "W" : c);
      }
    });
    return canvas;
  };
})();
return chessknight_16bit;
},
function(){
const locationglobe_16bit = (() => {
  // 言語の地球儀　12fps・96コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const sea = { x: -2, y: -2, rows: [
    ".......................KKKKKKKKKKK.......................",
    "...................KKKKKKKKKKKKKKKKKKK...................",
    "................KKKKKKKKbbbbbbbbbKKKKKKK.................",
    "..............KKKKKKbccccbbbbbbbbbbbbKKKKK...............",
    "............KKKKKcccbbbbbcccccccbbbbbbbKKKKK.............",
    "...........KKKKcccbbbcccccccccccccccbbbbbKKKK............",
    ".........KKKKcccbbccccccccccccccccccccbbbbbKKKK..........",
    "........KKKKccbbcccccccccccccccccccccccbbbbbKKKK.........",
    ".......KKKcccbbcdddddddddddccccccccccccccbbbbbKKK........",
    "......KKKcccbcdddddddddddddddcccccccccccccbbbbbKKK.......",
    ".....KKKcccbdddddddddddddddddddccccccccccccbbbbbKK.......",
    ".....KKcccbdddddddddddddddddddddccccccccccccbbbbKKK......",
    "....KKKccbdddddddddddddddddddddddcccccccccccbbbbbKKK.....",
    "...KKKccbcdddddddddddddddddddddddccccccccccccbbbbbKKK....",
    "...KKccbbdddddddddddddddddddddddddccccccccccccbbbbbKK....",
    "...KKccbcdddddddddddddddddddddddddccccccccccccbbbbbKKK...",
    "..KKKcbccdddddddddddddddddddddddddccccccccccccbbbbbbKK...",
    "..KKccbccdddddddddddddddddddddddddcccccccccccccbbbbbKKK..",
    "..KKcbcccdddddddddddddddddddddddddcccccccccccccbbbbbbKK..",
    ".KKKcbcccdddddddddddddddddddddddddcccccccccccccbbbbbbKK..",
    ".KKcbbcccdddddddddddddddddddddddddccccccccccccccbbbbbKKK.",
    ".KKcbcccccdddddddddddddddddddddddcccccccccccccccbbbbbaKK.",
    ".KKcbcccccdddddddddddddddddddddddcccccccccccccccbbbbbbKK.",
    ".KKcbccccccdddddddddddddddddddddccccccccccccccccbbbbbbKK.",
    "KKKcbcccccccdddddddddddddddddddcccccccccccccccccbbbbbbKKK",
    "KKabccccccccccdddddddddddddddcccccccccccccccccccbbbbbbaKK",
    "KKabccccccccccccdddddddddddcccccccccccccccccccccbbbbbbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccccccbbbbbbbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccccccbbbbbbbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccccccbbbbbbbaKK",
    "KKabbcccccccccccccccccccccccccccccccccccccccccbbbbbbbbaKK",
    "KKabbcccccccccccccccccccccccccccccccccccccccccbbbbbbbbaKK",
    "KKKbbcccccccccccccccccccccccccccccccccccccccccbbbbbbbbKKK",
    ".KKabbcccccccccccccccccccccccccccccccccccccccbbbbbbbbaKK.",
    ".KKabbbcccccccccccccccccccccccccccccccccccccbbbbbbbbbaKK.",
    ".KKabbbcccccccccccccccccccccccccccccccccccccbbbbbbbbbaKK.",
    ".KKKbbbbcccccccccccccccccccccccccccccccccccbbbbbbbbbbKKK.",
    "..KKabbbbcccccccccccccccccccccccccccccccccbbbbbbbbbbaKK..",
    "..KKabbbbbcccccccccccccccccccccccccccccccbbbbbbbbbbbaKK..",
    "..KKKabbbbbbcccccccccccccccccccccccccccbbbbbbbbbbbbaKKK..",
    "...KKabbbbbbbcccccccccccccccccccccccccbbbbbbbbbbbbbaKK...",
    "...KKKabbbbbbbbcccccccccccccccccccccbbbbbbbbbbbbbbaKKK...",
    "....KKabbbbbbbbbbcccccccccccccccccbbbbbbbbbbbbbbbbaKK....",
    "....KKKabbbbbbbbbbbbbcccccccccbbbbbbbbbbbbbbbbbbbaKKK....",
    ".....KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.....",
    "......KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK......",
    ".......KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK.......",
    ".......KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK.......",
    "........KKKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKKK........",
    ".........KKKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKKK.........",
    "...........KKKaabbbbbbbbbbbbbbbbbbbbbbbbbaaKKK...........",
    "............KKKKaabbbbbbbbbbbbbbbbbbbbbaaKKKK............",
    ".............KKKKKaabbbbbbbbbbbbbbbbbaaKKKKK.............",
    "...............KKKKKKaaaabbbbbbbaaaaKKKKKK...............",
    ".................KKKKKKKKaaaaaaaKKKKKKKK.................",
    "....................KKKKKKKKKKKKKKKKK....................",
    "........................KKKKKKKKK........................"
  ] };

  const continents = { x: 0, y: 5, rows: [
    ".....................................................................NNNN......................",
    "......NNN....................................................NNNNNNNNNNNNN.....................",
    "....NNUUUNNN.....NNN.....................................NNNNUUUUUUNNNNNNN.....................",
    "..NNUUUUUUUNNNNNNNNNNN...................................NNNUUUUUUUUUUUUUUUU...NNNNNN..........",
    "NNUUUUUUUUUUUUNNNNNUUUUN.................................NNNUUUULLLLUUUUUUUUUUUUUUNNNNNN.......",
    "UUUUULLUUUUUUUUUUUUUUUUUUUUNNNNNNNN.....................NNNUUULLLLLLLLLLLLLLUUUUUUUUUUNNNNN....",
    "UUUUULLLLLLUUUUUUUULLLLLUUUUUUUNNNN.....................NNNULLLLLLLLLLLLLLLLLLLLLUUUUUUUUUNNN..",
    "NUUUULLLLLLLLLLLLLLLLLLUUUUUUUUUUUNN............NNNNNNNNNULLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUU..",
    "NUUUUULLLLLLLLLLLLLLLUUUUUUUUUUUNNNN............NNNNNNNULLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUN..",
    ".NUUUULLLLLLLLLLLLLLUUUUUUUUUUNNNNNNN..........NNNNNUUULLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUNN..",
    ".NUUUULLLLLLLLLLLLLUUUUUUUUUNNNNNNNNN..........NNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNN...",
    ".NNUUUUUUUULLLLLLUUUUUUUUUNNNNNNNNN...........NNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNN...",
    ".NNUUUUUUUUUUUUUUUUUUUUUNNNNNNNNN.............NNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNN...",
    ".NNNNNUUUUUUUUUUUUUUUUNNNNNNNN...............NNNNNNNUUUUUUUUUUUUNNUUUUUUUUUUUUUNNNNNNNNNNN.....",
    ".NNNNNNNNNUUUUUUUUUUUNNNNNN....................NNNNNNNNUUUUUUUNNNNNNNUUUUUUUUUUNNNNNNNN........",
    "...NNNNNNNNUUUUUUUUUNNNNN.........................NNNNNNNUUUNNNNNNNNNNNNUUUUUUNNNNNNN..........",
    "......NNNNNUUUUUUUUUNNN........................NNNNNUUUNNNNNNNNNNNN...NNNNNUUNNNNN.............",
    "........NNNNUUUUUUUNNN........................NNUUUUUUUUUNNNNNNN.......NNNNNNNNNN..............",
    "........NNNNNUUUUUNNN.........................UUUUUUUUUUUUUNNNNN.......NNNNNNNNN...............",
    ".........NNNNNNUUNNNN........................NUUUUUUUUUUUUUUUNNNN.......NNNNNNNN...............",
    "..........NNNNNNNNNN.........................NNUUUUUUUUUUUUUUNNNN........NNNNNNN...............",
    "..........NNNNNNNNNN........................NNNUUUUUUUUUUUUUUUNNN.........NNNNNN...............",
    "...........NNNNNN............................NNUUUUUUUUUUUUUUUNNN...........NNN................",
    "............NNNNNN.............................NNNUUUUUUUUUUUUNNNN............N................",
    "..............NNNNN.............................NNNNUUUUUUUUUUNNNN.............................",
    "...............NNNNN..............................NNNUUUUUUUUUUNNN.............................",
    ".................NNNNNN...........................NNNUUUUUUUUUUNN..............................",
    ".................NUUUUUNNNN........................NNUUUUUUUUUNNN..............................",
    ".................NNUUUUUUUUUNN.....................NNNUUUUUUUNNN........................U......",
    "..................NUUUUUUUUUUUNN...................NNNUUUUUUNNN.......................UUUUU....",
    "..................NNUUUUUUUUUUUUNN..................NNUUUUUNNN.......................UUUUUUUU..",
    "..................NNNUUUUUUUUUUUUUNN................NNUUUUNNNN.....................UUUUUUUUUUUU",
    "..................NNNUUUUUUUUUUUUUUNN...............NNNUUNNNN....................UUUUUUUUUUUUUU",
    "...................NNNUUUUUUUUUUUUNN................NNNUNNNN....................UUUUUUUUUUUUUU.",
    "...................NNNUUUUUUUUUUUNN..................NNNNNN......................UUUUUUUUUUUUU.",
    "....................NNNUUUUUUUUNNN...................NNNNNN......................UUUUUU..UUUU..",
    ".....................NNUUUUUUUNNN......................NNN........................UUU......UU..",
    ".....................NNUUUUUUNNN..................................................U............",
    "......................NUUUUNNNN................................................................",
    "......................NNUUNNNN.................................................................",
    "......................NNUUNNN..................................................................",
    "......................NNUUNN...................................................................",
    ".....................NNNUNNN...................................................................",
    ".....................NNNUNNN...................................................................",
    ".....................NNNNNN....................................................................",
    ".......................NNNN....................................................................",
    ".........................NN...................................................................."
  ] };

  const clouds = { x: 4, y: 13, rows: [
    ".......WWWWWWWWW....................................................................",
    "......WWWWWWWWWWW...................................................................",
    ".WWWWWWWWWWWWWWWWWW.................................................................",
    "WWWWWWWWWWWWWWWWWWWW................................................................",
    ".WWWWWWWWWWWWWWWWWW.................................................................",
    "....................................................................................",
    "....................................................................................",
    "......................................................................WWWWWWWWWWWWWW",
    "......................................................................WWWWWWWWWWWWWW",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "................................................WWWWWWWWWWWWWWWW....................",
    "...............................................WWWWWWWWWWWWWWWWWW...................",
    ".......................................CCCCCCCCCWWWWWWWWWWWWWWWW....................",
    "......................................CCCCCCCCCCCCCCCCCCCCC.........................",
    ".......................................CCCCCCCCCCCCCCCCCCC..........................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "....................................................................................",
    "...................WWWWWWWWWWWWWWWW.................................................",
    "...................WWWWWWWWWWWWWWWW................................................."
  ] };

  const glare = { x: 5, y: 6, rows: [
    "...........nnnnn",
    "...........nnnnn",
    ".........WW.....",
    "........WWW.....",
    ".......WWW......",
    "......WWW.......",
    ".....WWW........",
    "....WWW.........",
    "...WWW..........",
    "..WWW...........",
    "..WW............",
    "................",
    "................",
    "nn..............",
    "nn..............",
    "nn..............",
    "nn.............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 96;
    paint(sea);
    for (let y = -24; y <= 24; y++) {
      const half = Math.sqrt(24 * 24 - y * y);
      if (half < 1) continue;
      const row = 26 + y;
      for (let x = -Math.floor(half); x <= half; x++) {
        const longitude = Math.round(24 + Math.asin(x / half) * 96 / (2 * Math.PI));
        for (const layer of [continents, clouds]) {
          const shift = layer === clouds ? Math.round(5 * Math.sin(t * Math.PI / 48)) : 0;
          const column = (longitude + 96 - t + shift) % 96;
          const strip = layer.rows[row - layer.y];
          const color = strip && strip[column - layer.x];
          if (color) dot(26 + x, row, color);
        }
      }
    }
    paint(glare);
    return canvas;
  };
})();
return locationglobe_16bit;
}
]);
