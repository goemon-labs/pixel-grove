window.pixelBatch("1001-16bit",[
function(){
const baby_16bit = (() => {
  // 赤ちゃん　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", B: "#304478", S: "#5b8ccb", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", P: "#ff8473", H: "#913f2c",
    J: "#914625", O: "#ca7026", T: "#ea9647", I: "#ffbb83",
    F: "#ffebc1", c: "#369be4", d: "#6bcfff", n: "#b7f4ff",
    p: "#ff9a81", s: "#f19162", t: "#ffd19b"
  };

  const seat = { x: 3, y: 23, rows: [
    ".....................KKKKKKK...................",
    "...........KKKKKKKKKKKKKKKKKK..................",
    ".....KKKKKKKKKKKKKKKKKBBBBBKKK.................",
    "....KKKKKKKKBBBBBBBBBBBBBBBBKKK................",
    "....KKBBSSSSSSSSSSSCCCCCCCCCBKK................",
    "...KKKBBSCCCCCCCCCCCCCCCCCCCBKKK...............",
    "...KKBBcccCCCCCCCCCCCCCCCCCCSBKKK..............",
    "..KKKBBddddCWWCCCCCCCCCCCCCCSBBKK..............",
    "..KKBBcdddddWWWCCCCCCCCCCCCcSSBKKK.............",
    ".KKKBBcdddddnWWWWCCCCCCCCCCccSBBKK.............",
    ".KKBBScdddddnnWWWWCCCCCCCCCccSBBKK.............",
    ".KKBBScdddddnnnCWWWWWWWWCCCdccSBKKK..KKKKK.....",
    ".KKBBccddddnnnnnCWWWWWWWCnddccSBBKKKKKKKKKKK...",
    ".KKBBcdddddnnnnnnnnCCCCnnnnddcSBBKKKKKsssKKKK..",
    ".KKBBcdddddnnnnnnnnnnnnnnnnddcSccdddtFFFtssKKK.",
    ".KKBBcdddddnnnnnnnnnnnnnnnnndcdddddtFFFFFtsHKK.",
    "KKKBccddddddnnnnncccccnnnnnncdddddttFFFPFItsKK.",
    "KKBBccdddddddnccdddddccccnncddddddttFFFFPIFsKKK",
    "KKBBScddddddcddnnnnnddddsssssdddddtttFFIIIFIHKK",
    "KKBBSccddddcdnnnWWWnnntFFFtttsddddtttttIIIIIHKK",
    "KKBBSScSSdddnWWWWWWnntHFFFFFttsdHHtttttIIIIIHKK",
    "KKBBBSSSSSdnnWWWWnnnnFHFFFFPttssHHdtttttIIIHKKK",
    "KKKBBBSSSSddnnnnnnnnttHFFFFIPIFsHHdHtttttIsHKK.",
    ".KKKBBBSccdddnnnnnnnttHFFFIIIIFsHccHHHsssHHHKK.",
    "..KKKBBBScBddddnnnnnttHttIIIIIIIHcccHHHHHHHKKK.",
    "...KKKKBBSScddddddddHtHttIIIIIIIHBBBBBHHHKKKK..",
    "....KKKKBBBBcddddddddtHttIIIIIIIBBBKKKKKKKKK...",
    "......KKKKKKBBccdddddHHtttIIIIIHKKKKKKKKKK.....",
    ".......KKKKKKKBBBcccccHHsssIIIHKKKKK...........",
    "...........KKKKKKBBBBBKHHHHHHHKKK..............",
    ".............KKKKKKKKKKKKHHHKKKK...............",
    "................KKKKKKKKKKKKKKK................",
    "........................KKKKK.................."
  ] };

  const backArm = { x: 28, y: 28, rows: [
    "....KKK.........KKK.....",
    ".KKKSSSKKK...KKKsssKK...",
    "KdddSSSSSSKKKtttttttsK..",
    "KddddddSSSSSStFFIFFtssK.",
    "KddddddddSSSttIIFFFttsK.",
    "KSdddddddddSttFFFFFttsHK",
    "KSddddddddddtttttttttsHK",
    "KSddddddddddHtIIItttssHK",
    "KSdddddddddSSIIIIIttsHK.",
    "KSSSdddddddSSHIIIssHHHK.",
    "KSSSSSSSddSSSSHHHHHHHK..",
    ".KKKKKKKSSSSSSSSHHHKK...",
    "........KKKKKKKKKKK....."
  ] };

  const head = { x: -1, y: -2, rows: [
    ".........................KKKKKK..............",
    ".....................KKKKKKKKKKK.............",
    ".................KKKKKKKKKHHHHKKK............",
    "...............KKKKKKKHHHHOOOOHKKK...........",
    ".............KKKKKtttHOTTOOOOOOHKKKK.........",
    "...........KKKKKttttHOTTTOHHHHOOHKKKK........",
    "..........KKKKttttttOTTTHFFHHHHHtttKKK.......",
    ".........KKKsttttttHTTTHFFFFHHHHFFttKKK......",
    "........KKKsttttFFHOTTHFFFFHHHHFFFFFtKKK.....",
    ".......KKKsttttFFHOOOOOHHFFFFFFFFFFFFtKKK....",
    "......KKKstttFFFFIHHOOOHHHFFFFFFFFFFFFtKKK...",
    ".....KKKstttFFFFIFFHHHOOHFFFFFFFFFFFFFFtKK...",
    ".....KKsstttFFIIFFFFFHHFFFFFFFFFFFFFFFFtKKK..",
    "....KKKsttttIIFFFFFFFFFFFFFFFFFFFFFFFFFFtKK..",
    "....KKsstttttFFFFFFFFFFFFFFFFFFFFFFFFFFFtKK..",
    "....KKssttttFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKKK.",
    "...KKKstttttFFFFFFFFFHHFFFFFFFFFFFFHHHHFFtKK.",
    "...KKsstttttFFFFFFFHHFFFFFFFFFFFFFFFFFFFFtKK.",
    "...KKsttttttFFFFFFFFFFFFFFFFFFFFFFFFFFFFFtKK.",
    "..KKKtttttttFFFFFFFFFFFFFFFFFFFFFFFFFFFFFtKK.",
    ".KKKttttttttFFFFFFFFFFFFFFFFFFFFFFFFFFFFFtKK.",
    "KKKttttPtttttFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKK.",
    "KKstttPPPtttstFFFFFFFFFFFFFFFFFFFFFFFFFFFFKKK",
    "KKsttPPPPPttstFFFFFFFFFFFFFFFIIFFFFFFFFFFFFKK",
    "KKssttPPPttsstFFFFFFFFFFFFFFFIIFFFFFFFFpFFFKK",
    "KKKssttPttssttFFpppFFFFFFFFFFFFFFFFFFFpppFFKK",
    ".KKKsstttsstttpppppppFFFFMMMMMMMMMFFFppppptKK",
    "..KKKKsssssttpppppppppFFFMMMMMMMMMFFFFpppFsKK",
    "...KKKKKKsstttpppppppFFFFFMMPPPMMFFFFFFpFtKKK",
    ".....KKKKKssttttpppFFFFFFFMPPPPPMFFFFFFFtsKK.",
    "........KKKssttttttFFFFFFFFMPPPMFFFFFFttsKKK.",
    ".........KKKsstttttttFFFFFFFFMFFFFFFtttsKKK..",
    "..........KKKKsstttttttttFFFFFFFtttttssKKK...",
    "...........KKKKKsstttttttttttttttttssKKKK....",
    ".............KKKKKssssstttttttsssssKKKKK.....",
    "...............KKKKKKKKsssssssKKKKKKKK.......",
    ".................KKKKKKKKKKKKKKKKKKK.........",
    "......................KKKKKKKKK.............."
  ] };

  const open = { x: 18, y: 16, rows: [
    "................KKK.",
    ".KKKK..........KKWWK",
    "KKWWWK.........KKWWK",
    "KKWWWK.........KKKKK",
    "KKKKKK.........KKKKK",
    "KKKKKK.........KJJJK",
    "KJJJJK..........KKK.",
    ".KKKK..............."
  ] };

  const blink = { x: 17, y: 18, rows: [
    "..................KK..",
    "...KK............KKKK.",
    ".KKKKKK.........KKKKKK",
    "KKKKKKKK........KK..KK",
    "KK....KK.............."
  ] };

  const arm = { x: 4, y: 30, rows: [
    "...KKKKKKKK.........",
    "..KBcccBBBBK........",
    "..KBddnnddcBK.......",
    ".KBcnnnnnddcKKK.....",
    ".KBcnnnnnntdsssKK...",
    ".KBcdnnnntttttttsK..",
    ".KcddnnntttttFFtssK.",
    "KBcdddnnstttsFFttsK.",
    "KBBdddndtstsFFFttsHK",
    ".KBccdddttsttttttsHK",
    "..KBccccHttttttIIsHK",
    "...KBBBccttttIItsHK.",
    "....KBBBBHHHsssHHHK.",
    ".....KKKKKHHHHHHHK..",
    "..........KKHHHKK...",
    "............KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 12);
    const near = Math.round(2.8 * wave), far = Math.round(-2.5 * wave);
    paint(backArm, 0, far);
    paint(seat);
    paint(head);
    paint(t === 10 || t === 11 || t === 35 || t === 36 ? blink : open);
    paint(arm, 0, near);
    return canvas;
  };
})();
return baby_16bit;
},
function(){
const man_16bit = (() => {
  // 男性　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#302539", B: "#483b52", S: "#78687d",
    A: "#9bb5dc", C: "#d9e8fa", W: "#fffefb", P: "#ff8473",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", I: "#ffba80", F: "#ffebc1", a: "#1f2d59",
    b: "#25569b", c: "#3886dc", s: "#f19162", t: "#ffd19b"
  };

  const jeans = { x: 4, y: 34, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "...KKDabbbbbbbbbbbbbbbbbbaaDKK.....",
    "...KKDacccbbbbbbbbbbbbbbbaaDKKK....",
    "..KKKDaccccccbbbbbbbbccbbbaDDKK....",
    "..KKDabccccccbbbbbbbbcccbbaaDKK....",
    "..KKDacccccccbbbbbbbbbcccbaaDKK....",
    "..KKDacccccccbbaaaabbbbccbbaDKK....",
    "..KKDacccccccbaaaDaabbbcccbaDKK....",
    "..KKDbbbbbbbbbaaDDaabbbbccbaDKKK...",
    ".KKKabbbbbbbbaaaDKDaabbbbbbbaDKK...",
    ".KKDaAAAAAAAAAaDDKDaaAAAAAAAaDKK...",
    ".KKDaAAAAAAAAADDKKDDaAAAAAAAaDKKK..",
    ".KKDHHHHHHHHHHDDKKKDDHHHHHHHHHHKKK.",
    "KKKHOOOOOTTTTOHKKKKDHOOOOOTTTTOHKKK",
    "KKjJJJJJJTTTTJHjKKKjJJJJJJTTTTJHjKK",
    "KKjHJHHHHHHHHHHjKKKjHHHHHHHHHHHHjKK",
    "KKKjHHHHHHHHHHjKKKKKjHHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjjKKK.KKKjjjjjjjjjjKKK.",
    "..KKKKKKKKKKKKKK...KKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKK.....KKKKKKKKKKKK..."
  ] };

  const tee = { x: 1, y: 22, rows: [
    ".....................KKKKKKKK...........",
    ".........KKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKKKKKHHHHHHKKKK........",
    ".....KKKKKBBBBBHHHHHHHHHHHHHKKKKKK......",
    "....KKKKBBBBBBBHsssssssssssHBBBKKKKK....",
    "...KKKBBBCWWWWWWHsssssssssHHCABBBKKKK...",
    "...KKBBACWWWWWWWHHssssssssHHWCCABBBKKK..",
    "..KKKBACWWWWWWWWHAHssssssHHWWCCCCABBKK..",
    "..KKBACCWWWWWWWWWHAHssssHHWWWWCCCCABKKK.",
    ".KKKBACWWWWWWWWWWWWAAHHHAAAWWWSCCCAABKK.",
    ".KKBACWWWWAWWWWWWWWWWAAAWWWWWWSCCCCABKKK",
    "KKKACCCCCCAAWWWWWWWWWWWWWWWWWWWSCCCAABKK",
    "KKBBBAACCCAAAAWWWWWWWWWWWWWWWWWSAAABBBKK",
    "KKKKBBBBACAAAAAWWWWWWWWWWWWWWWWABBBBtKKK",
    ".KKKKKKBBCAAAAAWWWWCCCCWWWWWWWABtttttKKK",
    "...KKKKKBAAAAAAWWWWCCCCCCCWWWWAttttttHKK",
    ".....KKKBAAAAAAWWWWWWWCCCCWWWABttttttHKK",
    ".....KKBBAAAACCCCCCCCCCCCCCCCABttttttHKK",
    ".....KKBBAAAAAAAAAAAAAAAAAAAAABtttttHKKK",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBHsssHHKK.",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHKKK.",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKHHHKKK..",
    "..............................KKKKKKK...",
    "...............................KKKKK...."
  ] };

  const arm = { x: 2, y: 26, rows: [
    ".......KK.....",
    ".....KKBBK....",
    "...KKBBAABKK..",
    "..KBAAAAWWBBK.",
    "..KBAWWWWWABBK",
    ".KBAWWWWWWWABK",
    ".KBAWWWWWWWABK",
    "KBAWWWWWWWWABK",
    "KBAWWWWWWWAABK",
    ".KAAAAWWWAABBK",
    ".KBBBAAAABBBK.",
    "..KFFBBBBBKK..",
    ".KHtFFFtttHK..",
    ".KHtttttttHK..",
    ".KHIttttttHK..",
    "..KHIItttHK...",
    "..KHHsIsHHK...",
    "...KHHHHHK....",
    "....KHHHK.....",
    ".....KKK......"
  ] };

  const head = { x: -2, y: -2, rows: [
    ".....................KKKK......KKKK..........",
    "...................KKKKKKKKK.KKKKKKK.........",
    ".........KKKKK...KKKKKDDKKKKKKKKDDKKK........",
    "........KKKKKKKKKKKKDDDDDDDKKKDDDDDKKK.......",
    "........KKDDDKKKKKDDDDDDBBDDDDDDDBDDKKK......",
    ".......KKKDDDDDDDDDDDDBBBBBBDDDBBBBDDKK......",
    ".......KKDDDDBBBBBBBBBBSSBBBBBBBBBBDDKKK.....",
    "..KKKKKKKDDDDBBBBBBBBSSSSDDDDDBBBKKKDDKKK....",
    ".KKKKKKKDDDDDBBBBBBSSSSSDDDBBBBBBKKKKDDKKKK..",
    ".KKDDDDDDDDDBBBBSSDSSSDDDDDBBBBDDDKKKBDDKKKK.",
    ".KKDDBBBBBBBBBBSSSDDDDDDDDDKKDDDDDKKKKDDDDKKK",
    ".KKKDBBBBBBBBBSSSDDDDDDKKKKKKDDDDDKKKKDDDDDKK",
    "..KKDDBBBBBBBSSSDDDDKKKKKKKKKDKKKKKKKKKDDDDKK",
    "..KKDDBBBBBDBSSDDDDKKKKKKKKKKKKKKKKDKKKDBDDKK",
    ".KKKDDBBBDDBBBDDDDKKKKKKKKKKKKKKKKFDDDKKBDDKK",
    ".KKDDDBBBDDBBDDDDKKKKKKKKFFFKKKKFFFFDDDDDDKKK",
    "KKKDDDBBDDDDDDDDKKKKKKKKFFFFDDFFFFFFHHDDDDKK.",
    "KKDDDBBBDDDsDDDKKKKKHHDFFFFFFFFFFFHHFFtDDDKK.",
    "KKDDDBBDDDDttDKKKKKtFFHHHFFFFFFFFFFFFFFtDDKK.",
    "KKKDDBBDDDtttDKKKKttFFFFFFFFFFFFFFFFFFFtDKKK.",
    ".KKKDDBBDtttttKKKKtFFFFFFFFFFFFFFFFFFFFFDKK..",
    "..KKDDDDstttttDKKttFFFFFFFFFFFFFFFFFFFFFKKK..",
    "..KKKDDDsttPPtDKKttFFFFFFFFFFFFFFFFFFFFFKK...",
    "...KKDDDsstPPttKstttFFFFFFFFFFIIFFFFFFFKKK...",
    "...KKKDDDsstttsDttttFFFFFFFFFFFFFFFFFFFKK....",
    "....KKDDDDssssstttPPPFFFFFFFFFFFFFFFPPPKK....",
    "....KKKDDDDssssstttttFFFFFHHFFFHHFFFFFKKK....",
    ".....KKKDDDDDDDssttttttFFFFFHHHFFFFFKKKK.....",
    "......KKKKDDDDDDssstttttFFFFFFFFFFFKKKK......",
    ".......KKKKKKDDDDssstttttttFFFFFtsKKK........",
    ".........KKKKKKKKKKssssstttttsssKKKK.........",
    "............KKKKKKKKKKKsssssKKKKKKK..........",
    "..................KKKKKKKKKKKKKKK............",
    "......................KKKKKKK................"
  ] };

  const eyes = { x: 18, y: 16, rows: [
    "..............KK.",
    ".KKK.........KWWK",
    "KKWWK........KWWK",
    "KKWWK........KKKK",
    "KKKKK........KBBK",
    "KBBBK.........KK.",
    ".KKK............."
  ] };

  const blink = { x: 18, y: 19, rows: [
    ".............KKKKK",
    "KKKKKK.......KKKKK",
    "KKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 15;
    const breath = Math.round(.85 * Math.sin(phase));
    paint(jeans);
    paint(tee, 0, breath);
    paint(arm, 0, Math.round(.85 * Math.sin(phase - .6)));
    paint(head, 0, breath);
    paint(t === 16 || t === 17 || t === 49 || t === 50 ? blink : eyes, 0, breath);
    return canvas;
  };
})();
return man_16bit;
},
function(){
const woman_16bit = (() => {
  // 女性　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    j: "#47202b", H: "#712f21", J: "#9e4324", O: "#cb6933",
    T: "#f4a362", F: "#ffebc1", L: "#71d9ba", Q: "#134552",
    Z: "#06877a", X: "#21c7aa", z: "#99f4ce", p: "#ff9983",
    s: "#f19162", t: "#ffd19b", w: "#dec0a1"
  };

  const hairBack = { x: 0, y: 7, rows: [
    "............KKKK...........................",
    "...........KjjjjKKKKKKK....................",
    "..........KjjjjjjjjjjjjKKKKKKKK............",
    ".........KjjjjjjjjjjjjjjjjjjjjjKKKK........",
    ".........KjjjjjHHHHHjjjjjjjjjjjjjjjK.......",
    "........KjjjjHHHHHHHHHHHHHHHHHjjjjjK.......",
    ".......KjjjjHHHHHHHHHHHHHHHHHHHHHHHHK......",
    "......KjjjHHHHHHHHHHHHHHHHHHHHHHHHHHK......",
    "......KJJJHHHHHHHHHHHHHHHHHHHHHHHHHHK......",
    ".....KjJJJJJJJHHHHHHHHHHHHHHHHHHHHHHjK.....",
    "....KjHJJJJJJJJJJHHHHHHHHHHHHHHHHHHHjK.....",
    "....KjHJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHK.....",
    "....KjHJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHK.....",
    "....KjHJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHjK....",
    "....KjHJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHjK....",
    "....KjJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHjK....",
    "....KjJOOJJJJJJJHHHHHHHHHHHHHHHHHHHHHjK....",
    "...KjHJOOJJJJJJJHHHHHHHHHHHHHHHHHHHHHjjK...",
    "...KjHJOOJJJJJJJHHHHHHHHHHHHHHHHHHHJHHjK...",
    "...KjHJOOJJJJJJJHHHHHHHHHHHHHHHHHHHHJHjK...",
    "...KjHJOOJJJJJJJHHHHHHHHHHHHHHHHHHHHJHHK...",
    "...KjHJOOJJJJJJHHHHHHHHHHHHHHHHHHHHHHJHjK..",
    "...KjJJOOJJJJJJHHHHHHHHHHHHHHHHHHHHHHJHHK..",
    "..KKHJJOOJJJJJJHHHHHHHHHHHHHHHHHHHHHHHJHK..",
    ".KjjHOOOOJJJJJJHHHHHHHHHHHHHHjjHHHHHHHJHHK.",
    "KjjHOOOOJJJJJJHHHHHHHHHHHHHjjjjjHHHHHHHHHjK",
    "KjHHOOJJJJJJJHHHHHHHHHHHjjjjjjjjjjHHHHjjjjK",
    ".KjHHHHHJJJJHHHHHHHHHHjjjjjjjjjjjjjjjjjjKK.",
    ".KjjHHHHHHHHHHHHHHHjjjjjjjjKKKKKKjjjjjKK...",
    "..KjjjHHHHHHHHHHHjjjjjjKKKK......KKKKK.....",
    "...KKKjjjjjjjjjjjjjKKKK....................",
    "......KKKKjjjjjKKKK........................",
    "..........KKKKK............................"
  ] };

  const legs = { x: 9, y: 36, rows: [
    ".....KKKKK........KKKKK.......",
    "....KKKKKKK......KKKKKKK......",
    "...KKKHHHKKK....KKKHHHKKK.....",
    "..KKKtttttKKK..KKKtttttKKK....",
    "..KKHtttttHKK..KKHtttttHKK....",
    "..KKHtttttHKK..KKHtttttHKK....",
    "..KKHtttttHKK..KKHtttttHKK....",
    "..KKHtttttHKK..KKHtttttHKK....",
    "..KKHtttttHKK..KKHtttttHKK....",
    "..KKHtttttHKK..KKHtttttHKK....",
    "..KKHtttttHKK..KKHtttttHKK....",
    "..KKHtttttHKK..KKHtttttHKKK...",
    "..KKHtttttHKKK.KKHtttttHKKKK..",
    ".KKKHHHHHHHHKKKKKHHHHHHHHHKKK.",
    "KKKHOOOOTTTTHKKKKHOOOOTTTTHKKK",
    "KKjHJJJJJJJHHjKKjHJJJJJJJHHjKK",
    "KKKjHHHHHHHHjKKKKjHHHHHHHHjKKK",
    ".KKKjjjjjjjjKKKKKKjjjjjjjjKKK.",
    "..KKKKKKKKKKKK..KKKKKKKKKKKK..",
    "...KKKKKKKKKK....KKKKKKKKKK..."
  ] };

  const dress = { x: 4, y: 24, rows: [
    "...............KKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKKKKKKKKKK.........",
    "......KKKKKKKKKKQQQQQQQQQKKKKK.......",
    ".....KKKQZZZZFZZZZZZZZZZZQQKKKKK.....",
    ".....KKQQZXXXFFFXXXXXXXXFZZZQKKKK....",
    "....KKKQZZXXXXFFFXXXXXFFFFZZZZQKK....",
    "....KKQQZZXXXXFFFFFXFFFFFFXXZZQKK....",
    "...KKKQZZZXXXXFFFFWWWFFFFXXZZQKKK....",
    "...KKQQZZXXXXXXFFFWWWFFXXXXZZQKK.....",
    "..KKKQZZZXXXXXXXXFFFFFXXXXZZQKKK.....",
    "..KKQQQZZXXXXXXXXXXFXXXXXZZQQKK......",
    "..KKKKQQQZXQQLLLLLLLLLLLQQQQKKK......",
    "...KKKKKQQQQQQQQQQQQQQQQQQQKKK.......",
    ".....KKKQQQQQQQQQQQQQQQQQQQQKKK......",
    ".....KKQQZZXzzzzzXZXXXXXXXZQQKKK.....",
    "....KKKQZZXzzzzzzXXZXXXXXXZZQQKKK....",
    "...KKKQZZzzzzzzzXXXZXXXXXXXZZQQKK....",
    "..KKKQZZzzzzzzzzXXXZXXXXXXXXZZQKKK...",
    "..KKQZZzzzzzzzzXXXXZXXXXXXXXXZZQKKK..",
    ".KKKZZzzzzzzzzzXXXZZZXXXXXXXXZZZQKKK.",
    "KKKZZZXzzzzzzzXXXZZZZZXXXXXXXXZZZQKKK",
    "KKQQZZZZZzzzXXXXZZZZZZZZZZZZZZZQQQQKK",
    "KKKKQQZZZZZZZZZZZQQQQQQZZZZZQQQQQKKKK",
    ".KKKKKQQZZZZQQQQQKKKKKKQQQQQQKKKKKKK.",
    "...KKKKKKQQQQKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKK....KKKKKKKK.......",
    "........KKKKKK......................."
  ] };

  const arms = { x: 2, y: 23, rows: [
    ".............................KKKKK......",
    ".......KKKKKKK..............KKKKKKK.....",
    ".....KKKKKKKKKKK...........KKKZZZKKK....",
    "....KKKKZZZZZKKKK.........KKKXXXXXKKK...",
    "...KKKXXXXXXXZZKKK........KKXXXXXXXKK...",
    "..KKKXzzzzzXXXZZKK.......KKKXXXXXXXKKK..",
    "..KKXzzzzzzzXXXZKKK......KKQXXXXXXXQKK..",
    "..KKXXzzzzzXXXXZQKK......KKQXXXXXXXQKK..",
    "..KKXXXXXXXXXXXZQKK......KKQXXXXXXXQKK..",
    "..KKQXXXXXXXXXZZQKK......KKKQXXXXXQHKK..",
    "..KKKQCCCXXXXZZQKKK.......KKQQZZZQQHKKK.",
    "...KKQQQQCCCZQQQKK........KKKQQQQQtHHKK.",
    "...KKHQQQQQQQQQKKK.........KKKQQQtttHKK.",
    "..KKKHwwwQQQHKKKK...........KKHtttttHKKK",
    ".KKKHtttwwtHKKKK............KKHttttttHKK",
    ".KKHttFFwwtHKK..............KKKHtttttHKK",
    "KKKHHtttwwHKKK...............KKHttttHKKK",
    "KKHtHwwwwwHKK................KKHHttHHKK.",
    "KKKHHwwwwwHKK................KKKKHHHKKK.",
    ".KKKHHwwwHKKK.................KKKKKKKK..",
    "..KKKHHHHHKK....................KKKKK...",
    "...KKKHHHKKK............................",
    "....KKKKKKK.............................",
    ".....KKKKK.............................."
  ] };

  const head = { x: 2, y: -2, rows: [
    "..................KKKKKKKKK.............",
    "...........KKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKKjjjjjjjKKKKKK........",
    "........KKKKjjjjjjjHHJJJHjjjKKKKKK......",
    ".......KKKjjjHHHHHJJJJJJJJHHjjjKKKK.....",
    ".....KKKKjjHHHJJJJJJOOOOJJJJJHHjjKKK....",
    "....KKKKjHHHJJJJOOOTTOOJJJJJJJJHHjKKK...",
    "...KKKjHHHHJJJOOOTTTOOJJJJJJJJJJHHjKKK..",
    "...KKjHHHHJJJOTTTTTOOJJOOJJJJTTJJHjjKK..",
    "..KKKjHHJJJOTTTTTTOOJJOOOJJHJTTTJHHjKKK.",
    "..KKjHHJJOOTTTTTOOJJJOOOJJHHJJTTTJHHjKKK",
    ".KKKjHJJOOTTTTOJJJJJOOOJJJHHHJJTTTJHjjKK",
    ".KKjHJJJOTTTTOOJJJJOOOJJJHHtHJJJTTJHHjKK",
    "KKKjHJJOTTTTTOJJJJOOOJJJHHFFtHJJJJJHHjKK",
    "KKjHHJJOOOOOOJJJJOOOJJJHHFFFFFHHJJJJHjKK",
    "KKjHJJOOOOOOOJJJJOOJJHHHFFFFFFFHHJJJHjKK",
    "KKjHJJOOOOOOJJJJJJJHHHHFFFFFFFHHHHHJHjKK",
    "KKjHJJJJJJJJJJJJHHHHHFFFFFFFFFFFFHHHHjKK",
    "KKjHJJJJJJJJJJJHHHHFFFFFFFFFFFFFFFFHHjKK",
    "KKKJJJJJJJJJJHHHHFFFFFFFFFFFFFFFFFFtjjKK",
    ".KKJJJJJJJJJJHHFFFFFFFFFFFFFFFFFFFFFjjKK",
    ".KKJJJJJJJJJHHHFFFFFFFFFFFFFFFFFFFFFjKKK",
    ".KKjJJJJJJJHHHtsFFFFFFFFFFFFFFFFFFFFjKK.",
    ".KKjJJJJJJJHHHssFFFFFFFFFFFFFFFFpppjKKK.",
    ".......JJJJHHspppFFFFFFFFFFFFFFpppppKK..",
    ".......JJJJHHppppppFFFFFFFFFFFFFpppKKK..",
    ".......JJJJHHspppFFFFFFMFFFMMFFFFFKKK...",
    ".......JJJJHHssttttFFFFFMMMFFFFFsKKK....",
    ".......JJJJHHsssttttFFFFFFFFFFFsKKK.....",
    ".........HHHHKKssstttttFFFFFtsKKKK......",
    ".........HHHKKKKssssstttttsssKKKK.......",
    ".........HKKKKKKKKKKsssssKKKKKK.........",
    ".........KKKK..KKKKKKKKKKKKKKK..........",
    ".........KK........KKKKKKK.............."
  ] };

  const eyes = { x: 17, y: 15, rows: [
    "...............KKKKK",
    "KKKKKK........KKWWK.",
    "..KKWWK.......KKWWK.",
    "..KKWWK.......KKKKK.",
    "..KKKKK.......KKKKK.",
    "..KKKKK.......KJJJK.",
    "..KJJJK........KKK..",
    "...KKK.............."
  ] };

  const shut = { x: 18, y: 18, rows: [
    "...............HHH",
    "HHH..HH......HHHHH",
    "HHHHHHH......HHH..",
    "..HHHH............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const wind = .82 * Math.sin(phase) + .24 * Math.sin(phase * 2);
    bend(hairBack, (i, y) => Math.max(0, y - 18) * .14 * wind);
    paint(legs);
    bend(dress, (i, y) => Math.max(0, y - 36) * .18 * Math.sin(phase - .85));
    paint(arms);
    paint(head);
    paint(t === 19 || t === 20 || t === 53 || t === 54 ? shut : eyes);
    return canvas;
  };
})();
return woman_16bit;
},
function(){
const grandpa_16bit = (() => {
  // おじいさん　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#343044", B: "#514f64", S: "#7a7c90",
    A: "#a4b0ce", C: "#d4e2f0", W: "#fffefd", P: "#ff8473",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#aa541c",
    T: "#dd8e20", G: "#f7b934", I: "#e5895a", F: "#ffebc1",
    s: "#f19162", t: "#ffd19b"
  };

  const body = { x: 0, y: 22, rows: [
    ".........KKKKKKKKKKKK......................",
    "........KKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".....KKKKKHHHHHHHHHHKKKKKKKKKKKKK..........",
    "...KKKKKKHHOOTTTTOIIIHHHHHHHHHHKKKK........",
    "..KKKKSSSSSOTTGGGGGIIFFFFFFFFOHHKKKKK......",
    ".KKKACCCAAASTTGGGGGGIIFFFFFFFIOHKBKKKKK....",
    ".KKACCCCCAAASTGGGGGGGIIFFFFFIIOHHBBBKKKK...",
    "KKKCCCCCCCAASSGGGGGGGGIIFFFFIITOHCCBBBKK...",
    "KKAACCCCCAAAASGGGGGGGGGIIFFIITTOHHCCBBKKK..",
    "KKAAACCCAAAAASBGGGGGGGGIIIFIITTTOHCCBBBKK..",
    "KKAAAAAAAAAAASBGGGGGGGGGIIIIITTTTHHCCBBKK..",
    "KKBAAAAAAAAASSBGGGGGGGGGGIIHITTTTOHCCBBKK..",
    "KKKAAAAAAAAASBGGGGGGGGGjjTIHTTTTTOHCCCBKKK.",
    ".KKBWWWWWWAABBGGGGGGGGGjjGTHTTTTTTHCCCBBKK.",
    ".KKAWWWWWWAAAGGGGGGGGGGGGGGHTTTTTTOHBBBBKK.",
    ".KKAWWWtttAAAGGGGGGGGGGGGGGHTTTTTTOHBBttKKK",
    ".KKAWWFFFttAAGGGGGGGGGGjjGGHGTTTTTOHFtttHKK",
    ".KKKAFFFFFttTTTTTTTTTTOjjOOHOOOOOOOHttttHKK",
    "..KKHtFFFtttHOOOOOOOOOOOOOOHOOOOOHHttttHHKK",
    "..KKHtttttttHHHHHOOOOOOOOOOOOOOHHHHtttHHKKK",
    "..KKHHtttttHHSSSBHHHHHHHHHHHHHHBBDHHHHHKKK.",
    "..KKKHHtttHHSSSSBBBBBBBBBSSSSBBBDDKHHHKKK..",
    "...KKKHHHHHSSSSSBBDDDDDBBSSSSBBBDKKKKKKK...",
    "....KKDHHHSSSSSSBDDDDDDBBBBBBBBBDKKKKKK....",
    "....KKDBBBBBBBBBBDDDDKDDBBBBBBBBDKKKK......",
    "...KKKHHHHHHHHHHHDDDKKDDHHHHHHHHHHHKKK.....",
    "..KKKHOOOOOOOOOOOHDDKKKHOOOOOOOOOOOHKKK....",
    "..KKjJJJJJJJJJJJJHjKKKjJJJJJJJJJJJJHjKK....",
    "..KKjHJJJJJJJJJJHHjKKKjHJJJJJJJJJJHHjKK....",
    "..KKKjHHHHHHHHHHHjKKKKKjHHHHHHHHHHHjKKK....",
    "...KKKjjjjjjjjjjjKKK.KKKjjjjjjjjjjjKKK.....",
    "....KKKKKKKKKKKKKKK...KKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKK.....KKKKKKKKKKKKK......."
  ] };

  const head = { x: -1, y: -2, rows: [
    "........................KKKKKKKK.............",
    "..........KKKKKKK..KKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKKKKKKKKtFFFFFKKKKKK........",
    "......KKKKKCCCCCKKKKBttFFFFFFFFFFFKKKK.......",
    ".....KKKCCCCCCCCCCCttFFFFFFFFFFFFFFFKKKK.....",
    "....KKKCCCCCCCCCCCttFFFFFFFFFFFFFFFFFKKKK....",
    "...KKKCCCCCCCCCCsttFFFFFFFFFFFFFFFFFFFsKKK...",
    "..KKKCCCCCCCCCCsttFFFFFFFFFFFFFFFFFFFFFsKK...",
    "..KKCCCCCCCCCCCttFFFFFFFFFFFFFFFFFFFFFFFKKK..",
    "..KKCCCCCCWWCCsttFFFFFFFFFFFFFFFFFFFFFFFsKKK.",
    ".KKKSSCCWWWWCSSSSFFFFFFFFFIIIIIIIFFFFFFFFsKK.",
    ".KKCCCWWWWWCCCCCSFFFFFFFFFFFFFFFFFFFFFFFFsKK.",
    ".KKCCWWWWCCCCCCSFFFFFFFFFFFIIIIIFFFFFFFFFtKKK",
    ".KKCCWWCCCCCCCSSFFFFFFFFFFFFFFFFFFFFFFFFFtsKK",
    "KKKSCCCCCCCCCSStFFFFFFFFFItttttFFFFFFFFFFtsKK",
    "KKSSCCCCCCCCCCSStFFFFICWWtttttttttCWWWFFttsKK",
    "KKKSCCCCSSCCCCCSSFFIWWWCCBBtttttttCCCCCCCtsKK",
    ".KKCCCSSSSSCCCCCSSCCCCCBBBBtttttttBBBCCCCssKK",
    ".KKCSSSSSttCCCCSSSCCCBBBBttttttttttttBBBBsKKK",
    ".KKCCSSssttSCSSSStBBBKKKttttttttttttKKttssKK.",
    ".KKKCCCsstPPSSSSSttJKKWWKttttttttttKWWKtssKK.",
    "..KKCCCssstPPSSStJJtKKWWKttttttttttKWWKttKKK.",
    "..KKCCCCssstPSSSstttKKKKKttttttttttKKKKttKK..",
    "..KKKCCCssssttSssPPtKHHHKttttttttttKHHKttKK..",
    "...KKKCCCsssssssIttPPKKKttttttttttttKKttIKK..",
    "....KKKKCCCsssAIItttttttttttttttttttttttKKK..",
    ".....KKKKKKAAAAIIItttttttttttttttttttttIKK...",
    ".......KKKKKKKAAIIItttttttttttttttttttIKKK...",
    "..........KKKKKKIIIItttttttttttttttttIIKK....",
    ".............KKKKIIIIItttttttttttttIIIKKK....",
    "...............KKKKIIIIIIIHHHHHHHIIIKKKK.....",
    "................KKKKKIIIIIHHHHHHHIKKKKK......",
    "..................KKKKKKKIIIIIKKKKKKK........",
    "....................KKKKKKKKKKKKKKK..........",
    "........................KKKKKKK.............."
  ] };

  const mustache = { x: 15, y: 18, rows: [
    "............KKKK...........",
    "...........KtttIKK.........",
    ".........KKtFFFtIIK........",
    "........KBtttttttIIKK......",
    ".......KBAOtttttIIOAAKKKKK.",
    "....KKKBWWOOtttIOOOWWAABBBK",
    ".KKKBBWWWWWOOOOOOOWWWWWAAK.",
    "KBAAWWWWWWWWAOOOWWWWAAAABK.",
    ".KBAAAWWWWAABKBBBBBAAABBK..",
    "..KBBAAAAABBK.KKBBBBBBBK...",
    "...KBBBBBBKK....KKKKKKK....",
    "....KKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    const nod = pulse(t, 5, 13, 16, 25) + .6 * pulse(t, 24, 30, 31, 39);
    const x = Math.round(nod), y = Math.round(2 * nod);
    paint(body);
    paint(head, x, y);
    paint(mustache, x, y + 2 + Math.round(Math.sin(t * Math.PI / 10) * .65));
    return canvas;
  };
})();
return grandpa_16bit;
},
function(){
const grandma_16bit = (() => {
  // おばあさん　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", B: "#534e70", S: "#767998", A: "#acb3d0",
    C: "#e3e6fa", W: "#fffefd", M: "#7e1933", P: "#ff8473",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", I: "#ffba80", F: "#ffebc1", a: "#272945",
    f: "#592957", g: "#7b4488", h: "#b568c5", i: "#e7ace7",
    s: "#f19162", t: "#ffd19b"
  };

  const skirt = { x: 3, y: 29, rows: [
    "......KKKKKKKKKKKKK................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKaaBBBBBBBBBKKKKKKKKKKKK.....",
    "....KKKaaBBBBBBBBBBBBBBBBBBaKK.....",
    "....KKaaaBBBBBBBBBBBBBBBBBBaKKK....",
    "....KKaaaBBBBBBBBBBBBBBBBBBBaKK....",
    "...KKKaaBSSSSSBBBBBBBBBBBBBBaKKK...",
    "...KKaaaBSSSSSBBBBSSSSBBBBBBaaKK...",
    "...KKaaaSSSSSSBBBBSSSSBBBBBBaaKK...",
    "..KKKaaaSSSSSBBBBBSSSSBBBBaBBaKKK..",
    "..KKaaaaSSSSSBBBBBSSSSSBBBaBBaaKK..",
    ".KKKaaaSSSSSSBBBBBSSSSSBBBBaBaaKK..",
    ".KKaaaaSSSSSSBBBBSSSSSSBBBBaBaaKKK.",
    ".KKaaaaSSSSSBBBBBSSSSSSBBBBaBBaaKK.",
    "KKKaaaSSSSSSBBBBBSSSSSSSBBBaBBaaKKK",
    "KKaaaaSSSSSSBBBBBSSSSSSSBBBBaBaaaKK",
    "KKaaaaaBBBBBBBBBBSSSSSSSBBBBaaaaaKK",
    "KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK",
    ".KKKKKKHaaaaaaaaaaaaaaaaaaaaOOOHKKK",
    "...KKKjJJJJJJJJJJHjKjJJJJJJJJJJHjKK",
    "....KKjHJJJJJJJJHHjKjHJJJJJJJJHHjKK",
    "....KKKjHHHHHHHHHjKKBjHHHHHHHHHjKKK",
    ".....KKKjjjjjjjjjKKKKKjjjjjjjjjKKK.",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".......KKKKKKKKKKK...KKKKKKKKKKK..."
  ] };

  const coat = { x: 2, y: 20, rows: [
    "..............KKKKKKKKK...............",
    "............KKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKfffffffKKKKKKKKK.......",
    ".......KKKKKKffffffffffffffffKKK......",
    ".....KKKKKffffffffffffgggggfffKKKK....",
    "....KKKKffffggggggggggghhhhhgffKKKK...",
    "....KKfgggggghWWWWWWWWWWWWhhhgfffKKK..",
    "...KKKfhhhhhhiiWWWWWWWWWWWhhhhggffKKK.",
    "...KKfghhhhhhiiiWWWWWWWWWihhhhhggffKK.",
    "..KKKfhhhhhhiiiiiWWWWWWWWhhhhhhhgffKK.",
    "..KKffhhhhhhiiiiiiWWWWWWihhhhhhhhgfKK.",
    ".KKKffhhhhhhiiiiiiiiWWWWhhhhhhhhhgfKKK",
    ".KKffhhhhhhiiiiiiiiiiWfihhhhhhhhhgffKK",
    "KKKffhhhhhhiiiiiiiiiGGfhhhhhhhhhhhgfKK",
    "KKfffhhhhhhiiiiiiiiiGGfhhhhhhhhhhhgfKK",
    "KKffhhhhhhiiiiiiiiiiiifhghhhhhhhhhffKK",
    "KKffhhhhhhiiiiiiiiiiGGfggghhhhhhggfKKK",
    "KKKfgghhhhhhhiiiigggGGfggggghhgggfKKK.",
    ".KKfffffgghhhgggggggffffggggggggfKKK..",
    ".KKfffffffffffggggfffKKfffffffffKKK...",
    ".KKKKKKKKKfffffffffKKKKKKffffKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".........KKKKKKKKKKK....KKKKKK........"
  ] };

  const left = { x: 25, y: 29, rows: [
    "........KKKK...",
    ".......KBBBBK..",
    "....KKKKBiiiBK.",
    "..KKtttsBiiiBK.",
    ".KtFFFFFBiiiiBK",
    "KttFFFFBiiiiiBK",
    "KttFFFFBiiiiBK.",
    "KttttttBBiiBBK.",
    "KHttttttBBBBK..",
    ".KHHtttssHBK...",
    "..KHHHHHHHK....",
    "...KKHHHKK.....",
    ".....KKK......."
  ] };

  const right = { x: 2, y: 26, rows: [
    "....KKK...............",
    "...KfffKKKK...........",
    "...KfggffffK..........",
    "..KfhhhhhhffK.........",
    "..KfiiiiiihffK........",
    "..KhiiiiiihgffKKKK....",
    ".KfhiiiiiihhffttssK...",
    ".KfhiiiiiihhgCCFFtsK..",
    "KfggiiihhhhhCCCfFttsK.",
    "KffghhhhhhhhCCfFFttsHK",
    ".KfghhhhhhhCCCftIIIsHK",
    "..KfggghhhCCCfttttsHHK",
    "..KfggggggCCftttssHHK.",
    "...KfffggggffHHHHHHK..",
    "....KKKKffffKKHHHKK...",
    "........KKKK..KKK....."
  ] };

  const head = { x: -5, y: -3, rows: [
    ".......KKKKKKK......KKKKKKKKKKK................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "....KKKKSSSSSKKKKKKKKCCCCCCCASKKKKKKK..........",
    "...KKKAAAAAAASSKKCCCCCCCCCCCAAAAASKKKKK........",
    "..KKKACCCCCAAASCCCCCCAACCCCCCCCCCAASKKKK.......",
    ".KKKACWWWWCCAACCCAAAACCCCCCCCCCCCCCAASKKK......",
    ".KKACCWWWWCCACCCAAACCCCCWWWWWWCCCCCCCAAKKK.....",
    "KKKAACCCCCCACCCAACCCCCWWWWWWWWCCCCCCWWCAKKK....",
    "KKAAAACCCCACCCACCCCCWWWWCCCCCCCCCCACWWWCAKKK...",
    "KKBAAAAAAAACCACCCCWWWWWCCCCCCCCCAAAACWWWCBKKK..",
    "KKBAAAAAAACBACCCWWWWWCCCCCCCCCCAAABACCWWWABKK..",
    "KKKBAAAABABACCWWWWWCCCCCCCCCCCAAABBAACCWWCAKKK.",
    ".KKBBAAAABACCCWWWCCCCCCCCCCCAAAABBBBAACCCCABKKK",
    ".KKKBBAAAACCCCCCCCCCCCCCCAAAAABBBBFBAAAACCCABKK",
    "..KKKBBBAAACCCCCCCCCAAAAAAAAABBBFFFFBAAAAACABKK",
    "...KKKBBAAAACCCCCAAAAAAAAAABBBFFFFFFBBAAAAAABKK",
    "....KKKBAAAAACCAAAAAAAABBBBBFFFFFFFFFBBAAAABBKK",
    ".....KKBBABAAAABAAAAAABBBBBBFFFFFFFFFBBBBAABKKK",
    ".....KKBBAAAABBBBAAAABBBBBFFFFFFFFFFFFFBBBABKK.",
    ".....KKKBBABBBBttBAAABBBFFFFFFFFFFFFFFFFFBBBKK.",
    "......KKBBABBttttBBABFFFFFFFFFFFFFFFFFFFFFFBKK.",
    "......KKBBBAstttPtBBBFJFFFFFFFFFFFFFFFFFFFFtKK.",
    "......KKKBBBsttPPPBBJJFFFFFFFFFFFFFFFFFFFFFtKK.",
    ".......KKKBBssttPttBsFJFFFFFFFFFFFFFFFFFFFtKKK.",
    "........KKBBBsstttssJJFFFFFFFFFFIIIFFFFPPPtKK..",
    "........KKKBBBsssssttFPPPFFFFFFFFFFFFFPPPPPKK..",
    ".........KKKKBBsssstPPPPPPPFFFFFFFFFFFFPPPKKK..",
    "..........KKKKBBBBssttPPPFFFFMMFFFMMFFFFtKKK...",
    "............KKKKBBBsstttFFFFFFFMMMFFFFFtKKK....",
    ".............KKKKKBBssstttFFFFFFFFFFFtsKKK.....",
    "...............KKKKKKssstttttFFFFFtttsKKK......",
    ".................KKKKKKssssstttttsssKKKK.......",
    "....................KKKKKKKsssssKKKKKKK........",
    "......................KKKKKKKKKKKKKKK..........",
    "..........................KKKKKKK.............."
  ] };

  const eyes = { x: 19, y: 16, rows: [
    "..............KK.",
    ".KK..........KWWK",
    "KWWK.........KWWK",
    "KWWK.........KHHK",
    "KHHK..........KK.",
    ".KK.............."
  ] };

  const smile = { x: 18, y: 17, rows: [
    "...............KK..",
    "..KK..........KKKK.",
    ".KKKKK.......KKKKKK",
    "KKKKKKK......KK..KK",
    "KK...KK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 10, 1, 1);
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
    const t = frame % 54;
    const greet = pulse(t, 3, 12, 28, 39);
    const bow = pulse(t, 9, 17, 22, 33);
    const join = Math.round(greet * 4), x = Math.round(bow * 3), y = Math.round(bow * 2);
    paint(skirt);
    bend(coat, (i, row) => bow * (39 - row) / 7);
    paint(left, x - join, y - Math.round(greet));
    paint(right, x + join, y - Math.round(greet));
    paint(head, x, y);
    paint(greet > .68 ? smile : eyes, x, y);
    return canvas;
  };
})();
return grandma_16bit;
},
function(){
const student_16bit = (() => {
  // 学生　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#292139", B: "#393657", S: "#656283",
    A: "#9c9cca", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8473", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", F: "#ffebc1",
    a: "#162141", b: "#355299", p: "#ff9189", s: "#f19162",
    t: "#ffd19b"
  };

  const feet = { x: 6, y: 46, rows: [
    "...KKKKKKKKKKK....KKKKKKKKKKK...",
    "..KKKKKKKKKKKKK..KKKKKKKKKKKKK..",
    ".KKKHHHHHHHHHKKKKKKHHHHHHHHHKKK.",
    "KKKHOOOOTTTTOHKKKKHOOOOTTTTOHKKK",
    "KKjHJJJJJJJJHHjKKjHJJJJJJJJHHjKK",
    "KKKjHHHHHHHHHjKKKKjHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjKKKKKKjjjjjjjjjKKK.",
    "..KKKKKKKKKKKKK..KKKKKKKKKKKKK..",
    "...KKKKKKKKKKK....KKKKKKKKKKK..."
  ] };

  const legs = { x: 8, y: 36, rows: [
    ".KKKKKKKKKK...KKKKKKKKKK.",
    "KKKKKKKKKKKK.KKKKKKKKKKKK",
    "KKHHHHHHHHKK.KKHHHHHHHHKK",
    "KKHttttttHKK.KKHttttttHKK",
    "KKHttttttHKK.KKHttttttHKK",
    "KKHttttttHKK.KKHttttttHKK",
    "KKHttttttHKK.KKHttttttHKK",
    "KKAAAAAAAAKK.KKAAAAAAAAKK",
    "KKAWWWWWAAKK.KKACCCCCAAKK",
    "KKAWWWWWAAKK.KKACCCCCAAKK",
    "KKAWWWWWAAKK.KKACCCCCAAKK",
    "KKAWWWWWAAKK.KKACCCCCAAKK",
    "KKAWWWWWAAKK.KKACCCCCAAKK",
    "KKKKKKKKKKKK.KKKKKKKKKKKK",
    ".KKKKKKKKKK...KKKKKKKKKK."
  ] };

  const socks = { x: 10, y: 43, rows: [
    "AAAAAAAA.....AAAAAAAA",
    "AWWWWWAA.....ACCCCCAA",
    "AWWWWWAA.....ACCCCCAA",
    "AWWWWWAA.....ACCCCCAA",
    "AWWWWWAA.....ACCCCCAA",
    "AAAAAAAA.....AAAAAAAA"
  ] };

  const uniform = { x: 1, y: 21, rows: [
    "..................KKKKKKKKKKKKK........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKKKKKKBBBBBBBBBBBKKKKK....",
    "..KKKKAAAAABBBBBBBBCCCCCCCCCCCBBKKKK...",
    ".KKKCCCCCCCAACCCCCCCCWWWWWWWWWCBBBKKK..",
    "KKKCWWWWWCCCAAWWWWWWWWWWWWWWWWCCCBBKK..",
    "KKCWWWWWWWCCCAWWWWWWWWWWWWWWWWWCCCBKKK.",
    "KKCCWWWWWCCCCASWWWWWWWWWWWWWWWWCCCCBKK.",
    "KKCCCCCCCCCCCASWWWWWWWWWWWWWWWWWCCCBKKK",
    "KKSCCCCCCCCCAASWWWWWWWWWWWWWWWWWCCaaaKK",
    "KKKCCaCCCCCAASWWWWWWWWWWWWWWWWWCaaaaaKK",
    ".KKaaCCCCaASSSWWWWWWWWWWWWWWWWaaaaaBBKK",
    ".KKKSaaaaCCaSWWWWWWWWWWWWWWWWWaaaBBKKKK",
    ".KKKtttSSaaaCCWWWWWWWWWWWWWWWBBBttttKK.",
    ".KKtFFFtttBCCCWWWWWWWWWWWWWWCBBtttttKKK",
    "KKKFFFFFttaBBBBBBBBBBBBBBBBBBBttttttHKK",
    "KKHtFFFtttHBBbbBBBBBBBbbBBBBBBttttttHKK",
    "KKHtttttttHBBbbBBBBBBBbbBBBBbBBtttttHKK",
    "KKHtttttttHBbbbBBBBBBBbbBBBBBbBBtttHKKK",
    "KKKHtttttHBBbbBBBBBBBBbbBBBBBbBBasHHKK.",
    ".KKHHsssHHBbbbBBBBBBBBbbBBBBBBbBBaHKKK.",
    ".KKKHHHHHBBbbBBBBBaBBBbbBBBaBBBBBBaKK..",
    "..KKKHHHaaaaaaaaaaaBBBBBBBBaBBBaKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const collar = { x: 8, y: 22, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKK..",
    "KaaaaaaaaaaaaaaaaaaaaaaaaK.",
    "KabbbbbbbbbbbbbbbbbbbbbbaK.",
    "KaabbbbbbbWWWWWWWWWWWbbbaaK",
    ".KabCCbbbbbWWWWWWWWWbbCbbaK",
    ".KaabbCCCbbbWWWWWWWbCCbbbaK",
    ".KaabbbbbCCbbWWWWWWCbbbbaK.",
    ".KaaaabbbbbCMMMMMMMbbbaKK..",
    "..KKaaaaaabbMMPPPPMbaaK....",
    "....KKKKaaaaaMRRRRRMKK.....",
    "........KKKaaMRRRRRMK......",
    "...........KKRRRRRRRK......",
    "...........KMRRRMMRRK......",
    "...........KMRMKKMMMMK.....",
    "..........KMMKK..KKMMK.....",
    "...........KK......KK......"
  ] };

  const bob = { x: -1, y: -3, rows: [
    "................KKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKDDDDDDDKKKKKKK.............",
    "........KKKKKDDDDDDDDDDDDDDDKKKKK...........",
    ".......KKKKDDDDDDDDDDDDDDDDDDDKKKK..........",
    ".....KKKKDDDDDDDDDDDDBBBBDDDDDDDKKKK........",
    "....KKKKDDDDBDDDDBBBBBBBBBBDDDDDDKKKK.......",
    "...KKKDDDDDBDDBBBBBBBBBBBBBBBBDDDDDKKK......",
    "...KKDDDDDDDDBBBBBBBSSSSSBBSSSBBDDDDKK......",
    "..KKKDDDDDDBBBBBSAAAASSSSBBSSSSSBDDDKKK.....",
    ".KKKDDDDDDBBSSBBSSSSSBBBBBBBBSSSBBDKDKKK....",
    ".KKDDDDBDBBSSSBBDBBBBBBBBBBBBBBBBBDDDDKK....",
    ".KKDDDBBDBSSABBDDDDDDDDDDDDDDBBBBBBDKDKKK...",
    "KKKDDBBDBSAABBBDDDDDDDDDDDDDDDKDDBBBDDDKK...",
    "KKDDDBBDBSSBBBDDDKDDDDDDDDDDDKKKDDDDDKDKK...",
    "KKDDDBBDBBBBBBDDDKKDDDDDDDDDKKFKDKKDDDDKK...",
    "KKDDDBBDBBBBBDDDDKKKKKKKKKKKKKFKKKKDDDBKK...",
    "KKDDDBDBBBBBBDDDKKFKKKKKKKKKKFFKKFFDDDKKKK..",
    "KKDDBBDBBBBBDDDDKKKKKKKFFFFFFFFKKKKKDDKDKK..",
    "KKKDBBDBBBBBDDDDKFKKKWWKFFFFFFKKWWKKDDKKKK..",
    ".KKDBBDBBBBBDDDKKFKKKWWKFFFFFFKKWWKKDDDKKK..",
    ".KKDBBDDBBBBDDDKKFKKKKKKFFFFFFKKKKKKDDDKKK..",
    ".KKKBBBDBBBBDDDKKtKKKKKKFFFFFFKKKKKKDDDKKK..",
    "..KKBBBDBBBBDDKKKtKBBBBKFFFFFFKBBBKKDDDKKK..",
    "..KKBBBDDDBBDDKKtpppKKKFFFFFFFFKKpppDDDKKKK.",
    ".KKKBBBDDDDDDDKKpppppFFFFFMMMFFFpppppDDDDKK.",
    ".KKDBBBKKDDDDKKKtpppFFFFFMMMMMFFFpppKKKDDKKK",
    "KKKDBBBKKKKDDKKKsttttFFFFMPPPMFFFFsDKKKDDDKK",
    "KKDDBBBBBKKKKKKsssttttFFFFMMMFFFFsDDDDKDDDKK",
    "KKDDDDDBBBBKKDDDDssstttttFFFFFtsDDDDDDDDKKKK",
    "KKKKKDDDDDDDDDDDDDssssstttttsssKDDDDKKKKKKK.",
    ".KKKKKKKKKDDDDKKKKKKKKsssssKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKK......KKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 17, 1, 1);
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
    const tiptoe = pulse(t, 3, 10, 16, 24) + .45 * pulse(t, 24, 28, 29, 34);
    const y = -Math.round(tiptoe * 3);
    paint(legs, 0, y);
    paint(socks);
    paint(feet);
    paint(uniform, 0, y - 2);
    paint(collar, 0, y - 2 - Math.round(2 * pulse(t, 19, 23, 24, 28)));
    paint(bob, 0, y - 3);
    return canvas;
  };
})();
return student_16bit;
},
function(){
const officeworker_16bit = (() => {
  // 会社員　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#2c263c", B: "#3c4364", S: "#6b7e9a",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8473",
    H: "#733828", F: "#ffebc1", a: "#212743", c: "#268bef",
    d: "#74e2ff", s: "#f19162", t: "#ffd19b"
  };

  const trousers = { x: 3, y: 33, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDKK......",
    "..KKDaaaaaaaaaaaaaaaaaaaaaDKK......",
    "..KKDaaaaaaaaaaaaaaaaaaaaaDKK......",
    "..KKDaBBBaaaaaaaaaaaaaaaaaDKKK.....",
    "..KKDaBBBBBBBaaaaaaaaaBBaaaDKK.....",
    "..KKDaBBBBBBBaaaaaaBBBBBaaaDKK.....",
    "..KKDaBBBBBBaaDDDaaBBBBBBaaDKK.....",
    ".KKKDaBBBBBBaaDDDDaaBBBBBaaDKK.....",
    ".KKDaBBBBBBBaaDDDDaaBBBBBaaDKK.....",
    ".KKDaBBBBBBaaaDDKDDaBBBBBaaDKKK....",
    ".KKDaBBBBBBaaDDDKKDaaBBBBBaaDKKK...",
    ".KKDaBBBBBaaaDDDKKDDaBBBBBaaDKKKK..",
    ".KKDDDDDDDDDDDDDKKDDaDDDDDDDDDDKKK.",
    "KKKDBBBBBSSSSBDKKKKDDBBBBBSSSSBDKKK",
    "KKDBBBBBBBBBBBBDKKKDBBBBBBBBBBBBDKK",
    "KKDDBBBBBBBBBBDDKKKDDBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDKKKKKDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDKKK.KKKDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKK...KKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKK.....KKKKKKKKKKKK..."
  ] };

  const jacket = { x: 0, y: 21, rows: [
    "...........KKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKDDDDDDDDDDDDDDDDKKKK.......",
    "........KKKDDaaCCCCCCCCCCCCCCDKKKK.....",
    "....KKKKKKDDaSSBCCCCCCCCCCCCSDDKKKK....",
    "...KKKKKKDSSSSSSWWWWWWWWWWWWSSaDDKKK...",
    "..KKKDDDDDSSSSSSWWWWWWWWWWWSSSSaaDKK...",
    ".KKKDBBBSSDSSSSSSWWWWWWWWWWSSSSSaDKKK..",
    "KKKDBBBSSSBDSSSSSSWWWWWWWWSSSSBBaaDKK..",
    "KKDBBSSSSBBBDBBSSSSWWWWWWWSSSSBBaaDKKK.",
    "KKDBSSSSBBBBDaSSSSSWWWWWWSSSSBBBBaaDKK.",
    "KKDBSSBBBBBBDaaSSSSSWWWWWSSSBBBBBaaDKK.",
    "KKDBBBBBBBBBDaBBBSSSSWWWSSBBaBBBBBaaKKK",
    "KKDBBBBBBBBBDBBBBBBSSBWWSSSSSaBBBBaaDKK",
    "KKDBBBBBBBBBDBBBBBBBBSCWBBBBaaaaaDDDDKK",
    "KKDBBAAAAAAADBBBBBBBBKKCBBBBaaDDDDttKKK",
    "KKKDBAAAAAAABBBBBBBBaKKaBBBBaaDtttttHKK",
    ".KKKDBBBBBDaBBBBBBBaDDDaaBBBaaDtttttHKK",
    ".KKKFDDDDDtaBBBBaaaDDKDDaaaBaaDDttttHKK",
    ".KKHtFFFtttHaaaaaaDDKKKDDaaaaaDDtttHKKK",
    ".KKHtttttttHDDDDDDDKKKKKDDDDDDDDssHHKK.",
    ".KKHHtttttHHKKKKKKKKK.KKKKKKKKHHHHHKKK.",
    ".KKKHHtttHHKKKKKKKKK...KKKKKKKKHHHKKK..",
    "..KKKHHHHHKKK................KKKKKKK...",
    "...KKKHHHKKK..................KKKKK....",
    "....KKKKKKK............................",
    ".....KKKKK............................."
  ] };

  const tie = { x: 19, y: 27, rows: [
    "..KKKK...",
    ".KaaaaK..",
    ".KcddcaK.",
    "KaacccaK.",
    ".KaacaK..",
    "..KadaK..",
    "..KadcaK.",
    ".KacdcaK.",
    ".KaccccaK",
    ".KaccccaK",
    "..KaccaK.",
    "...KaKK..",
    "....K...."
  ] };

  const head = { x: 0, y: -2, rows: [
    "...................KKKKKK...............",
    ".............KKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKK..KKKK....",
    "........KKKKKKKKKKKKKDDDKKKKKKKKKKKKK...",
    ".......KKKKKKKKDDDDDDDDDDDKKKKKKKKKKK...",
    ".....KKKKKKKDDDDDDDDDBBDDDDDKKKKKKKKK...",
    "....KKKKKKDDDDDBBBBBBSSBBDDDDDKKKKKKKKK.",
    "...KKKKKKDDDDBBBBBSSSBBBBBBDDDDDKKKKKKKK",
    "..KKKKKDDDDBBBBBSSBBBBBBBDDDDDDKDDKKKKKK",
    ".KKKKDDDDBBBBSSBBBBBBBBDDDDDDDDDDKDKKKKK",
    ".KKKDDDDBBBSSSSBBBBBBDDDDDDKDDDDDKDKKKKK",
    ".KKKDDDDBSSSSSBBBBBDDDDDDKKKKDDDDDKKKKK.",
    ".KKKDDDBBSSSBBBBBBDDDDDKKKKFKKDDDDKKKKK.",
    ".KKKDDDBBBBBBBBBBDDDDKKKKKFFFKKDDDDKKKK.",
    "KKKKDDBBBBBBBBDDDDDKKKKKKFFFFFKKKDDKKKK.",
    "KKKDDDBDDDDDDDDDDKKKKKKKFFFFFFFKKKKKKK..",
    "KKKDDDDDDDDDDDKKHHHFKKKFFFFFFFFHHKKKKK..",
    "KKKDDDDDDDDDDKKKKFFHHHFFFFFFHHHFFFsKKK..",
    "KKKDDDDttDDDDKKKFFFFFFFFFFFFFFFFFFsKKK..",
    "KKKKDDsttttDDKKKFFFFFFFFFFFFFFFFFFsKK...",
    ".KKKKDsttPPttKKtFFFFFFFFFFFFFFFFFFsKK...",
    ".KKKKDsstPPttKKtFFFFFFFFFFFFFFFFFFsKK...",
    "..KKKKDsstttssKtFFFFFFFFFFFFFFFFFFsKK...",
    "..KKKKKDsssssttPPPPFFFFFFFFFFFFFPPKKK...",
    "...KKKKKKsssssttttFFFFFFFFFFFFFFsKKKK...",
    "...KKKKKKKKKKssttttFFFHHFFFHHFFsKKKK....",
    "....KKKKKKKKKKssttttFFFFHHHFFFsKKKKK....",
    ".....KKKKKKKKKKssttttFFFFFFFFsKKKKKK....",
    ".......KKKKKKKKKssttttttttttsKKKKKK.....",
    ".........KKKKKKKKsssssssssssKKK.........",
    "...........KKKKKKKKKKKKKKKKKKK..........",
    "................KKKKKKKKKKKKK..........."
  ] };

  const open = { x: 17, y: 16, rows: [
    ".KKK........KK.",
    "KKWWK......KWWK",
    "KKWWK......KWWK",
    "KBBBK......KBBK",
    ".KKK........KK."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 60;
    const bow = pulse(t, 5, 17, 27, 42);
    const angle = bow * .18;
    const x = Math.round(6 * bow), y = Math.round(3 * bow);
    paint(trousers);
    bend(jacket, (i, row) => (41 - row) * .33 * bow, Math.round(bow));
    bend(tie, (i, row) => 4 * bow + (row - 29) * .38 * pulse(t, 9, 20, 30, 45), Math.round(bow));
    tilt(head, 20, 19, angle, x, y);
    if (bow > .5) {
      stroke(17 + x, 18 + y, 21 + x, 19 + y, 2, "K");
      stroke(28 + x, 20 + y, 32 + x, 20 + y, 2, "K");
    } else paint(open, x, y);
    return canvas;
  };
})();
return officeworker_16bit;
},
function(){
const doctor_16bit = (() => {
  // 医師　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#453049", B: "#505176", S: "#7d8ebc",
    A: "#9db5da", C: "#deecff", W: "#fffefd", M: "#7e1933",
    P: "#ff8473", j: "#3b1c25", H: "#562732", J: "#813627",
    O: "#af5733", T: "#de8853", F: "#ffebc1", Q: "#173850",
    Z: "#088394", X: "#1cc7bf", s: "#f19162", t: "#ffd19b"
  };

  const scrubs = { x: 3, y: 29, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKQQQQQQQQQQQQQQQQQQQQQQQKK......",
    "...KKQZZZZZZZZZZQQQQQQQQQQQQKK......",
    "...KKQZZZZZZZZZZZZZZZZZZZZZQKK......",
    "...KKQZZZZZZZZZZZZZZZZZZZZZQKK......",
    "..KKKQZZZZZZZZZZZZZZZZZZZZZQKKK.....",
    "..KKQQZZZZZZZZZZZZZZZZZZZZZQQKK.....",
    "..KKQZZZZZZZZZZZZZZZZZZZZZZZQKK.....",
    "..KKQZZZZZZZZZZZZZZZZZZZZZZZQKK.....",
    "..KKQZZZZZZZZZZZZZZZZZZZZZZZQKK.....",
    "..KKQZZZZZZZZZZZZZZZZZZZZZZZQKK.....",
    "..KKQZZZZZZZZZZZZZZZZZXXZZZZQKK.....",
    "..KKQZZZXXZZZZZQQZZZZZXXZZZZQKK.....",
    "..KKQZZZXXZZZZQQQQZZZZXXZZZZQKK.....",
    "..KKQZZZXXZZZZQQQKZZZZXXXZZZQKK.....",
    ".KKKZZZXXXZZZZQQQKQZZZZXXZZZZKKK....",
    ".KKQZZZXXZZZZZQQQKQZZZZXXZZZZQKKK...",
    ".KKQZZZXXZZZZQQQKKQQZZZXXZZZZQKKKK..",
    ".KKQSSSSSSSSSSSQKKKQZSSSSSSSSSSSKKK.",
    "KKKSWWWWWCCCCCCSKKKQSWWWWWCCCCCCSKKK",
    "KKBAAAAAAAAAAAASBKKBAAAAAAAAAAAASBKK",
    "KKBSAAAAAAAAAASSBKKBSAAAAAAAAAASSBKK",
    "KKKBSSSSSSSSSSSBKKKKBSSSSSSSSSSSBKKK",
    ".KKKBBBBBBBBBBBKKKKKKBBBBBBBBBBBKKK.",
    "..KKKKKKKKKKKKKKK..KKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKK....KKKKKKKKKKKKK..."
  ] };

  const wave = { x: 27, y: 25, rows: [
    ".KKK............",
    "KBBBKKKK........",
    "KBAWWBBBK.......",
    "KBAWWWWABK......",
    "KBAWWWWWABK.....",
    "KBAWWWWWWABK....",
    "KBAWWWWWWWBK....",
    "KBAAWWWWWWWBK...",
    "KBAAAWWWWWAABK..",
    "KBBAAAWWACCABtK.",
    ".KBBAAACCAABttK.",
    "..KBBAAAAABBttHK",
    "...KBBAABBttttHK",
    "....KBBtttttttHK",
    ".....KKHtttttHK.",
    "......KHHsssHHK.",
    ".......KHHHHHK..",
    "........KHHHK...",
    ".........KKK...."
  ] };

  const coat = { x: -1, y: 21, rows: [
    "....................KKKKKKK.............",
    "............KKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKKKKKKKKBBBBBKKKKKKK.......",
    ".......KKKKKKBBBBBBBBBBBBBBBBKKKKKK.....",
    ".......KKBBBBBBBQQQQQQQQQQQQQQQBKKKK....",
    "....KKKKKBAACCDDCCZZZZZZZZZZZZDDBBKK....",
    "...KKKKKKBAAACDDCDDZZZZZZZZZZQDDBBKK....",
    "..KKKBCCCCAAADDDCDDZZZZZZZZZZQDDBBKK....",
    ".KKKBCCCCCCWADDCCDDCXZZZZZZXQWDDBBKK....",
    "KKKBCWWWWWCCWDDACDDDXXXZZXXXQWDDDBKK....",
    "KKBACWWWWWCCBDDWWCDDCXXXXXXXWBWDDKKK....",
    "KKBACWWWWWCCBDDWAADDCXXXXXXQBWWDDKK.....",
    "KKBACWWWWWCCBDWWWDDDAXXXXXXBWWAAAKKK....",
    "KKBACWWWWWCCBDDWWDDWAAXXXXXQWCWWAAKKK...",
    "KKBACWWWWWCCBDDDDDDQXXXXXXXQDCWWAADKK...",
    "KKBACWWWWWCCBWDDDDWQZXXXXXZQDCCCAADKK...",
    "KKBASSSSWWCCBWWDDWWQZXXXXXZQDDAAADDKK...",
    "KKBBACCCSSSSBWWWWWWQZXXXXXZQQDDDDDBKKK..",
    "KKKBBACCCCBBWWWWWWQQZZZZZZZQQWDDDAABKK..",
    ".KKKBBAAABBtWWWWWWQQZZZZZZZQQAAAAAABKKK.",
    "..KKHBBBBBttHWWWWWQZZZZZZZZZQWWWWWAABKK.",
    "..KKHtttttttHWWWWWQZZZZZZZZZQWWWWWWABKKK",
    "..KKHHtttttHHWWWWQQZZZZZZZZZQWWWWWWAABKK",
    "..KKKHHtttHHAWWWWQQQQQQQQQQQQWWWAAABBBKK",
    "...KKBHHHHHBAAAAAABBKKKKKKKKBBAABBBBKKKK",
    "...KKKKHHHKKBBBBBBBKKKKKKKKKKBBBKKKKKKK.",
    "....KKKKKKKKKKKKKKKKK......KKKKKKKKKK...",
    "......KKKKKKKKKKKKKK........KKKKK......."
  ] };

  const head = { x: -1, y: -2, rows: [
    ".......................KKKKK...............",
    "..........KKKKK....KKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKHHHKKKKK...........",
    ".........KKHHHKKKKKKHHHHHJJHHKKKKKKKKKK....",
    "........KKKHHHHHHHHHHHHJJJJJJHHKKKKKKKKK...",
    ".......KKKHHHJJJJHHHHJJJJJJJJJJHHHHHHHKK...",
    "......KKKKHHHHJJJJJJJJJOOOJJJHHHJHHHHHKK...",
    "....KKKKHHHHHJJJJJJTJJJOOOOOOJJHHJJHHHKK...",
    "...KKKKHHHHJJJJJJTTJJJJJJOOOOJJJHHJJHKKK...",
    "..KKKHHHJJJJJJOTTJJJJJJJJJJJJJJJJHHjHKKKK..",
    "..KKHHJJJJJJOOOOJJJJJJJJJHHHHJJJJJHjJHKKKK.",
    ".KKKHHJJJJOOOOOJJJJJJHHHHHHHHHHHHJJHjJHHKKK",
    ".KKHHJJJJOOOOJJJJJJHHHHHHHjHHHHHHHHHHJHHHKK",
    ".KKHHJJJJOOJJHJJJHHHHjHHHjFjjHjjHHHHjJJHHKK",
    "KKKHHJJHJJJHHHHHHHHjjjHjFFFFFjjjjjHjjJHHKKK",
    "KKHHJJHJJHHHHHHHHjjjjjFFFFFFFFjjjFHHjjHHKK.",
    "KKHHJHHHHjjjjHHHjjHHHHHFFFFFFFFHHHFFjjHKKK.",
    "KKHHHJJjjjjjjHHHjjFFFFFFFFFFFFFFFFFFFtHKK..",
    "KKKHHJJJJtttttHjjjFFFFFFFFFFFFFFFFFFFFHKK..",
    ".KKHHHJJtttttttjjjFFFFFFFFFFFFFFFFFFFFKKK..",
    ".KKHHHHstttttttjjFFFFFFFFFFFFFFFFFFFFFKK...",
    ".KKKHHHsttPPPttsjtFFFFFFFFFFFFFFFFFFFKKK...",
    "..KKHHHsstPPPtssttFFFFFFFFFFFFFFFFPPPKKK...",
    "..KKKHHHsstttssttPPPFFFFFFFFFFFFFPPPPPKK...",
    "...KKKHHHsssssstPPPPPFFFFFFFFFFFFFPPPKKK...",
    "....KKKHHHsssHsstPPPFFFFFMMFFFMMFFFKKKK....",
    ".....KKKKHHHHHsssttttFFFFFFMMMFFFFsKKK.....",
    "......KKKKHHHHHHssttttFFFFFFFFFFFKKKK......",
    "........KKKKKKHHHssstttttFFFFFtsKKKK.......",
    ".........KKKKKKKKKKsssstttttssKKKK.........",
    ".............KKKKKKKKKsssssKKKKKK..........",
    "..................KKKKKKKKKKKKK............",
    ".....................KKKKKKK..............."
  ] };

  const look = { x: 18, y: 15, rows: [
    ".KKK.........KKK.",
    "KKWWK.......KKWWK",
    "KKWWK.......KKWWK",
    "KKKKK.......KKKKK",
    "KKKKK.......KJJJK",
    "KJJJK........KKK.",
    ".KKK............."
  ] };

  const closed = { x: 18, y: 18, rows: [
    "HHHHHH......HHHHHH",
    "HHHHHH......HHHHHH"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lift = pulse(t, 6, 16, 30, 42);
    paint(scrubs);
    tilt(wave, 31, 30, -1.35 * lift);
    paint(coat);
    paint(head);
    paint(t === 15 || t === 16 || t === 45 || t === 46 ? closed : look);
    return canvas;
  };
})();
return doctor_16bit;
},
function(){
const police_16bit = (() => {
  // 警察官　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#262131", B: "#384169", S: "#596993",
    C: "#daeaff", W: "#fffefd", P: "#ff8473", H: "#733828",
    T: "#ea9647", G: "#ffbd25", Y: "#fff078", I: "#ffba80",
    F: "#ffebc1", a: "#182550", b: "#1e4196", c: "#3273d1",
    d: "#78b9ff", s: "#f19162", t: "#ffd19b"
  };

  const body = { x: 3, y: 24, rows: [
    "..........KKKKKKKKKKKKKKKKKKK............",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KKKKKaaaaaaaaaaaaaaaaaKKKKKKK......",
    "....KKKKKaabbbbbbbbbbbbbbbbbaaaaKKKK.....",
    "...KKKKaabbbbbaaaaaaaaaaaaaccbbbaaKKK....",
    "..KKKaaabbbbbbbaaaaaaaaaaaccccccbbaKK....",
    "..KKaabbbbbcccdaaaaaaaaaaacccccccbbKKK...",
    "..KKabbcddddddddaaaaaaaaacccccccccbaKK...",
    "..KKabbcddddddddaacaaaaaccCCCcccccbbKKK..",
    "..KKabbccdddddddddcaaaacccbbbccccccbaKK..",
    "..KKabbccdddddddddaaaaacccbbbcccbbbbbKKK.",
    "..KKabcccdddddddddaaaaaaccbbbcbbbbbbbaKK.",
    "..KKabccccdddddddcaaaaaaccbbbcbbbbaaaaKK.",
    "..KKabccccdddddddccaaaacccbbbbbaaaFttKKK.",
    "..KKaDDDDDDDDDDDDDYYYGGGDDDDDDDFFFFFttKKK",
    "..KKaDDDDDDDDDDDDDGHHHHGDDDDDDDaFFFtttHKK",
    "..KKaKKKKKKKKKKKKKGGGGGGKKKKKKKattttttHKK",
    "..KKaKKKKKKKKKKKKKKKKKKKKKKKKKKatttttHHKK",
    "..KKKaaBSSBBBBBaaaaaBBBSSBBBBaKHHtttHHKKK",
    "..KKKaaBSSBBBBaaaaaaaBBSSSBBBaaKHHHHHKKK.",
    "..KKaaBSSSBBBBaaaaKaaBBBSSBBBaaKKHHHKKK..",
    "..KKaaBSSBBBBBaaaaKaaBBBSSBBBBaKKKKKKK...",
    "..KKaaBSSBBBBBaaaKKKaaBBSSBBBBaKKKKKK....",
    ".KKKDDDDDDDDDDDaKKKKaaDDDDDDDDDDDKKK.....",
    "KKKDSSSSSSSSSSSDKKKKKDSSSSSSSSSSSDKKK....",
    "KKKBBBBBBBBBBBBDKKKKKBBBBBBBBBBBBDKKK....",
    "KKKDBBBBBBBBBBDDKKKKKDBBBBBBBBBBDDKKK....",
    "KKKKDDDDDDDDDDDKKKKKKKDDDDDDDDDDDKKKK....",
    ".KKKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKKK.....",
    "..KKKKKKKKKKKKKKK...KKKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKKK.....KKKKKKKKKKKKK......."
  ] };

  const face = { x: 3, y: 6, rows: [
    ".................KKKKKKK.............",
    ".............KKKKKKKKKKKKKKK.........",
    "...........KKKKKKKsssssKKKKKKKKKKK...",
    ".........KKKKKssssstttttsssKKKKKKKK..",
    ".KKKKKKKKKKKssstttttttttttttsDDDDKK..",
    "KKKKKKKKKKDsstttttttttttttttDDDDDKK..",
    "KKDDDDDDDsssttttttttDDDDDDDDDDDDDKKK.",
    "KKDDDDDDsssDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKDDDDDDDDDDDDDDDFFDDDDFFFFFFFFDDDKKK",
    "KKDDDDDsDDDDDDHHHFDDFFFFFFFFFFHHDDDKK",
    "KKKDDDtttDDDDDFFFHHHFFFFFFFHHHFFFFDKK",
    ".KKDDtttttDDDFFFKKKFFFFFFFFFFKKFFFtKK",
    ".KKDttttttDDDFFKKWWKFFFFFFFFKWWKFFFKK",
    ".KKstttPtttDFFFKKWWKFFFFFFFFKWWKFFFKK",
    ".KKsttPPPttDFFFKKKKKFFFFFFFFKKKKFFFKK",
    ".KKssttPttsstFFKBBBKFFFFFFFFKBBKFFKKK",
    ".KKKsstttssttFFFKKKFFFFFFFFFFKKFFFKK.",
    "..KKKssssstttPPPPFFFFFFFFFFFFFFPPPKK.",
    "...KKKsssssttttFFFFFFHHFFFHHFFFFsKKK.",
    "....KKKKKsssttttFFFFFFFHHHFFFFFsKKK..",
    ".....KKKKKKsstttttFFFFFFFFFFFtKKKK...",
    "........KKKKsssttttttFFFFFttsKKKK....",
    "..........KKKKssssstttttsssKKKK......",
    "...........KKKKKKKsssssKKKKKKK.......",
    ".............KKKKKKKKKKKKKKK.........",
    ".................KKKKKKK............."
  ] };

  const cap = { x: 0, y: -1, rows: [
    ".............KKKKKKKKKKKKKKK................",
    "...........KKaaaaaaaaaaaaaaaKKK.............",
    ".........KKaaabbbbbbbbbbbbbaaaaKKK..........",
    "......KKKaabbbbbbbbccccccHHbbbaaaaKKK.......",
    "....KKaaabbbbbbccccccccHHGGHHHcbbbaaaKK.....",
    "..KKaabbbbbbccdddccccHHGGYYGGHHHccbbbaaK....",
    ".KaabbbbbbccdddddcccHGYWWWYYYGGHccccbbbaK...",
    ".KabbbbbcddddddcccccHGYWWWYYGGGHbbbbbbbaaK..",
    ".KabbbcddddddcccccccHHGYYYTTTGGbbbbbbbbbaaK.",
    "KabbcccdddcccccccbbbbHGYYYTTTGHKKKKKKbbbaK..",
    "KaabbccccccccccbbKKKKHGGYYGGGGHDDDDDKKKaaK..",
    ".KaabbbccccccKKKKKKKGHHGGGGGGHDDDDDDDDDDKKK.",
    "..KaabbbbKKKKKKGGGGGBBBHHGGHHDDDDDSSSSSSDDKK",
    "..KaaaKKKKGGGGGDBBBBKKKKKHHKKKKDDDDDDDDDKKK.",
    "...KaaKGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KaaKKKKKKKKKKKKKKKaaaaKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKaaaaaKKKKKK.......KKKKKKK....",
    ".......KKKKKKaKKKKKK........................",
    ".......KKKKKKK..............................",
    "........KK.................................."
  ] };

  const rest = { x: 2, y: 28, rows: [
    "....KKKKKK....",
    "...KbbbbbbK...",
    "..KbbcdddbbK..",
    ".KbbdddddcbbK.",
    "KabcdddccccbaK",
    "KabccccccccbaK",
    "KabccccccccbaK",
    "KaaaaaaccccbaK",
    "KaaaGGGaaaaaaK",
    ".KabbcaaaaaaK.",
    "..KabbbbbbaK..",
    "..KFaaaaaaK...",
    ".KHtFFFtttHK..",
    ".KHtttttttHK..",
    ".KHHtttttHHK..",
    "..KHHtttHHK...",
    "...KHHHHHK....",
    "....KHHHK.....",
    ".....KKK......"
  ] };

  const half = { x: -4, y: 25, rows: [
    "....KKK.............",
    "...KsssK............",
    "..KtttttK...KKK.....",
    ".KtFFFtttKKKaaaK....",
    ".KFFFFFtaaaabbbaK...",
    "KHtFFFtabbbbcccbaK..",
    "KHtttttbbcccccccbaK.",
    "KHttttaabccccccccbaK",
    ".KHtttaaacccccccbbaK",
    ".KHHsabGaccccccbbaK.",
    "..KHHbbaGaccccbbbaK.",
    "...KaabbaacbbbbbaK..",
    "....KaaabbbbbbaaaK..",
    ".....KKaaabbaaaKK...",
    ".......KKaaKKKK.....",
    ".........KK........."
  ] };

  const up = { x: -1, y: 14, rows: [
    ".........KKKKK..",
    ".......KKsssssK.",
    ".....KKssttttsK.",
    "...KKssttFFtssK.",
    "..KssttFFFFssK..",
    ".KsttFFFFFsssK..",
    ".KsFFFFFtsssK...",
    ".KsFFFttssKK....",
    "KsttttttsK......",
    "KsttttttsK......",
    "KaaatttssK......",
    "KaaYaaasK.......",
    "KabaYYaaaK......",
    "KabbccaaaaK.....",
    "KabcccccbaaK....",
    "KabcccccccbaKK..",
    "KabccccccccbbaK.",
    "KabbccccccccbbaK",
    "KabbcccccccbbbaK",
    ".KabcccccccbbaK.",
    "..KabbbcccbbbaK.",
    "...KaabbbbbbaK..",
    "....KaabbbaKK...",
    ".....KaaKKK.....",
    "......KK........"
  ] };

  const salute = { x: -1, y: 12, rows: [
    ".................KK..",
    "..............KKKssK.",
    "..........KKKKssFFssK",
    "........KKssssFFFFtsK",
    ".......KssstFFFIFtsK.",
    "......KsstFFFIItsKK..",
    "......KsFFFFIttKK....",
    ".....KssFFFttsK......",
    ".....KsttttttsK......",
    "....KsttttttsK.......",
    "...KaastttttK........",
    "..KKaYaatttsK........",
    ".KabdaYYaataK........",
    "KabdddcaaaaaaK.......",
    "KabddccccaaaK........",
    "KabcccccccbK.........",
    "KabccccccbaKK........",
    "KabccccccbaaaKK......",
    "KabbbcccbbbbaaaK.....",
    "KaabbbbbbbbbbbaK.....",
    ".KaaabbbbbbbbbaK.....",
    "..KKaaaabbbbbaK......",
    "....KKaaaaabbaK......",
    "......KKKKaaaaK......",
    "..........KKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 8, 1, 1);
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
    const step = Math.round(5 * pulse(t, 4, 12, 25, 35));
    paint(body);
    paint(face);
    paint(cap);
    if (step <= 1) paint(rest, -2 * step, -step);
    else if (step === 2) paint(half);
    else if (step === 3) paint(up);
    else paint(salute, step - 5, 5 - step);
    return canvas;
  };
})();
return police_16bit;
},
function(){
const builder_16bit = (() => {
  // 作業員　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#31293b", B: "#555263", S: "#8c90a4",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8473",
    H: "#713120", J: "#b34b19", O: "#ee5f16", T: "#ff9422",
    G: "#ffbd20", Y: "#ffe961", I: "#ee835a", F: "#ffebc1",
    s: "#f19162", t: "#ffd19b"
  };

  const feet = { x: 2, y: 44, rows: [
    "...KKKKKKKKKKKKKK......KKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKK....KKKKKKKKKKKKKKKK..",
    ".KKKDDDDDDDDDDDDKKK..KKKDDDDDDDDDDDDKKK.",
    "KKKDSSSSSSSSSSSSDKKKKKKDSSSSSSSSSSSSDKKK",
    "KKKBBBBBBBBAAAABDKKKKKKBBBBBBBAAAABBDKKK",
    "KKKBBBBBBBBBBBBBDKKKKKKBBBBBBBBBBBBBDKKK",
    "KKKDBBBBBBBBBBBBBKKKKKKDBBBBBBBBBBBBDKKK",
    "KKKKDDDDDDDDDDDDKKKKKKKKDDDDDDDDDDDDKKKK",
    ".KKKKKKKKKKKKKKKKKK..KKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKK....KKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKK......KKKKKKKKKKKKKK..."
  ] };

  const pants = { x: 3, y: 33, rows: [
    ".....KKKKKKKKKKKKK..................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKHHHHHHHHHHHKKKKKKKKKKKKKK.....",
    "...KKKHOOOOOOOOOOHHHHHHHHHHHHKKK....",
    "...KKHHOOOOOOOOOOOOOOOOOOOOJHHKK....",
    "..KKKHOOOOOOOOOOOOOOOOOOOOOOJHKKK...",
    "..KKHHOOOOOOOOOOOOOOOOOOOOOOOJHKKK..",
    ".KKKHJOOOOOOOOOOOOOOOOOOOOOOOJJHKKK.",
    ".KKHHOOOOOOOOOOOOJJJJOOOOOOOOOJHHKK.",
    "KKKHJOOOOOOOOJJJJHHHJJOOOOOOOOOJHKKK",
    "KKHHJOOTTTTTTTJJHHHHJJOOTTTOOOOJJHKK",
    "KKHJOOOTTTTTTTJJHHKHHJJOTTTTTTJJJHKK",
    "KKHJOOOOOOOOJJJHHKKHHJJOOOTTTTJJHKKK",
    "KKKHJJJJJJJJJJJHKKKHHHJJJJJJJJJJHKK.",
    ".KKHJJJJJJJJJJHHKKKKHHJJJJJJJJJHKKK.",
    ".KKHHHHHHHHHHHHKKKKKHHHHHHHHHHHHKK..",
    ".KKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKK...KKKKKKKKKKKKKK..."
  ] };

  const jacket = { x: 1, y: 22, rows: [
    "...............KKKKKKKK...................",
    ".............KKHHHHHHHHKKKKKKK............",
    "...........KKHHHHHHHHHHHHHHHHHKK..........",
    "........KKKHHHHHHHHHHHHHHOOOJJHHK.........",
    "....KKKKHHHHHHHHHHJJOOODDDDDDOJJHK........",
    "...KHOOOOHJJJJJOODDDDDDDDDDDOOOOJHKK......",
    "..KHOTTTOOHOOTTTTTDDDDDDDDDDOOOOOOJHK.....",
    ".KHOTTTTTOOHOTTTTTTDDDDDDDDOOOOOOOOJHK....",
    "KHOTTTTTTTOOHTTTTTTTDDDDDDOOOOOOOOOOJHK...",
    "KHOTTTTTTTOOHTTTTTTTTDDDDOOOOOOOOOOOJJK...",
    "KHOTTTTTTTOOHTTTTTTTTODDDOOOOOOOOOOOOJHK..",
    "KHYYYYYTTTOOHTTTTTTTTOODOYYYYYJJOOJJJJJK..",
    "KHYYYYYYYYYYHTTTTTTTTOOHOJJJJJJJJJJJJHHHK.",
    "KHHOTTYYYYYYHYYYYYYYYYYHOOOOOOOJJHHHHHttK.",
    ".KHHHHHTOOHHYYYYYYYYYYYHOYYYYYYYHHttttttHK",
    "..KHHOOHHHHOOTTTTTTTOOOHOYYYYYYYHtttttttHK",
    ".KttHHHHHHtsDDDDDDDDSCCCCSDDDDDDDtttttttHK",
    ".KttFFFFFttsHDDDDDDDSCCCCSDDDDDDDHtttttHK.",
    ".KtttttttttsHDDDDDDDSSSSSSDDDDDDDHHsssHHK.",
    ".KHtttttttsHHKKKKKKKKKKKKKKKKKKKKKHHHHHK..",
    "..KHHtttssHHK.....................KHHHK...",
    "...KHHHHHHHK.......................KKK....",
    "....KKHHHKK...............................",
    "......KKK................................."
  ] };

  const face = { x: 1, y: 3, rows: [
    "...................KKKKKKK.............",
    "...............KKKKKKKKKKKKKKK.........",
    ".............KKKKKKKsssssKKKKKKK.......",
    "............KKKKssssstttttsssKKKK......",
    "...........KKKssstttttttttttttsKKK.....",
    "..........KKKssstttttttttttttttsKKK....",
    ".........KKKssttttDDDDDFFFFFtttttKKK...",
    "........KKKssttDDDDDDDDDDDDDDDFtttKKK..",
    "....KKKKKKssDDDDDDDDDDDDDDDDDDDDDDtKK..",
    ".KKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDtKK.",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDFFFFFFDDDDKKK",
    "KKDDDDDDDDDDDDDHHHHFFFFFFFFFFFFFHHHDtKK",
    "KKKDDDDDtDDDDDDHHHHHHHHFFFFFFHHHHHHFtKK",
    ".KKDDDtttttDDDDDFFHHHHHFFFFFFHHHHFFFFKK",
    ".KKDDttttttDDDDFFFKKKFFFFFFFFFFKKFFFFKK",
    ".KKDstttPPPtDDDFFKKWWKFFFFFFFFKWWKFFFKK",
    ".KKKsttPPPPPDDsFFKKWWKFFFFFFFFKWWKFFKKK",
    "..KKssttPPPttDsFFKKKKKFFFFFFFFKHHKFFKK.",
    "..KKDssstttssstFFKHHHKFFFFFFFFFKKFFFKK.",
    "..KKDDssssssstttFFKKKFFFFFFFFFFFIIIIKK.",
    "..KKKDDDsssssttIIIIFFFHHFFFFFHHFFFKKKK.",
    "...KKDDDDDDDssttttFFFFFHWWWWWHFFFKKKK..",
    "...KKKDDDDDDDsssttttFFFHHHHHHHFsKKK....",
    "....KKKKDDDDDDsssttttttFHHHHHtsKKK.....",
    ".....KKKKKDDDDDDssssstttttsssKKKK......",
    ".......KKKKKKKKKKKKKsssssKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKK.........",
    "...................KKKKKKK............."
  ] };

  const hardhat = { x: -1, y: -3, rows: [
    "......................KKKKKKK.................",
    "............KKKKKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKKKKKKKJJJJJKKKKK.............",
    "........KKKKKJJJJJJJJJJJYGGJJJKKKK............",
    "......KKKKKJJJJJJTTJJJGGGYGGJTJJKKKK..........",
    ".....KKKKJJJJTGGGGYYJJJGGGYGJJTTJKKKK.........",
    ".....KKJJJJTTGGGYYYYYYJJJGYGGJGGTJJKKK........",
    "....KKKJJJTTGGYYYWWYYYYYJGGYGJGGGGTJKKK.......",
    "....KKJJJTGGYYYWWWWYYYYYJJGGGJGGGGGTJKK.......",
    "...KKKJJTGGYYWWWWWYYGGGGGJGGGGGGGGGTJKKK......",
    "...KKJJTGGGYYWWWYGGGGGGGGJGGGGJGGGGGTJKK......",
    "..KKKJTTGGYYYYYYYGGGGGGGGJJGGGJGGGGGTJKKKKK...",
    "..KKJJTGGGYYYYYYGGGGGGGGGGJGGGJGGGGGGTJKKKKK..",
    "..KKJJTGGYYYYYYGGGGGGGGGGGJJJGYYYYYYYYYYYJKKK.",
    "..KKJJTGGGGGGGGGYYYYYYWWWWWWWWWWGGGGGGGGGGJKK.",
    ".KKKJTGGGGGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGKKK",
    "KKKKJTGGYYYYGGGGGGGGGGGGGGGGGGJJJJJJJJJJJJJJKK",
    "KKJGGGYYGGGGGGGGJJJJJJJJJJJJJJKKKKKKKKKKKKKKKK",
    "KKJGGGGGGGGGGJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKJGGGGGGGJJJKKKKKKKKKKKKKKKKKK...............",
    "KKKJJJJJJJJKKKKK..............................",
    ".KKKKKKKKKKKKK................................",
    "..KKKKKKKKKK.................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const t = frame % 40;
    const squat = pulse(t, 3, 12, 16, 25);
    const y = Math.round(3 * squat);
    paint(pants, 0, y + 1);
    paint(feet, 0, 2);
    paint(jacket, 0, y - 1);
    paint(face, Math.round(squat), y);
    const lag = Math.round(3 * pulse(t, 6, 15, 17, 28) - pulse(t, 28, 31, 32, 36));
    paint(hardhat, Math.round(squat), lag);
    return canvas;
  };
})();
return builder_16bit;
}
]);
