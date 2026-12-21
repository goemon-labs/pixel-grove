window.pixelBatch("1851-16bit",[
function(){
const flyingsaucer_16bit = (() => {
  // 空飛ぶ円盤　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#514d7e", S: "#8784b4",
    A: "#babce0", C: "#dfefff", W: "#fffcf5", R: "#f53a49",
    Y: "#fff38b", a: "#242159", b: "#4438a2", c: "#326df7",
    d: "#3dc7ff", n: "#92fffe", m: "#981859"
  };

  const craft = { x: -28, y: -20, rows: [
    "........................KKKKKKKK.........................",
    ".....................KKKKKKKKKKKKKK......................",
    "...................KKKKKKcccccbKKKKKK....................",
    "..................KKKKcdddddcccccbKKKKK..................",
    ".................KKKcdddddddddcccccbKKKK.................",
    "................KKKddnnWddddddddccccbaKKK................",
    "...............KKKdnnWWWWWdddddddcAccbbKKK...............",
    "..............KKKdnnWWWWWnndddddddcAccbaKKK..............",
    "..............KKannWWWWWnnnnddddddccAcbbaKK..............",
    ".............KKKcnnWWWWnnnnnddddddcccAcbbKKK.............",
    ".............KKadnWWWWnnnnnndddddddcccAbbaKK.............",
    ".............KKcddnWWnnnnnnddddddddccccCbaKK.............",
    "............KKKcdWWnnnnnnndddddddddccccCbbKKK............",
    "...........KKKaccWWddnnnddddddddddccccccCbaKKK...........",
    "..........KKKDaccWWdddddddddddddddccccccCbaDKKK..........",
    "......KKKKKKDDaccdddddddddddddddddccccccCbaDDKKK.........",
    "....KKKKKKKDDaabccdddddddddddddddccccccbbbaaDDKKKKK......",
    "...KKKKCCCADDDaacccddAAAAAAAAAAAAAcccccaaaaaDDAKKKKK.....",
    "..KKKCCCCAADDDDAAAAAAAAAAAAAAAAAAAAAAAAAaaaDDDAAAAKKK....",
    ".KKKCCCCCCCADAAAAWWWWWWWWAAAAAAAAAAAAAAAAASDDAAACAAKKK...",
    "KKKCCCCCCCCCCSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSAACCCCAAKKKK.",
    "KKAACCCCCCCCCCSSSSSSSAAAAAAAAAAAAASSSSSSSSSAACCCCAAAAKKKK",
    "KKBAACDDDCCCCCCCaSSSSSSSSSSSSSSSSSSSSSSSaAACCCCCDDDABBBKK",
    "KKBBADmmmDCCCCCCCaaabbcSSSSSSSSSSSbbbaaaCCCCCCADmmmDSBBKK",
    "KKBBDmmmmmDACCCDDDaaabbbbcccccbbbbbbaaaDDDAAAADmmmmmDBBKK",
    "KKDBSDmmmDAAAADmmmDaaaabbbbDDDbbbbaaaaDmmmDAAAADmmmDBBDKK",
    "KKKBBSDDDBBBADmmmmmDAaaaaaDmmmDaaaaaADmmmmmDSBBBDDDBBBKKK",
    ".KKDDBBBSSSBBBDmmmDSSAAaaDmmmmmDaaSSSSDmmmDBBBSBBBBBDDKK.",
    ".KKKKDDBBBBBSSSDDDBBBBBBBBDmmmDBBBBBBBBDDDSBBBBBBBDDKKKK.",
    "..KKKKKDDDBBBBBBBBBBBSSSSSSDDDSSSSBBBBBBBBBBBBBDDDKKKKK..",
    "....KKKKKKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKKKKK....",
    "......KKKKKKKKDDDDDDDDBBBBBBBBBBBBBDDDDDDDDKKKKKKKK......",
    ".........KKKKKKKDDBBCCDDDDDDDDDDDDDSBBBDDKKKKKKK.........",
    ".............KKKKDDBBBBBBBBBBBBBBBBBBBDDKKKK.............",
    "...............KKKDDDDDDDDDDDDDDDDDDDDDKKK...............",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  const lamp = { x: -2, y: -1, rows: [
    ".YWY.",
    "RYYYR",
    ".RRR."
  ] };

  const base = { x: -9, y: 11, rows: [
    "..KKKKKKKKKKKKKKK..",
    ".KcccccccccccccccK.",
    "KcccccccccccccccccK",
    "KcccccccccccccccccK",
    "KccdddddddddddddccK",
    ".KcdddnnnnnnndddcK.",
    "..KKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const tiltRight = .1 * Math.sin(a);
    const y = Math.round(2 * Math.cos(a * 2));
    tilt(base, 0, 0, tiltRight, 0, y + (t % 4 < 2 ? 1 : 0));
    tilt(craft, 0, 0, tiltRight, 0, y);
    const lights = [[-21,4], [-12,6], [0,7], [12,6], [21,4]];
    lights.forEach(([x, h], j) => {
      const phase = (t + 24 - j * 4) % 24;
      if (phase < 8) paint(lamp, x - Math.round(h * tiltRight), h + y + Math.round(x * tiltRight));
    });
    return canvas;
  };
})();
return flyingsaucer_16bit;
},
function(){
const tank_16bit = (() => {
  // 戦車　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#302b33", B: "#575261", S: "#89848a",
    A: "#afc3e2", G: "#ffbd32", V: "#1e372e", N: "#3b6137",
    U: "#74943e", L: "#b1c961", Q: "#1b353a", z: "#97ffde"
  };

  const tracks = { x: -28, y: 4, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "...KKDDSSSKKKKKKSSSKKKKKKSSSKKKKKKSSSKKKKKKSSSDKK...",
    "..KKDDAAASSKKKKAAASSKKKKAAASSKKKKAAASSKKKKAAASSDKK..",
    ".KKDDAAADASSKKAAADASSKKAAADASSKKAAADASSKKAAADASSDKK.",
    "KKDDDSANNNSSDDSANNNSSDDSANNNSSDDSANNNSSDDSANNNSSDDKK",
    "KKDDDSDNNNDSDDSDNNNDSDDSDNNNDSDDSDNNNDSDDSDNNNDSDDKK",
    "KKDDDDSDDDSDDDDSDDDSDDDDSDDDSDDDDSDDDSDDDDSDDDSDDDKK",
    ".KKDDDDSDSDDKKDDSDSDDKKDDSDSDDKKDDSDSDDKKDDSDSDDDKK.",
    "..KKDDDDDDDKKKKDDDDDKKKKDDDDDKKKKDDDDDKKKKDDDDDDKK..",
    "...KKDDDDDKKKKKKDDDKKKKKKDDDKKKKKKDDDKKKKKKDDDDKK...",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const hull = { x: -30, y: -20, rows: [
    ".....................KKKKKKKKK..........................",
    "...................KKKKKKKKKKKKKK.......................",
    "..................KKKKUUUUUUUKKKKK......................",
    "..................KKDNUUUUUUUNNDKK......................",
    ".................KKKDNNNNNNNNNNDKKKK....................",
    "................KKKKDDDDDDDDDDDDVKKKK...................",
    "...............KKKVVVVVVVVNNNNNNNVVKKKK.................",
    "...............KKVNLLLLLLLLLLLLLUNNVKKKKK...............",
    "..............KKKVNLLLLLLLLLLLLLUUUNVVKKKK..............",
    "..............KKVNUUUUUUUUUUUUUUUUUUUVVVKKK.............",
    ".............KKKVNUUUUQzzzzzQQQUUUUUUUNVVKK.............",
    ".............KKVVUUUUUQQQQQQQQQUUUUUUUNNVKK.............",
    "............KKKVNUUUUUQQQQQQQQQUUUUUUUNNVKKK............",
    "............KKVVNNNNNNNNNNNNNNNNNNNNNNNNVVKK............",
    "...........KKKVNNNNNNNNNNNNNNNNNNNNNNNNNVVKK............",
    ".......KKKKKKVVNNNNNNNNNNNNNNNNNNNNNNNNNVVKKK...........",
    ".....KKKKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK.........",
    "....KKKKVVVVVVNNUUUUUUUUUUUUUUUUUUUUUUUUUVVVKKKKK.......",
    "...KKKVVVVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVKKKKK.....",
    "...KKVVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVKKKKK...",
    "..KKKVUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUVVKKKK..",
    ".KKKVUUUUUUDDUDDUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNNVVVKK..",
    ".KKVVNNQQQQDDQDDNNNNNNNNNNNNNNNNNNNNQQQQQQQQQNNGGGVVKKK.",
    "KKKVNNNQUUUUUUUQNNNNNNNNNNNNNNNNNNNNQUUUUUUUQNNGGGNVVKK.",
    "KKVNNNNQQQQQQQQQNNNNNNNNNNNNNNNNNNNNQQQQQQQQQNNNNNNNVKKK",
    "KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK",
    "KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const barrel = { x: 4, y: -14, rows: [
    "...KKKK..............KKKKKK..",
    "..KVVVVKKKKKKKKKKKKKKQQQQQQK.",
    ".KVLLLUVVVVVVVVVVVVVQLLLLLDDK",
    "KVVUUUUVVUUUUUUUUUUUQLLLLLDDK",
    "KVVUUUUVVNNNNNNNNNNNQNNNNNDDK",
    "KVVUUUUVVNNNNNNNNNNNQNNNNNDDK",
    "KVVVVVVVVVVVVVVVVVVVQNNNNNDDK",
    ".KVVVVVVVVVVVVVVVVVVQQQQQQDDK",
    "..KVVVVKKKKKKKKKKKKKKQQQQQQK.",
    "...KKKK..............KKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 40, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const y = Math.round(.81 * Math.sin(t * Math.PI / 6));
    paint(tracks, 0, 2);
    for (let i = 0; i < 5; i++) {
      const a = t * Math.PI / 10;
      const u = Math.round(3 * Math.cos(a)), v = Math.round(3 * Math.sin(a));
      span(-20 + i * 9 + u, 13 + v, 2, "L");
    }
    for (let i = 0; i < 10; i++) {
      const x = -21 + 4 * i - t % 4;
      span(x, 18, 2, "B");
      span(x + 1, 19, 2, "S");
    }
    paint(hull, 0, y);
    tilt(barrel, 9, -9, -.2 * pulse(t, 7, 23, 33, 51), 0, y);
    return canvas;
  };
})();
return tank_16bit;
},
function(){
const harvester_16bit = (() => {
  // コンバイン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#261b28", D: "#403047", B: "#505069", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", M: "#801932",
    E: "#c11c32", R: "#f33c3b", P: "#ff9281", H: "#783725",
    O: "#cf722e", T: "#ef9945", G: "#ffbd32", I: "#ffdc98",
    a: "#192d61", c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
  };

  const combine = { x: -32, y: -25, rows: [
    ".....................KKKKKKKKKKKKKKKKKKKKK........................",
    "....................KKKKKKKKKKKKKKKKKKKKKKK.......................",
    "...................KKKRPPPPPPPPPPPPPPRRRRKKK......................",
    "...................KKMRRRRRRRRRRRRRRRRGGGMKK......................",
    "...................KKMRRRRRRRRRRRRRRRRGGGMKK......................",
    "...................KKMMMMMMMMMMMMMMMMMMMMMKK......................",
    "...................KKKMMMMMMMMMMMMMMMMMMMKKK......................",
    ".....KKKKKKKKKKKKK..KKKDaddddDDddddddcaDDKK.......................",
    "....KKKKKKKKKKKKKKK..KKDaddddDDdddddnccDDKK.......................",
    ".KKKKKHTTTTTTTTHHKKKKKKDadddnDDddddnddcaDKKK......................",
    "KKKKKKHHHHHHHHHHHKKKKKKDaddnnDDdddndddcaDDKK......................",
    "KKDBBBBBBBBBBBBBBBBBBDKDadnnnDDddnddddcaDDKK......................",
    "KKDBBBBBBBBBBBBBBBBBBDKDannndDDdnddddddcDDKKK.....................",
    "KKDDDDDDDDDDDDDDDDDDDDKDannddDDddddddddcaDDKK.....................",
    "KKDDDDDDDDDDDDDDDDDDDDKDaddddDDdddddccccaDDKK.....................",
    "KKKERPPPPPPPPPPPPPREEEDDaddddDDdccccccccaDDKK.....................",
    ".KKERPPPPPPPPPPPPPREEEDDadddcDDccccccccccDDKKK....................",
    ".KKEERRRRRRRRRRRREEEEEDDaacccDDccccccccccDDDKK....................",
    ".KKEERRRRRRRRRRRRPPPPRDDaacccDDccccccaaaaaDDKK....................",
    ".KKEERRRRRRRRRRERPPPPRDDaacccDDaaaaaaaaaaaDDKK....................",
    ".KKEEEERRRRRRRRERPPPPRDDaaaaaDDaaaaaaaaaaaDDKK....................",
    ".KKEEEEEEEERRRDERPPPPRDDaaaaaDDaaaaaaDDDDDDDKK....................",
    ".KKMMMEEEEEEEEDERPDDDDDDaaaaaDDDDDDDDDDDDDDKKK....................",
    ".KKMMMMMMEEEEEDERPDDDDDDDDDDDDDDDDDDDDDDDDDKK.....................",
    ".KKMMMMMMMEEEEDERPPPPRDDDDDDDDDDDDDDDDDDDDDKK.....................",
    ".KKMMMEEEEEEEEEERRDDDDDDDDDDDRRRRRRRRRRRRRDKK.....................",
    ".KKMRRRRRRRRRRRRRRDDDDDDDDDRRRRRRRRRRRRRRRRKKK....................",
    ".KKMRRRRRRRRRRRRRERRRRRRRRRRRRRRRRRRRRRRGGGGKK....................",
    ".KKMRIIIIIIIIIRRRERRRRRRRRRRRRRRRRRRRRRRGGGGKKKKKKK...............",
    ".KKMRIIIIIIIIIRRREDDDDDDDDDRRRRRRRRRRRRRGGGGKKKKKKKK..............",
    ".KKMRRRRRRRRRRRRREDDDDDDDDDRRRRRRRRRRRRRRRRDDDDDKMKKK.............",
    ".KKMEEEEEEEEEEEEEEDDDDDDDDDDRRRRRRRRRRRRRRRDDDRRMMMKKKK...........",
    ".KKKMEEEEEEEEEEEEDDDDDDDDDDDDRRRRRRRRRRRRRDRRRRRRMMMKKKKKK........",
    "..KKKDEEEEEEEEEEDDDDDDDDDDDDDDDDDDDDDDDDDRRRRRRRRMMMMMKKKKKK......",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMRRRRRRRRRMMMMMMKKKKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKMRRRRRRRRRRRRMMMMKKKKKK.",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMRRRRPPPPPPRRRRRMMMKKKK",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMRRRRRRRRRPPPPPPPRMMKK",
    ".........................................KKKMMMMMMMMMMMMMMMMMMKKKK",
    "..........................................KKKMMMMMMMMMMMMMMMKKKKK.",
    "...........................................KKKKKKKMMMMMMMKKKKKK...",
    "............................................KKKKKKKKKKKKKKKKK.....",
    ".................................................KKKKKKKKK........"
  ] };

  const rear = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKDDDDDK....",
    "..KBBBBBBBDK...",
    ".KBBBBBBBBBDK..",
    ".KBBBBAAABBDDK.",
    "KBBBBCCCAABBDK.",
    "KBBBBCDDDABBDKK",
    "KBBBBCDDDABBDKK",
    "KKBBBBDDDBBDDKK",
    ".KBBBBBBBBBDKK.",
    ".KKBBBBBBBDKKK.",
    "..KKKDDDDDKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK....",
    "......KKK......"
  ] };

  const drive = { x: -11, y: -11, rows: [
    ".........KKKKK.........",
    "......KKKDDDDDKKK......",
    ".....KBBBBBBBBBDDK.....",
    "....KBBBBBBBBBBBDDK....",
    "...KBBBBBBKKKBBBBDDK...",
    "..KBBBBKKKKKKKKKBBDDK..",
    ".KBBBBKKKKSSSKKKKBBDK..",
    ".KBBBKKAAAAAAASKKKBDDK.",
    ".KBBBKKACWDDDASSKKBDDK.",
    "KKBBBKAACDDRDDASKKBDDKK",
    "KKBBKKAADDRRRDDSBKKDDKK",
    "KKBBKKAADRRRRRDSBKKDDKK",
    "KKBBKKBADDRRRDDSBKKDDKK",
    "KKDBBKKAADDRDDSBKKDDDKK",
    ".KKDBKKBBBDDDBBBKKDDKK.",
    ".KKDDKKKBBBBBBBKKKDDKK.",
    "..KKDDKKKKBBBKKKKDDKK..",
    "..KKKDDKKKKKKKKKDDKKK..",
    "...KKKDDDDKKKDDDDKKK...",
    "....KKKKKDDDDDKKKKK....",
    ".....KKKKKKKKKKKKK.....",
    ".......KKKKKKKKK.......",
    ".........KKKKK........."
  ] };

  const reel = { x: 10, y: -8, rows: [
    "......K..DDDDD..K......",
    ".....TTKDOOOOODTTK.....",
    "....KTTKKOOOOOKTTKK....",
    "....DKKKD.....DKKKD....",
    "...DOOKGDD...DDGKOOD...",
    "..DDOODDGDD..DGDDOODD..",
    "..DOO..DDGD.DDGD..OOD..",
    "..DOO...DGSSSGDD..OOD..",
    ".DKO....DCCCSSD....OKD.",
    ".TTKDDDDDCCCSSDDDDDTTK.",
    "KTTKKGGGDCCCSSDGGGKTTKK",
    ".KKKDDDDDDSSSDDDDDDKKK.",
    ".DKO.....DDDDDD....OKD.",
    "..DOO...DDDDDGDD..OOD..",
    "..DOO...DGDDDDGD..OOD..",
    "..DDOO.DDGD..DGDDOODD..",
    "...DOOOKGDD..DDGKOOD...",
    "....DOTTKD....DTTKD....",
    ".....KTTKKOOOOKTTKK....",
    "......KKKOOOOODKKK.....",
    ".......K.DDDDD..K......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 44, 1, 1);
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
    const a = t * Math.PI / 12;
    paint(combine);
    paint(rear, -21, 12);
    paint(drive, 0, 8);
    for (const [x, y, r, angle] of [[-21, 12, 4, a * 1.5], [0, 8, 8, a]]) {
      for (let i = 0; i < 6; i++) {
        const b = i * Math.PI / 3 + angle;
        disk(x + Math.round(r * Math.cos(b)), y + Math.round(r * Math.sin(b)), 1, "B");
      }
    }
    tilt(reel, 21, 2, a * .5);
    stroke(11, 7, 21, 2, 4, "D");
    stroke(11, 7, 21, 2, 2, "R");
    disk(21, 2, 2, "D");
    disk(21, 2, 1, "C");
    return canvas;
  };
})();
return harvester_16bit;
},
function(){
const sled_16bit = (() => {
  // そり　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291826", D: "#403047", M: "#7e1933", E: "#be1833",
    R: "#f53a49", P: "#ff837f", H: "#73322d", J: "#ae4f2c",
    O: "#dc7c30", T: "#fab555", I: "#ffe896", F: "#fff1ca"
  };

  const far = { x: -23, y: -8, rows: [
    "..................................................KKKK..",
    "................................................KKKKKKK.",
    "...............................................KKKKHHKK.",
    ".............KKK...............................KKHHHHKK.",
    "...........KKKKKK..............................KKHHHHKKK",
    ".........KKKKKDKK..............................KKHHHHHKK",
    ".......KKKKKDDDKK....................KKKK......KKHHHHHKK",
    ".....KKKKKDDDDDKK.................KKKKKKKK.....KKHHHHHKK",
    "....KKKKDDDDDDDKK................KKKKKMMKK.....KKHHHHHKK",
    "....KKDDDDDDDDDKK................KKMMMMMKK.....KKHHHHHKK",
    "....KKDDDDDDDDDKK................KKMMMMMKK....KKKHHHHKKK",
    "....KKKDDDDDDDDKK................KKMMMMMKK....KKHHIHHKK.",
    ".....KKDDDDDDDKKK................KKMMMMMKK..KKKKHIHHKKK.",
    ".KKKKKKDDDDDDDKKKKKKKKKKKKKKKKKKKKKMMMMMKKKKKKKHIHHHKK..",
    "KKKKKKKKDDDDDDKKKKKKKKKKKKKKKKKKKKKMMMMMKKKKKHHIHHHKKK..",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHKKK...",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHKKK....",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKKKK.....",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK......",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const posts = { x: -19, y: -4, rows: [
    "...KKKKK..........................",
    "..KMMMMMK.........................",
    "..KMMMMMK.........................",
    "..KMMMMMK................KKKKK....",
    "..KMMMMMK...............KMMMMMK...",
    "..KRRMMMK...............KMMMMMK...",
    ".KMRRMMMK...............KMREEMK...",
    ".KMRRMMMK...............KMREEMMK..",
    ".KMPPEMMKK..............KMEREEMK..",
    ".KMEEPPPPEKKK...........KMEREEMK..",
    ".KMRREEEEPPPEKKKK.......KMMREEMK..",
    ".KMRRMMKKEEEPPPPEKKKK....KMREEMMK.",
    ".KRRRMMK.KKKEEEEPPPPEKKK.KMEREEMK.",
    ".KRRMMMK....KKKKEEEEPPPEKKMEREEMK.",
    "KMRRMMMK........KKKKEEEPPPPEREEMK.",
    "KMRRMMMK............KKKEEEEPPEEMK.",
    "KMRRMMMK...............KKKKEEEEEMK",
    "KMRRMMMK..................KMEREEMK",
    "KMRRMMK...................KMMEEEMK",
    "KMMMMMK...................KMMEEEMK",
    "KMMMMMK....................KMMMMMK",
    "KMMMMMK....................KMMMMMK",
    "KMMMMMK....................KMMMMMK",
    ".KKKKK......................KKKKK."
  ] };

  const seat = { x: -33, y: -16, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "...........KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOHKK",
    "..........KKKOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJOOOOOHKKK",
    ".........KKKOOOHHOOOTTTTTTTTTTTTTTTTTTTOOOOOOJJOOOOHKKK.",
    "........KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK..",
    "........KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    ".......KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOHKK....",
    "......KKKOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJOOOOOHKKK....",
    ".....KKKOOOHHOOOTTTTTTTTTTTTTTTTTTTOOOOOOJJOOOOHKKK.....",
    "....KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK......",
    "....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.......",
    "...KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOHKK........",
    "..KKKOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJOOOOOHKKK........",
    ".KKKOOOHHOOOTTTTTTTTTTTTTTTTTTTOOOOOOJJOOOOHKKK.........",
    "KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK..........",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...........",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK............",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK............",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK............",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const runner = { x: -32, y: -4, rows: [
    ".....................................................KKK.....",
    "....................................................KKKKK....",
    "...................................................KKKHKKKK..",
    "..................................................KKKHHHKKKK.",
    ".................................................KKKHTHHHHKKK",
    ".................................................KKHHTTTHHHKK",
    ".................................................KKKHHTTTHHKK",
    "..................................................KKHHTTTHHKK",
    "..................................................KKKHTTTHHKK",
    "...................................................KKHTTTTHKK",
    "...................................................KKHTTTTHKK",
    "...................................................KKHFTTTHKK",
    "..................................................KKKTFTTTHKK",
    ".................................................KKKHFTTTHKKK",
    "...............................................KKKKKTFTTTHKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKTTFTTTHKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKTTTTTTTHHKK..",
    "KKHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHHHKKK..",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHKKK...",
    "KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHKKK....",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKKKK.....",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK......",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 44, 1, 1);
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const travel = pulse(t, 1, 21, 27, 55);
    const x = Math.round(5 * travel);
    const lift = pulse(t, 10, 18, 23, 33) - .31 * pulse(t, 32, 36, 37, 42);
    const rise = u => -.1 * Math.max(0, u + 8) * lift;
    wave(far, u => rise(u) - 1, x);
    wave(posts, rise, x);
    wave(seat, u => rise(u) + .94 * Math.max(0, 1 - Math.abs(u + 7) / 19) * lift, x);
    wave(runner, rise, x);
    return canvas;
  };
})();
return sled_16bit;
},
function(){
const chairlift_16bit = (() => {
  // スキーリフト　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201c2b", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", a: "#1b305c",
    b: "#1e489f", c: "#277ce6", d: "#65cafe", n: "#bffbff"
  };

  const framePart = { x: -19, y: -28, rows: [
    "..............KKKKKKKKKKKKKKKK.........",
    ".............KKKKKKKKKKKKKKKKKK........",
    "............KKKDDDDDDDDBBBDDDKKK.......",
    "...........KKKSSAAAAAAABBBAAASKKK......",
    "...........KKDSSSSSSSSSBBBSSSSDKK......",
    "...........KKDSSSSSSSSSBBBSSSSDKK......",
    "...........KKDSSSSSSSSSBBBSSSSDKK......",
    "...........KKKDDDDDDDDDDDDDDDDKKK......",
    "...........KKKKDSSSDDDDDDDDDDKKK.......",
    "..........KKKKASSSDKKKKKKKKKKKK........",
    ".........KKKDASSSDKKKKKKKKKKKK.........",
    "........KKKDASSSDKKK...................",
    ".......KKKDASSSDKKK....................",
    ".....KKKKDASSSDKKK.....................",
    "....KKKKDASSDDKKK......................",
    "...KKKDSASSDDKKK.......................",
    "..KKKDSSSSDDKKK........................",
    "..KKDSSSSDDKKK.........................",
    "..KKDCSSDDKKK..........................",
    "..KKDCSSDDKK...........................",
    "..KKDCSSDDKK...........................",
    "..KKDCSSDDKK...........................",
    ".KKKDCSSDDKK...........................",
    "KKKKDaaaDDKK...........................",
    "KKaaaabbaDKKK..........................",
    "KKabbccbbaaKKK.........................",
    "KKacccccbbaaKK.........................",
    "KKaccccccbbaKKK........................",
    "KKaccccccbbaaKK........................",
    "KKacccccccbaaKK........................",
    "KKaaccccccbaaKK........................",
    "KKaaccccccbbaKKK.......................",
    "KKaaccccccbbaaKK.......................",
    "KKKacccccccbaaKK.......................",
    ".KKacccccccbaaKK.......................",
    ".KKacccccccbaaKKK......................",
    ".KKacccccccbaaaKKKKKKKKKKKKKKKKKKKKK...",
    ".KKabcccccccaaaKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKaacccccccbaaaaaaaaaaaaaaaaaaaaaaKKK.",
    ".KKaacccccccbaaaaaaaaaaaaaaddddddbbaKK.",
    ".KKaaccccccbbaadddddnnnnnnndddddddbaKKK",
    ".KKaabcccdddnnnnnnnndddddddddddddddbaKK",
    ".KKaabbcbbddddddddddddddddddddddbbbbaKK",
    ".KKKaabbbbddddddddddbbbbbbbbbbbbbbbbKKK",
    ".KKKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK.",
    ".KKDDDDaabbbbbbbbbbbbbbDDDDDDDDDDDDKKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "..KKKDDDDDDSSSSSSSSSSSSSSSSSSSDDDKKK...",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "....KKKKDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const guard = { x: -16, y: 0, rows: [
    "...KKK..............................",
    "..KSSSK....................KKKKKKK..",
    ".KAWWSSKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KDAWWSSDSSSSSSSSSSSSSSSBBBKKBBBBBBKK",
    "KDAAASSDBBBBBBBBBBBBBBBBBBKKBBBBBBKK",
    "KDDSSSDDDDDDDDDDDDDDDDDDDDKKKKKKKKKK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKK",
    "..KDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKK.....................KKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 36, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const swing = .096 * Math.sin(2 * a);
    const lift = pulse(t, 6, 24, 31, 52);
    tilt(framePart, 1, -23, swing);
    tilt(guard, -12, 4, swing - .43 * lift, Math.round(-27 * swing), Math.round(-13 * swing));
    return canvas;
  };
})();
return chairlift_16bit;
},
function(){
const washboard_16bit = (() => {
  // 洗濯板　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301d28", H: "#713522", J: "#9e512a", O: "#cb7634",
    T: "#e9a14a", I: "#ffd687", F: "#fff4c4"
  };

  const board = { x: -20, y: -27, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK..",
    ".KKKJOIIIIIIIIIIIIIIIIIOOOOOIIIIIOJJHKKK.",
    "KKKJOTIIIIIIIIIIIIIIIIIIIIIIIIIIITOJJHKKK",
    "KKJOTTTTTTTTTHHHHHHHHHHHHHHTTTTTTTTOJJHKK",
    "KKJOTTTTTTTTHKKKKKKKKKKKKKKHTTTTTTTOJJHKK",
    "KKJOTTTTTTTHKK............KKHTTTTTTOJJHKK",
    "KKJOTTTTTTHKK..............KKHTTTTTOJJHKK",
    "KKJOTOOTTTHKK..............KKHTJTTTOJJHKK",
    "KKJOTOOTTTTHKK............KKHTTTJTTOJJHKK",
    "KKJOTOOTTTTTHKKKKKKKKKKKKKKHTTTTTTTOJJHKK",
    "KKJOTTTTTTTTTHHHHHHHHHHHHHHTTTTTTTTOJJHKK",
    "KKJOTTTTTTTTTTTIIIIIIIIIIIIITTTTTTTOJJHKK",
    "KKJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJJHKK",
    "KKJOOTTTJJJJJJJJJJJJJJJJJJJJJJJJTTOOJJHKK",
    "KKJOIITTHTIIIIIIIITTTTTTTTTTTOOHTOOOJJHKK",
    "KKJOIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTOJJHKK",
    "KKJOIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTOJJHKK",
    "KKJOIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTHJJHKK",
    "KKJOIIOOHTIIIIIIIITTTTTTTTTTTOOHOTTHJJHKK",
    "KKJOIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTHJJHKK",
    "KKJOIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTHJJHKK",
    "KKJOIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTHJJHKK",
    "KKJOIIOOHTIIIIIIIITTTTTTTTTTTOOHOTTHJJHKK",
    "KKJOIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTHJJHKK",
    "KKJOIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTHJJHKK",
    "KKJOIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTHJJHKK",
    "KKJOIIOOHTIIIIIIIITTTTTTTTTTTOOHOTTHJJHKK",
    "KKJOIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTHJJHKK",
    "KKJOIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTHJJHKK",
    "KKJOIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTHJJHKK",
    "KKJJIIOOHTIIIIIIIITTTTTTTTTTTOOHOTTHJJHKK",
    "KKJJIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTHJJHKK",
    "KKJJIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTHJJHKK",
    "KKJJIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTHJJHKK",
    "KKJJIIOOHTIIIIIIIITTTTTTTTTTTOOHOTTHJJHKK",
    "KKJJIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTHJJHKK",
    "KKJJIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTHJJHKK",
    "KKJJIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTHJJHKK",
    "KKJJIIOOHTIIIIIIIITTTTTTTTTTTOOHOTTHJJHKK",
    "KKJJIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTOJJHKK",
    "KKJJIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTOJJHKK",
    "KKJJIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTOJJHKK",
    "KKJOIIOOHTIIIIIIIITTTTTTTTTTTOOHOTTOJJHKK",
    "KKJOIIOOHOOOOOOOOOOOOOOOOOOOOOOHOTTOJJHKK",
    "KKJOIIOOJJJJHHHHHHHHHHHHHHHHHHHHOTTOJJHKK",
    "KKJJIIOOJJJJJJJJJJJJJJJJJJJJJJJJOTTJJJHKK",
    "KKJJJOIIIIIIIIIIIIIIIIIIITTTTTTTTOJJJJHKK",
    "KKHJJJTTTTTHHHHHHHHTTTTTTTTTTTTTTJJJJHHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK",
    ".KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const tiltDown = pulse(t, 4, 25, 31, 55);
    const sy = 1 - .11 * tiltDown;
    stretch(board, 0, 24, 1, sy);
    const sweep = t / 3;
    for (let i = 0; i < 8; i++) {
      const k = Math.round(sweep - i);
      if (k < 0 || k > 6) continue;
      const y = Math.round(24 + (-35 + 4 * i) * sy);
      span(-10 + k * 2, y, 6, k === 3 ? "F" : "I");
    }
    return canvas;
  };
})();
return washboard_16bit;
},
function(){
const ironingboard_16bit = (() => {
  // アイロン台　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241e32", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", Q: "#1f426c",
    Z: "#206894", c: "#539fe4", d: "#87d9ff", n: "#bcf5ff"
  };

  const top = { x: -32, y: -19, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..KKKKddddddddddddddddddddddddddddddddddddddddddKKKKKK.........",
    ".KKKKdddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddKKKKKK.......",
    "KKKQcddWWWWWWWWWWWWWWnnnnnnnnnnnnnnnnnnnnnnnnnnnndddQKKKKK.....",
    "KKQcddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddQKKKK....",
    "KKQddddddddddddddddddddddddddddddddddddddddddddddddddddQQKKKK..",
    "KKQcdddddddddddddddddddddddddddddddddddddddddddddddddddddQKKKK.",
    "KKQcccddddddddddddddddddddddddddddddddddddddddddddddddddddcQKKK",
    "KKQZccccccccccccccccccccccccccccccccccccccccccccccccccccccccQKK",
    "KKQZZZccccccccccccccccccccccccccccccccccccccccccccccccccZZQQKKK",
    "KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKKKK.",
    "KKKQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQKKKK..",
    ".KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKK....",
    "..KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKKKKK.....",
    "...KKKKKKKAAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKAAAAAAKKKKKKKKK.......",
    "....KKKKKKAAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKAAAAAAKKKKK...........",
    "........KKKKKKKKKKK....................KKKKKKKKKK..............",
    ".........KKKKKKKKK......................KKKKKKKK..............."
  ] };

  const foot = { x: -6, y: -3, rows: [
    "..KKKKKKKKKK..",
    ".KDDDDDDDDDDK.",
    "KDBAAAAAAABBDK",
    "KDBBBBBBBBBBDK",
    "KDBBBBBBBBBBDK",
    ".KDDDDDDDDDDK.",
    "..KKKKKKKKKK.."
  ] };

  const joint = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KSSSK..",
    ".KACCSSK.",
    "KDACCSSDK",
    "KDAAASSDK",
    "KDDSSSDDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 72;
    const lower = pulse(t, 4, 26, 38, 65);
    const topY = -4 + Math.round(lower * 7);
    const footY = 19;
    const run = Math.round(Math.sqrt(40 * 40 - (footY - topY) ** 2) / 2);
    for (const side of [-1, 1]) {
      const x = run * side;
      stroke(x - 3, topY, -x - 3, footY, 6, "K");
      stroke(x - 3, topY, -x - 3, footY, 3, side === 1 ? "A" : "B");
      stroke(x - 3, topY - 1, -x - 3, footY - 1, 1, side === 1 ? "W" : "S");
      paint(foot, -x - 3, footY);
    }
    paint(joint, -3, Math.round((topY + footY) / 2));
    paint(top, 0, topY + 4);
    return canvas;
  };
})();
return ironingboard_16bit;
},
function(){
const windowblinds_16bit = (() => {
  // ブラインド　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#363048", B: "#59617b", S: "#839ab1",
    A: "#b3c7df", C: "#deeaf5", W: "#fffdfa", T: "#ef9945",
    I: "#ffdc98"
  };

  const frameBar = { x: -25, y: -23, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".KBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASBBK.",
    "KDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBBDK",
    "KDBSSDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDSSSBBDK",
    "KDBSSDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDAAASSSBBDK",
    "KDBSSDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDSSSBBDK",
    "KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KDDDDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDDDDDDK..",
    "...KKKKKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKKKKK...",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    ".......KBBK...........................KBBK.........",
    "....KKKKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKKK.....",
    "...KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAK....",
    "..KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK...",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const slat = { x: -23, y: -1, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KCWWWAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWCCAAK.",
    "KBCWWWAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWCCAABK",
    "KBCCCCAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAACCCAABK",
    "KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const pull = { x: -1, y: 0, rows: [
    "..KKK..",
    ".KTTTK.",
    "KDITTDK",
    "KDITTDK",
    "KDITTDK",
    "KDTTTDK",
    "KDDDDDK",
    ".KDDDK.",
    "..KKK.."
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
    const t = frame % 64;
    const open = pulse(t, 3, 22, 33, 55);
    paint(frameBar);
    for (let i = 0; i < 7; i++) {
      const y = -14 + i * 5;
      if (open > .68) {
        span(-22, y + 1, 44, "B");
        span(-21, y + 2, 42, "W");
        span(-22, y + 3, 44, "D");
      } else {
        stretch(slat, 0, 2, 1, 1 - open * .41, 0, y);
      }
    }
    const drop = Math.round(6 * open);
    stroke(24, -17, 24, 11 + drop, 2, "B");
    paint(pull, 22, 10 + drop);
    return canvas;
  };
})();
return windowblinds_16bit;
},
function(){
const doorknob_16bit = (() => {
  // ドアノブ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321b25", W: "#fffcf5", H: "#743525", J: "#a44e25",
    O: "#c37523", T: "#e39935", G: "#ffc346", Y: "#ffdd65",
    I: "#ffe991", F: "#fff3c8"
  };

  const plate = { x: -27, y: -25, rows: [
    "..................KKKKKKK..................",
    "..............KKKKKKKKKKKKKKK..............",
    "............KKKKKKKHHHHHKKKKKKK............",
    "...........KKKKHHHTTTTTHHHHHKKKK...........",
    ".........KKKKHJTTTIIIIITTTJHHHKKKK.........",
    "........KKKKJTIIIIIIIIIIIIITJHHKKKK........",
    ".......KKKHTIIIIIIIIIIIIIIIIITHHHKKK.......",
    "......KKKHTIIIIIIIOOOOOIIIIIIITHHHKKK......",
    "......KKHIIIIIIOOOOJTHTTTOIIIIIIHHHKK......",
    ".....KKKIIIIFFOOJTTTFFHTTTTTIIIIIHHKKK.....",
    "....KKKJIIIFFFOJTTTHHHHHTTTTTIIIIJHHKKK....",
    "...KKKJIIIIFFJJTTTTTHHHTTTTTTTIIIIJHHKK....",
    "...KKJIIIIFFFJTTTTTTTHTTTTTTTTTIIIIJHKKK...",
    "..KKKJIIIFFFJTTTTTTTTTTTTTTTTTTTIIIJHHKK...",
    "..KKJIIIFFFJTTTTTTTHHHHHHHHHHHHHHIIIJHKKK..",
    "..KKJIIIFFJTTTTTTTHHHHHHHHHHHHHHHHIIJHHKK..",
    ".KKKIIIFFFJTTTTTTHHHHHHHHHHHHHHHHHHIIHHKKK.",
    ".KKJIIFFFJJTTTTTHHHHHHHHHHHHHHHHHHHHIJHHKK.",
    ".KKJIIFFJJTTTTTTGGGGGGGGGGGGGGGHHHHHIJHHKK.",
    ".KKIIIOOJJTTTTTTGGGGGGGGGGGGGGGHHHHHIIHHKK.",
    "KKKIIIOOJJTTTTTTGGGGGGGGGGGGGGGHHHHHIIHHKK.",
    "KKJIIIOOJTTTTTTTGGGGGGGGGGGGGGGHHHHHIIJHKKK",
    "KKJIIOOJJTTTTTTTGGGGGGGGGGGGGGGHHHHHIIJHHKK",
    "KKJIIOOJJTTTTTTTHHHHHHHHHHHHHHHHHHHHIIJHHKK",
    "KKJIIOOJJTTTTTTTHHHHHHHHHHHHHHHHHHHHIIJHHKK",
    "KKJIIOOJJTTTTTTTHHHHHHHHHHHHHHHHHHHHIIJHHKK",
    "KKJTIOOJJTTTTTTTHHHHHHHHHHHHHHHHHHHHITJHHKK",
    "KKJTIOOJJTTTTTTTHHHHHHHHHHHHHHHHHHHHITJHHKK",
    "KKHJIOOJJJTTTTTTHHHHHHHHHHHHHHHHHHHHIJHHHKK",
    "KKKJTIOOJJTTTTTTHHHHHHHHHHHHHHHHHHHHTJHHKKK",
    ".KKJTIOOJJTTTTTTJJJJJJJJJJJJJHHHHHHHTJHHKK.",
    ".KKJTTOOJJJTTTTTJJJJJJJJJJJJJHHHHHHHTJHHKK.",
    ".KKHJTOOJJJTTTTTJJJJJJJJJJJJJHHHHHHHJHHHKK.",
    ".KKHJTTOOJJTTTTTJJJJJJJJJJJJJHHHHHHHJHHHKK.",
    ".KKKJTTOOJJJTTTTJJJJJJJJJJJJJHHHHHHTJHHKKK.",
    "..KKHJTTOOJJJTTTTTHHHHHHHHHHHHHHHHTJHHHKK..",
    "..KKKJTTOOOJJJTTTTTHHHHHHHHHHHHHHTTJHHKKK..",
    "...KKHJTTOOJJJJTTTTTTTTTTTTTTTJJTTJHHHKK...",
    "...KKKHJTTOOJJJJTTTTTHTTTTTTTJJTTJHHHKKK...",
    "....KKHHTTTOOJJJJTTTIIHTTTTTJJTTTHHHHKK....",
    "....KKKHHTTTOOOJJJJHHHHHTJJJOTTTHHHHKKK....",
    ".....KKKHHTTTOOOJJJJHHHJJJJOTTTHHHHKKK.....",
    "......KKHHHTTTTOOOOJJHJJOOTTTTHHHHHKK......",
    "......KKKHHHJTTTTTOOOOOTTTTTJHHHHHKKK......",
    ".......KKKHHHHJTTTTTTTTTTTJHHHHHHKKK.......",
    "........KKKKHHHHHHTTTTTHHHHHHHHKKKK........",
    ".........KKKKHHHHHHHHHHHHHHHHHKKKK.........",
    "...........KKKKHHHHHHHHHHHHHKKKK...........",
    "............KKKKKKKHHHHHKKKKKKK............",
    "..............KKKKKKKKKKKKKKK..............",
    "..................KKKKKKK.................."
  ] };

  const knob = { x: -12, y: -19, rows: [
    "...............KKKKKKKK................",
    "...........KKKKKKKKKKKKKKKK............",
    ".........KKKKKKKTTTTTOKKKKKKK..........",
    ".......KKKKKTTTGGGGGTTTTTOKKKKK........",
    "......KKKKTGGYYYYYGGGGGGTTTOKKKK.......",
    ".....KKKTYYYYYYYYYYYYYGGGGTTTOKKK......",
    "....KKKGYYYYYYYYYYYYYYYGGGGGTTOKKK.....",
    "...KKKGYYYYYYYYYYYYYYYYYGGGGGTTOKKK....",
    "..KKKGYYYYWWWWWWYYYYYYYGGGGGGFFFFKKK...",
    "..KKGYYYYFFWWWWWYYYYGGGGGGGGGFFFFOKK...",
    "..KKGYYYFFFYYYYYYYYGGGGIIIGGGFFFFOKKK..",
    ".KKKGYYYFFYYYYYYYYGGGIIITTTIGGGTTOOKKK.",
    ".KKGGGYFFFYYYYYYYGGGIITTTTTTTGGGTTOJKK.",
    ".KKGGGFFFYYYYYYYYGGIITTTTTTTTTGGTTOJKK.",
    ".KKGGGFFYYYYYYYYGGIIITTTTTTTTTIGGTOOKK.",
    "KKKTGGGGGYYYYYYYGGIITTTTTTTTTTTGGTOOKKK",
    "KKJTGGGGGGGGGYYOGIIITTTTTTTTTTTIGTOOJKK",
    "KKJOGGGGGOOOOOOGGIITTTTTTTTTTTTTGGOOJKK",
    "KKJOTGOOOOOOOOOGGIITTTTTTTTTTTTTGGOOJKK",
    "KKJJOOOOOJJJJJJGGIITTTTTTTTTTTTTGGOOJKK",
    "KKJJOOJJJJJJJJJGGIITTTTTTTTTTTTTGGJOOKK",
    "KKHJTJJJJJJJJJJGGOITTTTTTTTTTTTTGGJJHKK",
    "KKKTTTJJJJJJJJJTGGIITTTTTTTTTTTGGTJTKKK",
    ".KKJTTTTTJJJJJJJGGOITTTTTTTTTTTGGTTJKK.",
    ".KKJTTTTTTTTTTTJGGOOITTTTTTTTTOGGTTJKK.",
    ".KKHJITTTTTTTTTTTGGOOTTTTTTTTTGGTIJHKK.",
    ".KKKHJIIITTTTTTTTGGGOOTTTTTTTGGGIJHKKK.",
    "..KKHJJIIIIIIIITTTGGGOOOTTTOGGGTJJHKK..",
    "..KKKHJJJIIIIIIIIITGGGGOOOGGGGTJJHKKK..",
    "...KKHHJJJJIIIIIIIITGGGGGGGGGTJJHHKK...",
    "...KKKHHJJJJJJJJIIIITTTGGGTTTJJHHKKK...",
    "....KKKHHJJJJJJJJJJJJJJTTTJJJJHHKKK....",
    ".....KKKHHHJJJJJJJJJJJJJJJJJHHHKKK.....",
    "......KKKHHHHJJJJJJJJJJJJJHHHHKKK......",
    ".......KKKKHHHHHHJJJJJHHHHHHKKKK.......",
    "........KKKKKHHHHHHHHHHHHHKKKKK........",
    "..........KKKKKKKHHHHHKKKKKKK..........",
    "............KKKKKKKKKKKKKKK............",
    "................KKKKKKK................"
  ] };

  const slot = { x: 10, y: -6, rows: [
    "..HH..",
    ".HKKH.",
    "HKKKKF",
    "HKKKKF",
    "HKKKKF",
    "HKKKKF",
    "HKKKKF",
    "HJJKKF",
    "HKKKKF",
    "HKKKKF",
    ".KKKKF",
    "..KK.."
  ] };

  const glint = { x: -5, y: -14, rows: [
    "............FFF",
    "...............",
    "...............",
    ".....WW........",
    "....WWW........",
    "..WWWW.........",
    ".WWWW..........",
    ".WW............",
    "...............",
    "YY.............",
    "YY............."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const turn = pulse(t, 4, 21, 31, 50);
    paint(plate);
    paint(knob);
    tilt(slot, 13, 0, 1.15 * turn);
    tilt(glint, 7, 0, turn * .34);
    return canvas;
  };
})();
return doorknob_16bit;
},
function(){
const powerstrip_16bit = (() => {
  // 電源タップ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221c2a", D: "#403047", B: "#515675", S: "#8293b5",
    A: "#b2c5e0", C: "#deeafa", W: "#fffcf5", M: "#7e1933",
    E: "#be1833", R: "#f53a49", P: "#ff837f", G: "#ffbd32",
    Y: "#fff38b", F: "#fff1ca", o: "#ff6b22"
  };

  const cord = { x: -32, y: -14, rows: [
    ".......KKK............",
    "......KBBBK...........",
    ".....KBBBCBK..........",
    "....KBBBCCCBK.........",
    "....KBBCCCCCK.........",
    "....KBBCCCCCK.........",
    "....KBBCCCCCK.........",
    "...KBBBCCCCCK.........",
    "...KBBCCCCCBK.........",
    "...KBBCCCCCK..........",
    "...KBBCCCCCK..........",
    "...KBBCCWCCK..........",
    "..KBBBCCWCCK..........",
    "..KBBCCWCCBK..........",
    ".KBBBCCWCCK...........",
    ".KBBCCWCCBK...........",
    "KBBBCCWCCK............",
    "KBBCCWCCBK............",
    "KBBCCWCCK.............",
    "KBBCCCCCBK............",
    "KBBBCCCCCK............",
    ".KBBCCCCCK............",
    ".KBBCCCCCK...KKKKKK...",
    ".KBBCCCCCBKKKBCCCCBK..",
    ".KBBBCCCCCCCCCCCCCCBK.",
    "..KBBBCCCCCCCCCCCCCCBK",
    "...KBBBCCCCCCCCCCCCBBK",
    "....KBBBCCCCCCCCCCBBBK",
    ".....KBBBCCCCCBBBBBBK.",
    "......KBBBBBBBBBBBBK..",
    ".......KBBBBBBBKKKK...",
    "........KKKKKKK......."
  ] };

  const strip = { x: -29, y: -23, rows: [
    "............................................K.............",
    "...........................................KKKKKK.........",
    ".........................................KKKKKKKKKK.......",
    ".......................................KKKKWWWBBKKKK......",
    "......................................KKKKWCCWWWABKK......",
    "....................................KKKKWWCCWWWWABBKK.....",
    "...................................KKKWWCCDDDWDWWABKKK....",
    ".................................KKKKWWCCDDDDDDWWWABKK....",
    "................................KKKWWCCDDDDDDDDDWWABBKK...",
    "..............................KKKKWWCDDDDDDDDDDDWWWABKKK..",
    "............................KKKKWWCCDDDDDDDDDDDDDWWAABKK..",
    "...........................KKKKWCCWDDDDDDDDDDDDDDCWAABKKK.",
    ".........................KKKKWWCCWWDDDDDDDDDDDDDDCWAASBKK.",
    "........................KKKWWCCWWWWDDDDDDDDDDDDDDCCASBBBKK",
    "......................KKKKWWCCWWWWWDDDDDDDDDDDDDCCCCSSBBKK",
    ".....................KKKWWCCAAWAAWWWDDDDDDDDDDDCCCAASBBBKK",
    "...................KKKKWWCCAWWWWWAWWDDDDDDDDDCCCCAASSSBKKK",
    "..................KKKWWCCAAWWKDWWAAWWDDDDDDCCCCAASSSSBBKK.",
    "................KKKKWWCWWWWWWKDDWWAWWWCDDDCCCCASSSSBBBBKK.",
    "..............KKKKWWCCWWAWDDWWKDWWWAWCCCCCCCAASSSSBBBKKKK.",
    ".............KKKKWCCAWWWAWKDWWWDDWWCCCCCCCCASSSSBBBBKKK...",
    "...........KKKKWWCCAAWWAAWKKDWWDDDWCCCCCCAASSSSBBBKKKK....",
    "..........KKKWWCCAAWWWWWAAWKDWWWWWACCCCAASSSSBBBBKKK......",
    "........KKKKWWCCAWWKKDWWAAAWDDWWAACCCCAASSSBBBBKKKK.......",
    ".......KKKWWCCWAWWWWKDWWWAAWDWWAACCCAASSSSBBBBKKK.........",
    ".....KKKKWWCWWWAKDWWWKDWWAACAAACCCCAASSSBBBBKKKK..........",
    "....KKKWWCCAWWWWWKDWWKDDWWCCCCCCCAASSSSBBBKKKK............",
    "..KKKKWWCAAWAWAAWKDDWWDDWWCCCCCCASSSSBBBBKKKK.............",
    ".KKKWWCCAAWWWWAAAWKDWWWWAACCCCAASSSSBBBKKKK...............",
    ".KKWCCAAWWKDDWWAAWDDDWWAACCCAASSSSBBBBKKK.................",
    ".KKWWWAWWWWKDWWWAAWDWAACCCCAASSSBBBBKKKK..................",
    ".KKWWWAKDWWKKDWWAACAAACCCAASSSSBBBBKKK....................",
    "KKKWWAWKKDWWKDWWACCCCCCCAASSSBBBBKKKK.....................",
    "KKAWWWAWKDWWWDDWACCCCCAASSSSBBBBKKK.......................",
    "KKKAWWAWWKDWWWWAACCCCAASSSBBBBKKKK........................",
    ".KKAAWWAWDDDWWACCCCAASSSSBBBKKKK..........................",
    "..KKAWWWAWWWAACCCCASSSSBBBBKKKK...........................",
    "..KKKAWWAACACCCCAASSSSBBBKKKK.............................",
    "...KKAWWWWCCCCAASSSSBBBBKKK...............................",
    "....KKAAWWWCCAASSSBBBBKKKK................................",
    "....KKKAAAAAASSSSBBBBKKK..................................",
    ".....KKSSSAASSSBBBBKKKK...................................",
    ".....KKKBSSSSSBBBKKKK.....................................",
    "......KKBBBBBBBBKKKK......................................",
    ".......KKKBBKBKKKK........................................",
    ".......KKKKKKKKK..........................................",
    "..........K.KKK..........................................."
  ] };

  const off = { x: 7, y: -16, rows: [
    "......RRPM...",
    ".....RRPPMM..",
    "...RRRRRPPM..",
    "..EERWRRPPPM.",
    "MEEERWWRRRRMM",
    "MEEEERRRRREE.",
    "MMEEEERREEMM.",
    "MMMEEEREMM...",
    ".MMEEEEMM....",
    ".MMMEMM......",
    "..MMMM......."
  ] };

  const on = { x: 7, y: -16, rows: [
    "......EEMM...",
    ".....EEEMMM..",
    "...ooEEEEMM..",
    "..ooFoEEEEMM.",
    "GGYYFooEEEMMM",
    "GYYYYFoEEEEM.",
    "MGYYooooEEMM.",
    "MGGGGooEMM...",
    ".MGGGGEMM....",
    ".MMGGMM......",
    "..MGMM......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 39, 1, 1);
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
    const t = frame % 64;
    const push = pulse(t, 6, 16, 36, 46);
    paint(cord, -2, 3);
    paint(strip);
    paint(push > .55 ? on : off, 0, Math.round(push));
    if (t > 14 && t < 39) {
      const radius = Math.round(pulse(t, 14, 18, 20, 25) * 2);
      shine(10, -10, radius, "Y");
    }
    return canvas;
  };
})();
return powerstrip_16bit;
}
]);
