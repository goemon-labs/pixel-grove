window.pixelBatch("1291-16bit",[
function(){
const checkbox_16bit = (() => {
  // チェックボックス　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const framePlate = { x: -2, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKWWWWWWWWWWWWWWWWWWWWWWWSSSSSSSSSSSSSSSKKK.....",
    "....KKKSCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWSKKK....",
    "...KKKSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSKKK...",
    "..KKKSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSKKK..",
    ".KKKSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSKKK.",
    "KKKSAAWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWWAASSKKK",
    "KKBAAWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWWWAASBKK",
    "KKBAWWWWSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSWWWASBKK",
    "KKBAWWWSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSWWSSBKK",
    "KKBAWWWSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSWWSSBKK",
    "KKBAWWWSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSWWSSBKK",
    "KKBAWWWSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWSSBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWASBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWASBKK",
    "KKBAWWWSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWASBKK",
    "KKBAAWWSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWAASBKK",
    "KKBAAAWWSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWAAASBKK",
    "KKBSAAAWWSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWAAASSBKK",
    "KKKBSAAAWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSWAAASSBKKK",
    ".KKKBSAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAASSBKKK.",
    "..KKKBSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSBKKK..",
    "...KKKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBKKK...",
    "....KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK....",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const field = { x: 1, y: 1, rows: [
    ".....bdddddddddddddddddddddddddddddddddddba.....",
    "....bdddddddddddddddddddddddddddddddddddddba....",
    "...bdWWWWWWWWWWWnnnndddddddddddddddddddddddba...",
    "..bddWWWWWWWWWWWnnnnndddddddddddddddddddddddba..",
    ".bddnWWWWWWWWWWWnnnnnndddddddddddddddddddddddba.",
    "bddddnnnnnnnnnnnnnnnnddddddddddddddddddddddddcba",
    "bddWWWWnnnnnnnnnnnnndddddddddddddddddddddddddcba",
    "bddWWWWddddddddddddddddddddddddddddddddddddddcba",
    "bddWWWWddddddddddddddddddddddddddddddddddddddcba",
    "bddWWWWddddddddddddddddddddddddddddddddddddddcba",
    "bddWWWWddddddddddddddddddddddddddddddddddddddcba",
    "bddddddddddddddddddddddddddddddddddddddddddddcba",
    "bddddddddddddddddddddddddddddddddddddddddddcccba",
    "bddddddddddddddddddddddddddddddddddddddcccccccba",
    "bdddddddddddddddddddddddddddddddddddccccccccccba",
    "bddddddddddddddddddddddddddddddddcccccccccccccba",
    "bddddddddddddddddddddddddddddcccccccccccccccccba",
    "bddddddddddddddddddddddddddcccccccccccccccccccba",
    "bddddddddddddddddddddddddcccccccccccccccccccccba",
    "bdddddddddddddddddddddddccccccccccccccccccccccba",
    "bdddddddddddddddddddddccccccccccccccccccccccccba",
    "bddddddddddddddddddddcccccccccccccccccccccccccba",
    "bdddddddddddddddddddccccccccccccccccccccccccccba",
    "bcddddddddddddddddccccccccccccccccccccccccccccba",
    "bcdddddddddddddddcccccccccccccccccccccccccccccba",
    "bccddddddddddddcccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bcccccccccccccccccccccccccccccccccccccccccccccba",
    "bbcccccccccccccccccccccccccccccccccccccccccccbba",
    "bbbcccccccccccccccccccccccccccccccccccccccccbbba",
    "bbbbcccccccccccccccccccccccccccccccccccccccbbSSa",
    "abbbbcccccccccccccccccccccccccccccccccccccbbSSSa",
    "aabbbbcccccccccccccccccccccccccccccccccccbSSSSaa",
    "aaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbSSSSaaa",
    ".aaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbSSSaaaa.",
    "..aaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbSSaaaa..",
    "...aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...",
    "....aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa....",
    ".....aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa....."
  ] };

  const tick = { x: 6, y: 9, rows: [
    "................................W......",
    "...............................WWW.....",
    "..............................WWWWW....",
    ".............................WWWWWWW...",
    "............................WWWWWWWWW..",
    "...........................WWWWWWWWWWW.",
    "..........................WWWWWWWWWWWWW",
    ".........................WWWWWWWWWWWWWC",
    "........................WWWWWWWWWWWWWCC",
    "......W.................WWWWWWWWWWWWCCa",
    ".....WWW...............WWWWWWWWWWWWCCaa",
    "....WWWWW.............WWWWWWWWWWWWCCaa.",
    "...WWWWWWW...........WWWWWWWWWWWWCCaa..",
    "..WWWWWWWWW.........WWWWWWWWWWWWCCaa...",
    ".WWWWWWWWWWW.......WWWWWWWWWWWWCCaa....",
    "WWWWWWWWWWWWW.....WWWWWWWWWWWWCCaa.....",
    "CWWWWWWWWWWWWW...WWWWWWWWWWWWCCaa......",
    "aCWWWWWWWWWWWWW.WWWWWWWWWWWWCCaa.......",
    "aaCWWWWWWWWWWWWWWWWWWWWWWWWCCaa........",
    "aaaCWWWWWWWWWWWWWWWWWWWWWWCCCa.........",
    "aaaaCWWWWWWWWWWWWWWWWWWWWCCCa..........",
    ".aaaaCWWWWWWWWWWWWWWWWWWCCCaa..........",
    "..aaaaCWWWWWWWWWWWWWWWWCCCaa...........",
    "...aaaaCCWWWWWWWWWWWWWCCCaa............",
    "....aaaCCCWWWWWWWWWWWCCCaa.............",
    ".....aaaCCCWWWWWWWWWCCCaa..............",
    "......aaaCCCWWWWWWWCCCaa...............",
    "........aaCCCWWWWWCCCaa................",
    ".........aaCCCWWWCCCaa.................",
    "..........aaCCCCCCCaa..................",
    "...........aaCCCCCaa...................",
    "............aaaaaaa....................",
    ".............aaaaa....................."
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
    const t = frame % 60;
    const time = (t + 37) % 60;
    const fill = pulse(time, 5, 14, 43, 55);
    const write = pulse(time, 12, 23, 41, 48);
    paint(framePlate);
    if (fill > 0) {
      const r = Math.ceil(35 * fill);
      field.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if ((i - 23) ** 2 + (j - 23) ** 2 <= r * r) dot(field.x + i, field.y + j, row[i]);
        }
      });
    }
    if (write > 0) {
      const n = Math.round(tick.rows[0].length * write);
      tick.rows.forEach((row, j) => {
        for (let i = 0; i < n; i++) dot(tick.x + i, tick.y + j, row[i]);
      });
    }
    return canvas;
  };
})();
return checkbox_16bit;
},
function(){
const radiobutton_16bit = (() => {
  // ラジオボタン　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const ring = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKKK.......................",
    "................KKKKKKKKKKKKKKKKKKKK...................",
    "..............KKKKKKKdddddddccbKKKKKKKK................",
    "............KKKKKddnnnnnddddddddccbKKKKKK..............",
    "..........KKKKKnnnnnnnnnnnnnddddddcccbKKKKK............",
    ".........KKKKnnnnnnnnCCCnnnnnnddddddcccbKKKK...........",
    "........KKKdnnnnnnCCCCCCnnnnnnndddddddcccbKKK..........",
    ".......KKKdnnnnnCCCCCCnnnnnnnnnndddddddcccbKKK.........",
    "......KKKdnnnnnnCCCnnnnnnaaaaannndddddddcccbKKK........",
    ".....KKKdnnnnnnWWnnnnaaaaaaaaaaaaadddddddcccbKKK.......",
    "....KKKddnnnnnWWWnnaaaaaabbbbbaaaaaaddddddcccbKKK......",
    "....KKddnnnnnWWWnaaaabbbbAAAAAbbbbaaaadddddcccbKKK.....",
    "...KKKddnnnnWWWaaabbbAAAAAAAAAAAAAbbbaaadddccccbKKK....",
    "...KKddnnnnnWWaaabbAAAAAAAWWWWWAAAAAbbaaadddccccbKK....",
    "..KKKddnnnnWWWabbAAAAAWWWWWWWWWWWWWAAAbbaaddccccbKKK...",
    "..KKdddnnnWWWabbAAAAWWWWWWWWWWWWWWWWWAAbbaaddccccbKK...",
    ".KKKdddnnWWWabAAAACWWWWWWWWWWWWWWWWWWWCAAbaddccccbKKK..",
    ".KKcdddnWWWabAAAACWWWWWWWWWWWWWWWWWWWWWCAAbadcccccbKK..",
    ".KKcddddWWabbAAACWWWWWWWWWWWWWWWWWWWWWWWCAbbacccccbKKK.",
    ".KKdddddnnabAAACWWWWWWWWWWWWWWWWWWWWWWWWWCAbadccccbbKK.",
    "KKKddddddnbAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWCAbdccccbbKK.",
    "KKcddddddabAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAbacccccbKK.",
    "KKcddddddbAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAbcccccbKKK",
    "KKcddddddbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbcccccbbKK",
    "KKccddddabAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbaccccbbKK",
    "KKccddddabAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbaccccbbKK",
    "KKccddddbAAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAbccccbbKK",
    "KKccddddbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbccccbbKK",
    "KKbccdddbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbcccbbbKK",
    "KKbccdddbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbcccbbbKK",
    "KKacccddbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbcccbbaKK",
    "KKKcccdddbACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCccccbbKKK",
    ".KKbcccddbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbcccbbbKK.",
    ".KKbccccdbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbcccbbbKK.",
    ".KKabccccbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbccbbbaKK.",
    ".KKKbcccccbACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCcccbbbKKK.",
    "..KKabccccbAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCbccbbbaKK..",
    "..KKabbccccbAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbccbbAAaKK..",
    "..KKKabbcccbbACWWWWWWWWWWWWWWWWWWWWWWWWWWWCbcbbAAAKKK..",
    "...KKabbbcccbAACWWWWWWWWWWWWWWWWWWWWWWWWWCbcbbbAAaKK...",
    "...KKKabbbcccbAACWWWWWWWWWWWWWWWWWWWWWWWCbcbbbAAAKKK...",
    "....KKKabbbcccbbACWWWWWWWWWWWWWWWWWWWWWCbcbbbAAAKKK....",
    ".....KKaabbbcccbbACWWWWWWWWWWWWWWWWWWWCbcbbbAAAaKK.....",
    ".....KKKaabbbbcccbbAWWWWWWWWWWWWWWWWWbcbbbbbAAaKKK.....",
    "......KKKaabbbbbccbbbAWWWWWWWWWWWWWbbbbbbbbAAAKKK......",
    ".......KKKaabbbbbbbccbbbbAWWWWWbbbbbbbbbbbbAAKKK.......",
    "........KKKaabbbbbbbbbbccbbbbbbbbbbbbbbbbbaaKKK........",
    ".........KKKaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaKKK.........",
    "..........KKKKaaabbbbbbbbbbbbbbbbbbbbbaaaKKKK..........",
    "...........KKKKaaaaabbbbbbbbbbbbbbbaaaaaKKKK...........",
    ".............KKKKaaaaaaabbbbbbbaaaaaaaKKKK.............",
    "..............KKKKKKaaaaaaaaaaaaaaaKKKKKK..............",
    "................KKKKKKKKaaaaaaaKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  const button = { x: 12, y: 12, rows: [
    ".........dddddcc...........",
    "......dddddddddddcc........",
    ".....ddnnnnnddddddccc......",
    "...ddnnnnnnnnnddddddcc.....",
    "...dnnnnWWWWWnndddddcccb...",
    "..dnnnnWWWWWWnnndddddccc...",
    "..nnnnWWWnnnnnnnnddddcccb..",
    ".dnnnnWWnnnnnnnnndddddcccb.",
    ".dnnnWWWnnnnncccccddddcccb.",
    ".ddnWWWnnnncccccccccddcccc.",
    "bcddWWnnncccccccccccccccccb",
    "bcdddnnnccccccccccccccccccb",
    "bccddddnccccccccccccccccccb",
    "bccddddcccccccccccccccccccb",
    "bbcccddccccccccccccccccccbb",
    "abccccdccccccccccccccccccba",
    ".bbcccccccccccccccccccccbb.",
    ".bbcccccccccccccccnnncccbb.",
    ".abbccccccccccccccnnnccbba.",
    "..abbcccccccccccccccccbba..",
    "..abbbcccccccccccccccbbba..",
    "...aabbbcccccccccccbbbaa...",
    "....aabbbbbcccccbbbbbaa....",
    ".....aaabbbbbbbbbbbaaa.....",
    "......aaaaabbbbbaaaaa......",
    "........aaaaaaaaaaa........",
    "...........aaaaa..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const time = (t + 29) % 56;
    const on = pulse(time, 7, 13, 36, 43);
    const pop = pulse(time, 10, 16, 16, 21) - .43 * pulse(time, 20, 22, 23, 27);
    const size = .82 * on + .1 * pop;
    const gray = { a: "B", b: "S", c: "A", d: "C", n: "W" };
    ring.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        dot(ring.x + i, ring.y + j, on < .42 ? gray[c] || c : c);
      }
    });
    if (size > 0) stretch(button, 25, 25, size, size);
    return canvas;
  };
})();
return radiobutton_16bit;
},
function(){
const listview_16bit = (() => {
  // リスト表示　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const bullet = { x: -2, y: -2, rows: [
    "....KKKKKKK......",
    "...KKKKKKKKKKK...",
    "..KKKdddcbKKKKK..",
    ".KKKdddddccbbKKK.",
    "KKKddWWWddccbbKK.",
    "KKcddWWWddcccbKKK",
    "KKcdddddddcccbbKK",
    "KKccdddddccccbbKK",
    "KKbccdddccccbbbKK",
    "KKabcccccccbbbaKK",
    "KKKbbbcccbbbbbKKK",
    ".KKabbbbbbbbbaKK.",
    ".KKKaaabbbaaaKKK.",
    "..KKKaaaaaaaKKK..",
    "...KKKKaaaKKKK...",
    "....KKKKKKKKK....",
    "......KKKKK......"
  ] };

  const line = { x: 16, y: -1, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKddddddddddddddddddddddddddbKKK..",
    ".KKKnWWWWWWWWnnnnnnnnnddddddddddbKKK.",
    "KKKcnWWWWWWWWnnnnnnnnnddddddddddcbKKK",
    "KKcccddddddddddddddddddddddddddcccbKK",
    "KKbccccccccccccccccccccccccccccccbbKK",
    "KKbbccccccccccccccccccccccccccCCbbbKK",
    "KKabbccccccccccccccccccccccccccbbbaKK",
    "KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    for (let i = 0; i < 3; i++) {
      const k = t - 12 * i;
      const y = i * 18;
      const press = pulse(k, 1, 4, 6, 10);
      const wave = pulse(k, 4, 10, 12, 19);
      const retreat = pulse(k, 0, 3, 4, 9);
      const sx = 1 + (wave - retreat) * .1;
      stretch(bullet, 6, 8, 1 - .1 * press, 1 - .2 * press, 0, y + Math.round(press));
      stretch(line, 18, 6, sx, 1, 0, y);
      if (press > .4) shine(5, 5 + y, Math.round(3 * press));
      if (k >= 6 && k < 18) span(20 + (k - 6) * 2, y + 4, 4, "W");
    }
    return canvas;
  };
})();
return listview_16bit;
},
function(){
const rightarrow_16bit = (() => {
  // 右矢印　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const bar = { x: -2, y: 10, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKbccccccccccccccccccccccccccKKK..",
    ".KKKbccccccccccccccccccccccccccccKKK.",
    "KKKdnnWWWWWWWWWWWWnnnnnnnnnddddcccKKK",
    "KKbdnnWWWWWWWWWWWWnnnnnnnnnddddccccKK",
    "KKbdnnWWWWWWWWWWWWnnnnnnnnnddddccccKK",
    "KKbddWWWWddddddddddddddddddddddccccKK",
    "KKbddWWWWddddddddddddddddddddddccccKK",
    "KKbddWWWWddddddddddddddddddddddccccKK",
    "KKbccccccccccccccccccccccccccccccccKK",
    "KKbccccccccccccccccccccccccccccccccKK",
    "KKbccccccccccccccccccccccccccccccccKK",
    "KKbccccccccccccccccccccccccccccccccKK",
    "KKbccccccccccccccccccccccccccccccccKK",
    "KKbccccccccccccccccccccccccccccccccKK",
    "KKbbccccccccccccccccccccccccccccccbKK",
    "KKbbbccccccccccccccccccccccccccccbbKK",
    "KKbbbbccccccccccccccccccccccccccbbbKK",
    "KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKaaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKK",
    "KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const tip = { x: 21, y: -2, rows: [
    "....KKKK......................",
    ".KKKKKKKK.....................",
    "KKKKKddKKK....................",
    "KKadddddKKK...................",
    "KKadnnnndKKK..................",
    "KKadnWWnndKKKK................",
    "KKadnWWWnndKKKK...............",
    "KKaddnWWWnndaKKK..............",
    "KKaddnnWWWnndaKKK.............",
    "KKaddnnnWWWnddaKKK............",
    "KKaddddnnWWWnddaKKK...........",
    "KKadddddddWWnnddaKKK..........",
    "KKaddddddddddnnddbKKK.........",
    "KKadddddddddddddddbKKK........",
    "KKaddddddddddddddddbKKKK......",
    "KKadddddddddddddddddbKKKK.....",
    "KKaddddddddddddddccccbaKKK....",
    "KKadddddddddddccccccccbaKKK...",
    "KKaddddddddddccccccccccbaKKK..",
    "KKadddddddddccccccccccccbaKKK.",
    "KKadddddddcccccccccccccccbaKKK",
    "KKaddddddcccccccccccccccccbaKK",
    "KKaccccccccccccccccccccccccbKK",
    "KKacccccccccccccccccccddcccbKK",
    "KKaccccccccccccccccccdddccbbKK",
    "KKacccccccccccccccccdddccbbbKK",
    "KKaccccccccccccccccdddccbbbaKK",
    "KKacccccccccccccccdddccbbbaKKK",
    "KKaccccccccccccccdddccbbbaKKK.",
    "KKacccccccccccccdddcbbbbaKKK..",
    "KKacccccccccccddddcbbbbaKKK...",
    "KKaccccccccccddddcbbbbaKKK....",
    "KKacccccccccdddccbbbbaKKK.....",
    "KKaccccccccdddccbbbbaKKK......",
    "KKacccccccdddccbbbbaKKK.......",
    "KKaccccccdddccbbbbaKKK........",
    "KKacccccdddccbbbbaKKK.........",
    "KKacccccddccbbbbaaKK..........",
    "KKaccccccccbbbbaaKKK..........",
    "KKaccccccbbbbbaaKKK...........",
    "KKacccccbbbbbaaKKK............",
    "KKaccccbbbbbaaKKK.............",
    "KKacccbbbbbaaKKK..............",
    "KKaccbbbbbaaKKK...............",
    "KKabbbbbbaaKKK................",
    "KKabbbbbaaKKK.................",
    "KKabbbbaaKKK..................",
    "KKaaaaaaKKK...................",
    "KKKKaaaKKK....................",
    ".KKKKKKKK.....................",
    "...KKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 40;
    const push = pulse(t, 4, 11, 13, 25);
    const follow = pulse(t, 8, 15, 19, 30);
    const front = Math.round(4 * push);
    const rear = Math.round(2 * follow);
    paint(bar, rear);
    paint(tip, front);
    for (let y = 12; y <= 34; y++) {
      const color = y < 14 ? "d" : y <= 16 ? "n" : y < 20 ? "d" : y <= 28 ? "c" : y <= 31 ? "b" : "a";
      span(20 + rear, y, 6 + front - rear, color);
    }
    return canvas;
  };
})();
return rightarrow_16bit;
},
function(){
const backtotop_16bit = (() => {
  // ページの先頭へ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", W: "#fffefd", Y: "#c8ff96", V: "#0a4533",
    N: "#0b753c", U: "#0faf4a", L: "#80f36b", X: "#31d65c",
    z: "#c7ffdf"
  };

  const stopLine = { x: 1, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKKK.",
    "KKKULzzzzzzzzzzzzLLLLLLLLLLLLLLLLLLLLLLUKKK",
    "KKNULzzzzzzzzzzzzLLLLLLLLLLLLLLLLLLLLLLUNKK",
    "KKNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNKK",
    "KKVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVKK",
    "KKKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKKK",
    ".KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const north = { x: -2, y: 10, rows: [
    ".....................KKKKKKK.....................",
    "....................KKKKKKKKK....................",
    "...................KKKUXXXNKKK...................",
    "..................KKKULLLLXNKKK..................",
    ".................KKKULLLLLLXNKKK.................",
    "................KKKULzzzzzLXXNKKK................",
    "...............KKKULLzzzzzLLXXNKKK...............",
    "..............KKKULLWWWLLLXXXXXNKKK..............",
    ".............KKKULLWWWXXXXXXXXXXNKKK.............",
    "............KKKULLWWWXXXXXXXXXXXXNKKK............",
    "..........KKKKULLWWWXXXXXXXXXXXXXXNKKKK..........",
    ".........KKKKULLWWWXXXXXXXXXXXXXXXXNKKKK.........",
    "........KKKUXLLWWWXXXXXXXXXXXXXXXXXXUNKKK........",
    ".......KKKUXLLWWWXXXXXXXXXXXXXXXXXXXXUNKKK.......",
    "......KKKUXLLWWWLXXXXXXXXXXXUUXXXXXXXXUNKKK......",
    ".....KKKUXLLWWWLXXXXXXXXXXUUUUUUUUXXXXXUNKKK.....",
    "....KKKUXLLLWWLXXXXXXXXXUUUUUUUUUUUUUUXXUNKKK....",
    "...KKKUXLLLLLXXXXXXXXXUUUUUUUUUUUUUUUUUUUUNKKK...",
    "..KKKUXLLLLXXXXXXXXXUUUUUUUUUUUUUUUUUUUUUUUNKKK..",
    ".KKKUXLLLXXXXXXXXXXUUUUUUUUUUUUUUUUUUUUUUUUUNKKK.",
    "KKKUXLLXXXXXXXXXXXUUUUUUUUUUUUUUUUUUUUUUUUUUUNKKK",
    "KKUXXXXXXXXXXXXXXUUUUXUUUUUUUUUUUUUUUUUUUUUUUUNKK",
    "KKUUUUUUUUUUUUUUUUUXXXUUUUUUUUUUUUUUUUUUUUUUUNNKK",
    "KKVNNNNNNNNNNNNNNXYYXXUUUUUUUUUNNNNNNNNNNNNNNNNKK",
    "KKVNNNNNNNNNNNNNNXYYXXUUUUUUUUUNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNXYYXXUUUUUUUUUNNNNNNNNNNNNNNNVKK",
    "KKKVVVVVVVVVVVVVNXYYXXUUUUUUUUUNNVVVVVVVVVVVVVKKK",
    ".KKVVVVVVVVVVVVVNXLLXXUUUUUUUUUNNVVVVVVVVVVVVKKK.",
    ".KKKKKKKKKKKKKKVNXLLXXUUUUUUUUUNNVKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKVNXLLXXUUUUUUUUUNNVKKKKKKKKKKKK...",
    ".............KKVNXLLXXUUUUUUUUUNNVKK.............",
    ".............KKVNXLLXXUUUUUUUUUNNVKK.............",
    ".............KKVNXXXXXUUUUUUUUUNNVKK.............",
    ".............KKVNXXXXXUUUUUUUUUNNVKK.............",
    ".............KKVNXXXXXUUUUUUUUUNNVKK.............",
    ".............KKVNXXXXXUUUUUUUUUNNVKK.............",
    ".............KKVNUUUUUUUUUUUUUUNNVKK.............",
    ".............KKVNUUUUUUUUUUUUUUNNVKK.............",
    ".............KKVNNNNNNNNNNNNNNNNNVKK.............",
    ".............KKVNNNNNNNNNNNNNNNNNVKK.............",
    ".............KKVVNNNNNNNNNNNNNNNVVKK.............",
    ".............KKKVVVVVVVVVVVVVVVVVKKK.............",
    "..............KKKVVVVVVVVVVVVVVVKKK..............",
    "...............KKKKKKKKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 13, 1, 1);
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
    const t = frame % 44;
    const rise = pulse(t, 3, 12, 13, 20) * 3 + pulse(t, 20, 25, 26, 35) * 2;
    paint(stopLine, 0, -4);
    paint(north, 0, -Math.round(rise));
    if (t >= 11 && t < 19) span(6 + (t - 11) * 4, -3, 6, "W");
    return canvas;
  };
})();
return backtotop_16bit;
},
function(){
const prohibition_16bit = (() => {
  // 禁止　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", I: "#ffada0"
  };

  const sign = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKK...................",
    "...............KKKKKKKPPPPPPPRRKKKKKKKK................",
    ".............KKKKKPPPPPPPPPPPPPPPRRKKKKKK..............",
    "............KKKKPPWWWWWWWPPPPPPPPPPRRRKKKKK............",
    "...........KKKPPPPWWWWWWWPPPPPPPPPPPPRRRKKKK...........",
    ".........KKKKPRPIIWWWWWWWRRRRRRRPPPPPPRRREKKK..........",
    "........KKKKPRRIIIIPPRRRRRRRRRRRRRRRPPPRRRRKKK.........",
    "........KKPPRRWWIPPRRRRRRRRRRRRRRRRRRRPPPRRRKKK........",
    ".......KKKPRIWWWPRRRRRRRRMMMMMRRRRRRRRRRPRRRRKKK.......",
    "......KKKPRIWWWPPPRRRMMMMKKKKKMMMMRRRRRRRPRRRRKKK......",
    ".....KKKPRRWWWRRPPPRMKKKKKKKKKKKKKMMRRRRRRRRRRRKKK.....",
    "....KKKPRRWWWRRRRPPPRKKKKK...KKKKKKKMMRRRRRRRRRRKKK....",
    "....KKEEERWWRRRRRRPPPRKKK........KKKKKMERRRRRRRREKK....",
    "...KKKPMEERRRRRRRRRPPPRKKK.........KKKKMERRRRRRRRKKK...",
    "...KKEPPMEERRRRRRRRRPPPRKKK..........KKKMERRRRRRREKK...",
    "..KKKPPPPMEERRRRRRRRRPPPRKKK..........KKKMERRRRRRRKKK..",
    "..KKEPPPPRMEERRRRRRRRRPPPRKKK..........KKKMRRRRRRREKK..",
    ".KKKRPPPPRRMEERRRRRRRRRPPPRKKK..........KKMERRRRRRRKKK.",
    ".KKERPPPPREMMEERRRRRRRRRPPPRKKK.........KKKMERRRRRREKK.",
    ".KKEPPPPRREMKMEERRRRRRRRRPPPRKKK.........KKMERRRRRREKK.",
    ".KKEPPPPRRMKKKMEEERRRRRRRRPPPRKKK........KKKMRRRRRREKK.",
    "KKKRPPPPREMKKKKMMEERRRRRRRRPPPRKKK........KKMERRRRRRKKK",
    "KKERPPPRREMKKKKKMMEERRRRRRRRPPPRKKK.......KKMERRRRRREKK",
    "KKERPPPRREMKK.KKKMMEERRRRRRRRPPPRKKK......KKMERRRRRREKK",
    "KKERPPPREMKKK..KKKMMEERRRRRRRRPPPRKKK.....KKKMERRRRREKK",
    "KKERPPPREMKK....KKKMMEERRRRRRRRPPPRKKK.....KKMERRRRREKK",
    "KKERRPPREMKK.....KKKMMEERRRRRRRRPPPRKKK....KKMERRRRREKK",
    "KKERRPPREMKK......KKKMMEERRRRRRRRPPPRKKK...KKMERRRRREKK",
    "KKEERPPREMKKK......KKKMMEERRRRRRRRPPPRKKK.KKKMERRRREEKK",
    "KKMERPPPEEMKK.......KKKMMEERRRRRRRRPPPRKKKKKMEERRRREMKK",
    "KKKERRPPEEMKK........KKKMMEERRRRRRRRPPPRKKKKMEERRRREKKK",
    ".KKERRPPREMKK.........KKKMMEERRRRRRRRPPPRKKKMERRRRREKK.",
    ".KKEERRPPEMKKK.........KKKMMEERRRRRRRRPPPRKKMERRRREEKK.",
    ".KKMERRPPEEMKK..........KKKMMEERRRRRRRRPPPRMEERRRREMKK.",
    ".KKKEERRPREMKKK..........KKKMMEERRRRRRRRPPPRERRRREEKKK.",
    "..KKMERRRPEEMKK...........KKKMMEERRRRRRRRPPPRRRRREMKK..",
    "..KKMEERRREEMKKK...........KKKMMEEERRRRRRRPPPRRREEMKK..",
    "..KKKMERRRPEEMKKK...........KKKMMEEERRRRRRRPPRRREMKKK..",
    "...KKMEERRRREEMKKK...........KKKMMMEERRRRRRRRRRREMKK...",
    "...KKKMEERRREEEMKKKK..........KKKMMMEERRRRRRRRREEKKK...",
    "....KKKMEERRREEEMKKKKK.........KKKMMMEERRRRRRREEKKK....",
    ".....KKMMEERRREEEMMKKKKKKK...KKKKKKMMMEERRRRREEMKK.....",
    ".....KKKMMEERRREEEEMMKKKKKKKKKKKKKMMMMMEERRREEMKKK.....",
    "......KKKMMEEERRREEEEMMMMKKKKKMMMMEEEMMMPPREEMKKK......",
    ".......KKKMMEEERRRREEEEEEMMMMMEEEEEERRPPPPEEMKKK.......",
    "........KKKMMEEEERRRREEEEEEEEEEEEERRPPPPPMEMKKK........",
    ".........KKKMMMEEEEERRRRREEEEERRRRRPPPPEMMMKKK.........",
    "..........KKKKMMMEEEEEEERRRRRRREEEEPPEMMMKKKK..........",
    "...........KKKKMMMMMEEEEEEEEEEEEEEEMMMMMKKKK...........",
    ".............KKKKMMMMMMMEEEEEEEMMMMMMMKKKK.............",
    "..............KKKKKKMMMMMMMMMMMMMMMKKKKKK..............",
    "................KKKKKKKKMMMMMMMKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 52;
    const press = pulse(t, 4, 10, 11, 17) - .24 * pulse(t, 17, 20, 20, 25);
    const scale = 1 - .09 * press;
    stretch(sign, 25, 25, scale, scale);
    if (t >= 22 && t < 45) {
      const lane = (t - 22) * 3 + 4;
      sign.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = sign.x + i, y = sign.y + j;
          if (row[i] === "." || row[i] === "K" || Math.abs(x - y) > 7) continue;
          const d = Math.abs(x + y - lane);
          if (d < 5) dot(x, y, d < 2 ? "W" : "I");
        }
      });
    }
    return canvas;
  };
})();
return prohibition_16bit;
},
function(){
const stopwatch_16bit = (() => {
  // ストップウォッチ　12fps・96コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#8f1636",
    R: "#f83032"
  };

  const button = { x: 12, y: -2, rows: [
    "...KKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBKKK.",
    "KKKBWWWWWWAAAAAAABKKK",
    "KKDSWWWWWWSSSSSSSBDKK",
    "KKDSSCCSBBSSSSSSSBDKK",
    "KKDBSCCSBBSSSSSSBBDKK",
    "KKKDBCCBBBBBSSBBBDKKK",
    ".KKKDDDDDDDDDDDDDKKK.",
    "..KKKKBAAAAAASBKKKK..",
    "...KKKBAAAAAASBKKK...",
    "....KKBAAAAAASBKK....",
    "....KKBAAAAAASBKK....",
    "....KKBSAAAASSBKK....",
    "....KKBBSSSSSBBKK....",
    "....KKKBBBBBBBKKK....",
    ".....KKKKKKKKKKK.....",
    "......KKKKKKKKK......"
  ] };

  const watch = { x: -2, y: 4, rows: [
    ".....................................KKKK........",
    "....................................KKKKKKKKK....",
    "....................................KKDDKKKKKK...",
    "...................KKKKKKKKKK......KKKDDDCAAKK...",
    "...............KKKKKKKKKKKKKKKKKK.KKKBBDDDAAKK...",
    "............KKKKKKKKCCCCCAASKKKKKKKKBBCCDDDAKKK..",
    "...........KKKKKCCCCCCCCCCCCCAASKKKBBACCADDDBKKK.",
    ".........KKKKCCCCCCCCCCCCCCCCCCCASBBAAAAAADDDBKKK",
    "........KKKKCCCWWWWWCCDDDDDCCCCCCAASAAAAAABDDDBKK",
    ".......KKKCCCCWWWWWWDDBBBBBDDDDCCCCASSAAABBBDDDKK",
    "......KKKCCCCWWWDDBBBBCCCCCBBBBDDCCCAASABBBBBDDKK",
    ".....KKKCCCCWWWDBBCCCCCCCCCCCCCBBDDCCAASBBBBKKKKK",
    "....KKKCCCWWWWBBCCCCCSWRRRWSCCCCCBBDCCAASBBBKKKK.",
    "....KKCCCWWWWBCCCCSWWSWRRRWSWWSCCCCBDCCAASBKKK...",
    "...KKKCCWWWDBCCCWWSWWWWRRRWWWWSWWCCCBDCAASSKKK...",
    "..KKKCCWWWDBCCCSWWWWWWWRRRWWWWWWWSCCCBDCAASSKK...",
    "..KKACWWWDBCCCWWSWWWWWWWKWWWWWWWSWWCCCBDAAASKKK..",
    "..KKCCWWCBCCCSWWWWWWWWWWWWWWWWWWWWWSCCCBCAASSKK..",
    ".KKKCCCCDBCCWWSWWWWWWWWWWWWWWWWWWWSWWCCBDAASSKK..",
    ".KKACCCCBCCKWWWWWWWWWWWWWWWWWWWWWWWWWKCCBAAASKKK.",
    ".KKACCCDBCWWKKWWWWWWWWWWWWWWWWWWWWWKKWWCBDAASSKK.",
    "KKKCCCCBCCWWWWKWWWWWWWWWWWWWWWWWWWKWWWWCCBAASSKK.",
    "KKACCCCBCWSWWWWWWWWWWWWWWWWWWWWWWWWWWWSWCBAAASKKK",
    "KKACCCCBCWWSWWWWWWWWWWWWWWWWWWWWWWWWWSWWCBAAASSKK",
    "KKACCCDBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBDAASSKK",
    "KKACCCBCCSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSCCBAASSKK",
    "KKAACCBCWWSWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWCBAASSKK",
    "KKAACCBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBAASSKK",
    "KKAACCBCWWSWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWCBAASSKK",
    "KKSACCBCWSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWCBASSSKK",
    "KKBAACCBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBAASSBKK",
    "KKKAACCBCWWSWWWWWWWWWWWWWWWWWWWWWWWWWSWWCBAASSKKK",
    ".KKSAACBCWSWWWWWWWWWWWWWWWWWWWWWWWKWWWSWCBASSSKK.",
    ".KKBAACBCWWWWWKWWWWWWWWWWWWWWWWWWWWKKWWWCBASSBKK.",
    ".KKBAAACBWWWKKWWWWWWWWWWWWWWWWWWWWWWWKWWBAASSBKK.",
    ".KKKSAAABCWKWWWWWWWWWWWWWWWWWWWWWWWWWWWCBASSSKKK.",
    "..KKBSAAABWWWWSWWWWWWWWWWWWWWWWWWWSWWWWBASCCBKK..",
    "..KKKSAAABCWWSWWWWWWWWWWWWWWWWWWWWWSWWCBACCCKKK..",
    "...KKBSAAABCWWWWSWWWWWWWKWWWWWWWSWWWWCBACCCBKK...",
    "...KKKBSAAABCWWSWWWWWWWWKWWWWWWWWSWWCBACCCBKKK...",
    "....KKBBSAAABCWWWWSWWWWWKWWWWWSWWWWCBACCCBBKK....",
    "....KKKBBSSAABCWWWSWWSWWKWWSWWSWWWCBSCCCBBKKK....",
    ".....KKKBBSSAABBWWWWWSWWKWWSWWWWWBBSCCCBBKKK.....",
    "......KKKBBSSSAABBWWWWWWWWWWWWWBBSSCCCBBKKK......",
    ".......KKKBBBSSSAABBBBWWWWWBBBBSSSSCCBBKKK.......",
    "........KKKBBBBSSSSSAABBBBBSSSSSSSBBBBKKK........",
    ".........KKKKBBBBSSSSSSSSSSSSSSSBBBBKKKK.........",
    "..........KKKKKBBBBBBSSSSSSSBBBBBBKKKKK..........",
    "............KKKKKBBBBBBBBBBBBBBBKKKKK............",
    "..............KKKKKKKBBBBBBBKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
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
    const t = frame % 96;
    const down = pulse(t, 3, 6, 8, 11) + pulse(t, 77, 80, 82, 85);
    paint(button, 0, Math.round(3 * down));
    paint(watch);
    const steps = Math.max(0, Math.min(36, Math.floor((t - 7) / 2)));
    const angle = steps * Math.PI / 18;
    const x = Math.sin(angle), y = -Math.cos(angle);
    stroke(22 - Math.round(4 * x), 31 - Math.round(4 * y), 22 + Math.round(13 * x), 31 + Math.round(13 * y), 2, "R");
    disk(22, 31, 3, "M");
    disk(22, 31, 2, "R");
    dot(21, 30, "W");
    return canvas;
  };
})();
return stopwatch_16bit;
},
function(){
const pricetag_16bit = (() => {
  // 値札　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1"
  };

  const tag0 = { x: 0, y: -2, rows: [
    ".........................................KKKKKKK......",
    "...............................KKKKKKKKKKKKKKKKKK.....",
    "..........................KKKKKKKKKKKKKKKKYYYYYKKK....",
    ".........................KKKKKKKYYYYYYYYYYYYYYYYKKK...",
    "........................KKKYYYYYYYYYYYYYYYYYYYYYYKKK..",
    ".......................KKKYYYYYYYYYYYYYYYYYYYYGGGGKK..",
    ".......................KKYYIIYYYYYYYYYYYYGGGGGGGGGKK..",
    "......................KKKYIIIYYYYYYGGYYYGGGGTGGGGGKK..",
    ".....................KKKYIIIYYGGGGOYYYYYYYOGTGGGGGKKK.",
    "....................KKKYYIIGGGGGGOYYYKKKYYYOGTGGGGGKK.",
    "...................KKKYYIIIGGGGGOYYKKKKKKKYYOTGGGGGKK.",
    "...................KKYYIIIGGGGGHOYKKKK.KKKKYOHGGGGGKK.",
    "..................KKKYIIIGGGGGGHYYKK.....KKYYHGGGGGKK.",
    ".................KKKYWIIGGGGGGGOYKKK.....KKKYOTGGGGKK.",
    "................KKKYWWWYGGGGGGHOYKK.......KKYOHGGGGKK.",
    "...............KKKYWWWYGGGGGGGHOOKKK.....KKKOOHGGGGKK.",
    "...............KKYWWWYGGGGGGGGHHOYKK.....KKYOHHGGGGKKK",
    "..............KKKYWWYTGGYGGGGGGHOOKKKK.KKKKOOHGTGGGGKK",
    ".............KKKYWWWYGGYGGGGGGGHOOOKKKKKKKOOOHGTGGGGKK",
    "............KKKYWWWYGGYGGGGGGGGHHOOOOKKKOOOOHHGTGGGGKK",
    "...........KKKYWWWYGGGYGGGGGGGGGHHOOOOOOOOOHHGTGGGGGKK",
    "..........KKKYWWWYGGGYGGGGGGGGGGGHHHHOOOHHHHGTGGGGGOKK",
    "..........KKYWWWYTGGYGGGGGGGGGGGGGHHHHHHHHHGYYGGGGOOKK",
    ".........KKKWWWYYGGYGGGGGGGGGGGGGGGGGHHHGGGYYYGGGOOHKK",
    "........KKKWWWYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHKK",
    ".......KKKWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKKK",
    "......KKKYWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHKKK.",
    "......KKYWWWYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHKK..",
    ".....KKKWWWYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHKKK..",
    "....KKKWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHKKK...",
    "...KKKWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKKK....",
    "..KKKYWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKKK.....",
    "..KKYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHHKK......",
    ".KKKYYYYTGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHKKK......",
    "KKKYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHKKK.......",
    "KKYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOOHKKK........",
    "KKGYYYTTGYGGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHKKK.........",
    "KKOGYYGTTTGGGGGGGGGGGGGGGGGGGGGGTGGGGGOOHHKK..........",
    "KKOOGGGGGTTGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHKKK..........",
    "KKHOOOGGGGTTTGGGGGGGGGGGGGGGGGGGGGGGOOHHKKK...........",
    "KKKHOOOGGGGTTTGGGGGGGGGGGGGGGGTGGGGOOHHKKK............",
    ".KKKHHOOGGGGGTTTGGGGGGGGGGGGGTGGGGOOOHKKK.............",
    "..KKKKHOOGGGGGTTTTGGGGGGGGGGTGGGGGOOHKKK..............",
    "...KKKKHOOOGGGGGTTTGGGGGGGGTGGGGGOOHHKK...............",
    ".....KKKHHOOGGGGGTTTTGGGGGGGGGGGOOHHKKK...............",
    "......KKKHHOOGGGGGGTTTGGGGGGGGGOOHHKKK................",
    ".......KKKKHOOOGGGGGTTTTGTGGGGOOOHKKK.................",
    "........KKKKHHOOGGGGGTTTTGGGGOOOHKKK..................",
    "..........KKKHHOOGGGGGGTGGGGGOOHHKK...................",
    "...........KKKHHOOGGGGGGGGGGOOHHKKK...................",
    "............KKKKHHOOGGGGGGGOOHHKKK....................",
    ".............KKKKHHOOGGGGGOOOHKKK.....................",
    "...............KKKHHOOOOOOOOHKKK......................",
    "................KKKHHHOOOOOHHKK.......................",
    ".................KKKKHHHHHHHKKK.......................",
    "..................KKKKHHHHHKKK........................",
    "....................KKKKKKKKK.........................",
    ".....................KKKKKKK.........................."
  ] };

  const tag1 = { x: -1, y: -2, rows: [
    "..........................................KKKKKKK......",
    "................................KKKKKKKKKKKKKKKKKK.....",
    "...........................KKKKKKKKKKKKKKKKYYYYYKKK....",
    "..........................KKKKKKKYYYYYYYYYYYYYYYYKKK...",
    ".........................KKKYYYYYYYYYYYYYYYYYYYYYYKKK..",
    "........................KKKYYYYYYYYYYYYYYYYYYYYGGGGKK..",
    ".......................KKKYYIIYYYYYYYYYYYYGGGGGGGGGKK..",
    ".......................KKYYIIIYYYYYYGGYYYGGTTTTGGGGKK..",
    "......................KKKYIIIYYGGGGOYYYYYYYOGGTGGGGKKK.",
    ".....................KKKYIIIGGGGGGOYYYKKKYYYOGTGGGGGKK.",
    "....................KKKYIIIGGGGGGOYYKKKKKKKYYOTGGGGGKK.",
    "...................KKKYIIIYGGGGGHOYKKKK.KKKKYOHGGGGGKK.",
    "..................KKKYWIIYGGGGGGHYYKK.....KKYYHGGGGGKK.",
    ".................KKKYWWWYGGGGGGGOYKKK.....KKKYOTGGGGKK.",
    "................KKKYWWWYGGGGGGGHOYKK.......KKYOHGGGGKK.",
    "................KKYWWWYYGGGGGGGHOOKKK.....KKKOOHGGGGKK.",
    "...............KKKYWWYYGGGGGGGGHHOYKK.....KKYOHHGGGGKKK",
    "..............KKKYWWWYGGGYGGGGGGHOOKKKK.KKKKOOHTGGGGGKK",
    ".............KKKYWWWYGGGYGGGGGGGHOOOKKKKKKKOOOHTGGGGGKK",
    "............KKKYWWWYYGGYGGGGGGGGHHOOOOKKKOOOOHHTGGGGGKK",
    "...........KKKYWWWYYGGYGGGGGGGGGGHHOOOOOOOOOHHTGGGGGGKK",
    "..........KKKYWWWYYGGYGGGGGGGGGGGGHHHHOOOHHHHTGGGGGGOKK",
    "..........KKYWWWYYGGGYGGGGGGGGGGGGGHHHHHHHHHTYYGGGGOOKK",
    ".........KKKWWWYYGGGYGGGGGGGGGGGGGGGGGHHHGGGYYYGGGOOHKK",
    "........KKKWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHKK",
    ".......KKKYWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHKKK",
    "......KKKYWWWYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKKK.",
    ".....KKKYWWWYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKKK..",
    "....KKKYWWWYTGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKK...",
    "...KKKYWWWYYGGYGGGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHHKKK...",
    "...KKYYWWYYGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHKKK....",
    "..KKKYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHKKK.....",
    ".KKKYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHKKK......",
    "KKKYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHKKK.......",
    "KKYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKKK........",
    "KKGYYYTTGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKKK.........",
    "KKOYYYYTTTGGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHHKK..........",
    "KKOOYGGGGTTGGGGGGGGGGGGGGGGGGGGGTGGGGGOOHHKKK..........",
    "KKKOOOGGGGTTTGGGGGGGGGGGGGGGGGGTGGGGGOOHHKKK...........",
    ".KKKOOOGGGGTTTGGGGGGGGGGGGGGGGTGGGGGGOHHKKK............",
    "..KKKHOOGGGGGTTTGGGGGGGGGGGGGTGGGGGGOHHKKK.............",
    "...KKKHOOOGGGGTTTTGGGGGGGGGGTGGGGGGOOHKKK..............",
    "....KKKKOOOGGGGGTTTGGGGGGGGGGGGGGGOOHKKK...............",
    ".....KKKKHOOGGGGGTTTTGGGGGGGGGGGGOOHHKK................",
    ".......KKKHOOOGGGGGTTTGGGGTGGGGGOOHHKKK................",
    "........KKKHOOOGGGGGTTTTGTGGGGGOOHHKKK.................",
    ".........KKKHHOOGGGGGTTTTGGGGGOOHHKKK..................",
    "..........KKKKHOOOGGGGGTGGGGGGOHHKKK...................",
    "...........KKKKHOOOGGGGGGGGGGOHHKKK....................",
    ".............KKKHHOOGGGGGGGGOOHKKK.....................",
    "..............KKKHHOOOGGGGGOOHKKK......................",
    "...............KKKHHOOOOOOOOHHKK.......................",
    "................KKKKHHOOOOOHHKKK.......................",
    ".................KKKKHHHHHHHKKK........................",
    "...................KKKHHHHHKKK.........................",
    "....................KKKKKKKKK..........................",
    ".....................KKKKKKK..........................."
  ] };

  const tag2 = { x: -1, y: -1, rows: [
    "...........................KKKKKKKKKKKKKKKKKKKKKKK.....",
    "..........................KKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".........................KKKYYYYYYYYYYYYYYYYYYYYYKKKK..",
    "........................KKKYYYYYYYYYYYYYYYYYYYYYYYYKKK.",
    ".......................KKKYYYIIYYYYYYYYYYYYYYYYGGGGGKK.",
    ".......................KKYYYIIIYYYYYYYYYGGGGGGGGGGGGKK.",
    "......................KKKYYIIIYYYGGGGGYYYGGGGGGGGGGGKK.",
    ".....................KKKYYIIIGGGGGGOYYYYYYYOGGTGGGGGKK.",
    "....................KKKYYIIIGGGGGGOYYYKKKYYYOGTGGGGGKK.",
    "...................KKKYYIIIYGGGGGOYYKKKKKKKYYOTGGGGGKK.",
    "..................KKKYYIIIYGGGGGHOYKKKK.KKKKYOHGGGGGKK.",
    ".................KKKYYWIIYGGGGGGHYYKK.....KKYYHGGGGGKK.",
    "................KKKYYWWWYGGGGGGGOYKKK.....KKKYOGGGGGKK.",
    "................KKYYWWWYYGGGGGGHOYKK.......KKYOHGGGGKKK",
    "...............KKKYWWWYYGGGGGGGHOOKKK.....KKKOOHGGGGHKK",
    "..............KKKYYWWYYGGGGGGGGHHOYKK.....KKYOHHGGGGHKK",
    ".............KKKYYWWWYGGGYGGGGGGHOOKKKK.KKKKOOHTGGGGHKK",
    "............KKKYYWWWYGGGYGGGGGGGHOOOKKKKKKKOOOHTGGGGHKK",
    "...........KKKYYWWWYGGGYGGGGGGGGHHOOOOKKKOOOOHHTGGGGHKK",
    "..........KKKYYWWWYGGGYGGGGGGGGGGHHOOOOOOOOOHHGTGGGGHKK",
    "..........KKYYWWWYTGGYGGGGGGGGGGGGHHHHOOOHHHHGTGGGGOHKK",
    ".........KKKYWWWYYGGYGGGGGGGGGGGGGGHHHHHHHHHYYGGGGOOHKK",
    "........KKKYWWWYYGGYGGGGGGGGGGGGGGGGGGHHHGGYYYGGGOOHHKK",
    ".......KKKYWWWYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHHKK",
    "......KKKYYWWYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHHKKK",
    ".....KKKYYWWWYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.",
    "....KKKYYWWWYGGGYGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK..",
    "...KKKYYWWWYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHHKKK...",
    "...KKYYWWWYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHHKK....",
    "..KKKYYWWYTGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHHKKK....",
    ".KKKYYYYYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGOOHHHKKK.....",
    "KKKYYYYYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHHKKK......",
    "KKYYYYYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOHHHKKK.......",
    "KKGYYYYGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK........",
    "KKOYYYTTGGGGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHHKKK.........",
    "KKOOYYGTTTGGGGGGGGGGGGGGGGGGGGGGTTGGGGOOHHKKK..........",
    "KKHOOGGGGTTGGGGGGGGGGGGGGGGGGGGTTGGGGOOHHKKK...........",
    "KKKHOOOGGGTTTGGGGGGGGGGGGGGGGGTTGGGGOOHHKKK............",
    ".KKKHOOOGGGTTTGGGGGGGGGGGGGGGGTGGGGGOHHHKK.............",
    "..KKKHHOOGGGGTTGGGGGGGGGGGGGGTGGGGGOHHHKKK.............",
    "...KKKHHOOGGGGTTTGGGGGGGGGGGTGGGGGOOHHKKK..............",
    "....KKKKHOOGGGGGTTGGGGGGGGGTGGGGGOOHHKKK...............",
    ".....KKKKHOOOGGGGTTTGGGGGGTTGGGGOOHHKKK................",
    ".......KKKHOOOGGGGGTTGGGGTTGGGGOOHHKKK.................",
    "........KKKHHOOGGGGGTTTGTTGGGGOOHHKKK..................",
    ".........KKKHHOOGGGGGTTTTGGGGOOHHKKK...................",
    "..........KKKHHOOGGGGGGTGGGGGOHHKKK....................",
    "...........KKKHHOOOGGGGGGGGGOHHKKK.....................",
    "............KKKHHOOOGGGGGGGOOHHKK......................",
    ".............KKKHHHOOGGGGGOOHHKKK......................",
    "..............KKKKHHOOOOOOOHHKKK.......................",
    "...............KKKKHHOOOOOHHKKK........................",
    ".................KKKHHHHHHHKKK.........................",
    "..................KKKHHHHHKKK..........................",
    "...................KKKKKKKKK...........................",
    "....................KKKKKKK............................"
  ] };

  const tag3 = { x: -2, y: -1, rows: [
    ".............................KKKKKKKKKKKKKKKKKKKKKK....",
    "............................KKKKKKKKKKKKKKKKKKKKKKKK...",
    "...........................KKKYYYYYYYYYYYYYYYYYYYYKKK..",
    "..........................KKKYYYYYYYYYYYYYYYYYYYYYYKKK.",
    ".........................KKKYYIIYYYYYYYYYYYYYYYYYYYYKKK",
    "........................KKKYYIIIYYYYYYYYYYYYYYGGGGGGGKK",
    ".......................KKKYYIIIYYYYYGGGYYYGGGGGGGGGGGKK",
    "......................KKKYIIIIGGGGGGOYYYYYYYOGGTGGGGGKK",
    ".....................KKKYIIIIGGGGGGOYYYKKKYYYOGTGGGGGKK",
    "....................KKKYIIIYGGGGGGOYYKKKKKKKYYOTGGGGGKK",
    "...................KKKYWIIYYGGGGGHOYKKKK.KKKKYOHGGGGGKK",
    "..................KKKYWWWYYGGGGGGHYYKK.....KKYYHGGGGGKK",
    ".................KKKYWWWYYGGGGGGGOYKKK.....KKKYOGGGGGKK",
    "................KKKYWWWYYGGGGGGGHOYKK.......KKYOHGGGGKK",
    "...............KKKYWWWYYGGGGGGGGHOOKKK.....KKKOOHGGGGKK",
    "..............KKKYWWWYYGGGYGGGGGHHOYKK.....KKYOHHGGGGKK",
    "..............KKYWWWYYGGGYGGGGGGGHOOKKKK.KKKKOOHTGGGGKK",
    ".............KKKWWWYYGGGYGGGGGGGGHOOOKKKKKKKOOOHTGGGGKK",
    "............KKKYWWYYGGGYGGGGGGGGGHHOOOOKKKOOOOHHTGGGGKK",
    "...........KKKYWWWYGGGYGGGGGGGGGGGHHOOOOOOOOOHHGTGGGGKK",
    "..........KKKYWWWYYGGYGGGGGGGGGGGGGHHHHOOOHHHHGTGGGGGKK",
    ".........KKKYWWWYYGGYGGGGGGGGGGGGGGGHHHHHHHHHYYGGGGGOKK",
    "........KKKYWWWYYGGYGGGGGGGGGGGGGGGGGGGHHHGGYYYGGGGOOKK",
    ".......KKKYWWWYYGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKK",
    "......KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKK",
    ".....KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK",
    "....KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.",
    "...KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK..",
    "..KKKYYWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK...",
    ".KKKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK....",
    "KKKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.....",
    "KKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK......",
    "KKGYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.......",
    "KKOYYYTTGYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK........",
    "KKOOYYGTTTGGGGGGGGGGGGGGGGGGGGGGGYYGGGGGOHHKKK.........",
    "KKKOOGGGGTTGGGGGGGGGGGGGGGGGGGGGGTGGGGGOHHKKK..........",
    ".KKKOOOGGGTTTGGGGGGGGGGGGGGGGGGGTGGGGGOOHKKK...........",
    "..KKKOOOGGGTTTGGGGGGGGGGGGGGGGGTGGGGGOOHKKK............",
    "...KKKHOOGGGGTTTGGGGGGGGGGGGGGTGGGGGOOHHKK.............",
    "....KKKHOOGGGGTTTTGGGGGGGGGGGTGGGGGOOHHKKK.............",
    ".....KKKHOOGGGGGTTTGGGGGGGGGTGGGGGOOHHKKK..............",
    "......KKKHOOOGGGGTTTTGGGGGGTGGGGGOOHHKKK...............",
    ".......KKKHOOOGGGGGTTTGGGGTGGGGGOOHHKKK................",
    "........KKKHHOOGGGGGTTTTGTGGGGGOOHHKKK.................",
    ".........KKKHHOOGGGGGTTTTGGGGGOOHHKKK..................",
    "..........KKKKHOOGGGGGGTGGGGGOOHHKKK...................",
    "...........KKKKHOOOGGGGGGGGGOOHHKKK....................",
    ".............KKKHOOOGGGGGGGOOHHKKK.....................",
    "..............KKKHHOOGGGGGOOHHKKK......................",
    "...............KKKHHOOOOOOOHHKKK.......................",
    "................KKKHHOOOOOHHKKK........................",
    ".................KKKHHHHHHHKKK.........................",
    "..................KKKHHHHHKKK..........................",
    "...................KKKKKKKKK...........................",
    "....................KKKKKKK............................"
  ] };

  const tag4 = { x: -2, y: -1, rows: [
    ".............................KKKKKKKKKKKKKKKKKKKKKK....",
    "............................KKKKKKKKKKKKKKKKKKKKKKKK...",
    "...........................KKKYYYYYYYYYYYYYYYYYYYYKKK..",
    "..........................KKKYYYYYYYYYYYYYYYYYYYYYYKKK.",
    ".........................KKKYYIIYYYYYYYYYYYYYYYYYYYYKKK",
    "........................KKKYYIIIYYYYYYYYYYYYYYGGGGGGGKK",
    ".......................KKKYYIIIYYYYYGGGYYYGGGGGGGGGGGKK",
    "......................KKKYIIIIGGGGGGOYYYYYYYOGGTGGGGGKK",
    ".....................KKKYIIIIGGGGGGOYYYKKKYYYOGTGGGGGKK",
    "....................KKKYIIIYGGGGGGOYYKKKKKKKYYOTGGGGGKK",
    "...................KKKYWIIYGGGGGGHOYKKKK.KKKKYOHGGGGGKK",
    "..................KKKYWWWYYGGGGGGHYYKK.....KKYYHGGGGGKK",
    ".................KKKYWWWYYGGGGGGGOYKKK.....KKKYOGGGGGKK",
    "................KKKYWWWYYGGGGGGGHOYKK.......KKYOHGGGGKK",
    "...............KKKYWWWYYGGGGGGGGHOOKKK.....KKKOOHGGGGKK",
    "..............KKKYWWWYYGGGYGGGGGHHOYKK.....KKYOHHGGGGKK",
    ".............KKKYWWWYYGGGYGGGGGGGHOOKKKK.KKKKOOHTGGGGKK",
    "............KKKYWWWYYGGGYGGGGGGGGHOOOKKKKKKKOOOHTGGGGKK",
    "...........KKKYWWWYYGGGYGGGGGGGGGHHOOOOKKKOOOOHHTGGGGKK",
    "..........KKKYWWWYYGGGYGGGGGGGGGGGHHOOOOOOOOOHHGTGGGGKK",
    ".........KKKYWWWYYGGGYGGGGGGGGGGGGGHHHHOOOHHHHGTGGGGGKK",
    "........KKKYWWWYYGGGYGGGGGGGGGGGGGGGHHHHHHHHHYYGGGGGOKK",
    ".......KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGHHHGGYYYGGGGOOKK",
    "......KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKK",
    ".....KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKK",
    "....KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK",
    "...KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.",
    "..KKKYYWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK..",
    ".KKKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK...",
    "KKKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK....",
    "KKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.....",
    "KKGYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK......",
    "KKOYYYTTGYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.......",
    "KKOOYYGTTGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK........",
    "KKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGGGYYGGGGOOHHKKK.........",
    "KKKHOOGGGGTTGGGGGGGGGGGGGGGGGGGGTGGGGGOOHHKKK..........",
    ".KKKHOOGGGGTTGGGGGGGGGGGGGGGGGGTGGGGGOOHHKKK...........",
    "..KKKHOOGGGGTTTGGGGGGGGGGGGGGGTGGGGGOOHHKKK............",
    "...KKKHOOGGGGTTTGGGGGGGGGGGGGTGGGGGOOHHKKK.............",
    "....KKKHOOGGGGTTTGGGGGGGGGGGTGGGGGOOHHKKK..............",
    ".....KKKHOOGGGGGTTTGGGGGGGGTGGGGGOOHHKKK...............",
    "......KKKHOOOGGGGTTTGGGGGGTGGGGGOOHHKKK................",
    ".......KKKHOOOGGGGTTTGGGGTGGGGGOOHHKKK.................",
    "........KKKHHOOGGGGTTTTGTGGGGGOOHHKKK..................",
    ".........KKKHHOOGGGGGTTTGGGGGOOHHKKK...................",
    "..........KKKHHOOGGGGGTGGGGGOOHHKKK....................",
    "...........KKKHHOOGGGGGGGGGOOHHKKK.....................",
    "............KKKHHOOGGGGGGGOOHHKKK......................",
    ".............KKKHHOOGGGGGOOHHKKK.......................",
    "..............KKKHHOOOOOOOHHKKK........................",
    "...............KKKHHOOOOOHHKKK.........................",
    "................KKKHHHHHHHKKK..........................",
    ".................KKKHHHHHKKK...........................",
    "..................KKKKKKKKK............................",
    "...................KKKKKKK............................."
  ] };

  const tag5 = { x: -3, y: -1, rows: [
    "..............................KKKKKKKKKKKKKKKKKKKKKK....",
    ".............................KKKKKKKKKKKKKKKKKKKKKKKK...",
    "............................KKKYYYYYYYYYYYYYYYYYYYYKKK..",
    "...........................KKKYYYYYYYYYYYYYYYYYYYYYYKKK.",
    "..........................KKKYYIIYYYYYYYYYYYYYYYYYYYYKKK",
    ".........................KKKYYIIIYYYYYYYYYYYYYYGGGGGGGKK",
    "........................KKKYYIIIYYYYYGGGYYYGGGGGGGGGGGKK",
    ".......................KKKYIIIIGGGGGGOYYYYYYYOGGTGGGGGKK",
    "......................KKKYIIIIGGGGGGOYYYKKKYYYOGTGGGGGKK",
    ".....................KKKYIIIYGGGGGGOYYKKKKKKKYYOTGGGGGKK",
    "....................KKKYWIIYGGGGGGHOYKKKK.KKKKYOHGGGGGKK",
    "...................KKKYWWWYGGGGGGGHYYKK.....KKYYHGGGGGKK",
    "..................KKKYWWWYYGGGGGGGOYKKK.....KKKYOGGGGGKK",
    ".................KKKYWWWYYGGGGGGGHOYKK.......KKYOHGGGGKK",
    "...............KKKKYWWWYYGGGGGGGGHOOKKK.....KKKOOHGGGGKK",
    "..............KKKKYWWWYYGGGYGGGGGHHOYKK.....KKYOHHGGGGKK",
    ".............KKKYYWWWYYGGGYGGGGGGGHOOKKKK.KKKKOOHTGGGGKK",
    "............KKKYWWWWYYGGGYGGGGGGGGHOOOKKKKKKKOOOHTGGGGKK",
    "...........KKKYWWWWYYGGGYGGGGGGGGGHHOOOOKKKOOOOHHTGGGGKK",
    "..........KKKYWWWYYGGGGYGGGGGGGGGGGHHOOOOOOOOOHHGTGGGGKK",
    ".........KKKYWWWYYGGGGYGGGGGGGGGGGGGHHHHOOOHHHHGTGGGGGKK",
    "........KKKYWWWYYGGGGYGGGGGGGGGGGGGGGHHHHHHHHHYYGGGGGOKK",
    ".......KKKYWWWYYGGGGYGGGGGGGGGGGGGGGGGGGHHHGGYYYGGGGOOKK",
    "......KKKYWWWYYGGGYYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHKK",
    ".....KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKK",
    "....KKKYWWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK",
    "...KKKYYWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.",
    "..KKKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK..",
    ".KKKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK...",
    ".KKYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK....",
    ".KKGYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.....",
    "KKKOYYYTTGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK......",
    "KKHOOYYGTTGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK.......",
    "KKHHOOGGGTTGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOHHKKK........",
    "KKKHHOOGGGTTTGGGGGGGGGGGGGGGGGGGGTYYGGGGOOHHKKK.........",
    ".KKKHHOOGGGTTTGGGGGGGGGGGGGGGGGGTGGGGGOOOHHKKK..........",
    "..KKKHHOOGGGTTTGGGGGGGGGGGGGGGGTGGGGGOOOHHKKK...........",
    "...KKKHHOOGGGTTTGGGGGGGGGGGGGGTGGGGGOOHHHKKK............",
    "....KKKHHOOGGGTTTGGGGGGGGGGGGTGGGGGOOHHHKKK.............",
    ".....KKKHHOOGGGGTTGGGGGGGGGGTGGGGGOOHHKKKK..............",
    "......KKKHHOGGGGGTTGGGGGGGGTGGGGGOOHHKKKK...............",
    ".......KKKHHOGGGGGTTTGGGGGTGGGGGOOHHKKK.................",
    "........KKKHOOGGGGGTTTGGGTGGGGGOOHHKKK..................",
    ".........KKHHOOGGGGGTTTGTGGGGGOOHHKKK...................",
    ".........KKKHHOOGGGGGTTTGGGGGOOHHKKK....................",
    "..........KKKHHOOGGGGGTGGGGGOOHHKKK.....................",
    "...........KKKHHOOGGGGGGGGGOOHHKKK......................",
    "............KKKHHOOGGGGGGGOOHHKKK.......................",
    ".............KKKHHOOGGGGGOOHHKKK........................",
    "..............KKKHHOOOOOOOHHKKK.........................",
    "...............KKKHHOOOOOHHKKK..........................",
    "................KKKHHHHHHHKKK...........................",
    ".................KKKHHHHHKKK............................",
    "..................KKKKKKKKK.............................",
    "...................KKKKKKK.............................."
  ] };

  const tag6 = { x: -3, y: -1, rows: [
    "...............................KKKKKKKKKKKKKKKKKKKKKK...",
    "..............................KKKKKKKKKKKKKKKKKKKKKKKK..",
    ".............................KKKYYYYYYYYYYYYYYYYYYYYKKK.",
    "...........................KKKKYYYYYYYYYYYYYYYYYYYYYGKK.",
    "..........................KKKKYIIYYYYYYYYYYYYYYYYYYYYKKK",
    ".........................KKKYIIIIYYYYYYYYYYYYYYYYYYYYGKK",
    "........................KKKYIIIIYYYYYYYYYYYGGGGGGGGGGGKK",
    ".......................KKKIIIIYGGGGGGOYYYYYYYOGGTGGGGGKK",
    "......................KKKIIIIYGGGGGGOYYYKKKYYYOGTGGGGGKK",
    ".....................KKKWIIYYGGGGGGOYYKKKKKKKYYOTGGGGGKK",
    "...................KKKKWWWYYGGGGGGHOYKKKK.KKKKYOHGGGGGKK",
    "..................KKKKWWWYYGGGGGGGHYYKK.....KKYYHGGGGGKK",
    ".................KKKWWWWYYGGGGGGGGOYKKK.....KKKYOGGGGGKK",
    "................KKKWWWWYYGGGGGGGGHOYKK.......KKYOHGGGGKK",
    "...............KKKWWWYYYGGGYGGGGGHOOKKK.....KKKOOHGGGGKK",
    "..............KKKWWWYYYGGGYGGGGGGHHOYKK.....KKYOHHGGGGKK",
    "............KKKKWWWYYYGGGYGGGGGGGGHOOKKKK.KKKKOOHTGGGGKK",
    "...........KKKKWWWYYYGGGYGGGGGGGGGHOOOKKKKKKKOOOHTGGGGKK",
    "..........KKKYWWWYYGGGGYGGGGGGGGGGHHOOOOKKKOOOOHHTGGGGKK",
    ".........KKKYWWWYYGGGGYGGGGGGGGGGGGHHOOOOOOOOOHHGTGGGGKK",
    "........KKKWWWWYYGGGGYGGGGGGGGGGGGGGHHHHOOOHHHHGTGGGGGKK",
    ".......KKKWWWWYYGGGGYGGGGGGGGGGGGGGGGHHHHHHHHHYYGGGGGGKK",
    "......KKKWWWYYYGGGGYGGGGGGGGGGGGGGGGGGGGHHHGGYYYGGGGGOKK",
    "....KKKKWWWYYYGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOKK",
    "...KKKKWWWYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOKKK",
    "..KKKYYWWYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOOHKK.",
    ".KKKYYYYYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOOHKKK.",
    "KKKYYYYYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGOOHHKKK..",
    "KKYYYYYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGOOHHKKK...",
    "KKGYYYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHKKK....",
    "KKOYYYTTGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHKKKK.....",
    "KKOOYYGTTYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHKKKK......",
    "KKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOOHKKK........",
    "KKKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOOHKKK.........",
    ".KKKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGYYGGGGOOHHKKK..........",
    "..KKKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGGGGGOOHHKKK...........",
    "...KKKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGGGOOHHKKK............",
    "....KKHHOOGGGTTTTGGGGGGGGGGGGTGGGGGGOOHHKKK.............",
    "....KKKHHOOGGGGTTTGGGGGGGGGGTGGGGGOOOHHKKK..............",
    ".....KKKHHOGGGGGTTTGGGGGGGGTGGGGGOOOHKKKK...............",
    "......KKKHHOGGGGGTTTGGGGGGTGGGGGOOHHKKKK................",
    ".......KKKHOOGGGGGTTTTGGGGGGGGGOOHHKKK..................",
    "........KKKHOOGGGGGTTTTGGGGGGGOOHHKKK...................",
    ".........KKKHOOGGGGGTTTGGGGGGOOHHKKK....................",
    "..........KKKHOOGGGGGTGGGGGGOOHHKKK.....................",
    "...........KKKHOOGGGGGGGGGOOOHHKKK......................",
    "............KKKHOOGGGGGGGOOOHHKKK.......................",
    ".............KKHHOOGGGGGOOHHHKKK........................",
    ".............KKKHHOOOOOOOHHKKKK.........................",
    "..............KKKHHOOOOOHHKKKK..........................",
    "...............KKKHHHHHHHKKK............................",
    "................KKKHHHHHKKK.............................",
    ".................KKKKKKKKK..............................",
    "..................KKKKKKK..............................."
  ] };

  const tag7 = { x: -4, y: -2, rows: [
    "................................KKKKKKK...................",
    "...............................KKKKKKKKKKKKKKKKKK.........",
    "..............................KKKYYYYYKKKKKKKKKKKKKKKK....",
    "............................KKKKYYYYYYYYYYYYYYYYKKKKKKK...",
    "...........................KKKKYYIIYYYYYYYYYYYYYYYYYYKKK..",
    "..........................KKKYYIIIIYYYYYYYYYYYYYYYYYYYKKK.",
    ".........................KKKYYIIIIYYYYYYYYYYYYYYYYYYYYYKKK",
    "........................KKKYYIIIYGGGGGGGGYYYGGGGGGGGGGGGKK",
    ".......................KKKYIIIIYGGGGGGOYYYYYYYOGGGGGGGGGKK",
    "......................KKKYIIIIYGGGGGGOYYYKKKYYYOGTGGGGGGKK",
    "....................KKKKYWIIYYGGGGGGOYYKKKKKKKYYOTGGGGGGKK",
    "...................KKKKYWWWYYGGGGGGHOYKKKK.KKKKYOHGGGGGOKK",
    "..................KKKYYWWWYYGGGGGGGHYYKK.....KKYYHGGGGGKKK",
    ".................KKKYWWWWYGGGGGGGGGOYKKK.....KKKYOGGGGGKK.",
    "................KKKYWWWWYGGGGGGGGGHOYKK.......KKYOHGGGGKK.",
    "...............KKKYWWWYYGGGGYGGGGGHOOKKK.....KKKOOHGGGGKK.",
    ".............KKKKYWWWYYGGGGYGGGGGGHHOYKK.....KKYOHHGGGGKK.",
    "............KKKKYWWWYYGGGGYGGGGGGGGHOOKKKK.KKKKOOHTGGGGKK.",
    "...........KKKYYWWWYYGGGGYGGGGGGGGGHOOOKKKKKKKOOOHTGGGGKK.",
    "..........KKKYYWWWYYGGGYYGGGGGGGGGGHHOOOOKKKOOOOHHTGGGOKK.",
    ".........KKKYYWWWYYGGGYGGGGGGGGGGGGGHHOOOOOOOOOHHGTGGGHKK.",
    "........KKKYWWWWYYGGGYGGGGGGGGGGGGGGGHHHHOOOHHHHGGTGGGHKK.",
    ".......KKKYWWWWYYGGGYGGGGGGGGGGGGGGGGGHHHHHHHHHYGTGGGGKKK.",
    ".....KKKKYWWWYYYGGGYGGGGGGGGGGGGGGGGGGGGGHHHGYYYTGGGGOKK..",
    "....KKKKYWWWYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYTGGGGOOKK..",
    "...KKKYYWWWYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHKK..",
    "..KKKYYYWWYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOOHHKK..",
    ".KKKYYYYYYYGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOOHHKKK..",
    ".KKYYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGOOHHHKKK...",
    ".KKGYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGOOHHHKKK....",
    "KKKOYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYTGGGGOOHHKKKK.....",
    "KKHOOYYTTGYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHKKKK......",
    "KKHHOOGGTTGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHKKK........",
    "KKKHHOGGGTTGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGOOOHHKKK.........",
    ".KKKHHOGGGTTTGGGGGGGGGGGGGGGGGGGGGYYGGGGOOOHHKKK..........",
    "..KKKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGTGGGGOOHHHKKK...........",
    "...KKHHOOGGGTTTGGGGGGGGGGGGGGGGGTTGGGGOOHHHKKK............",
    "...KKKHHOOGGGTTTGGGGGGGGGGGGGGGTGGGGGOOHHKKKK.............",
    "....KKKHHOOGGGTTTGGGGGGGGGGGGGTGGGGGOOHHKKKK..............",
    ".....KKKHHOGGGGGTTGGGGGGGGGGGTGGGGOOOHHKKK................",
    "......KKKHHOGGGGGTTGGGGGGGGGTGGGGOOOHHKKK.................",
    ".......KKKHOOGGGGGTTTGGGGGTTGGGGOOHHHKKK..................",
    "........KKKHOOGGGGGTTTGGGTTGGGGOOHHHKKK...................",
    ".........KKHHOOGGGGGTTTGTGGGGGOOHHKKKK....................",
    ".........KKKHHOOGGGGGTTTGGGGGOOHHKKKK.....................",
    "..........KKKHHOGGGGGGTGGGGGOOHHKKK.......................",
    "...........KKKHHOGGGGGGGGGOOOHHKKK........................",
    "............KKKHOOGGGGGGGOOOHHKKK.........................",
    ".............KKKHOOGGGGGOOHHHKKK..........................",
    "..............KKHHOOOOOOOHHHKKK...........................",
    "..............KKKHHOOOOOHHKKKK............................",
    "...............KKKHHHHHHHKKKK.............................",
    "................KKKHHHHHKKK...............................",
    ".................KKKKKKKKK................................",
    "..................KKKKKKK................................."
  ] };

  const tag8 = { x: -4, y: -2, rows: [
    "................................KKKKKKK...................",
    "...............................KKKKKKKKKKKKKKKKKK.........",
    ".............................KKKKYYYYYKKKKKKKKKKKKKKKK....",
    "............................KKKKYYYYYYYYYYYYYYYYKKKKKKK...",
    "...........................KKKYYYIIYYYYYYYYYYYYYYYYYYKKK..",
    "..........................KKKYYIIIIYYYYYYYYYYYYYYYYYYYKKK.",
    "........................KKKKYIIIIIYYYYYYYYYYYYYYYYYYYYYKKK",
    ".......................KKKKIIIIIYGGGGGGGGYYYGGGGGGGGGGGGKK",
    "......................KKKYIIIIYYGGGGGGOYYYYYYYOGGGGGGGGGKK",
    ".....................KKKYWIIYYYGGGGGGOYYYKKKYYYOGGTGGGGGKK",
    "...................KKKKYWWWYYYGGGGGGOYYKKKKKKKYYOGTGGGGGKK",
    "..................KKKKYWWWYYYGGGGGGHOYKKKK.KKKKYOHTGGGGOKK",
    ".................KKKYWWWWYYYGGGGGGGHYYKK.....KKYYHTGGGGKKK",
    "................KKKYWWWWYYGGGGGGGGGOYKKK.....KKKYOTGGGGKK.",
    "...............KKKYWWWYYYGGGGGGGGGHOYKK.......KKYOHGGGGKK.",
    ".............KKKKYWWWYYYGGGGYGGGGGHOOKKK.....KKKOOHGGGGKK.",
    "............KKKKYWWWYYYGGGGYGGGGGGHHOYKK.....KKYOHHGGGGKK.",
    "...........KKKYYWWWYYYGGGYYGGGGGGGGHOOKKKK.KKKKOOHGGGGGKK.",
    "..........KKKYYWWWYYGGGGYGGGGGGGGGGHOOOKKKKKKKOOOHGGGGGKK.",
    "........KKKKYYWWWYYGGGGYGGGGGGGGGGGHHOOOOKKKOOOOHHGGGGOKK.",
    ".......KKKKYWWWWYYGGGGYGGGGGGGGGGGGGHHOOOOOOOOOHHTGGGGHKK.",
    "......KKKYYWWWWYYGGGYYGGGGGGGGGGGGGGGHHHHOOOHHHHGTGGGGHKK.",
    ".....KKKYYWWWYYGGGGYGGGGGGGGGGGGGGGGGGHHHHHHHHHYTGGGGGKKK.",
    "...KKKKYYWWWYYGGGGYGGGGGGGGGGGGGGGGGGGGGGHHHGYYYGGGGGOKK..",
    "..KKKKYYWWWYYGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOKK..",
    ".KKKYYYYWWYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGGOOHKK..",
    "KKKYYYYYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGOOOHHKK..",
    "KKYYYYYYYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHHKKK..",
    "KKGYYYYYGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHHKKK...",
    "KKOYYYYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHKKKK....",
    "KKOOYYTTGYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGGOOHHKKKK.....",
    "KKHOYYGTTGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGOOHHHKKK.......",
    "KKKHOOGGTTGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHHKKK........",
    ".KKKHOGGGTTTGGGGGGGGGGGGGGGGGGGGGYYYGGGGGOOHHKKKK.........",
    "..KKHOOGGGTTTGGGGGGGGGGGGGGGGGGGGYYGGGGGOOHHKKKK..........",
    "..KKKHOOGGGTTTGGGGGGGGGGGGGGGGGGTGGGGGGOHHHKKK............",
    "...KKKHOOGGGTTTGGGGGGGGGGGGGGGGTGGGGGOOHHHKKK.............",
    "....KKKHOOGGGTTTGGGGGGGGGGGGGTTGGGGGOOHHKKKK..............",
    ".....KKKHOOGGGGTTGGGGGGGGGGGTGGGGGGOOHHKKKK...............",
    "......KKHHOOGGGGTTGGGGGGGGGTGGGGGGOOHHKKK.................",
    "......KKKHOOOGGGGTTTGGGGGGTGGGGGGOHHHKKK..................",
    ".......KKKHOOOGGGGTTTGGGTTGGGGGOOHHHKKK...................",
    "........KKKHOOOGGGGTTTGTTGGGGGOOHHKKKK....................",
    ".........KKKHOOGGGGGTTTGGGGGGOOHHKKKK.....................",
    "..........KKHHOOGGGGGTGGGGGGOHHHKKK.......................",
    "..........KKKHHOOGGGGGGGGGGOHHHKKK........................",
    "...........KKKHOOOGGGGGGGOOHHKKKK.........................",
    "............KKKHOOOGGGGGOOHHKKKK..........................",
    ".............KKKHOOOOOOOHHHKKK............................",
    "..............KKHHOOOOOHHHKKK.............................",
    "..............KKKHHHHHHHKKKK..............................",
    "...............KKKHHHHHKKKK...............................",
    "................KKKKKKKKK.................................",
    ".................KKKKKKK.................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const sway = Math.round(4 * Math.sin(t * Math.PI / 32));
    paint([tag0, tag1, tag2, tag3, tag4, tag5, tag6, tag7, tag8][4 + sway]);
    return canvas;
  };
})();
return pricetag_16bit;
},
function(){
const imageicon_16bit = (() => {
  // 画像　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", O: "#eb7616", T: "#ea9647",
    G: "#ffc217", Y: "#fff371", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#91df38", Q: "#0b5263", Z: "#15875c",
    X: "#3ebb70", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const border = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK...",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSKKK..",
    ".KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSKKK.",
    "KKKSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSKKK",
    "KKBAWWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWWSBKK",
    "KKBAWWBBccccccccccccccccccccccccccccccccccccccccBBCCSBKK",
    "KKBAWWBccccccccccccccccccccccccccccccccccccccccccBCCSBKK",
    "KKBAWWBccccccccccccccccccccccccccccccccccccccccccBCCSBKK",
    "KKBAWWBccccccccccccccccccccccccccccccccccccccccccBCCSBKK",
    "KKBAWWBccccccccccccccccccccccccccccccccccccccccccBCCSBKK",
    "KKBAWWBccccccccccccccccccccccccccccccccccccccccccBCCSBKK",
    "KKBAWWBccccccccccccccccccccccccccccccccccccccccccBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBddddddddddddddddddddddddddddddddddddddddddBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBCCSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBWWSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBWWSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBWWSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBWWSBKK",
    "KKBAWWBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBWWSBKK",
    "KKBAAWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWASBKK",
    "KKBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASSBKK",
    "KKKBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASSBKKK",
    ".KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK.",
    "..KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const sun = { x: 29, y: 8, rows: [
    ".....TTTTT.....",
    "...TGGGGGTTT...",
    "..GYYYYYGGGTT..",
    ".GYYWWWYYGGGTO.",
    ".GYYWWWYYGGGTT.",
    "GGYYYYYYYGGGGT.",
    "GGGYYYYYGGGGGTO",
    "GGGGGGGGGGGGGTO",
    "OGGGGGGGGGGGTTO",
    ".GGGGGGGGGGGTO.",
    ".OGGGGGGGGGTTO.",
    ".OOTGGGGGTTTOO.",
    "..OOOTTTTTOOO..",
    "...OOOOOOOOO...",
    "......OOO......"
  ] };

  const peak = { x: 15, y: 21, rows: [
    "................QLLLLL..........",
    "...............QLLLLLLL.........",
    "..............QZLLLLLLLZ........",
    ".............QZLLLLLLLLLZ.......",
    "............QZLLLLLXZZZZZZ......",
    "...........QQXXLLLXZZZZZZZZ.....",
    "..........QQXXXXLXXZZZZZZZZZ....",
    ".........QQXXXXXXXZZZZZZZZZZZ...",
    "........QQXXXXXXXXZZZZZZZZZZZZ..",
    "........QZXXXXXXXZZZZZZZZZZZZZZ.",
    ".......QZXXXXXXXXZZZZZZZZZZZZZZZ",
    "......QZXXXXXXXXZZZZZZZZZZZZZZZZ",
    ".....QZXXXXXXXXXZZZZZZZZZZZZZZZZ",
    "....QQXXXXXXXXXZZZZZZZZZZZZZZZZZ",
    "...QQXXXXXXXXXZZZZZZZZZZZZZZZZZZ",
    "..QQXXXXXXXXXXZZZZZZZZZZZZZZZZZZ",
    ".QQXXXXXXXXXXZZZZZZZZZZZZZZZZZZZ",
    "QQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ"
  ] };

  const hill = { x: 5, y: 14, rows: [
    ".............VVVV.....................",
    "............VNNNNV....................",
    "...........VNYYYYNV...................",
    "...........NYYYYYYNV..................",
    "..........VYYYYYYYYNV.................",
    ".........VNYYYYYYYYNV.................",
    "........VNYYYYYYYYYYNV................",
    ".......VNYYYYYYYUUYYYNV...............",
    ".......NYYYYLYYUUUUUUNNV..............",
    "......VLYYYLLYUUUUUUUUNNV.............",
    ".....VNYYYYLUUUUUUUUUUNNNV............",
    "....VNYYYYLLUUUUUUUUUUUNNNV...........",
    "...VNLLYYLLUUUUUUUUUUUUUNNNV..........",
    "..VNLLLLLLLUUUUUUUUUUUUUUNNV..........",
    "..NLLLLLLLUUUUUUUUUUUUUUUNNNV.........",
    ".VLLLLLLLLUUUUUUUUUUUUUUUUNNNV........",
    "VNLLLLLLLUUUUUUUUUUUUUUUUUUNNNV.......",
    "NLLLLLLLLUUUUUUUUUUUUUUUUUUUNNNV......",
    "LLLLLLLLUUUUUUUUUUUUUUUUUUUUUNNNV.....",
    "LLLLLLLLUUUUUUUUUUUUUUUUUUUUUNNNNV....",
    "LLLLLLUUUUUUUUUUUUUUUUUUUUUUUUNNNVV...",
    "LLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNV...",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNV..",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNV.",
    "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 64;
    const phase = (t + 28) % 64;
    const back = pulse(phase, 2, 13, 40, 55);
    const front = pulse(phase, 8, 19, 45, 59);
    const light = pulse(phase, 13, 25, 39, 49);
    paint(border);
    const crop = (part, dy) => {
      part.rows.forEach((row, j) => {
        const y = part.y + j + Math.round(dy);
        if (y > 37) return;
        for (let i = 0; i < row.length; i++) dot(part.x + i, y, row[i]);
      });
    };
    crop(sun, 11 * (1 - light));
    crop(peak, 11 * (1 - back));
    crop(hill, 14 * (1 - front));
    return canvas;
  };
})();
return imageicon_16bit;
},
function(){
const smiley_16bit = (() => {
  // 笑顔　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", M: "#8b1031", R: "#e93344",
    P: "#ff7f72", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffc31b", Y: "#ffe660", I: "#fff0a1",
    F: "#fff8cd"
  };

  const face = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKK.......................",
    "..................KKKKKKKKKKKKKKKKKK...................",
    "...............KKKKKKKKGGGGGGGOKKKKKKKK................",
    "............KKKKKKKGYYYYYYYGGGGGGGOKKKKKK..............",
    "..........KKKKKKYYYYYYYYYYYYYYYGGGGGGOKKKKK............",
    ".........KKKKYYYYYYYIIYYYYYYYYYYYYGGGGGOKKKK...........",
    "........KKKYYYYYYIIIIIYYYYYYYYYYYYYYGGGGGOKKK..........",
    ".......KKKYYYYYIWWWWWIIYYYYYYYYYYYYYYGGGGGOKKK.........",
    "......KKKYYYYYIIWWWWWIIYGGGGGGGYYYYYYYGGGGGOKKK........",
    ".....KKKYYYYIIWWWIIIIGGGGGGGGGGGGGGYYYYGGGGGOKKK.......",
    "....KKKYYYYIIWWWWIIGGGGGGGGGGGGGGGGGGGYYGGGGGOKKK......",
    "...KKKYYYYIIWWWWWGGGGGGGGGGGGGGGGGGGGGGGYGGGGGOKKK.....",
    "...KKYYYYIIIWWWWGGGGGGGGGGGGGGGGGGGGGGGGGYGGGGGOKKK....",
    "..KKKYYYYIIWWWWGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK....",
    "..KKYYYYIIWWWWWGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK...",
    "..KKYYYYIWWWWWGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK...",
    ".KKKYYYIIWWWWGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK..",
    ".KKYYYYIIWWWGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK..",
    ".KKYYYIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK.",
    ".KKYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK.",
    "KKKYYYYFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK.",
    "KKGYYYYFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK.",
    "KKGGYYYFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKKK",
    "KKGGYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKGGYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKGGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKK",
    "KKTGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOOKK",
    "KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOKK",
    "KKJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOJKK",
    "KKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKKK",
    ".KKTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOOKK.",
    ".KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOKK.",
    ".KKJTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOOJKK.",
    ".KKKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOKKK.",
    "..KKJTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOOJKK..",
    "..KKJOTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTOOOJKK..",
    "..KKKJTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYTOOJKKK..",
    "...KKJOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYOOOJKK...",
    "...KKKJOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYOOOJKKK...",
    "....KKKJOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYOOOJKKK....",
    ".....KKJJOTTGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYOOOJJKK.....",
    ".....KKKJJOTTTGGGGGGGGGGGGGGGGGGGGGGGGYYYYOOOJJKKK.....",
    "......KKKJJOOTTTGGGGGGGGGGGGGGGGGGGGGYYYOOOOJJKKK......",
    ".......KKKJJOOTTTTTGGGGGGGGGGGGGGGTTYYYOOOOJJKKK.......",
    "........KKKJJOOOTTTTTTTGGGGGGGTTTTTTYYOOOOJJKKK........",
    ".........KKKJJJOOOOTTTTTTTTTTTTTTTOOOOOOJJJKKK.........",
    "..........KKKKJJJOOOOOOTTTTTTTOOOOOOOOJJJKKKK..........",
    "...........KKKKJJJJJOOOOOOOOOOOOOOOJJJJJKKKK...........",
    ".............KKKKJJJJJJJOOOOOOOJJJJJJJKKKK.............",
    "..............KKKKKKJJJJJJJJJJJJJJJKKKKKK..............",
    "................KKKKKKKKJJJJJJJKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  const eyes = { x: 12, y: 14, rows: [
    "...K...................K...",
    "..KKK.................KKK..",
    ".KWWWK...............KWWWK.",
    "KKWWWKK.............KKWWWKK",
    "KKWWWKK.............KKWWWKK",
    "KKKKKKK.............KKKKKKK",
    "KKKKKKK.............KKKKKKK",
    "KKKKKKK.............KKKKKKK",
    "KKHHHKK.............KKHHHKK",
    ".KHHHK...............KHHHK.",
    "..KKK.................KKK..",
    "...K...................K..."
  ] };

  const lids = { x: 10, y: 17, rows: [
    ".....KKK.................KKK....",
    "....KKKKK...............KKKKK...",
    "..KKKKKKKK............KKKKKKKK..",
    ".KKKKKKKKKK..........KKKKKKKKKK.",
    "KKKKKK.KKKKK........KKKKKK.KKKKK",
    "KKKK....KKKK........KKKK....KKKK",
    "KKK......KKK........KKK......KKK"
  ] };

  const smile = { x: 10, y: 28, rows: [
    "..KK........................K..",
    "KKKKK......................KKKK",
    ".KKKKKK..................KKKKKK",
    ".KKKKKKK................KKKKKK.",
    "..KKHHKKKKK..........KKKKHHKKK.",
    "..KKKHHHHKKKKKKKKKKKKKHHHHKKK..",
    "...KKKKHHHHHHHHHHHHHHHHHHKKKK..",
    "....KKKKHHHHHHHHHHHHHHHHKKKK...",
    "......KKKHHHHHHHHHHHHHKKKK.....",
    ".......KKKKHHHHHHHHHHKKK.......",
    ".........KKKKKKKKKKKKKK........",
    "............KKKKKKKKK.........."
  ] };

  const laugh = { x: 10, y: 28, rows: [
    "..KK......................KKK..",
    "KKKKKK.................KKKKKKKK",
    ".KKKKKKKKK..........KKKKKKKKKKK",
    ".KKKMMKKKKKKKKKKKKKKKKKKKKMMKK.",
    "..KKKMMMMMKKKKKKKKKKKKMMMMMMKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMKK..",
    "...KKKMMMMMMMMMMMMMMMMMMMMMKK..",
    "...KKKMMMMRRRRRRRRRRMMMMMMKK...",
    "....KKKRRRRRPPPRRRRRRRMMMMK....",
    "....KKKMRRPPPPPRRRRRRRRRMKK....",
    ".....KKKMRPPPRRRRRRRRRRMKK.....",
    "......KKKKMRRRRRRRRRRRKKK......",
    "........KKKKRRRRRRRRKKKK.......",
    ".........KKKKKKKKKKKKK.........",
    "...........KKKKKKKKK..........."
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
    const happy = pulse(t, 7, 17, 25, 35);
    const blink = pulse(t, 47, 49, 50, 52);
    paint(face);
    if (happy > .6 || blink > .68) paint(lids);
    else stretch(eyes, 25, 20, 1, 1 - Math.max(happy, blink * .85));
    if (happy > .35) stretch(laugh, 25, 28, 1, .73 + .27 * happy);
    else paint(smile);
    return canvas;
  };
})();
return smiley_16bit;
}
]);
