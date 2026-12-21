window.pixelBatch("891-iso",[
function(){
const home_iso = (() => {
  // ホーム　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", b: "#1959be", a: "#143478",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const walls = { x: -12, y: -13, rows: [
    ".....................KK..............................",
    "....................KSSKK............................",
    "...................KSSSSSKK..........................",
    "...................KSSSSSSSKK........................",
    "..................KSSSSSSSSSSKK......................",
    ".................KSSSSSSSSSSSSSKK....................",
    "................KSSSSSSSSSSSSSSSBKK..................",
    "................KSSSSSSSSSSSSSSBBBBKK................",
    "...............KSSSSSSSSSSSSSSSBABBBSKK..............",
    "..............KSSSSSSSSSSSSSSSBAAAABBBBK.............",
    ".............KSSSSSSSSSSSSSSSBBAAAAABBBBKK...........",
    ".............KSSSSSSSSSSSSSSBBAAAAAAAAABBBKK.........",
    "............KSSSSSSSSSSSSSSSBAAAAAAAAAAABBBSKK.......",
    "...........KSSSSSSSSSSSSSSSBAAAAAAAAAAAAAABBBSKK.....",
    "..........KSSSSSSSSSSSSSSSBBAAAAAAAAAAAAAAABBBSBK....",
    "..........KSSSSSSSSSSSSSSBBAAAAACAAAAAAAAAAAABBBBKK..",
    ".........KSSSSSSSSSSSSSSSBAAAAACCCCAAAAAAAAAAAAABBBK.",
    "........KSSSSSSSSSSSSSSSBAAAAAACCCCCAAAAAAAAAAAAABBBK",
    ".......KSSSSSSSSSSSSSSSBBAAAAACCCCCCCAAAAAAAAAAAAAABK",
    ".......KSSSSSSSSSSSSSSBBAAAACCCCWCCCCCCAAAAAAAAAAAABK",
    "......KSSSSSSSSSSSSSSSAAAAAACCCWWWWWCCCCACAAAAAAAAABK",
    ".....KSSSSSSSSSSSSSSSBAAAAACCCWWWWWWWCCCCCCAAAAAAAABK",
    "....KSSSSSSSSSSSSSSSBAAAAACCCWWWWWWWWWWCCCCCCAAAAAABK",
    "....KSSSSSSSSSSSSSSBAAAAACCCWWWWWWWWWWWWCWCCCCAAAAABK",
    "...KSSSSSSSSSSSSSSSAAAAAACCWWWWWWWWWWWWWWWWCCCCCAAABK",
    "..KSSSSSSSSSSSSSSSBAAAAACCWWWWWWWWWWWWWWWWWWWCCCCAABK",
    ".KSSSSSSSSSSSSSSSBAAAACCCWWWWWWWWWWWWWWWWWWWWWWWCCABK",
    ".KSSSSSSSSSSSSSSBAAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWCABK",
    "KSSSSSSSSSSSSSSSAAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWCABK",
    "KSSSSSSSSSSSSSSBAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWCABK",
    "KSSSSSSSSSSSSSBAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABK",
    "KSSSSSSSSSSSSBAAAAACWWWWWWWWWWWWWWaaaaWWWWWWWWWWWCABK",
    "KSSAASSSSSSSSAAAAACWWWWWWWWWWWWaaaaaaaaaWWWWWWWWWCABK",
    "KSSAAAASSSSSBAAACCWWWWWWWWWWaaaaaabbbbaaWWWWWWWWWCABK",
    "KSSAAAAAASSSBAAACWWWWWWWWWaaaaabbbbbbbaaWWWWWWWWWCABK",
    "KSSAAAAAAASSBAACWWWWWWWWWWaabbbbbbdddcaaWWWWWWWWWCABK",
    "KSSAAAAAAASSBACWWWWWWWWWWabbbbbdddddccaaWWWWWWWWWCABK",
    "KSSAAAAAAASSBAWWWWWWWWWWaabbddddddddccaaWWWWWWWWWCABK",
    "KSSAAAAAAASSBAWWWWWWWWWWaabddddddddcccaaWWWWWWWWWCABK",
    "KSSAAAAAAASSBAWWWWWWWWWWaabddddddddcccaaWWWWWWWWWCABK",
    "KSSCAAAAAASSBAWWWWWWWWWWaabdddddddccccaaWWWWWWWWWCABK",
    "KSSCAAAAAASSBAWWWWWWWWWWaabdddddddccccaaWWWWWWWWCCABK",
    "KSSCAAAAAASSBAWWWWWWWWWWaabddddddcccccaaWWWWWWWCCCABK",
    "KSSCAAAAAASSBAWWWWWWWWWWaabddddddcccccaaWWWWWWCCCAABK",
    "KSSCAAAAAASSBAWWWWWWWWWWaabdddddccccccaaWWWWCCCAAABBK",
    "KSSCAAAAAASSBAWWWWWWWWWWaabdddddccccccaaWWWWCCCAAABK.",
    "KSSCAAAAAASSBACWWWWWWWWWaabddddcccccccaaWCCCAAABBBK..",
    "KSSCAAAAAASSBACWWWWWWWWWaabddddcccccccaaCAAABBBBBBK..",
    "KSSCAAAAAASSBACWWWWWWWWWaabdddccccccccaaABBBBBBKKK...",
    "KSSCAAAAAASSBACWWWWWWWWWaabdddccccccccaaBBBBKKK......",
    "KSSCAAAAAASSBACWWWWWWWWWaabddcccccccccaaBKKK.........",
    "KSSCAAAAAASSBACWWWWWWWWWaabddcccccaaaaKKK............",
    "KSSCAAAAAASSBACWWWWWWWCCaabdcccaaaKKKK...............",
    ".KBBAAAAAASSBACWWWWCCCAAaabdaaaKKK...................",
    "..KKBBAAAASSBAAWCCCAAABBaaaaKKK......................",
    "....KKBBAASSBAACAAABBBBBaKKK.........................",
    "......KKBBSSBBAABBBBBBKKK............................",
    "........KKBBBBBBBBBKKK...............................",
    "..........KKKSBBKKK..................................",
    ".............KKK....................................."
  ] };
  const roof = { x: -18, y: -15, rows: [
    ".............................KK..................................",
    "..........................KKKaaKK................................",
    "........................KKcccaaaaKK..............................",
    ".......................KcccccccaaaaKK............................",
    "......................KcccccccdddaaaaKK..........................",
    "......................KcccccdddddddaaaaKK........................",
    ".....................KcncccddddddddddaabaK.......................",
    "....................KcnccccdddddddddnaaaaaK......................",
    "...................KcnccccddddddddnaaddddaaKK....................",
    "...................KcncccddddddddnaaddddddaaaK...................",
    "..................KcncccdddddddddnaddCCnCddaaaKK.................",
    ".................KcnccccddddddddnadnnnnCdddddbaaKK...............",
    "................KcnccccddddddddnaanCCnddddddddbbaaKK.............",
    "................KcncccddddddddnaadCnndcdddddddddbaaaKK...........",
    "...............KcWcccdddddddddnadnnnnccccddddddddbbaaaK..........",
    "..............KcWccccddddddddnadnnnddccccccdddddddddaaaKK........",
    ".............KcWccccddddddddnabnnnddcccccccccdddddddddaaaK.......",
    "............KKcWcccddddddddnabdWnndcccbcccccccdddddddddaaaKK.....",
    "...........KccWcccdddddddddnbdnnndcccbbbbcccccccdddddddddbaaK....",
    "..........KccWccccddddddddnadnWnddcccbbbbbcccccccdcdddddddbbaKK..",
    "..........KcWcccdddddddddnabnWnddcccbbabbbbcbcccccccddddddddbaaK.",
    ".........KcnWccdddddddddnabdWnndcccbbaaaabbbbbccccccccdddddddbbaK",
    "........KccWcccdddddddddnbnnnddcccbbbabaaabbbbbbcccccccdddddddbaK",
    ".......KccWcccddddddddnaannWdddcccbbaaaabaabbbbbbcccccccccddddbaK",
    ".......KcWcccddddddddnaadnWnddccbbbaaKKaabaaabbbbbbcccccccccdcbaK",
    "......KcnWccdddddddddnadnWnddccbbbaaK..KKabaaabbbbbbccccccccccbaK",
    ".....KccWcccddddddddnadnnnddcccbbaaK.....KKabaaaabbbbbbcccccccbaK",
    "....KccWcccddddddddnaannWnddccbbaaK........KabaaaaabbbbbbcccbbaaK",
    "...KccncccddddddddnaadnWnddccbbaaK..........KKaabaaabbbbbbcbbbaK.",
    "...KcncccdddddddddnadnWnndccbbbaK.............KKaabaaabbbbbbbaK..",
    "..KccnccdddddddddnadnnnndcccbbaK................KKabaaabbbbbaaK..",
    ".KccncccddddddddnabnnWnddccbbaaK..................KKabaaaabaKK...",
    "KccncccddddddddnabdnnnddccbbaaK.....................KKbaaaaK.....",
    "KcccccddddddddnabdnddddccbbbaK........................KKKKK......",
    "KccccdddddddddnbddddddcccbbaK....................................",
    "KcccccdddddddnadddddddccbbaaK....................................",
    "KcccccccddddnabddddddcbbbaaK.....................................",
    "KcccccccccdnabddddddccbbbaK......................................",
    "KcbcccccccccaddddddccbbaaK.......................................",
    ".KcbbcccccccccdddddcbbaaaK.......................................",
    "..KccbbcccccccdccccbbbaKK........................................",
    "...KcccbbccccccbcccbbaK..........................................",
    "....KKcccbbcccbbbbbbaaK..........................................",
    "......KKcccbbcbaabbaaK...........................................",
    "........KKccccaaaaaaK............................................",
    "..........KKccaaaaaK.............................................",
    "............KKKKKKK.............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 26, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const up=pulse(t,6,12,13,19)-.32*pulse(t,17,20,21,25)+.33*pulse(t,21,25,26,31);
    paint(walls);
    paint(roof,0,-Math.round(up*3));
    return canvas;
  };
})();
return home_iso;
},
function(){
const user_iso = (() => {
  // ユーザー　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", b: "#1959be",
    a: "#143478", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const shoulders = { x: -27, y: 26, rows: [
    "......................KKKKKKKKKKK......................",
    "..................KKKKdddddddddddKKKK..................",
    "...............KKKddbbbbbaaaaaaabccccKKK...............",
    ".............KKddbbbbaaaaaaaaaaaaaaabcccKK.............",
    "...........KKddbbbbaaaaaaaaaaaaaaaaaaabcccKK...........",
    "..........KdddbbbbaaaaaaaaaaaaaaaaaaaaabbcccK..........",
    "........KKddddbbbbaaaaaaaaaaaaaaaaaaaaabbbcccKK........",
    ".......KddddddbbbbaaaaaaaaaaaaaaaaaaaaabbbbccccK.......",
    "......KdddddddnnbbbaaaaaaaaaaaaaaaaaaabbbbbcccccK......",
    ".....KddddddnnnnnbbbbaaaaaaaaaaaaaaabbbbbbbccccccK.....",
    "....KdddddnnnnnnndbbbbbbbaaaaaaabbbbbbbbbbccccccccK....",
    "...KdddddnnnnnnnndddbbbbbbbbbbbbbbbbbbbbcccccccccccK...",
    "...KddddnnnnnnnnddddddddbbbbbbbbbbbbbccccccccccccccK...",
    "..KcdddnnnnndnnddddddddddddddddcccccccccccccccccccccK..",
    "..KdddnnnnddnnnddddddddddddddcccccccccccccccccccccccK..",
    ".KcdddnnddnnnndddddddddddddcccccccccccccccccccccccccbK.",
    ".KcddnndnnnnndddddddddddccccccccccccccccccccccccccccbK.",
    "KccdnndnnnnnddddddddddccccccccccccccccccccccccccccccbbK",
    "KcccnndnnnndddddddccccccccccccccccccccccccccccccccccbbK",
    "KcccndnnncccccccccccccccccccccccccccccccccccccccccbbbbK",
    "KccccdncccccccccccccccccccccccccccccccccccccccccdbbbbbK",
    "KcccdccccccccccccccccccccccccccccccccccccccccccdbbbbbbK",
    "KbccccccccccccccccccccccccccccccccccccccccccccdbbbbbbbK",
    "KbbcccccccccccccccccccccccccccccccccccccccccddbbbbbbbbK",
    "KabbbcccccccccccccccccccccccccccccccccccccddbbbbbbbbbaK",
    "KaabbbbcccccccccccccccccccccccccccccccccbbbbbbbbbbbbaaK",
    "KaaaabbbbbbcccccccccccccccccccccccccccbbbbbbbbbbbbaaaaK",
    ".KaaaaabbbbbbbbccccccccccccccccccccbbbbbbbbbbbbbaaaaaK.",
    "..KaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaK..",
    "...KKaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaKK...",
    ".....KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK.....",
    ".......KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK.......",
    "...........KKKKaaaaaaaaaaaaaaaaaaaaaaaaaKKKK...........",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };
  const glow = { x: -22, y: 37, rows: [
    "......CCCC",
    "....CWWCCC",
    "...CWWWCC.",
    "..CWWWCCC.",
    "..WWWCCC..",
    ".CWWCCC...",
    ".CCCC.....",
    "..........",
    "CC........",
    "CC........"
  ] };
  const head = { x: -18, y: -3, rows: [
    "...............KKKKKKK...............",
    "............KKKcccccccKKK............",
    "..........KKccddddcccccccKK..........",
    "........KKcddddddddddccccccKK........",
    ".......KcddnnnnnnddddddccccccK.......",
    "......KcdnnnnnnnnndddddcccccccK......",
    ".....KcdnnCCCCCnnnndddddccccccbK.....",
    "....KcnnCWWWWCCCnnnddddddccccccbK....",
    "...KcdnCWWWWWCCCnnnddddddcccccccbK...",
    "..KccnCWWWWWWCCCnnnddddddcccccccbbK..",
    "..KcdnWWWWWWWCCnnndddddddcccccccbbK..",
    ".KccnCWWWWWWCCCnnndddddddcccccccbbaK.",
    ".KccnCWWWWWCCCnnnddddddddcccccccbbbK.",
    ".KccnCWWWWCCCnnnndddddddccccccccbbbK.",
    "KcccnnCCCCCnnnndddddddddccccccccbbbaK",
    "KcccCCCnnnnnnndddddddddcccccccccbbbaK",
    "KcccCCCnnnnnddddddddddccccccccccbbbaK",
    "KcccCCCddddddddddddddcccccccccccbbbaK",
    "KccccdddddddddddddddcccccccccccbbbbaK",
    "KcccccdddddddddddddccccccccccccbbbaaK",
    "KcccccccdddddddddcccccccccccccbbdbaaK",
    "KccccccccccccccccccccccccccccbbbdaaaK",
    "KbcccccccccccccccccccccccccccbbdbaaaK",
    ".KccccccccccccccccccccccccccbbbdaaaK.",
    ".KbccccccccccccccccccccccccbbbdbaaaK.",
    ".KbbcccccccccccccccccccccbbbbdbaaaaK.",
    "..KbbcccccccccccccccccccbbbbdbacaaK..",
    "..KbbbccccccccccccccccbbbbbdbacaaaK..",
    "...KbbbbccccccccccccbbbbbbbbacaaaK...",
    "....KbbbbbbbcccbbbbbbbbbbbaccaaaK....",
    ".....KbbbbbbbbbbbbbbbbbbbccaaaaK.....",
    "......KabbbbbbbbbbbbbbaaaaaaaaK......",
    ".......KaaabbbbbbbbaaaaaaaaaaK.......",
    "........KKaaaaaaaaaaaaaaaaaKK........",
    "..........KKaaaaaaaaaaaaaKK..........",
    "............KKKaaaaaaaKKK............",
    "...............KKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 13, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const breathe=t*Math.PI/28;
    paint(shoulders);
    paint(glow,Math.round(1.45*Math.sin(breathe-1.4)));
    paint(head,0,Math.round(1.6*Math.sin(breathe)));
    return canvas;
  };
})();
return user_iso;
},
function(){
const menu_iso = (() => {
  // メニュー　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", b: "#1959be",
    a: "#143478", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const bar = { x: -11, y: -16, rows: [
    "..........................................KKKKKKKK........",
    ".....................................KKKKKaaaaaaaaKK......",
    "................................KKKKKaaaaaccccccccaaKK....",
    "...........................KKKKKaaaaacccccccccccccccaaK...",
    "......................KKKKKaaaaacccccccccccccccnnnnnndaK..",
    ".................KKKKKaaaaacccccccccccccccnnnnnnnnnnnnnaK.",
    "............KKKKKaaaaacccccccccccccccnnnnnnnnnnnnnnnndddaK",
    ".......KKKKKaaaaacccccccccccccccnnnnnnnnnnnnnnnnndddddddaK",
    "....KKKaaaaaccccccccccccccnnnnnnnnnnCCCnnnnnddddddddddddaK",
    "...KaaaccccccccccccccnnnnnnCCCCnCCCCnnndddddddddddddddddaK",
    "..KaccccccccccccnnnnnnCCWWWCCCCCCndddddddddddddddddddccbaK",
    ".KaccccccccnnnnnCCCWWWWWCCCCCCddddddddddddddddddcccccccaK.",
    "KaccccccnnnCCCWWWWWCCCCCCddddddddddddddddddccccccccccbaK..",
    "KabbccccCCCWWWCCCCCdddddddddddddddddddcccccccccccbbaaaK...",
    "KabbbbcdnnCCCCdddddddddddddddddddcccccccccccbbaaaaaKKK....",
    "KabbbbbnndddddddddddddddddddcccccccccccbbaaaaaKKKKK.......",
    "KabbbbbddddddddddddddddcccccccccccbbaaaaaKKKKK............",
    ".KabbbbdddddddddddcccccccccccbbaaaaaKKKKK.................",
    "..KabbbbdddddcccccccccccbbaaaaaKKKKK......................",
    "...KaabbdccccccccccbbaaaaaKKKKK...........................",
    "....KKaabbccccbbaaaaaKKKKK................................",
    "......KKaaaaaaaaKKKKK.....................................",
    "........KKKKKKKK.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 24, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const slide=pulse(t,5,11,14,22);
    const follow=pulse(t,9,16,18,26);
    const settle=pulse(t,21,26,27,33);
    const outside=Math.round(-2*follow+settle);
    paint(bar,outside);
    paint(bar,Math.round(2*slide-settle),19);
    paint(bar,outside,38);
    return canvas;
  };
})();
return menu_iso;
},
function(){
const close_iso = (() => {
  // 閉じる　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#fa3836", E: "#ca1b35",
    M: "#89152d", P: "#ff8074", F: "#ffdfc8"
  };
  const cross = { x: -32, y: -31, rows: [
    "..........................................KKK..............",
    ".......................................KKKEEEKKK...........",
    "......................................KEEEEEEEEEKK.........",
    ".....................................KEEEEEEEEEEEEKK.......",
    "....................................KEEEEEEEEEEERRREKK.....",
    "........KKK........................KEEEEEEEEERRRRRRRRRK....",
    ".....KKKMMMKKK....................KEEEEEEEEERRPPPRRRRRRK...",
    "....KMMMMMMMMEKK.................KEEEEEEEEERRPFFFFRRRRREK..",
    "...KMMMMMMMMMMMEKK..............KEEEEEEEEERRWWWWFFPRRRRREK.",
    "..KMMMMMMMMMMERRREKK...........KEEEEEEEEERRWWWWFFPPRRRRREK.",
    ".KMMMMMMMMERRRRRRRRRK..........KEEEEEEEERRWWWWWFPPPRRRRRRK.",
    ".KMMMMMMMERRPPPRRRRRRK........KEEEEEEEERRPWWWWFFPPRRRRRREEK",
    ".KMMMMMMERRPFFFFFRRRRRKK.....KEEEEEEEERRPWWWWFFPPRRRRRRREEK",
    "KMMMMMMERRPFWWWWFFRRRRRRK...KEEEEEEEEERPPFFFFPPPRRRRRRRREEK",
    "KMMMMMMERRPPWWWWWFFRRRRRRK.KEEEEEEEEERRPPPPPPPPPRRRRRRREEK.",
    "KMMMMMMERRPPPWWWWFFFRRRRRRKEEEEEEEEERRPPFPPPPPPRRRRRRREEEK.",
    ".KMMMMERRRRPPPFFFFFPPRRRRRREEEEEEEERRPPFPPPPPPRRRRRRRREEEK.",
    ".KMMMMERRRRRPPPPPPPPPPRRRRRREEEEEERRPPFPPPPPPRRRRRRRREEEK..",
    ".KMMMMERRRRRRPPPPPPPPPPPRRRRRREEERRPPFPPPPPPRRRRRRRREEEK...",
    "..KMMMMERRRRRRPPPPPPPPPPPRRRRRRERRPPFPPPPPPRRRRRRRREEEK....",
    "...KMMMEERRRRRRPPPPPPPPPPPRRRRRRRPPPPPPPPPRRRRRRRREEEK.....",
    "....KMMEERRRRRRRRPPPPPPPPPPRRRRRPPPPPPPPPRRRRRRRREEEK......",
    ".....KMMEERRRRRRRRPPPPPPPPPPPRRPPPPPPPPPRRRRRRRREEEEK......",
    "......KMMEERRRRRRRRPPPPPPPPPPPPPPPPPPPPRRRRRRRREEEEK.......",
    ".......KKMEERRRRRRRRPPPPPPPPPPPPPPPPPPPRRRRRRREEEEK........",
    ".........KMEERRRRRRRRRPPPPPPPPPPPPPPPPRRRRRRRREEEK.........",
    "..........KMMEERRRRRRRRPPPPPPPPPPPPPPRRRRRRRREEEK..........",
    "...........KEMEERRRRRRRRPPPPPPPPPPPPRRRRRRRREEEK...........",
    "............KEEEERRRRRRRRPPPPPPPPPPPRRRRRRRRREK............",
    ".............KKEEERRRRRRRPPPPPPPPPPPPRRRRRRREK.............",
    ".............KMMMERRRRRRPPPPPPPPPPPPPPRRRRRRK..............",
    "............KMMMMMMERRRPPPPPPPPPPPPPPPPRRRRRRKK............",
    "...........KMMMMMMMMERPPPPPPPPPPPPPPPPPPPRRRRRRK...........",
    "..........KMMMMMMMMERRPPPPPPPPPPPPPPPPPPPPRRRRRRK..........",
    ".........KMMMMMMMMERRPPPPPPPPPRRPPPPPPPPPPPRRRRRRK.........",
    "........KMMMMMMMMERRPPPPPPPPPRRRRRPPPPPPPPPPRRRRRRK........",
    ".......KMMMMMMMMERRPPPPPPPPPRRRRRRRPPPPPPPPPPPRRRRRKK......",
    "......KMMMMMMMMERRPPPPPPPPPRRRRRRRRRPPPPPPPPPPPRRRRRRK.....",
    "......KMMMMMMMERRPPPPPPPPPRRRRRRRRRRRPPPPPPPPPPPRRRRRRK....",
    ".....KMMMMMMMERRPPPPPPPPPRRRRRRRRRRRRRRPPPPPPPPPPPRRRRRK...",
    "....KMMMMMMMERRPPPPPPPPPRRRRRRRRRRRRRRRRPPPPPPPPPPPRRRREK..",
    "...KMMMMMMMMERPPPPPPPPPRRRRRRRRERRRRRRRRRPPPPPPPPPPPRRRREK.",
    "..KMMMMMMMMERPPPPPPPPPRRRRRRRREEEERRRRRRRRPPPPPPPPPRRRRREK.",
    ".KMMMMMMMMERRPPFPPPPPPRRRRRRREEEEEERRRRRRRRPPPPPPPPRRRRRRK.",
    ".KMMMMMMMERRPFFFPPPPPRRRRRRRREEEKMEERRRRRRRRRPPPPPRRRRRREEK",
    ".KMMMMMMERRPFFFFPPPPRRRRRRRREEEK.KMMEERRRRRRRRPPPRRRRRRREEK",
    "KMMMMMMERRPFFFFFPPPRRRRRRRREEEK...KMMEERRRRRRRRRRRRRPRRREEK",
    "KMMMMMMERRPFFFFPPPRRRRRRRREEEK.....KMMEERRRRRRRRRRPPRRREEK.",
    "KMMMMMMERRPFFFPPPRRRRRRRREEEK.......KKMEERRRRRRRPPRRRREEEK.",
    ".KMMMMERRRRFPPPPRRRRRRRREEEK..........KMEEERRRRRRRRRREEEEK.",
    ".KMMMMERRRRRPPPRRRRRRRREEEEK...........KMMEERRRRRRRREEEEK..",
    ".KMMMMERRRRRRRRRRRRRRREEEEK.............KKMEEERRREEEEEEK...",
    "..KMMMMERRRRRRRRRRRRREEEEK................KKEEEEEEEEEEK....",
    "...KMMMEERRRRRRRRRRREEEEK...................KKKEEEEKKK.....",
    "....KMMEERRRRRRRRRREEEEK.......................KKKK........",
    ".....KMMEERRRRRRRREEEEK....................................",
    "......KKMEEERRREEEEEEK.....................................",
    "........KKEEEEEEEEEEK......................................",
    "..........KKKEEEEKKK.......................................",
    ".............KKKK.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 41, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const spin=pulse(t,5,14,15,22)-.39*pulse(t,18,22,23,28)+.17*pulse(t,24,28,29,35);
    turn(cross,-2,-3,spin*.15*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return close_iso;
},
function(){
const checkmark_iso = (() => {
  // チェックマーク　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Y: "#b6ff88",
    V: "#0b5035", N: "#099247", U: "#1cc654", L: "#6ded6c",
    X: "#43dc52", F: "#e9ffda"
  };
  const tick = { x: -6, y: -4, rows: [
    "................................................KKKKKKK..........",
    "..............................................KKVVVVVVVKK........",
    ".............................................KVVNNNNNNNVVKK......",
    "............................................KVNNNNNNNNNNNVVKK....",
    "...........................................KVNNNNNNUUUUUUUUVVK...",
    "..........................................KVNNNNNUNUXXXXXUUUNVK..",
    ".........................................KVNNNNNUNULLLLLXXUUUNVK.",
    "........................................KVNNNNNUNULLLLLLLXXUUUVK.",
    "........................................KVNNNNUNULYYFFLLLXXXUUNVK",
    ".......................................KVNNNNUNULYYFWFLLLXXXUUNVK",
    "......................................KVNNNNNUULYFWWWFLLLXXXUUNVK",
    ".....................................KVNNNNNUNXYFWWWWFLLLXXXUUNVK",
    "....................................KVNNNNNUNUYFWWWWWLLLXXXXUUNVK",
    "...................................KVNNNNNUNULYFWWWWLLLXXXXUUUNVK",
    "...................................KVNNNNUNULYFFWWWFLLXXXXUUUNNVK",
    "..................................KVNNNNUNULYFFFWFFLLLXXXUUUNNVK.",
    ".................................KVNNNNNUULYYFFFFFLLLXXXXUUNNNVK.",
    "................................KVNNNNNUNXYYYFFFYLLLXXXXUUUNNVK..",
    "...............................KVNNNNNUNXYYYYFFYLLLXXXXLUUNNVK...",
    "......KKKKKKK.................KVNNNNNUNXLYYYYYYLLLXXXXLUUNNVK....",
    "....KKVVVVVVVKK..............KVNNNNNUNULYYYYYYLLLXXXXLUUNNNVK....",
    "...KVVVVVVVVVVVKK............KVNNNNUNULYYYYYYYLLLXXXULUNNNVK.....",
    "..KVVVVVVVVVVVVVVKK.........KVNNNNUNULYYYYYYYLLLXXXULUNNNVK......",
    ".KVVVVVVVUXXXXXUUVVK.......KVNNNNNUUXYYYYYYYLLLXXXULUUNNVK.......",
    ".KVVVVVUNXLLLFLXUUNVK.....KVNNNNNUNXYYYYYYYLLLXXXXLUUNNVK........",
    "KVVVVVUNXYYWWWFFXUUNVK...KVNNNNNUNXLYYYYYYLLLXXXXLUUNNVK.........",
    "KVVVVVUXXYFWWWFFLXUUNVK.KVNNNNNUNXLYYYYYYLLLXXXXLUUNNNVK.........",
    "KVVVVUNXXFFWWWFFLLXUUNVKVVNNNNUNXLYYYYYYYLLLXXXULUNNNVK..........",
    "KVVVVUNXXFFFFFFLLLLXUUNVVVVVNUNULYYYYYYYLLLXXXULUNNNVK...........",
    "KVVVVUNXXFFFFFYYLLLLXUUNVVVVUNULYYYYYYYLLLXXXULUNNNVK............",
    "KVVVVUNXXXLFYYYYYLLLLXUUNVVVUUXYYYYYYYLLLXXXULUUNNVK.............",
    "KVVVVUNUXXXLLYYYYYLLLLXUUNVUNXLYYYYYYLLLXXXUUUUNNVK..............",
    ".KVVVUNUUXXXLLYYYYYLLLLXUUNNXLYYYYYYLLLXXXXUUUNNVK...............",
    ".KVVVUNNUUXXXLLYYYYYLLLLXUUXLYYYYYYYLLXXXXUUUNNNVK...............",
    "..KVVVUNNUUXXXLLYYYYYLLLLXXLYYYYYYYLLLXXXUUUNNNVK................",
    "...KVVUNNNUUXXXLLYYYYLLLLLLLYYYYYYLLLXXXUUUNNNVK.................",
    "....KVVUNNNUUXXXLLYYYLLLLLLLYYYYYLLLXXXUUUNNNVK..................",
    ".....KVVUNNNUUXXXLLLLLLLLLLLLYYYLLLXXXUUUUNNVK...................",
    "......KVVUNNNUUXXXLLLLLLLLLLLLLLLLXXXUUUUNNVK....................",
    ".......KVVUNNNUUXXXLLLLLLLLLLLLLLXXXUUUUNNVK.....................",
    "........KVVUNNNUUXXXLLLLLLLLLLLLLXXXUUUNNNVK.....................",
    ".........KVVUNNNUUXXXLLLLLLLLLLLXXXUUUNNNVK......................",
    "..........KVVUNNNUUXXXLLLLLLLLLXXXUUUNNNVK.......................",
    "...........KVVUNNNUUXXXLLLLLLLXXXUUUUNNVK........................",
    "............KVVUNNNUUXXXLLLLLXXXUUUUNNVK.........................",
    ".............KVVUNNNUUXXXXXXXXXUUUUNNVK..........................",
    "..............KVVUNNNXUXXXXXXXUUUUNNNVK..........................",
    "...............KVVUNNNXUXXXXXUUUUNNNVK...........................",
    "................KVVUNNNXXUUUUUUUNNNVK............................",
    ".................KVVUNNNUXUUUUUNNNVK.............................",
    "..................KVVUNNNNNNNNNNNVK..............................",
    "...................KKVVUNNNNNNNVVK...............................",
    ".....................KKVVVVVVVVKK................................",
    ".......................KKKKKKKK.................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 18, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(tick);
    if(t>=6&&t<=30)each(tick,(x,y,c)=>{
      const d=x+Math.round(y/2)-(t*2-4);
      if(c!=="K"&&d>=0&&d<=2)dot(x,y,d===2?"C":"W");
    });
    return canvas;
  };
})();
return checkmark_iso;
},
function(){
const plus_iso = (() => {
  // プラス　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", A: "#9dbae5", C: "#deefff", W: "#fffefd",
    b: "#1959be", a: "#143478", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
  };
  const plus = { x: -33, y: -31, rows: [
    "............................KKKKKKKK.........................",
    "........................KKKKaaaaaaaaKK.......................",
    ".....................KKKaaaaccccccccaaKK.....................",
    "....................KaaacccccccnncccccaaKK...................",
    "...................KacccccccnnncccccbnbbaaK..................",
    "..................KaccccnnnncccccbnnnnnnbbaK.................",
    "..................KaccnncccccbnnnnWnnddbbbaK.................",
    ".................KacccccccbbbnWWWWdddddbbbaK.................",
    ".................KaccccccbbnnndddddddddbbbaK.................",
    ".................KaccccccbndWWdddddddddbbbaK.................",
    ".................KacccccbbndWddddddddccbbbaK.................",
    ".................KacccccbbnnWdddddcccccbbbaK.................",
    ".................KacccccbnnnddcccccccccbbbaK.................",
    ".................KacccccbnnnddcccccccccbbbaKKKKKKKKKKKK......",
    ".................KacccccbnnnddcccccccccbbbaaaaaaaaaaaaaKK....",
    ".................KacccccbnnnddcccccccccbbbaccccccccdddcaaK...",
    ".................KacccccbnnnddcccccccccbbbcccddddddddddbbaK..",
    ".................KacccccbnnnddcccccccccbbdddddddddddddddnbaK.",
    ".................KacccccbnnnddcccccccccbbdddddddddddddnnbbbaK",
    ".................KacccccbnnnddcccccccccbbdddddddddnnddddbbbaK",
    "................KKacccccbndnddcccccccccbbddddddCCdddddddbbbaK",
    "............KKKKaaacccccbndndddcccccccccnddCCdddddddddddbbbaK",
    ".........KKKaaaaccccccccbndddddcccccccccndddddddddddddddbbbaK",
    ".....KKKKaaaccccccccddccbndddddcccccccccddddddddddddccccbbbaK",
    "....KaaaacccccccdddddddcbndddddcccccccccdddddddddcccccccbbbaK",
    "...KaccccccccddddddddddnnnnddddcccccccccdddddcccccccccccbbbaK",
    "..KacccccdddddddddddddddnnddddddccccccccdcccccccccccccccbbbaK",
    ".KaccccddddddddddddddWWdddddddddccccccccccccccccccccccccbbbaK",
    "KaccccccdddddddddWWWWWddddddddddccccccccccccccccccccccccbbbaK",
    "KacccccccdddWWWWWWdddddddddddddddddcccccccccccccccccccccbbbaK",
    "KaacccccbbndWWWdddddddddddcdddcdddccccccccccccccccccccccbbbaK",
    "KaaaaccbbnddddddddddddccccccccccccccccccccccccccccccccccbbaK.",
    "KaaaaaabbnddddddddccccccccccccccccccccccccccccccccccbbbbbaK..",
    "KaaaaaabnndddddccccccccccccccccccccccccccccccccccbbbbbbbaK...",
    "KaaaaaabnndddccccccccccccccccccccccccccccccccbbbbbbbaaaaK....",
    "KaaaaaabnndddccccccccccccccccccccccccccccbbbbbbbbaaaKKKK.....",
    "KaaaaaabnndddcccccccccccccccccccccccccccbbbbbaaaaKKK.........",
    "KaaaaaabnndddcccccccccccccccccccccccccccbbaaaKKKK............",
    "KaaaaaabnndddcccccccccccccccccccccccccccbbaKK................",
    "KaaaaaabnndddcccccccccccccbdbccccccccccbbbaK.................",
    "KaaaaaabnndddcccccccccbbbbbdbccccccccccbbbaK.................",
    ".KaaaaabnndddcccccbbbbbbbbnddccccccccccbbbaK.................",
    "..KaaaabbndddccbbbbbbbaabnndddcccccccccbbbaK.................",
    "...KaaabbndbbbbbbbaaaaaabnndddcccccccccbbbaK.................",
    "....KaaabbbbbbbaaaaaaaaabnndddcccccccccbbbaK.................",
    ".....KKaaaaaaaaKKKaaaaaabnndddcccccccccbbbaK.................",
    ".......KKKKKKKK..KaaaaaabnndddcccccccccbbbaK.................",
    ".................KaaaaaabnndddcccccccccbbbaK.................",
    ".................KaaaaaabnndddcccccccccbbbaK.................",
    ".................KaaaaaabnndddcccccccAcbbbaK.................",
    ".................KaaaaaabnndddcccccccAcbbbaK.................",
    ".................KaaaaaabnndddcccccccAcbbbaK.................",
    ".................KaaaaaabnndddccccccAccbbaK..................",
    ".................KaaaaaabnndddccccAAcbbbbaK..................",
    "..................KaaaaabnndddccccbbbbbbaK...................",
    "...................KaaaabbndddbbbbbbbaaaK....................",
    "....................KKaabbbbbbbbbbaaaKKK.....................",
    "......................KKaaaaaaaaaaKKK........................",
    "........................KKKKKKKKKK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 41, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const reach=pulse(t,5,12,14,23)-.52*pulse(t,19,23,24,30);
    const h=Math.round(2*reach);
    each(plus,(x,y,c)=>{
      const dy=y< -17?-h:y>17?h:0;
      const extra=y===-17||y===17?Math.max(0,h):0;
      for(let n=0;n<=extra;n++)dot(x,y+dy+(y===-17?-n:n),c);
    });
    return canvas;
  };
})();
return plus_iso;
},
function(){
const minus_iso = (() => {
  // マイナス　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffac1a", Y: "#ffdb51",
    O: "#de5b0f", H: "#9b3715", T: "#f98b11", F: "#fff596"
  };
  const bar = { x: -8, y: -16, rows: [
    ".............................................KKKKKKK..........",
    ".........................................KKKKHHHHHHHKK........",
    ".....................................KKKKHHHHGGGGGGGHHKK......",
    ".................................KKKKHHHHGGGGGYYYYYYYYHHKK....",
    ".............................KKKKHHHHGGGGGYYYYYYYYYYYYYYHHK...",
    ".........................KKKKHHHHGGGGGYYYYYYYYYFFYYFFFFFFFHK..",
    ".....................KKKKHHHHGGGGGYYYYYYYYYFFFFFFFFFFFFFFFFHK.",
    ".................KKKKHHHHGGGGGYYYYYYYYYFFFFFFFFFFFFFFFFFYYYYHK",
    ".............KKKKHHHHGGGGGYYYYYYYYYFFFFFFFFFFFFFFFFFFFYYYYYYHK",
    ".........KKKKHHHHGGGGGYYYYYYYYFFFFFFFFFFFFFFFFFFFFFFFFYYYYYOHK",
    "......KKKHHHHGGGGGYYYYYYYYFFFFYFFFFFFFFFFFFFFFFFFFFFYYYYGGGOHK",
    ".....KHHHGGGGGYYYYYYYYFFFFYFFFFFFFFFFFFFFFFFFFFFYYYYGGGGGGGOHK",
    "....KHGGGGYYYYYYYFFFFFYFFFFFFFFFFFFFFFFFFFFFYYYYGGGGGGGGGGGOHK",
    "...KHGGYYYYYYFFFFYYFFFFFFFFFFFFFFFFFFFFFFYYYGGGGGGGGGGGGGYGOHK",
    "..KHGGYYYYFFFYYFFFFFFFFFFFFWWWFFFFFFFYYYGGGGGGGGGGGGGGGYYGGOHK",
    ".KHGGYYYYYYYFFFFFFFFFFFWWWWFFFFFFFYYGGGGGGGGGGGGGGGGGYYGTTTOHK",
    ".KHGYYYYYYYFFFFFFFFWWWWFWWWFFFYYGGGGGGGGGGGGGGGGGGYYYTTTTTTOHK",
    "KHGGYOYYYYFFFFFWWWWFWWWWFFYYGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTHK.",
    "KHGYOOOYYFFFWWWFWWWWFFFYGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTOHK.",
    "KHHOTOOOYYYYFWWWFFFYGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTOOHK..",
    "KHHOTOOOOYYYYFFYGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTOOOOOHK...",
    "KHHOTOOOOYYYGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTOOOOOOOOHK....",
    "KHHOTOOOOGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTOOOOOOOOOOHHK.....",
    "KHHOTOOOOGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTOOOOOOOOOOHHHHKK......",
    "KHHOTOOOOGGGGGGGGGGGTTTTTTTTTTTTTTTTOOOOOOOOOOHHHHKKKK........",
    "KHHOTOOOOGGGGGGGTTTTTTTTTTTTTTTTOOOOOOOOOOHHHHKKKK............",
    "KHHOTOOOOGGGTTTTTTTTTTTTTTTTOOOOOOOOOOHHHHKKKK................",
    ".KHHOTOOOTTTTTTTTTTTTTTTOOOOOOOOOOHHHHKKKK....................",
    "..KHOTOOOTTTTTTTTTTTOOOOOOOOOOHHHHKKKK........................",
    "...KHOTOOTTTTTTTOOOOOOOOOOHHHHKKKK............................",
    "....KHOOOOTTOOOOOOOOOOHHHHKKKK................................",
    ".....KHHOOOOOOOOOOHHHHKKKK....................................",
    "......KKHHOOOOHHHHKKKK........................................",
    "........KKHHHHKKKK............................................",
    "..........KKKK................................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 39, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const contract=pulse(t,4,10,11,18)-.33*pulse(t,14,19,20,25);
    stretch(bar,23,2,1-contract*.13,1+.06*contract);
    return canvas;
  };
})();
return minus_iso;
},
function(){
const warning_iso = (() => {
  // 警告　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    G: "#ffce22", Y: "#ffec56", O: "#c96c0d", H: "#9c4a12",
    T: "#efa312", F: "#ffffb9"
  };
  const warn = { x: -7, y: -10, rows: [
    "...........................KKK................................",
    ".........................KKTTTKK..............................",
    "........................KTTTTTTTKK............................",
    ".......................KTTTTTTTTTTKK..........................",
    "......................KTTTTTTTTTTHHHKK........................",
    ".....................KTTTTTTTTTHHTTTHHK.......................",
    ".....................KTTTTTTTTHTTGGGTTHK......................",
    "....................KOTTTTTTTHTTGFFGGGTHK.....................",
    "....................KOOOTTTTHHTGGYYYGGGTK.....................",
    "...................KOOOOOHTTHTGFFYYYYYGGHK....................",
    "...................KOOOOOHHHTGFYYYYYYYYGTHK...................",
    "..................KOOOOOHHHHTGFYYYYYYGYGGTK...................",
    "..................KOOOOOHHHHGFYYYYYYYYGYGGHK..................",
    ".................KOOOOOHHHHTGFYYYYYYYYGYGGTHK.................",
    ".................KOOOOOTHHHTFYYYYYYYYYYGYGGTK.................",
    ".................KOOOOTHHHTGFYYYYYYYYYYGYYGTHK................",
    "................KOOOOOTHHHTGYYYYYYYYYYYYGYYGTHK...............",
    "...............KOOOOOTHHHTGFFYYYYYYYYYYYGGYGGTHK..............",
    "...............KOOOOOTHHTGFFYYYYYYYYYYYYYYGYGGHK..............",
    "..............KOOOOOTHHHTFFFYYYYYYYYYYYYYYGYGGTHK.............",
    "..............KOOOOOTHHHGFFFYYYYYYYYYYYYYYYGYGGTK.............",
    ".............KOOOOOTHHHTFFFYYYYYYYYYYYYYYYYGYYGTHK............",
    ".............KOOOOOTHHHTFFFYYYYYYYYYYYYYYYYYGGGGTHK...........",
    ".............KOOOOTHHHTGFFYYYYYYYYYYYYYYYYYYYGYGTTHK..........",
    "............KOOOOOTHHHTFFFYYYYYYYYYYYYYYYYGGYYGYGGHK..........",
    "............KOOOOTHHHTGFFYYYYYYYYYYYYYYYYGGGGYGYGGTHK.........",
    "...........KOOOOTHHHTGWFYYYYYYYYYYYYYYYGGGGGGGYGYGGHK.........",
    "...........KOOOOTHHHTWFFYYYYYYYYYYYYYGGGGGGGGGGGYYGTHK........",
    "..........KOOOOTHHHHGWFFYYYYYYYYYYYYGGGGGGGGGGGYGGGGTHK.......",
    ".........KOOOOOTHHHTWFFYYYYYYYYYYYGGGGGGGGGGGGGGYGYGTTHK......",
    ".........KOOOOTHHHHTWFFYYYYYYYYYYGGGGGGGGGGGGGGGGYGYGTHK......",
    ".........KOOOOTHHHTGFFYYYYYYYYYGGGGGGGGGGGGGGGGGGGGYGGTHK.....",
    "........KOOOOTHHHHTWFYYYYYYYGGGGGGGGGGGGGGGGGGGGGGYGYGGHK.....",
    "........KOOOOTHHHTFWFYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGYGYGTHK....",
    ".......KOOOOTHHHHTWFYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHK...",
    ".......KOOOOTHHHTFWFYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGYGYGTHHK..",
    "......KOOOOTHHHHGWFFYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHK..",
    "......KOOOOTHHHTFFFYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGTTHK.",
    ".....KOOOOTHHHHTFFFYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTHK.",
    ".....KOOOTOHHHTGFFYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGGTHK",
    "....KOOOOTHHHHTFFYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGGTHK",
    "....KOOOTOHHHTGFYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGTTHK",
    "...KOOOOTHHHHTFYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGGTTHK",
    "...KOOOTOHHHTGFYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTHK",
    "..KOOOOTHHHHGFYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGGGGTTHK.",
    "..KOOOTOHHHTGFYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYGGGTTTHHK.",
    ".KOOOOTHHHHTFYYYYGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYGGGGTTTTTHK..",
    ".KOOOTOHHHTGFYYYGGGGGGGGGGGGGGGGGGGGGYYYYYYYYGGGGTTTTTTTTHK...",
    ".KOOOTHHHHTGYYYYGGGGGGGGGGGGGGGGGYYYYYYYYGGGGTTTTTTTTHHHHK....",
    "KOOOTOHHHTGFYYYGGGGGGGGGGGGGYYYYYYYYYGGGGTTTTTTTTHHHHKKKK.....",
    "KOOOOOHHHTGYYYGGGGGGGGGGYYYYYYYYYGGGGTTTTTTTTHHHHKKKK.........",
    "KOOOOHHHTGGGYGGGGGGGYYYYYYYYGGGGGTTTTTTTTHHHHKKKK.............",
    "KOOOOHHHTGGGGYGGYYYYYYYYGGGGTTTTTTTTTHHHHKKKK.................",
    "KOOOOHHHTGGGGYYYYYYYGGGGTTTTTTTTTHHHHKKKK.....................",
    ".KOHOHHHTGGGGGGGGGGGTTTTTTTTHHHHHKKKK.........................",
    "..KOHHHHTTGGGGGGTTTTTTTTHHHHKKKKK.............................",
    "...KOHHHHTTTTTTTTTTTHHHHKKKK..................................",
    "....KKOHHHTTTTTTHHHHKKKK......................................",
    "......KKHHHHHHHHKKKK..........................................",
    "........KKHHKKKK..............................................",
    "..........KK.................................................."
  ] };
  const alert = { x: 21, y: 7, rows: [
    "....DDDDDD.",
    "..DDDKKKKKD",
    ".DDDKKKKKKD",
    "DDKKKKKKKKD",
    "DDKBBKKKKKD",
    "DDKBBKKKKKD",
    "DDKBBKKKKKD",
    "DDDBBKKKKKD",
    "DDDBBKKKKDD",
    "DDDBBKKKKD.",
    ".DDBBKKKKD.",
    ".DDKKKKKKD.",
    ".DDKKKKKKD.",
    ".DDKKKKKKD.",
    ".DDKKKKKKD.",
    ".DDDKKKKKD.",
    ".DDDKKKKD..",
    ".DDDKKKDD..",
    "..DDKDDD...",
    "..DDD......",
    "...........",
    "....DKKKKK.",
    "...DKBKKKK.",
    ".DDKBBKKKK.",
    "DDDKBKKKKK.",
    "DDDKKKKKKK.",
    "DDDKKKKKKD.",
    "DDDKKKKKK..",
    "DDDDKDDDD..",
    ".DDDDDD....",
    "...DD......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 18, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const jump=pulse(t,6,11,12,17)+.5*pulse(t,16,20,21,26);
    paint(warn);
    if(jump>.24){
      for(let x=7;x<=46;x++)dot(x,46+Math.floor(-.24*x),jump>.7?"F":"Y");
      stroke(32,3,48,27,2,jump>.7?"Y":"G");
    }
    paint(alert,0,-Math.round(jump*4));
    return canvas;
  };
})();
return warning_iso;
},
function(){
const help_iso = (() => {
  // ヘルプ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", A: "#9dbae5", W: "#fffefd", b: "#1959be",
    a: "#143478", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const badge = { x: -35, y: -33, rows: [
    ".........................KKKKKKKKKKKKKK.........................",
    "......................KKKaaaaaaaaaaaaaaKK.......................",
    "....................KKaaaddddddddddddddaaKK.....................",
    "..................KKaadddddddddddddddddddaaKK...................",
    "................KKaadddddddddnnnnnnnnnnnnnnaaKK.................",
    "...............KaaddddddddnnnnnnbbbbdddddbbbbaaKK...............",
    ".............KKaddddddddnnnnnbbddddddddddddddbbaaKK.............",
    "............KaadddddddnnnnnbddddddddddddddddddddbaaK............",
    "...........KadddddddnnnnnbddddddddddddddddddddddddbaKK..........",
    "..........KadddddddnnnnbddddnnnddddddddddddddddddddbaaK.........",
    ".........KacccdddnnnnnbdddnnnnnddddddddddddddddddddddbaK........",
    "........KaccccccnnnnbbdddnnnnnndddddddddddddddddddddddbaK.......",
    "........KaccccccccnbddddnnnnnnnddddddddddddddddddddddddbaK......",
    ".......KacccccccccbdddWnnnnnnnndddddddddddddddddddddddddaK......",
    "......KacccccccccbddWWWnnnnnnnddddddddddddddddddddddddddbaK.....",
    ".....KaccccccccccddWWWWnnnnnnndddddddddddddddddddddddddddbaK....",
    ".....KacccccccccbdWWWWWnnnnnndddddddddddddddddddddddddddddbaK...",
    "....KacccccccccbdWWWWWnnnnnnddddddddddddddddddddddddddddddbaK...",
    "....KaccccccccbdWWWWWnnnnnnddddddddddddddddddddddddddddddddbaK..",
    "...KabbbccccccddWWWWnnnnnnddddddddddddddddddddddddddddddcddbaK..",
    "...KabbbbbcccbddWWWnnnnnnddddddddddddddddddddddddddddddccdddaK..",
    "..KabbbbbbbbcdddWdnnnnnnddddddddddddddddddddddddddddddccccddbaK.",
    "..KabbbbbbbbbdddddnnnnnddddddddddddddddddddddddddddddcccccddbaK.",
    ".KabbbbbbbbbddddddnnnddddddddddddddddddddddddddddddcccccccdddaK.",
    ".KabbbbbbbbbddddddddddddddddddddddddddddddddddddddcccccccccddbaK",
    ".KabbbbbbbbbddndddddddddddddddddddddddddddddddddcccccccccccddbaK",
    ".KabbbbbbbbdddndddddddddddddddddddddddddddddddcccccccccccccddbaK",
    "KabbbbbbbbbddnddddddddddddddddddddddddddddddcccccccccccccccddbaK",
    "KabbbbbbbbbddnddddddddddddddddddddddddddddcccccccccccccccccddbaK",
    "KabbbbbbbbdddndddddddddddddddddddddddddccccccccccccccccccccddbaK",
    "KabbbbbbbbdddnddddddddddddddddddddddcccccccccccccccccccccccddbaK",
    "KabbbbbbbbddccdddddddddddddddddccccccccccccccccccccccccccccddbaK",
    "KabbbbbbbbddcccccccdddddcccccccccccccccccccccccccccccccccccddbaK",
    "KaaabbbbbabbcccccccccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KaaaaabbbabbcccccccccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KaaaaaaababbcccccccccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KaaaaaaaaabbcccccccccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KaaaaaaaaabbcccccccccccccccccccccccccccccccccccccccccccccccbbaK.",
    "KaaaaaaaaabbccccccccccccccccccccccccccccccccccccccccccccccbbaaK.",
    "KaaaaaaaaabbccccccccccccccccccccccccccccccccccccccccccccccbbaaK.",
    ".KaaaaaaaabbccccccccccccccccccccccccccccccccccccccccccccccbbaaK.",
    ".KaaaaaaaabbcccccccccccccccccccccccccccccccccccccccccccccbbaaK..",
    ".KaaaaaaaabbcccccccccccccccccccccccccccccccccccccccccccdcbbaaK..",
    "..KaaaaaaabbbcccccccccccccccccccccccccccccccccccccccccdcbbbaK...",
    "..KaaaaaaaabbcccccccccccccccccccccccccccccccccccccccccncbbaaK...",
    "..KaaaaaaaabbccccccccccccccccccccccccccccccccccccccccncbbbaK....",
    "...KaaaaaaabbbcccccccccccccccccccccccccccccccccccccccncbbaaK....",
    "...KaaaaaaaabbccccccccccccccccccccccccccccccccccccccncbbbaK.....",
    "....KaaaaaaabbbccccccccccccccccccccccccccccccccccccncbbbaaK.....",
    ".....KaaaaaaabbcccccccccccccccccccccccccccccccccccdccbbaaK......",
    "......KaaaaaabbbcccccccccccccccccccccccccccccccccdccbbaaK.......",
    "......KaaaaaaabbbccccccccccccccccccccccccccccccccdcbbbaK........",
    ".......KaaaaaaabbbccccccccccccccccccccccccccccccdcbbbaaK........",
    "........KaaaaaabbbbccccccccccccccccccccccccccccdcbbbaaK.........",
    ".........KaaaaaabbbbccccccccccccccccccccccccccdbbbbaaK..........",
    "..........KKaaaaabbbbcccccccccccccccccccccccccbbbaaaK...........",
    "............KaaaaabbbbbcccccccccccccccccccccbbbbaaaK............",
    ".............KKaaaaabbbbccccccccccccccccccbbbbbaaKK.............",
    "...............KKaaaabbbbbbccccccccccccbbbbbbaaaK...............",
    ".................KKaaaabbbbbbbbbbbbbbbbbbbbaaaKK................",
    "...................KKaaaaabbbbbbbbbbbbbbaaaaKK..................",
    ".....................KKaaaaaaabbbbbaaaaaaaKK....................",
    ".......................KKaaaaaaaaaaaaaaKKK......................",
    ".........................KKKKKKKKKKKKKK........................."
  ] };
  const curve = { x: -15, y: -21, rows: [
    "...........bbbbbbbbbbbb.........",
    ".........bbaAWWWWWWWWAabb.......",
    ".......bbaWWWWWWWWWWWWWWabb.....",
    ".....bbaWWWWWWWWWWWWWWWWWAabb...",
    "....bbAWWWWWWWWWWWWWWWWWWWWAbb..",
    "...bbWWWWWWWWWWWWWWWWWWWWWWWAb..",
    "..bbWWWWWWWWWWWWWWWWWWWWWWWWWab.",
    ".bbWWWWWWWWWWWWWWWWWWWWWWWWWWAb.",
    ".bAWWWWWWWWWWWWWWWWWWWWWWWWWWWab",
    "baWWWWWWWWWWWWAAAAAAWWWWWWWWWWAb",
    "bAWWWWWWWWWWAAabbbbaAWWWWWWWWWAb",
    "bAWWWWWWWWWAabb....bbaWWWWWWWWAb",
    "bAWWWWWWWWAbb........bWWWWWWWWAb",
    "bAWWWWWWWAbb........baWWWWWWWWAb",
    "bAWWWWWWWAb........bbWWWWWWWWWAb",
    "baAWWWWWAab.......bWWWWWWWWWWWAb",
    "baAAAAAAAab.....bbWWWWWWWWWWWAab",
    ".baaAAAaab.....bbWWWWWWWWWWWWAb.",
    ".bbaaaaabb....bWWWWWWWWWWWWWAab.",
    "...bbbbb.....bWWWWWWWWWWWWWAAb..",
    "............bWWWWWWWWWWWWWAAbb..",
    "............WWWWWWWWWWWWWAAbb...",
    "...........bWWWWWWWWWWWAAAbb....",
    "...........bWWWWWWWWWWAAAbb.....",
    "...........WWWWWWWWWWAAabb......",
    "..........bWWWWWWWWAAAbb........",
    "..........bWWWWWWWWAAbb.........",
    "..........bWWWWWWWWAab..........",
    "..........bWWWWWWWAAab..........",
    "..........bWWWWWWWAab...........",
    "..........baWWWWWAAab...........",
    "...........baaAAAaab............",
    "...........bbaaaaabb............",
    ".............bbbbb.............."
  ] };
  const point = { x: -5, y: 13, rows: [
    "....WWW....",
    "..WWWWWWA..",
    ".WWWWWWWWA.",
    ".WWWWWWWWW.",
    "WWWWWWWWWWa",
    "WWWWWWWWWWa",
    "AWWWWWWWWAa",
    ".AWWWWWWAa.",
    ".AAAAAAAaa.",
    "..AAAAaaa..",
    "....aaa...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 41, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean=pulse(t,8,17,21,35);
    const bounce=pulse(t,25,30,31,37)-.42*pulse(t,34,38,39,43);
    paint(badge);
    turn(curve,0,7,.11*lean*180/Math.PI,0,-2);
    paint(point,0,-Math.round(2*bounce));
    return canvas;
  };
})();
return help_iso;
},
function(){
const loading_iso = (() => {
  // 読み込み中　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#c3f5ff", D: "#2e67b2", B: "#264986", A: "#ffffff",
    C: "#2c559b", E: "#3280d5", G: "#4ea7ff", H: "#67beff",
    b: "#172d5f", a: "#edfdff", c: "#193b73", e: "#184f9d",
    i: "#2b9aff", h: "#2987e4", g: "#2171cf", L: "#ecffff",
    l: "#a4edff", Z: "#18182d", d: "#184383", F: "#3991e7",
    I: "#87daff", J: "#a1eaff", j: "#4cb6ff", k: "#77d8ff",
    f: "#1d60b7"
  };
  const rays = { x: -32, y: -30, rows: [
    "..............................ZZZ...............................",
    ".............................ZAAAZ..............................",
    "............................ZAAAAAZ.........ZZ..................",
    "............................ZAAAAaaZ.......ZBBZ.................",
    "............................ZAAAaaaZ......ZBBBBZ................",
    "................ZZZ.........ZAAAaaaZ......ZBBBBbZ...............",
    "...............ZLLLZ........ZAAAaaaZ.....ZBBBBbbbZ..............",
    "..............ZLLLLLZ.......ZAAAaaaZ.....ZBBBbbbbZ..............",
    "..............ZLLLLllZ......ZAAAaaaZ....ZBBBBbbbZ...............",
    "..............ZLLLllllZ.....ZAAAaaaZ...ZBBBBbbbbZ...............",
    "...............ZLlllllZ.....ZAAAaaaZ...ZBBBBbbbZ................",
    "................ZllllllZ....ZAAAaaaZ..ZBBBBbbbZ.......ZZZ.......",
    "................ZlllllllZ...ZaAaaaaZ..ZBBBbbbbZ.....ZZCCCZ......",
    ".................ZllllllZ....ZaaaaaZ..ZBBBbbbZ....ZZCCCCCCZ.....",
    "..................ZllllllZ....ZZaZZ....ZBbbbbZ...ZCCCCCCCccZ....",
    "..................ZllllllZ......Z.......ZbbbZ..ZZCCCCCCccccZ....",
    "......ZZZZ.........ZlllllZ...............ZZZ..ZCCCCCCCcccccZ....",
    ".....ZKKKKZZ........ZlllZ....................ZCCCCCCcccccZZ.....",
    "....ZKKKKKKKZZZ......ZZZ.....................ZCCCCccccccZ.......",
    "....ZKKKkkkKKKKZ.............................ZCCCcccccZZ........",
    ".....ZKkkkkkkKKKZ.............................ZCcccccZ..........",
    "......ZkkkkkkkkKkZ.............................ZcccZZ...........",
    ".......ZkkkkkkkkkkZ.............................ZZZ.............",
    "........ZZkkkkkkkkZ......................................ZZZ....",
    "..........ZZZkkkkZ................................ZZZZZZZDDDZ...",
    ".............ZZZZ................................ZDDDDDDDDDDDZ..",
    "................................................ZDDDDDDDDDDDDdZ.",
    "................................................ZDDDDDDDdddddddZ",
    ".......ZZZZZZ...................................ZDDDdddddddddddZ",
    "..ZZZZZJJJJJJZ...................................ZDdddddddddddZ.",
    ".ZJJJJJJJJJJJJZ...................................ZddddddZZZZZ..",
    "ZJJJJJJJJJJJJjjZ...................................ZZZZZZ.......",
    "ZJJJJJjjjjjjjjjZ................................................",
    ".ZJJjjjjjjjjjjjZ................................................",
    "..ZjjjjjjjjjjjZ................................ZZZZ.............",
    "...ZjjjZZZZZZZ................................ZEEEEZZZ..........",
    "....ZZZ......................................ZEEEEEEEEZZ........",
    ".............ZZZ.............................ZEEEeeeEEEEZ.......",
    "...........ZZIIIZ.............................ZEeeeeeeEEEZ......",
    "..........ZIIIIIIZ.............................ZeeeeeeeeEeZ.....",
    "........ZZIIIIIIiiZ.............................ZeeeeeeeeeeZ....",
    ".......ZIIIIIIiiiiZ.....................ZZZ......ZZZeeeeeeeZ....",
    ".....ZZIIIIIIiiiiiZ....................ZFFFZ........ZZeeeeZ.....",
    "....ZIIIIIIiiiiiiZ..ZZZ...............ZFFFFFZ.........ZZZZ......",
    "....ZIIIIIiiiiiZZ..ZHHHZ.......Z......ZFFFFffZ..................",
    "....ZIIIiiiiiiZ...ZHHHHHZ....ZZGZZ....ZFFFfffZ..................",
    ".....ZIiiiiiZZ....ZHHHHhhZ..ZGGGGgZ....ZFfffffZ.................",
    "......ZiiiZZ.....ZHHHHhhhZ..ZGGGGggZ...ZFffffffZ................",
    ".......ZZZ.......ZHHHhhhhZ..ZGGGgggZ....ZFfffffZ................",
    "................ZHHHHhhhZ...ZGGGgggZ.....ZffffffZ...............",
    "...............ZHHHHhhhhZ...ZGGGgggZ.....ZFffffffZ..............",
    "...............ZHHHHhhhZ....ZGGGgggZ......ZFfffffZ..............",
    "..............ZHHHHhhhZ.....ZGGGgggZ.......ZfffffZ..............",
    "..............ZHHHhhhhZ.....ZGGGgggZ........ZfffZ...............",
    "...............ZHHhhhZ......ZGGGgggZ.........ZZZ................",
    "................ZhhhhZ......ZGGGgggZ............................",
    ".................ZhhZ.......ZGGGgggZ............................",
    "..................ZZ.........ZGggggZ............................",
    "..............................ZgggZ.............................",
    "...............................ZZZ.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const step=Math.floor(t/2);
    const tones="abcdefghijkl";
    each(rays,(x,y,c)=>{
      if(c==="Z"){dot(x,y,"Z");return;}
      const tone=tones.indexOf(c.toLowerCase());
      const next=tones[(tone-step+12)%12];
      dot(x,y,c===c.toLowerCase()?next:next.toUpperCase());
    });
    return canvas;
  };
})();
return loading_iso;
}
]);
