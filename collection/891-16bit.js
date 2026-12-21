window.pixelBatch("891-16bit",[
function(){
const home_16bit = (() => {
  // ホーム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const walls = { x: 5, y: 3, rows: [
    "...................KKK...................",
    "..................KKKKK..................",
    ".................KKKBKKK.................",
    "................KKKBBBKKK................",
    "..............KKKKBBSBBKKKK..............",
    ".............KKKKBBSSSBBKKKK.............",
    "............KKKBBSSSASSSBBKKK............",
    "...........KKKBBSSSAAASSSBBKKK...........",
    "..........KKKBBSSAAAAAAASSBBKKK..........",
    ".........KKKBBSSAAAAAAAAASSBBKKK.........",
    "........KKKBBSSAAAAAAAAAAASSBBKKK........",
    ".......KKKBSSSAAAAAAAAAAAAASSSBKKK.......",
    ".....KKKKBSSSAAAAAAAAAAAAAAASSSBKKKK.....",
    "....KKKKBSSACAAAAAAAAAAAAAAAAASSBKKKK....",
    "...KKKBBSSAAAAAAAAAAAAAAAAAAAAASSBBKKK...",
    "..KKKBBSSAAAAAAAAAAAWAAAAAAAAAAASSBBKKK..",
    ".KKKBSSSAAAAAAAAAAAWWWAAAAAAAAAAASSSBKKK.",
    "KKKBSSACAAAAAAAAAAWWWWWWAAAAAAAAAAASSBKKK",
    "KKBSSAAAAAAAAAAAAWWWWWWWWAAAAAAAAAAASSBKK",
    "KKBSAAAAAAAAAAAWWWWWWWWWWWAAAAAAAAAAASBKK",
    "KKBSAAAAAAAAAAWWWWWWWWWWWWWAAAAAAAAAASBKK",
    "KKBSAAAAAAAAAWWWWWWWWWWWWWWWAAAAAAAAASBKK",
    "KKBSAAAAAAAAWWWWWWWWWWWWWWWWWWAAAAAAASBKK",
    "KKBSAAAAAAAWWWWWWWWWWWWWWWWWWWWAAAAAASBKK",
    "KKBSAAAAAAWWWWWWWWWWWWWWWWWWWWWWAAAAASBKK",
    "KKBSAAAAAWWWWWWaaaaaaaaaaaWWWWWWWAAAASBKK",
    "KKBSAAAWWWWWWWaaaaaaaaaaaaaWWWWWWWCAASBKK",
    "KKBSAAWWWWWWWabbbbbbbbbbbbbaWWWWWWCAASBKK",
    "KKBSAWWWWWWWaabbbbbbbbbbbbbaaWWWWWCAASBKK",
    "KKBSAWWWWWWWaabbbbbbbbbbbbbaaWWWWWCAASBKK",
    "KKBSAWWWWWWWaabcccccccccccbaaWWWWWCAASBKK",
    "KKBSSWWWWWWWaabcddddddddccbaaWWWWWCAASBKK",
    "KKBSSWWWWWWWaabcdddddddcccbaaWWWWWCAASBKK",
    "KKBSSWWWWWWWaabcdddddddcccbaaWWWWWCAASBKK",
    "KKBSSWWWWWWWaabcddddddccccbaaWWWWWCAASBKK",
    "KKBSSWWWWWWWaabcddddddccccbaaWWWWWCAASBKK",
    "KKBSSWWWWWWWaabcdddddcccccbaaWWWWWCAASBKK",
    "KKBSSWWWWWWWaabcdddddcccccbaaWWWWCCAASBKK",
    "KKBSSWWWWWWWaabcddddccccccbaaWWWCCCAASBKK",
    "KKBSSWWWWWWWaabcddddccccccbaaWWCCCCAASBKK",
    "KKBSSWWWWWWWaabcdddcccccccbaaWCCCCCAASBKK",
    "KKBSSCCCCCCCaabcdddcccccccbaaCCCCCCAASBKK",
    "KKBSSAAAAAAAaabcddccccccccbaaAAAAAAASSBKK",
    "KKBSSAAAAAAAaabcddccccccccbaaAAAAASSSSBKK",
    "KKBBSSSSSSSSaabcdcccccccccbaaSSSSSSSSBBKK",
    "KKKBBSSSSSSSaabcccccccccccbaaSSSSSSSBBKKK",
    ".KKKBBBBBBBBaabcccccccccccbaaBBBBBBBBKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const roof = { x: -2, y: -2, rows: [
    ".........................KKKKK.........................",
    ".......................KKKKKKKKK.......................",
    "......................KKKKaaaKKKK......................",
    ".....................KKKaabbbaaKKK.....................",
    "....................KKKabcccccbaKKK....................",
    "...................KKKabddCCCCdbaKKK...................",
    ".................KKKKabnndddddddbaKKKK.................",
    "................KKKKacnnnddddddddcaKKKK................",
    "...............KKKaacnnndddcddddddcaaKKK...............",
    "..............KKKabcnnndddcccddddddcbaKKK..............",
    ".............KKKabnnWWdddccccccddddddbaKKK.............",
    "............KKKabnnWWWdccccbccccddddddbaKKK............",
    "...........KKKabnnWWWdccccbbbccccddddddbaKKK...........",
    "..........KKKabnnnWWdccccbbabbccccddddddbaKKK..........",
    ".........KKKacnWWdddcccbbbaaabbbcccddddddcaKKK.........",
    "........KKKacnWWWddcccbbbaaKaabbbccccdddddcaKKK........",
    "......KKKKacnWWWddcccbbbaaKKKaabbbccccddccccaKKKK......",
    ".....KKKKanWWWWdccccbbaaaKKKKKaaabbccccccccccaKKKK.....",
    "....KKKabnWWWWdccccbbaaaKKK.KKKaaabbccccccccccbaKKK....",
    "...KKKabnWWWddccccbbaaKKKK...KKKKaabbbbccccccccbaKKK...",
    "..KKKacnWWWddcccbbbaaKKKK.....KKKKaabbbbcccccccccaKKK..",
    ".KKKacnnWWddcccbbbaaKKK.........KKKaabbbbbccccccccaKKK.",
    "KKKacdnndddcccbbbaaKKK...........KKKaabbbbbccccccccaKKK",
    "KKacdddddccccbbbaaKKK.............KKKaabbbbbccccccccaKK",
    "KKaccdddccccbbbaaKKK...............KKKaabbbbbcccccccaKK",
    "KKabccdcccbbbbaaKKK.................KKKaabbbbbbccccbaKK",
    "KKabcccccbbbaaaKKK...................KKKaaabbbbbcccbaKK",
    "KKaabbccbbbaaKKKK.....................KKKKaabbbbbbbaaKK",
    "KKKaabbbbbaaKKKK.......................KKKKaabbbbbaaKKK",
    ".KKKaaabbaaKKK...........................KKKaabbbaaKKK.",
    "..KKKaaaaaKKK.............................KKKaaaaaKKK..",
    "...KKKKKKKKK...............................KKKKKKKKK...",
    "....KKKKKKK.................................KKKKKKK...."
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
    const up = pulse(t, 6, 12, 13, 19) - .32 * pulse(t, 17, 20, 21, 25)
      + .33 * pulse(t, 21, 25, 26, 31);
    paint(walls);
    paint(roof, 0, -Math.round(up * 3));
    return canvas;
  };
})();
return home_16bit;
},
function(){
const user_16bit = (() => {
  // ユーザー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const shoulders = { x: -2, y: 25, rows: [
    "................KKKKKKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKaaaaaaaaaaaaaaaaaaaKKKKK............",
    "..........KKKKKaacccccccccccccccccbbaaKKKKK..........",
    "........KKKKKaacddddddddddddddddddcccbaaKKKKK........",
    ".......KKKKabccdnnnnnnnddddddddddddddcccaaKKKK.......",
    "......KKKabccdnnnCCnnnddddddddddddddddddccaaKKK......",
    ".....KKKabccdnnCCCCnddddddddddddddddddddddcbaKKK.....",
    ".....KKabccnnCCCCCnddddddddddddddddddddddddcbaKKK....",
    "....KKKacdnnCCCCndddddddddddddddddddddddddddcaaKK....",
    "...KKKacddnnCCnnddddddddddccccccccddddddddddcbaKKK...",
    "..KKKabcdnnnnnndddddcccccccccccccccccccccddddcbaKKK..",
    "..KKabcddnnnnnndddcccccccccccccccccccccccccccccbaKK..",
    ".KKKabcdnnnnnndddccccccccccccccccccccccccccccccbaKKK.",
    ".KKabcddnnnnnddccccccccccccccccccccccccccccccccbbaKK.",
    ".KKabcdnnnddddccccccccccccccccccccccccccccccccccbaKK.",
    "KKKacdddddddccccccccccccccccccccccccccccccccccccbaKKK",
    "KKabcdddddddccccccccccccccccccccccccccccccccccccbbaKK",
    "KKabcdddddddccccccccccccccccccccccccccccccccccccbbaKK",
    "KKabbcdddddccccccccccccccccccccccccccccccbbbcccbbbaKK",
    "KKaabcdddddccccccccccccccccccccccccccccbbbbbcccbbbaKK",
    "KKKabcdddccccccccccccccccccccccccccccbbbbbccccbbbaKKK",
    ".KKabbcccccccccccccccccccccccccccccccbbbcccccbbbbaKK.",
    ".KKaabbbcccccccccccccccccccccccccccccccccccbbbbbaaKK.",
    ".KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK.",
    "..KKKaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKKK..",
    "...KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const glow = { x: 5, y: 33, rows: [
    ".........CCC",
    "......WW.CCC",
    "...WWWWWW...",
    "..WWWWWWW...",
    "..WWWWWW....",
    ".WWWWWW.....",
    ".WWWW.......",
    "WWWWW.......",
    "WWWWW.......",
    "WWWW........",
    "WWWW........"
  ] };

  const head = { x: 8, y: -3, rows: [
    "...........KKKKKKKKK.............",
    "........KKKKKKKKKKKKKKK..........",
    "......KKKKKKdddddcbKKKKKK........",
    ".....KKKKdddddddddddcbKKKKK......",
    "....KKKdddnnnnndddddddcbKKKK.....",
    "...KKKddnnnnnnnnnddddddcbaKKK....",
    "..KKKddnnnnWWWnnnnddddddcbaKKK...",
    "..KKddnnWWWWWWWnnnnddddddcbaKK...",
    "..KKdnnWWWWWWWWWnnnndddddcbbKKK..",
    ".KKKdnnWWWWWWWWWnnnndddddccbaKK..",
    ".KKddnWWWWWWWWWnnnnnddddddcbbKKK.",
    ".KKdddWWWWWWWnnnnnndddddddcbbaKK.",
    ".KKddWWWWWWnnnnnnnddddddddccbaKK.",
    "KKKcdWWWWWWnnnnnnddddddddcccbbKKK",
    "KKacdWWWWWnnnnnddddddddddcccbbaKK",
    "KKacdWWWWWdddddddddddddddcccbbaKK",
    "KKaccdddddddddddddddddddccccbbaKK",
    "KKabcWWWdddddddddddddddccccbbbaKK",
    "KKaacWWWddddddddddddddcccccbbaaKK",
    "KKKacccccdddddddddddcccccccbbaKKK",
    ".KKabcccccccdddddccccccccddbbaKK.",
    ".KKaacccccccccccccccccccdddbaaKK.",
    ".KKKabcccccccccccccccccdddbbaKKK.",
    "..KKaabcccccccccccccccdddbbaaKK..",
    "..KKKaabccccccccccccccddbbaaKKK..",
    "...KKaaabbcccccccccccbbbbaaaKK...",
    "...KKKaaabbbbcccccbbbbbbaaaKKK...",
    "....KKKaaaabbbbbbbbbbbaaaaKKK....",
    ".....KKKKaaaaabbbbbaaaaaKKKK.....",
    "......KKKKKaaaaaaaaaaaKKKKK......",
    "........KKKKKKaaaaaKKKKKK........",
    "..........KKKKKKKKKKKKK..........",
    ".............KKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const breathe = t * Math.PI / 28;
    paint(shoulders);
    paint(glow, Math.round(1.45 * Math.sin(breathe - 1.4)));
    paint(head, 0, Math.round(1.6 * Math.sin(breathe)));
    return canvas;
  };
})();
return user_16bit;
},
function(){
const menu_16bit = (() => {
  // メニュー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const line = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK...",
    "..KKKbnWWWWWWWWWWWWWWnnCCCCnnnnnnnnnnnnnnnnnnndbKKK..",
    ".KKKbnnWWWWWWWWWWWWWWnnCCCCnnnnnnnnnnnnnnnnnnnndbKKK.",
    "KKKbdCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbKKK",
    "KKacdCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddcbaKK",
    "KKacddddddddddddddddddddddddddddddddddddddddddddcbaKK",
    "KKabcddddddddddddddddddddddddddddddddddddddddddcbbaKK",
    "KKKabcdcccccccccccccccccccccccccccccccccccccccdbbaKKK",
    ".KKKabccccccccccccccccccccccccccccccccccccccccbbaKKK.",
    "..KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK..",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 44;
    const slide = pulse(t, 5, 11, 14, 22);
    const follow = pulse(t, 9, 16, 18, 26);
    const settle = pulse(t, 21, 26, 27, 33);
    paint(line, Math.round(-2 * follow + settle));
    paint(line, Math.round(2 * slide - settle), 18);
    paint(line, Math.round(-2 * follow + settle), 36);
    return canvas;
  };
})();
return menu_16bit;
},
function(){
const close_16bit = (() => {
  // 閉じる　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 62;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#89152d", E: "#ca1b35",
    R: "#fa3836", P: "#ff8074", F: "#ffdfc8"
  };

  const cross = { x: -2, y: -2, rows: [
    "......KKKKKKK.....................KKKKKKK......",
    ".....KKKKKKKKK...................KKKKKKKKK.....",
    "...KKKKMMMMMKKK.................KKKMMMMMKKKK...",
    "..KKKKMERRRRMKKK...............KKKMRRRRRMKKKK..",
    ".KKKMERPPPPPRMKKK.............KKKMRPPPPPPMMKKK.",
    ".KKMEPPPWFPPPRMKKK...........KKKMRPPPFFPPPMMKK.",
    ".KKMRPPWWWFPPPRMKKK.........KKKMRPPFFFFPPPRMKKK",
    "KKKMRPWWWPPFPPPRMKKK.......KKKMRPPPFFFPPPPPRMKK",
    "KKMRPPWWPPPPPPPPRMKKK.....KKKMRPPPPPPPRRRRRRMKK",
    "KKMEPPPPPRPPPPPPPRMKKK...KKKMRPPPPPPPRRRRRREMKK",
    "KKMMEPPPPRRPPPPPPPEMKKK.KKKMERPPPPPPRRRRRRREMKK",
    "KKKMMPPPRRRRPPPPPPREMKKKKKMERPPPPPPRRRRRRREMKKK",
    ".KKMMMPRRRRRRPPPPPPREMKKKMERPPPPPPRRRRRRREMMKK.",
    ".KKKMMMERRRRRRPPPPPPREMKMERPPPPPPRRRRRRREMMKKK.",
    "..KKKMMMERRRRRRRPPPPPREMERPPPPPPRRRRRRREMMKKK..",
    "...KKKMMMERRRRRRRPPPPPRERPPPPPPRRRRRRREMMKKK...",
    "....KKKMMMERRRRRRRPPPPPRPPPPPPRRRRRRREMMKKK....",
    ".....KKKMMEERRRRRRRPPRRRRRPPPRRRRRRREMMKKK.....",
    "......KKKMMEERRRRRRRRRRRRRRRRRRRRRREMMKKK......",
    ".......KKKMMEERRRRRRRRRRRRRRRRRRRREMMKKK.......",
    "........KKKMMEERRRRRRRRRRRRRRRRRREMMKKK........",
    ".........KKKMMEERRRRRRRRRRRRRRRREMMKKK.........",
    "..........KKKMMEEPRRRRRRRRRRRRREMMKKK..........",
    "...........KKKMMPPPRRRRRRRRRRREMMKKK...........",
    "..........KKKMMPPPPRRRRRRRRRRRREMMKKK..........",
    ".........KKKMMPPPPPPRRRRRRRRRRRREMMKKK.........",
    "........KKKMMPPPPPPRRRRRRRRRRRRRREMMKKK........",
    ".......KKKMMPPPPPPRRRRRRRRRRRRRRRREMMKKK.......",
    "......KKKMRPPPPPPRRRRRRRRRRRRRRRRPPEMMKKK......",
    ".....KKKMRPPFFPPRRRRRRRMMRRRRRRRRPPPRMMKKK.....",
    "....KKKMRPPFFFRRRRRRRRMMMRRRRRRRRRPPPRMMKKK....",
    "...KKKMRPPFFFRRRRRRRRMMMEERRRRRRRRRPPPRMMKKK...",
    "..KKKMRPPFFFRRRRRRRRMMMMMEERRRRRRRRRPPPRMMKKK..",
    ".KKKMRPPFFFRRRRRRRRMMMMKMMEERRRRRRRRRPPPRMMKKK.",
    "KKKMRPPPFFRRRRRRRRMMMMKKKMMEERRRRRRRRRPPPRMMKKK",
    "KKMMRPPPPPRRRRRRRMMMMKKKKKMMEERRRRRRRRRPPRRMMKK",
    "KKMEPPPPPRRRRRRRMMMMKKK.KKKMMEERRRRRRRRRRRREMKK",
    "KKMRPPPPPRRRRRREMMMKKK...KKKMMEERRRRRRRRRRREMKK",
    "KKMRRRPPRRRRRREEMMKKK.....KKKMMEERRRRRRRRREEMKK",
    "KKMERRRRRRRRREEMMKKK.......KKKMMEERRRRRRRREEMKK",
    "KKKMERRRRRRREEMMKKK.........KKKMMEERRRRRREEMKKK",
    ".KKKMEERRREEEMMKKK...........KKKMMEEERREEEMMKK.",
    "..KKMMEEEEEEMMKKK.............KKKMMEEEEEEMMKKK.",
    "..KKKMMMEEEMMKKK...............KKKMMEEEMMMKKK..",
    "...KKKKMMMMKKKK.................KKKKMMMMKKKK...",
    "....KKKKKKKKKK...................KKKKKKKKKK....",
    "......KKKKKK.......................KKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 48;
    const spin = pulse(t, 5, 14, 15, 22) - .39 * pulse(t, 18, 22, 23, 28)
      + .17 * pulse(t, 24, 28, 29, 35);
    tilt(cross, 21, 21, spin * .15);
    return canvas;
  };
})();
return close_16bit;
},
function(){
const checkmark_16bit = (() => {
  // チェックマーク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    Y: "#b6ff88", F: "#e9ffda", V: "#0b5035", N: "#099247",
    U: "#1cc654", L: "#6ded6c", X: "#43dc52"
  };

  const tick = { x: -2, y: -2, rows: [
    "..............................................KKKKK.......",
    "...........................................KKKKKKKKKK.....",
    "..........................................KKKKKVVVKKKKK...",
    ".........................................KKKVVVUUNVVKKKK..",
    "........................................KKKVVULLLLLNNVKKK.",
    ".......................................KKKVVULLLLLLLUNVKK.",
    "......................................KKKVVULLYYLLLLLNVKKK",
    ".....................................KKKVVULLYYYLLLLUUNVKK",
    "....................................KKKVVULFFYYLLLUUUUNVKK",
    "...................................KKKVVULFFFYLLLLUUUUNVKK",
    "..................................KKKVVULFFFYLLLLUUUUNNVKK",
    ".................................KKKVVULLFFYLLLLUUUUUNVKKK",
    "................................KKKVVULLFFFLLLLUUUUUNNVKK.",
    "...............................KKKVVULLFFFLLLLUUUUUNNNVKK.",
    "...............................KKVVULLFFFLLLLUUUUUNNNVKKK.",
    "..............................KKKVULLYFFLLLLUUUUUNNNVKKK..",
    ".......KKKKKKK...............KKKVULLYYYLLLLLUUUUNNNVKKK...",
    ".....KKKKKKKKKK.............KKKVNULYYYLLLLLUUUUUNNVKKK....",
    "...KKKKKVVVVVKKK...........KKKVNULLYYLLLLLUUUUUNNVKKK.....",
    "..KKKKVVNUUUNVKKK.........KKKVNULLYYYLLLLUUUUUNNVVKK......",
    "..KKVNUULLLLUNVKKK.......KKKVNULLYYYLLLLUUUUUNNVVKKK......",
    ".KKKVUULLWWLLUNVKKK.....KKKVNULLYYYLLLLUUUUUNNNVKKK.......",
    ".KKVNLLWWWWLLLUNVKKK...KKKVNULLYYYLLLLUUUUUNNNVKKK........",
    "KKKVLLWWWWLLLLLUNVKKK.KKKVNULLYYYLLLLUUUUUNNNVKKK.........",
    "KKVULLWWLLLLLLLLUNVKKKKKVNULLYYYLLLLUUUUUNNNVKKK..........",
    "KKVUULLLLLXLLLLLLUNVKKKVNULLYYYLLLLUUUUUNNNVKKK...........",
    "KKVNULLLLLLXLLLLLLUNVKVNULLYYYLLLLUUUUUNNNVKKK............",
    "KKVVULLLUULXXXLLLLLUNVNULLYYYLLLLUUUUUNNNVKKK.............",
    "KKKVUUUUUUULXXXLLLLLUNULLYYYLLLLUUUUUNNNVKKK..............",
    ".KKVNUUUUUUULXXXLLLLLULLYYYLLLLUUUUUNNNVVKK...............",
    ".KKVNNUUUUUUUXXXXLLLLLLYYYLLLLUUUUUNNNVVKKK...............",
    ".KKVVNNUUUUUUUXXXXXLLLLYYLLLLUUUUUNNNVVKKK................",
    ".KKKVVNNUUUUUUUXXXXXLXLLLLLLUUUUUNNNVVKKK.................",
    "..KKKVVNNUUUUUUUXXXXXXXXXXUUUUUUNNNVVKKK..................",
    "...KKKVVNNUUUUUUXXXXXXXXXXUUUUUNNNVVKKK...................",
    "....KKKVVNNUUUUUUXXXXXXXXUUUUUUNNVVKKK....................",
    ".....KKKVVNNUUUUUUXXXXXXUUUUUUNNNVKKK.....................",
    "......KKKVVNNUUUUUXXXXXUUUUUUNNNVKKK......................",
    ".......KKKVNNNUUUUUXXUUUUUUUNNNVKKK.......................",
    "........KKKVNNNUUUUUUUUUUUUNNNVVKK........................",
    ".........KKKVNNNUUUUUUUUUUNNNVVKKK........................",
    "..........KKKVNNNUUUUUUUUNNNVVKKK.........................",
    "...........KKKVNNNUUUUUUNNNVVKKK..........................",
    "............KKKVNNNUUUNNNNVVKKK...........................",
    ".............KKKVNNNNNNNNVVKKK............................",
    "..............KKKVNNNNNVVVKKK.............................",
    "...............KKKVVVVVVKKKK..............................",
    "................KKKKKKKKKKK...............................",
    ".................KKKKKKKK................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    paint(tick);
    if (t >= 6 && t <= 30) reflect(tick, t * 2 - 4);
    return canvas;
  };
})();
return checkmark_16bit;
},
function(){
const plus_16bit = (() => {
  // プラス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", A: "#9dbae5", C: "#deefff", W: "#fffefd",
    a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
  };

  const plus = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKKK.....................",
    "....................KKKKKKKKKKKKKK....................",
    "...................KKKaaaaaaaaaaKKK...................",
    "..................KKKabdddddddcbaKKK..................",
    ".................KKKacdnnnnnnndcbaKKK.................",
    ".................KKacdWWWWWnnnndcbaKK.................",
    ".................KKadnWWWWWnnnnncbaKK.................",
    ".................KKadWWWnnnnddddcbaKK.................",
    ".................KKadWWWdddccdddcbaKK.................",
    ".................KKadWWWdddccccccbaKK.................",
    ".................KKadWWWdddccccccbaKK.................",
    ".................KKadWWWdddccccccbaKK.................",
    ".................KKadnnndddccccccbaKK.................",
    ".................KKadnnndddccccccbaKK.................",
    ".................KKadnnndddccccccbaKK.................",
    ".................KKadnnnddcccccccbaKK.................",
    ".................KKadnnnddcccccccbaKK.................",
    "....KKKKKKKKKKKKKKKadnnnddcccccccbaKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKadnndddcccccccbaKKKKKKKKKKKKKKKK...",
    "..KKKaaaaaaaaaaaaaaaddddddcccccccbaaaaaaaaaaaaaaaKKK..",
    ".KKKacddddddddddddddddddddccccccddddddddddddddddcaKKK.",
    "KKKacdWWWWWWWWnnnnndddddddccccccdddCCCCCCddddddddcaKKK",
    "KKacddWWWWWWWWnnnnndddddddccccccdddCCCCCCdddddddddcaKK",
    "KKacddWWWWWWWWdddddddddddcccccccddddddddddddddddddcaKK",
    "KKacdddddddddddddddddddcccccccccdddddddddddddddddccaKK",
    "KKacdddddddddddddddddccccccccccccccccccccccccccccccaKK",
    "KKacddddcccccccccccccccccccccccccccccccccccccccccccaKK",
    "KKacddddcccccccccccccccccccccccccccccccccccccccccccaKK",
    "KKabcddccccccccccccccccccccccccccccccccccccccccccccaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabbccccccccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKaabbbbbbbbbbbbbbbbddddccccccccbbbbbbbbbbbbbbbbbbaaKK",
    "KKKabbbbbbbbbbbbbbbbddddccccccccbbbbbbbbbbbbbbbbbaaKKK",
    ".KKKabbbbbbbbbbbbbbbddddccccccccbbbbbbbbbbbbbbbbaaKKK.",
    "..KKKaaaaaaaaaaaaaaaddddccccccccbbaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKaddddccccccccbbaKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKaddddccccccccbbaKKKKKKKKKKKKKKK....",
    ".................KKaddddccccccccbbaKK.................",
    ".................KKaddddccccccccbbaKK.................",
    ".................KKacdddccccccccbbaKK.................",
    ".................KKacdddccccccccbbaKK.................",
    ".................KKacdddccccccccbbaKK.................",
    ".................KKacdddccccccccbbaKK.................",
    ".................KKacdddccccccccbbaKK.................",
    ".................KKacdddccccccAAbbaKK.................",
    ".................KKacdddcccccAAAbbaKK.................",
    ".................KKacddcccccAAAcbbaKK.................",
    ".................KKabccccccAAAcbbbaKK.................",
    ".................KKabbcccccAAcbbbaaKK.................",
    ".................KKKabbbbbbbbbbbbaKKK.................",
    "..................KKKabbbbbbbbbbaKKK..................",
    "...................KKKaaaaaaaaaaKKK...................",
    "....................KKKKKKKKKKKKKK....................",
    ".....................KKKKKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const reach = pulse(t, 5, 12, 14, 23) - .52 * pulse(t, 19, 23, 24, 30);
    const h = Math.round(2 * reach);
    plus.rows.forEach((row, j) => {
      const y = plus.y + j;
      const dy = y < 10 ? -h : y > 39 ? h : 0;
      const repeat = y === 10 || y === 39 ? Math.max(0, h) : 0;
      for (let i = 0; i < row.length; i++) {
        for (let n = 0; n <= repeat; n++) {
          dot(plus.x + i, y + dy + (y === 10 ? -n : n), row[i]);
        }
      }
    });
    return canvas;
  };
})();
return plus_16bit;
},
function(){
const minus_16bit = (() => {
  // マイナス　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#9b3715", O: "#de5b0f",
    T: "#f98b11", G: "#ffac1a", Y: "#ffdb51", F: "#fff596"
  };

  const bar = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK....",
    "...KKKTYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOKKK...",
    "..KKKTYFWWWWWWWWWWFFFFYYFFFFFYYYYYYYYYYYYYYYYYYYYOKKK..",
    ".KKKTGYFWWWWWWWWWWFFFFYYFFFFFYYYYYYYYYYYYYYYYYYYYTOKKK.",
    "KKKTGYYFFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYTOKKK",
    "KKHTYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYTOHKK",
    "KKHTYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGTOHKK",
    "KKHTGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYTOHKK",
    "KKHTTYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYTOHKK",
    "KKHTTYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYTTOHKK",
    "KKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGGGGGGYYTTTOOHKK",
    "KKKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKKK",
    ".KKKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKKK.",
    "..KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK..",
    "...KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK...",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 28, 1, 1);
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
    const contract = pulse(t, 4, 10, 11, 18) - .33 * pulse(t, 14, 19, 20, 25);
    stretch(bar, 25, 8, 1 - contract * .13, 1 + .06 * contract);
    return canvas;
  };
})();
return minus_16bit;
},
function(){
const warning_16bit = (() => {
  // 警告　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    H: "#9c4a12", O: "#c96c0d", T: "#efa312", G: "#ffce22",
    Y: "#ffec56", F: "#ffffb9"
  };

  const warn = { x: -2, y: -2, rows: [
    "........................KKKKKKKKK........................",
    ".......................KKKKKKKKKKK.......................",
    "......................KKKHHHHHHHKKK......................",
    ".....................KKKHHGGGGGGHKKK.....................",
    "....................KKKHOGGGGYGGGHKKK....................",
    "...................KKKHOTGFFFFFGGOHKKK...................",
    "...................KKHHTGYYYYYYYGGHHKK...................",
    "..................KKKHTGYYYYYYYYYGTHKKK..................",
    "..................KKHHTGYYGGGGGYYGGOHKK..................",
    ".................KKKHTGFFGGGGGGGYYGGHKKK.................",
    ".................KKHHTFFFGGGGGGGYYGGOHKK.................",
    "................KKKHTGFFGGGGGGGGGYYGGHKKK................",
    "................KKHOTFFFGGGGGYYGGYYGGOHKK................",
    "...............KKKHTGFFGGGYYYYYYGGYYGGHKKK...............",
    "..............KKKHOGFFFGGGYYYYYYGGYYGGOHKKK..............",
    "..............KKHHTGFFGGGYYYYYYYYGGYYGGHHKK..............",
    ".............KKKHTGFFFGGGYYYYYYYYGGYYGGTHKKK.............",
    ".............KKHHTGFFGGGYYYYYYYYYYGGYYGGOHKK.............",
    "............KKKHTGFFFGGGYYYYYYYYYYGGYYGGTHKKK............",
    "............KKHOTFFFGGGYYYYYYYYYYYYGGYYGGOHKK............",
    "...........KKKHTGWWYGGGYYYYYYYYYYYYYGYYGGGHKKK...........",
    "...........KKHOGWWWGGGYYYYYYYYYYYYYYGGYYGGOHKK...........",
    "..........KKKHTGWWYGGGYYYYYYYYYYYYYYYGYYGGGHKKK..........",
    ".........KKKHOGWWWGGGYYYYYYYYYYYYYYYYGGYYGGOHKKK.........",
    ".........KKHHTGWWYGGGYYYYYYYYYYYYYYYYYGGYYGGOHKK.........",
    "........KKKHTGWWWGGGYYYYYYYYYYYYYYYYYYGGYYGGTHKKK........",
    "........KKHHTGWWGGGGYYYYYYYYYYYYYYYYYYYGGYYGGOHKK........",
    ".......KKKHTGWWWGGGYYYYYYYYYYYYYYYYYYYYGGYYGGTHKKK.......",
    ".......KKHOGFWWGGGGYYYYYYYYYYYYYYYYYYYYYGGYYGGOHKK.......",
    "......KKKHTGWWWGGGYYGGGGGGGGGGGGGGGGGGGGGGYYGGTHKKK......",
    "......KKHOGFWWGGGGYYGGGGGGGGGGGGGGGGGGGGGGGYYGGOHKK......",
    ".....KKKHTGFFYGGGYYGGGGGGGGGGGGGGGGGGGGGGGGYYGGGHKKK.....",
    "....KKKHOGFFFGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGOHKKK....",
    "....KKHHTGFFYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGGOHKK....",
    "...KKKHTGFFFGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGTHKKK...",
    "...KKHOGGFFYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGGOHKK...",
    "..KKKHTGFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGTHKKK..",
    "..KKHOGGFFYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGGOHKK..",
    ".KKKHTGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGTHKKK.",
    ".KKHOGGYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGGOHKK.",
    "KKKHTGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGTHKKK",
    "KKHOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOHKK",
    "KKHTGGYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGTHKK",
    "KKHTGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGTHKK",
    "KKHTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTGTOHKK",
    "KKHTTGGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGTOHKK",
    "KKHHTTTGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGTTOOHKK",
    "KKKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKKK",
    ".KKKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKKK.",
    "..KKKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const alert = { x: 22, y: 13, rows: [
    "..DDDDD..",
    ".DKKKKKD.",
    "DKBBKKKKD",
    "DKBBKKKKD",
    "DKBBKKKKD",
    "DKBBKKKKD",
    "DDBBKKKKD",
    "DDBBKKKKD",
    "DDBBKKKKD",
    ".DKKKKKD.",
    ".DKKKKKD.",
    ".DKKKKKD.",
    ".DKKKKKD.",
    ".DDKKKKD.",
    ".DDKKKKD.",
    ".DDKKKKD.",
    "..DKKDD..",
    "...DDD...",
    ".........",
    "...KKK...",
    "..KKKKK..",
    ".KBBKKKK.",
    "DKBBKKKKD",
    "DKKKKKKKD",
    "DDKKKKKDD",
    ".DDKKKDD.",
    "..DDDDD..",
    "...DDD..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const t = frame % 42;
    const jump = pulse(t, 6, 11, 12, 17) + .5 * pulse(t, 16, 20, 21, 26);
    paint(warn);
    if (jump > .24) {
      span(7, 43, 39, jump > .7 ? "F" : "Y");
      stroke(32, 9, 48, 38, 2, jump > .7 ? "Y" : "G");
    }
    paint(alert, 0, -Math.round(jump * 4));
    return canvas;
  };
})();
return warning_16bit;
},
function(){
const help_16bit = (() => {
  // ヘルプ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", A: "#9dbae5", C: "#deefff", W: "#fffefd",
    a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
  };

  const round = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKK.......................",
    "..................KKKKKKKKKKKKKKKKKK...................",
    "................KKKKKKKcccccccbKKKKKKKK................",
    "..............KKKKKcccccdddddcccccbKKKKKK..............",
    "............KKKKKcccccddddddddddddccbbKKKK.............",
    "...........KKKKccccddddddddnnnnnndddccbbKKKK...........",
    "..........KKKccccdddnnnnnnnnnnnnnnndddccbKKKK..........",
    ".........KKKcccdddnnnnnnnnnnnnnnnnnnndddcbbKKK.........",
    "........KKKcccddWWWnnnnnnnnnnnndddddddddddbbKKK........",
    ".......KKKcccddWWWWnnnnndddddddddddddddddddbbKKK.......",
    "......KKKccddWWWWWnnnndddddddddddddddddddddcbbKKK......",
    ".....KKKccddWWWWWWnnddddddddddddddddddddddddcbbKKK.....",
    ".....KKccddWWWWWWnnddddddddddddddddddddddddddcbaKK.....",
    "....KKKccdWWWWWWndddddddccccccddddddddddddddddbbKKK....",
    "...KKKccddWWWWndddddddccccccccccccccddddddddddcbbKKK...",
    "...KKaccdWWWWWdddddddcccccccccccccccccdddddddddbbaKK...",
    "..KKKccdWWWWWddddddcccccccccccccccccccccdddddddcbbKKK..",
    "..KKacddWWWWWddddccccccccccccccccccccccccddddddcbbaKK..",
    "..KKccdnWWWWddddcccccccccccccccccccccccccccdddddcbaKK..",
    ".KKKcdddddddddcccccccccccccccccccccccccccccccdddcbbKKK.",
    ".KKacdddddddddcccccccccccccccccccccccccccccccccdcbbaKK.",
    ".KKacddddddddccccccccccccccccccccccccccccccccccccbbaKK.",
    ".KKccddWWWWddcccccccccccccccccccccccccccccccccccccbaKK.",
    "KKKcdddWWWWddcccccccccccccccccccccccccccccccccccccbbKKK",
    "KKacdddWWWWdccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKacddddddddccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKacddddddddccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKacdddddddcccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKaccddddddcccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKabcddddddccccccccccccccccccccccccccccccccccccccbbbaKK",
    "KKaacdddddcccccccccccccccccccccccccccccccccccccccbbaaKK",
    "KKKacdddddcccccccccccccccccccccccccccccccccccccccbbaKKK",
    ".KKaccdddccccccccccccccccccccccccccccccccccccccccbbaKK.",
    ".KKabcdcccccccccccccccccccccccccccccccccccccccccbbbaKK.",
    ".KKaacccccccccccccccccccccccccccccccccccccccccccbbaaKK.",
    ".KKKabcccccccccccccccccccccccccccccccccccccccccbbbaKKK.",
    "..KKabcccccccccccccccccccccccccccccccccccccccbcbbbaKK..",
    "..KKaabcccccccccccccccccccccccccccccccccccccbcbbbaaKK..",
    "..KKKabcccccccccccccccccccccccccccccccccccbbbcbbbaKKK..",
    "...KKaabcccccccccccccccccccccccccccccccccbbddbbbaaKK...",
    "...KKKaabcccccccccccccccccccccccccccccccbbdddbbaaKKK...",
    "....KKKabbcccccccccccccccccccccccccccccbdnddbbbaKKK....",
    ".....KKaabbccccccccccccccccccccccccccbbdnddbbbaaKK.....",
    ".....KKKaabbbbbcccccccccccccccccccccbbnndbbbbaaKKK.....",
    "......KKKaabbbbbbbbbcccccccccbbbbbbbdnddbbbbaaKKK......",
    ".......KKKaabbbbbbbbbbbbbbbbbbbbbbbddddbbbbaaKKK.......",
    "........KKKaaabbbbbbbbbbbbbbbbbbbbbddbbbbaaaKKK........",
    ".........KKKaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaKKK.........",
    "..........KKKKaaabbbbbbbbbbbbbbbbbbbbbaaaKKKK..........",
    "...........KKKKaaaabbbbbbbbbbbbbbbbaaaaaKKKK...........",
    ".............KKKKaaaaaabbbbbbbbaaaaaaaKKKK.............",
    "..............KKKKKKaaaaaaaaaaaaaaaKKKKKK..............",
    "................KKKKKKKKaaaaaaaKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  const curve = { x: 12, y: 7, rows: [
    "..........bbbbbbbbb..........",
    "........bbWWWWWWWWAbb........",
    "......bbWWWWWWWWWWWWAbb......",
    ".....bWWWWWWWWWWWWWWWWAbb....",
    "....bWWWWWWWWWWWWWWWWWWWAb...",
    "...bWWWWWWWWWWWWWWWWWWWWWAb..",
    "..bWWWWWWWWWWWWWWWWWWWWWWAb..",
    "..bWWWWWWWAAAAAAAWWWWWWWWWAb.",
    ".bWWWWWWWWAaaaaaAAWWWWWWWWAb.",
    "bWWWWWWWWAAbbbbbaaAWWWWWWWWab",
    "bWWWWWWWAAab....bbaWWWWWWWWab",
    "baWCCCCWAAb......baAWWWWWWWab",
    "baWCCCCAAab......baAWWWWWWAab",
    "baAAAAAAab.......baAWWWWWWAab",
    "baaaAAAab.......bbWWWWWWWAAab",
    ".bbaaabb.......baWWWWWWWAAaab",
    "...bbb.......bbWWWWWWWWAAAab.",
    "............baWWWWWWWWAAAaab.",
    "...........baWWWWWWWAAAAaab..",
    "..........baAWWWWWWAAAAaab...",
    ".........baAWWWWWAAAAaaab....",
    "........baAWWWWWWAAAaabb.....",
    "........baAWWWWWWAaaab.......",
    "........baAWWWWWWAabb........",
    "........baAWWWWWWAab.........",
    "........baAWWWWWWAab.........",
    "........baAAAAAAAAab.........",
    "........baaAAAAAAaab.........",
    ".........baaAAAAaab..........",
    "..........baaaaaab...........",
    "...........bbbbbb............"
  ] };

  const periodMark = { x: 21, y: 37, rows: [
    "...WWW...",
    "..WWWWW..",
    ".WWWWWWW.",
    "AWWWWWWWA",
    "AWWWWWWWA",
    "AAWWWWWAA",
    "aAAWWWAAa",
    ".aAAAAAa.",
    "..aAAAa..",
    "...aaa..."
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
    const t = frame % 60;
    const lean = pulse(t, 8, 17, 21, 35);
    const bounce = pulse(t, 25, 30, 31, 37) - .42 * pulse(t, 34, 38, 39, 43);
    paint(round);
    tilt(curve, 25, 32, .11 * lean, 0, -2);
    paint(periodMark, 0, -Math.round(2 * bounce));
    return canvas;
  };
})();
return help_16bit;
},
function(){
const loading_16bit = (() => {
  // 読み込み中　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#c3f5ff", D: "#2e67b2", B: "#264986", A: "#ffffff",
    C: "#2c559b", E: "#3280d5", j: "#4cb6ff", H: "#67beff",
    J: "#a1eaff", G: "#4ea7ff", I: "#87daff", F: "#3991e7",
    L: "#ecffff", Z: "#18182d", a: "#edfdff", b: "#172d5f",
    c: "#193b73", d: "#184383", f: "#1d60b7", g: "#2171cf",
    h: "#2987e4", i: "#2b9aff", k: "#77d8ff", e: "#184f9d",
    l: "#a4edff"
  };

  const rays = { x: -26, y: -26, rows: [
    "........................ZZZZZ........................",
    ".......................ZZAAAZZ.......................",
    ".......................ZAAAaaZ.......................",
    "............ZZZZZ......ZAAaaaZ.....ZZZZZ.............",
    "...........ZZLLLZZ.....ZAAaaaZ....ZZBBBZZ............",
    "...........ZLLLllZ.....ZAAaaaZ....ZBBBbbZ............",
    "...........ZLLlllZZ....ZAAaaaZ...ZZBBbbbZ............",
    "...........ZLlllllZZ...ZAAaaaZ...ZBBbbbbZ............",
    "...........ZZllllllZ...ZAAaaaZ..ZZBBbbbZZ............",
    "............ZZlllllZZ..ZAAaaaZ..ZBBbbbbZ.............",
    ".............ZllllllZZ.ZAAaaaZ.ZZBBbbbZZ.............",
    "....ZZZZZ....ZZllllllZ.ZAaaaaZ.ZBBbbbbZ.....ZZZZZ....",
    "...ZZKKKZZ....ZZlllllZ.ZZaaaZZ.ZBBbbbZZ....ZZCCCZZ...",
    "...ZKKKkkZZZ...ZlllllZ..ZZZZZ..ZBbbbbZ...ZZZCCCccZ...",
    "...ZKKkkkkkZZ..ZZlllZZ.........ZZbbbZZ..ZZCCCCcccZ...",
    "...ZKkkkkkkkZZZ.ZZZZZ...........ZZZZZ.ZZZCCCcccccZ...",
    "...ZZkkkkkkkkkZZ.....................ZZCCCCcccccZZ...",
    "....ZZZkkkkkkkkZ.....................ZCCCcccccZZZ....",
    "......ZZkkkkkkkZ.....................ZCCcccccZZ......",
    ".......ZZZkkkkkZ.....................ZCccccZZZ.......",
    ".........ZZkkkZZ.....................ZZcccZZ.........",
    "..........ZZZZZ.......................ZZZZZ..........",
    ".....................................................",
    ".ZZZZZZZZZZZZ...........................ZZZZZZZZZZZZ.",
    "ZZJJJJJJJJJJZZ.........................ZZDDDDDDDDDDZZ",
    "ZJJJJJJJJJJjjZ.........................ZDDDDDDDDDDddZ",
    "ZJJjjjjjjjjjjZ.........................ZDDddddddddddZ",
    "ZJjjjjjjjjjjjZ.........................ZDdddddddddddZ",
    "ZZjjjjjjjjjjZZ.........................ZZddddddddddZZ",
    ".ZZZZZZZZZZZZ...........................ZZZZZZZZZZZZ.",
    ".....................................................",
    "..........ZZZZZ.......................ZZZZZ..........",
    ".........ZZIIIZZ.....................ZZEEEZZZ........",
    ".......ZZZIIIiiZ.....................ZEEEeEEZZZ......",
    "......ZZIIIIiiiZ.....................ZEEeeeeEEZZZ....",
    "....ZZZIIIiiiiiZ.....................ZEeeeeeeeEEZZ...",
    "...ZZIIIIiiiiiZZ.....................ZZeeeeeeeeeeZ...",
    "...ZIIIiiiiiZZZ.ZZZZZ...........ZZZZZ.ZZZeeeeeeeeZ...",
    "...ZIIiiiiiZZ..ZZHHHZZ.........ZZFFFZZ..ZZZeeeeeeZ...",
    "...ZIiiiiZZZ...ZHHHhhZ..ZZZZZ..ZFFFffZ....ZZZeeeZZ...",
    "...ZZiiiZZ....ZZHHhhhZ.ZZGGGZZ.ZFFfffZZ.....ZZZZZ....",
    "....ZZZZZ.....ZHHhhhhZ.ZGGGggZ.ZFfffffZ..............",
    ".............ZZHHhhhZZ.ZGGgggZ.ZZFffffZZ.............",
    ".............ZHHhhhhZ..ZGGgggZ..ZFfffffZ.............",
    "............ZZHHhhhZZ..ZGGgggZ..ZZFffffZZ............",
    "............ZHHhhhhZ...ZGGgggZ...ZFfffffZ............",
    "............ZHHhhhZZ...ZGGgggZ...ZZFffffZ............",
    "............ZHhhhhZ....ZGGgggZ....ZFffffZ............",
    "............ZZhhhZZ....ZGGgggZ....ZZfffZZ............",
    ".............ZZZZZ.....ZGGgggZ.....ZZZZZ.............",
    ".......................ZGggggZ.......................",
    ".......................ZZgggZZ.......................",
    "........................ZZZZZ........................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const step = Math.floor(t / 2);
    const tones = "abcdefghijkl";
    rays.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const tone = tones.indexOf(c.toLowerCase());
        const next = tones[(tone - step + 12) % 12];
        const shade = c === "Z" ? "Z" : c === c.toLowerCase() ? next : next.toUpperCase();
        dot(rays.x + i, rays.y + j, shade);
      }
    });
    return canvas;
  };
})();
return loading_16bit;
}
]);
