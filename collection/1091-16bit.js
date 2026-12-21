window.pixelBatch("1091-16bit",[
function(){
const like_16bit = (() => {
  // いいね　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#183783", b: "#1957b7",
    c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const hand = { x: 6, y: -2, rows: [
    "....................KKKKK.......................",
    "..................KKKKKKKKK.....................",
    ".................KKKKDDDKKKKK...................",
    ".................KKDDDBBDDKKKK..................",
    ".................KKDBACCBBDDKKK.................",
    ".................KKDBACCCCABDKK.................",
    ".................KKDBACCCCAADKKK................",
    ".................KKDBACWCCCABDKK................",
    ".................KKDBACWWWCAADKKK...............",
    "................KKKDBAWWWWCCABDKK...............",
    "................KKDBACWWWWCCABDKK...............",
    "...............KKKDBAWWWWWCCABDKK...............",
    "...............KKDBACWWWWWCCABDKK...............",
    "..............KKKDBAWWWWWWCABDKKK...............",
    ".............KKKDBACWWWWWWCABDKK................",
    "............KKKDBACWWWWWWCCABDKK................",
    "...........KKKDBACWWWWWWWCABBDKK................",
    "...........KKDDBACWWWWWWCCABDKKK................",
    "..........KKKDBACWWWWWWWCABBDKKKKKKKKKKKKK......",
    ".........KKKDBACWWWWWWWCCABDKKKKKKKKKKKKKKKK....",
    ".....KKKKKKDBACWWWWWWWWCABBDDDDDDDDDDDDDDKKKKK..",
    ".KKKKKKKKKDDBACWWWWWWWCAABBBBBBBBBBBBBBBBDDKKKK.",
    "KKKKKKDDDDDBACWWWWWWWWCCCAAAAAAAAAAAAAAAABDDDKKK",
    "KKDDDDDDBACCWWWWWWWWWCCCCCCCCCCWWWWWWWWWWAABDDKK",
    "KKDDBACCCCWWWWWWWWWWWWCCWWWWWWWWWWWWWWWWWCAABDKK",
    "KKDDBACCWWWWWWWWWWWWWCCCWWWWWWWWWWWWWWWWWWCABDKK",
    "KKDDBACCWWWWWWWWWWWWCCCWWWWWWWWWWWWWWWWWWWCABDKK",
    "KKDDBACCWWWWWWWWWWWWCCWWWWWWWWWWWWWWWWWWWCCABDKK",
    "KKDDBACCWWWWWWWWWWWCCCWWWWWWWWWWWWWWWWWCCCCABDKK",
    "KKDDBACCWWWWWWWWWWWCCWWWWWWWWWWWWWWWWCCCCCABDKKK",
    "KKDDBACCWWWWWWWWWWWWWWWWWWWWWWWWWBBBBBBBBBBDKKK.",
    "KKDDBACCWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAABBBKKK..",
    "KKDDBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABDKK..",
    "KKDDBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAADKKK.",
    "KKDDBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAABDKK.",
    "KKDDBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABDKK.",
    "KKDDBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAABBDKK.",
    "KKKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABDKKK.",
    ".KKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWBBBBBBBBBBBDKK..",
    ".KKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAABBBDKKK..",
    ".KKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAADKKKK...",
    ".KKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAABDKK....",
    ".KKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAADKKK...",
    ".KKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAABDKK...",
    ".KKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAABDDKK...",
    ".KKDBCCCCCCWWWWWWWWWWWWWWWWWWWWBBBBBBBBABDKKK...",
    ".KKDBCCCCCCCCWWWWWWWWWWWWWWWWCCAAAAAABBBDDKK....",
    ".KKDBCCCCCCCCCCWWWWWWWWWWWWWCCCCCCAAABDDDKKK....",
    ".KKDBAAAAACCCCCCCCCCCWWWWWWCCCCCCAABBDDKKKK.....",
    ".KKDBAAAAAAACCCCCCCCCCCCCCCCCCCCCAABBDKKKK......",
    ".KKDBBBBBBAAAAAAAAAAAACCCCCCCCCCAAABDDKK........",
    ".KKDDDDDDBBAAAAAAAAAAAAAAAAAAAAAAABBDKKK........",
    ".KKKKKKKKDDBBAAAAAAAAAAAAAAAAAAABBBDDKK.........",
    "..KKKKKKKKKDDBBBBBBBBBBBBBBBBBBBBDDDKKK.........",
    "........KKKKKDDDDDDDDDDDDDDDDDDDDDKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const cuff = { x: -1, y: 19, rows: [
    "....KKKKKKKKKK....",
    "...KbbbbbbbbbbK...",
    "..KcccccccccccbK..",
    ".KbdnnndccccccbbK.",
    "KacdWWWdcccccccbaK",
    "KacdWWWdcccccccbaK",
    "KacdWWWdcccccccbaK",
    "KacdWWWdcccccccbaK",
    "KacdnnndcccccccbaK",
    "KacdnnndcccccccbaK",
    "KacdnnndcccccccbaK",
    "KacdnnndcccccccbaK",
    "KacdnnndcccccccbaK",
    "KacdnnndcccccccbaK",
    "KacdddddcccccccbaK",
    "KacdddddcccccccbaK",
    "KacdddddcccccccbaK",
    "KacdddddcccccccbaK",
    "KacdddddcccccccbaK",
    "KacdddddAAAccccbaK",
    "KacddddCWWAAcccbaK",
    "KacdddBCWWAABccbaK",
    "KacdddBCCCAABccbaK",
    "KacdddBBAAABBccbaK",
    "KacddddBBBBBcccbaK",
    "KacdddddBBBccccbaK",
    "KacdddddcccccccbaK",
    "KacbbbbbbbbbbbbbaK",
    "KacbbbbbbbbbbbbbaK",
    "KabbbbbbbbbbbbbbaK",
    ".KabcccccccccbbaK.",
    "..KabbbbbbbbbbaK..",
    "...KaaaaaaaaaaK...",
    "....KKKKKKKKKK...."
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
    const t = frame % 48;
    const lift = pulse(t, 5, 12, 14, 22);
    const settle = pulse(t, 22, 25, 26, 32);
    const y = -Math.round(3 * lift - settle);
    paint(hand, 0, y);
    paint(cuff, 0, Math.round(y * .72));
    return canvas;
  };
})();
return like_16bit;
},
function(){
const bookmarkribbon_16bit = (() => {
  // しおり　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", j: "#690f30", I: "#ffada0"
  };

  const ribbon = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK...",
    "..KKKjERPPPPPPPPPPPPPPPPPPPPPPPPPRMjKKK..",
    ".KKKjERPPPPPPPPPPPPPPPPPPPPPPPPPPPRMjKKK.",
    "KKKjMRPPPWWWWWWWWWPPPPPPPPPPPPPPPPREMjKKK",
    "KKjMRRPIWWWWWWWWWWPPPPPPPPPPPPPPPPPREMjKK",
    "KKjMRPPWWWIIIIIIPPPPPPPPPPPPPPPPPEEREMjKK",
    "KKjMPPWWWPPPRRRRRRRRRRRRRRRPPPPEEEEREMjKK",
    "KKjMPPWWPPPRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPPPRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPPRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPWWPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPWWPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPWWPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPWWPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPIIPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPIIPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPIIPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPIIPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPIIPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPIIPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEREMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRRRRPPPPRRRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRRRPPPPPPRRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRRPPPRRPPPRRRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRRPPPRERRPPPPRREEEEEEEEMjKK",
    "KKjMPPPPPRRRRRRPPPREEERRPPPPREEEEEEEEMjKK",
    "KKjMPPPPPRRRRPPPPREEMEERRRPPPEEEEEEEEMjKK",
    "KKjMPPPPRRRRPPPPREEMMMEERRRPPEEEEEEEEMjKK",
    "KKjMPPPRRRRPPPREEMMMjMMEERRRREEEEEEEEMjKK",
    "KKjMPPRRRRPPPREEMMMjjjMMEERRREEEEEEEEMjKK",
    "KKjMPRRRRPPPREEMMjjjKjjjMMERREEEEEEEEMjKK",
    "KKjMRRRRRPPREEMMjjjKKKjjjMMEEEEEEEEEEMjKK",
    "KKjMRRRRRRREEMMjjjKKKKKjjjMMEEEEEEEEEMjKK",
    "KKjMRRRRRREMMMjjjKKK.KKKjjjMMEEEEEEEEMjKK",
    "KKjMRRRRREMMMjjKKKK...KKKKjjMMEEEEEEEMjKK",
    "KKjMRRREEMMjjjKKKK.....KKKKjjjMEEEEEEMjKK",
    "KKjMRREEMMjjjKKK.........KKKjjjMEEEEEMjKK",
    "KKjMREMMMjjjKKK...........KKKjjjMMEEEMjKK",
    "KKjMEMMMjjjKKK.............KKKjjjMMEEMjKK",
    "KKjMMMMjjjKKK...............KKKjjjMMEMjKK",
    "KKjMMjjjjKKK.................KKKjjjjMMjKK",
    "KKjMjjjKKKK...................KKKKjjjMjKK",
    "KKjjjjKKKK.....................KKKKjjjjKK",
    "KKKjjKKK.........................KKKjjKKK",
    ".KKKKKK...........................KKKKKK.",
    "..KKKK.............................KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const phase = t * Math.PI / 27;
    ribbon.rows.forEach((row, i) => {
      const y = ribbon.y + i;
      const sway = Math.round(Math.max(0, y - 24) * .11 * Math.sin(phase - y / 18));
      for (let j = 0; j < row.length; j++) {
        const x = ribbon.x + j, c = row[j];
        const d = y + Math.floor(x / 4) - (t - 5) * 2;
        const lit = d >= 0 && d <= 3 && (c === "R" || c === "P");
        dot(x + sway, y, lit ? (d === 0 ? "I" : "P") : c);
      }
    });
    return canvas;
  };
})();
return bookmarkribbon_16bit;
},
function(){
const save_16bit = (() => {
  // 保存　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#28263f", B: "#4c4c6d", S: "#7c85ab",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const diskBody = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...KKKaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDaaKKK..........",
    "..KKKacdnnnnaDBBDDDDDDDDDDDDDDDDDDDDDDBDabaKKK.........",
    ".KKKacdnWWWWaDBBDDDDDDDDDDDDDDDDDDDDDDBDacbaKKK........",
    "KKKacdnWWWnnaDBBDDDDDDDDDDDDDDDDDDDDDDBDadcbaKKK.......",
    "KKacdnWWWnddaDBBDDDDDDDDDDDDDDDDDDDDDDBDaddcbaKKK......",
    "KKacdWWWncccaDBBDDDDDDDDDDDDDDDDDDDDDDBDadddcbaKKK.....",
    "KKacdWWnncccaDBBDDDDDDDDDDDDDDDDDDDDDDBDaddddcbaKKK....",
    "KKacddnndcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDacddddcbaKKK...",
    "KKacddnndcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDacccdddcbaKKK..",
    "KKacddnddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDaccccdddcbaKKK.",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDaccccccddcbaKKK",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDaccccccccccbaKK",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDaccccccccccbaKK",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDaccccccccccbaKK",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDacccccccbbcbaKK",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDacccccccbbcbaKK",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDacccccccbbcbaKK",
    "KKacdddddcccaDBBDDDDDDDDDDDDDDDDDDDDDDBDacccccccbbcbaKK",
    "KKacdddddcccaDDDDDDDDDDDDDDDDDDDDDDDDDDDacccccccbbcbaKK",
    "KKacdddddcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccccbbcbaKK",
    "KKacdddddcccccccccccccccccccccccccccccccccccccccbbcbaKK",
    "KKacdddddcccccccccccccccccccccccccccccccccccccccbbcbaKK",
    "KKacddddccccccccccccccccccccccccccccccccccccccccbbcbaKK",
    "KKacddddccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccbbcbaKK",
    "KKacddddcccaSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSaccccbbcbaKK",
    "KKacddddccaSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSacccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacddddcaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacdddccaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacdddccaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaccbbcbaKK",
    "KKacbbbbbaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaaaaabaKK",
    "KKacbKKKbaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaKKKabaKK",
    "KKacbKKKbaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaKKKabaKK",
    "KKacbKKKbaSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASaaKKKabaKK",
    "KKabbdddbaSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASaacccabaKK",
    "KKabbbbbbaSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASaaaaaabaKK",
    "KKaabbccccaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAacccbbbaaKK",
    "KKKaabbbbbbaSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSabbbbbbaaKKK",
    ".KKKaabbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const shutter = { x: 10, y: -1, rows: [
    "..KKKKKKKKKKKKKKKKKKKKK..",
    ".KAAAAAAAAAAAAAAAAAAAASK.",
    ".KAWAAAAAAAAAAAAAAAAAASK.",
    "KBAWWWWWWWWWWWCCCCCCCASBK",
    "KBAWWWWWWWWWCCSSSSSSSASBK",
    "KBAWWWWWWWWCCCSKKKKDSASBK",
    "KBAWWWWWWWCCCCSKKKKDSASBK",
    "KBAWWWWWWCCCCCSKKKKDSASBK",
    "KBAWWWWWCCCCCCSKKKKDSASBK",
    "KBAWWWWCCCCCCCSKKKKDSASBK",
    "KBAWWWCCCCCCCCSKKKKDSASBK",
    "KBAWWCCCCCCCCCSKKKKDSASBK",
    "KBAWCCWWCCCCCCSKKKKDSASBK",
    "KBACCWWWCCCCCCSKKKKDSASBK",
    "KBACWWWCCCCCCCSKKKKDSASBK",
    "KBACWWCCCCCCCCSDDDDDSASBK",
    "KBAAAAAAAAAAAASSSSSSSASBK",
    "KBAAAAAAAAAAAAAAAAAAAASBK",
    ".KSSSSSSSSSSSSSSSSSSSSSK.",
    "..KBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKK..."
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
    paint(diskBody);
    const slide = Math.round(5 * pulse(t, 6, 14, 28, 42));
    paint(shutter, slide);
    return canvas;
  };
})();
return save_16bit;
},
function(){
const deletebin_16bit = (() => {
  // 削除　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#313045", B: "#4b506a", S: "#76809d",
    A: "#a6b4ce", C: "#dce8fb", W: "#fffef9"
  };

  const bin = { x: 2, y: 9, rows: [
    "................KKKKKKKKKKKKK...............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKK.....",
    ".KKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKK.",
    "KKKKKKKDDDDDDDDDKKKKKKKKKKKKKDDDDDDDDDKKKKKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDKK",
    "KKDBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDKK",
    "KKDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    "KKDBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDKK",
    "KKDBBDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDBDKK",
    "KKDBBBSDDDDDDDDDKKKKKKKKKKKKKDDDDDDDDDBBBDKK",
    "KKKBBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDSSBBBBKKK",
    ".KKDBBSAAAAAAAAAADDDDDDDDDDDAAAAAAASSBBBDKK.",
    ".KKDBASAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSBDKK.",
    ".KKDBAWWCCCCCCCCCCCCCCCCCCCCCCCCCAAAASSBDKK.",
    ".KKDBAWWCCSBBBSCCCCCSBBBSCCCCCSBBBSASSSBDKK.",
    ".KKDBAWWCCSBBBSWCCCCSBBBSWCCCCSBBBSWSSSBDKK.",
    ".KKDBAWWCCSBBASWCCCCSBBASWCCCCSBBASWSSSBDKK.",
    ".KKDBAWWCCSBBASWCCCCSBBASWCCCCSBBASWSSSBDKK.",
    ".KKDBAWWWCSBBASWCCCCSBBASWCCCCSBBASWSSSBDKK.",
    ".KKDBACWWCSBBASWCCCCSBBASWCCCCSBBASWSSSBDKK.",
    ".KKDBSAWWCSBBASWCCCCSBBASWCCCCSBBASWSSSBDKK.",
    ".KKKDBAWWCSBBASWCCCCSBBASWCCCCSBBASWSSBDKKK.",
    "..KKDBAWWCSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBAWWCSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBAWWCSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBAWWCSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBAWWCSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBAWWWSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBACWWSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBAAWWSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBSAWWSBBASWCCCCSBBASWCCCCSBBASWSSBDKK..",
    "..KKDBBAWWSBBASWCCCCSBBASWCCCCSBBASWSBDDKK..",
    "..KKDDBAWWSBBBSWCCCCSBBBSWCCCCSBBBSWSBDKKK..",
    "..KKKDBACCSSSSSWCCCCSSSSSWCCCCSSSSSWSBDKK...",
    "...KKDBAACSSSSSWCCCCSSSSSWCCCCSSSSSWSBDKK...",
    "...KKDBSACCCCCCCCCCCCCCCCCCCCCAAAAASSBDKK...",
    "...KKDBSSAAAAAAAAAAAAAAAAAAAAAAAAASSBBDKK...",
    "...KKDBBSSAAAAAAAAAAAAAAAAAAAAAASSSSBDDKK...",
    "...KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK...",
    "...KKKDDBBSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK....",
    "....KKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const lid = { x: -2, y: -1, rows: [
    "..................KKKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKKK.................",
    "................KKKDCCCCCCCCAAAADKKK................",
    "...............KKKDSCCCCCCCCAAAASDKKK...............",
    "..............KKKDSSAAAAAAAAAAAASSDKKK..............",
    "..............KKDBSSSSSSSSSSSSSSSSBDKK..............",
    "..............KKDBSSS..........SSSBDKK..............",
    "..............KKDBSSS..........SSSBDKK..............",
    ".....KKKKKKKKKKKDBSSS..........SSSBDKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKDBSSSKKKKKKKKKKSSSBDKKKKKKKKKKKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...",
    "..KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBDKKK..",
    ".KKKDSCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCASSBDKKK.",
    "KKKDAACWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCAAASBDKKK",
    "KKDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBDKK",
    "KKDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(bin);
    const lift = 5 * pulse(t, 5, 12, 16, 24) + 1.7 * pulse(t, 24, 27, 28, 33);
    paint(lid, 0, -Math.round(lift));
    return canvas;
  };
})();
return deletebin_16bit;
},
function(){
const login_16bit = (() => {
  // ログイン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#171c49", W: "#fffefd", Y: "#c8ff96",
    V: "#0a4533", N: "#0b753c", U: "#0faf4a", L: "#80f36b",
    X: "#31d65c", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };

  const door = { x: 18, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKDDDDDDDDDDDDDDDDDDDDDKKK....",
    "...KKKDccccccccccccccccccccbDKKK...",
    "..KKKdnnnnnnnnnnnnndddddddddbDKKK..",
    ".KKKDdWWWWWWWWnnnnndddddddddcbDKKK.",
    "KKKDdWddddddddddddddddddddddccbDKKK",
    "KKDanWddddddddddddddddddddddccbbDKK",
    "KKDanWdaaaaaaaaaaaaaaaaaaaacccbbDKK",
    "KKDanWdaaaaaaaaaaaaaaaaaaaacccbbDKK",
    "KKDanWddcKKKKKKKKKKKKKKKKaacccbbDKK",
    "KKDanWddKKKKKKKKKKKKKKKKKaacccbbDKK",
    "KKDannddKK.............KKaacccbbDKK",
    "KKDannddKK.............KKaacccbbDKK",
    "KKDannddKK.............KKaacccbbDKK",
    "KKKKKKKKKK.............KKaacccbbDKK",
    ".KKKKKKKK..............KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".......................KKaacccbbDKK",
    ".KKKKKKKK..............KKaacccbbDKK",
    "KKKKKKKKKK.............KKaacccbbDKK",
    "KKDaddddKK.............KKaacccbbDKK",
    "KKDaddddKK.............KKaacccbbDKK",
    "KKDaddddKK.............KKaacccbbDKK",
    "KKDaddddKKKKKKKKKKKKKKKKKaacccbbDKK",
    "KKDaddddcKKKKKKKKKKKKKKKKaacccbbDKK",
    "KKDaccccaaaaaaaaaaaaaaaaaaacccbbDKK",
    "KKDaccccaaaaaaaaaaaaaaaaaaccccbbDKK",
    "KKDaadddddddddddddddddddddcccbbaDKK",
    "KKDaadddddddddddddddddddddccbbaaDKK",
    "KKKDaaaccccccccccccccccccccbbaaDKKK",
    ".KKKDaaabbbbbbbbbbbbbbbbbbbbaaDKKK.",
    "..KKKDaaaaaaaaaaaaaaaaaaaaaaaDKKK..",
    "...KKKDaaaaaaaaaaaaaaaaaaaaaDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const arrow = { x: -2, y: 6, rows: [
    ".....................KKK.................",
    "...................KKKKKK................",
    "..................KKKKVKKK...............",
    ".................KKKVVUVKKK..............",
    ".................KKVULUUVKKK.............",
    ".................KKVULLUUVKKK............",
    ".................KKVULYLUUVKKK...........",
    ".................KKVULWWLUUVKKK..........",
    ".................KKVULWWWLUUVKKKK........",
    ".................KKVULYWWWYUUVKKKK.......",
    "..KKKKKKKKKKKKKKKKKVULYYWWWYLUUVKKK......",
    ".KKKKKKKKKKKKKKKKKKVULYYLWWYYLUUVKKK.....",
    ".KKVVVVVVVVVVVVVVVVVULYYLLLLLLLUUVKKK....",
    "KKKXYYYYYYYYYYYYYYYYYYYYLLLLLLLLUUVKKK...",
    "KKVXYWWWWWWWWWYYYYYYYYYYLLLLLLLLLUUVKKK..",
    "KKVXYWWWWWWWWWYYYYYYYYYYLLLLLLLLLLUUVKKK.",
    "KKVXLLLLLLLLLLLLLLLLLLLLLLLLLLXXXXXUUVKKK",
    "KKVXLLLLLLLLLLLLLLLLLLLLLXXXXXXXXXXXUUVKK",
    "KKVXXXXXXXXXXXXXXXXXXLLLLXXXXXXXXXXUUUVKK",
    "KKVXXXXXXXXXXXXXXXXXXLLLXXXXXXXXXXUUUNVKK",
    "KKVXXXXXXXXXXXXXXXXXXXLXXXXXXXXLXUUUNNVKK",
    "KKVXXXXXXXXXXXXXXXXXXXXXXXXXXXLXUUUNNVVKK",
    "KKVUUUUUUUUUUUUUUUUUUXXXXXXXXLXUUUNNVVKKK",
    "KKVNNNNNNNNNUUUUUUUUUXXXXXXXLXUUNNNVVKKK.",
    "KKKNNNNNNNNNNNNNNNNNNXXXXXLLXUUNNNVVKKK..",
    ".KKVVVVVVVVVVVVVVVVVNXXXXLXUUUNNNVVKKK...",
    ".KKKKKKKKKKKKKKKKKKVNXXXLXUUUNNNVKKKK....",
    "..KKKKKKKKKKKKKKKKKVNXXLXUUUNNNVKKKK.....",
    ".................KKVNXXXUUUNNVVKKK.......",
    ".................KKVNXXUUUNNVVKKK........",
    ".................KKVNXUUNNNVVKKK.........",
    ".................KKVNUUNNNVVKKK..........",
    ".................KKVNUNNNVVKKK...........",
    ".................KKVNNNNVKKKK............",
    ".................KKKVNNVKKKK.............",
    "..................KKKKVKKK...............",
    "...................KKKKKK................",
    ".....................KKK................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const enter = pulse(t, 5, 15, 22, 36);
    paint(door, 2);
    paint(arrow, Math.round(7 * enter));
    return canvas;
  };
})();
return login_16bit;
},
function(){
const fullscreen_16bit = (() => {
  // 全画面　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const corner0 = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKK..",
    "..KKKaaaaaaaaaaaaaaaKKK.",
    ".KKKadnnnnnnnnnnnndcaKKK",
    "KKKaddWWWWWWWddddddccaKK",
    "KKaddWWWWWWWWddddddccaKK",
    "KKanWWWddddddccccccccaKK",
    "KKanWWddcccccccccccccaKK",
    "KKanddddcccccccccccccaKK",
    "KKandddccbbbbbbbbbbbbaKK",
    "KKandddccbbbbbbbbbbbaKKK",
    "KKandddccbbaaaaaaaaaKKK.",
    "KKandddccbbaKKKKKKKKKK..",
    "KKandddccbbaKKKKKKKKK...",
    "KKadddcccbbaKK..........",
    "KKadddcccbbaKK..........",
    "KKadddcccbbaKK..........",
    "KKaddccccbbaKK..........",
    "KKaccccccbbaKK..........",
    "KKabcccccbbaKK..........",
    "KKKabbbbbbaKKK..........",
    ".KKKaaaaaaKKK...........",
    "..KKKKKKKKKK............",
    "...KKKKKKKK............."
  ] };

  const corner1 = { x: -21, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKK...",
    ".KKKaaaaaaaaaaaaaaaKKK..",
    "KKKacdnnnnnnnnnnnndaKKK.",
    "KKaccWWWWWWWddddddddaKKK",
    "KKaccWWWWWWWdddddddddaKK",
    "KKaccccccccddddddddddaKK",
    "KKacccccccccccccdddddaKK",
    "KKacccccccccccccdddddaKK",
    "KKabbbbbbbbbbdddcddddaKK",
    "KKKabbbbbbbbbdddcddddaKK",
    ".KKKaaaaaaaaadddcddddaKK",
    "..KKKKKKKKKKadddcddddaKK",
    "...KKKKKKKKKadddcddddaKK",
    "..........KKadddccdddaKK",
    "..........KKadddccdddaKK",
    "..........KKadddccdddaKK",
    "..........KKadddcccddaKK",
    "..........KKadddcccccaKK",
    "..........KKadddccccbaKK",
    "..........KKKabbbbbbaKKK",
    "...........KKKaaaaaaKKK.",
    "............KKKKKKKKKK..",
    ".............KKKKKKKK..."
  ] };

  const corner2 = { x: -2, y: -21, rows: [
    "...KKKKKKKK.............",
    "..KKKKKKKKKK............",
    ".KKKaaaaaaKKK...........",
    "KKKabbbbbbaKKK..........",
    "KKabcccccbbaKK..........",
    "KKaccccccbbaKK..........",
    "KKaWWccccbbaKK..........",
    "KKaWWdcccbbaKK..........",
    "KKaWWdcccbbaKK..........",
    "KKaWWdcccbbaKK..........",
    "KKaWWddccbbaKKKKKKKKK...",
    "KKaWWddccbbaKKKKKKKKKK..",
    "KKandddccbbaaaaaaaaaKKK.",
    "KKandddccdddddddddddaKKK",
    "KKandddccddddddddddddaKK",
    "KKanddddcddddddddddddaKK",
    "KKanddddcccccccccccccaKK",
    "KKandddddddddccccccccaKK",
    "KKaddddddddddddddddccaKK",
    "KKKadddddddddddddddccaKK",
    ".KKKaddddddddddddddcaKKK",
    "..KKKaaaaaaaaaaaaaaaKKK.",
    "...KKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKK..."
  ] };

  const corner3 = { x: -21, y: -21, rows: [
    ".............KKKKKKKK...",
    "............KKKKKKKKKK..",
    "...........KKKaaaaaaKKK.",
    "..........KKKabbbbbbaKKK",
    "..........KKadddccccbaKK",
    "..........KKadddcccccaKK",
    "..........KKadddccccdaKK",
    "..........KKadddccdddaKK",
    "..........KKadddccdddaKK",
    "..........KKadddccdddaKK",
    "...KKKKKKKKKadddcddddaKK",
    "..KKKKKKKKKKadddcddddaKK",
    ".KKKaaaaaaaaadddcddddaKK",
    "KKKaddddddddddddcddddaKK",
    "KKabddddddddddddcddddaKK",
    "KKadnnnnnddddddcdddddaKK",
    "KKacccccccccccccdddddaKK",
    "KKaccccccccddddddddddaKK",
    "KKaccddddddddddddddddaKK",
    "KKaccdddddddddddddddaKKK",
    "KKKacddddddddddddddaKKK.",
    ".KKKaaaaaaaaaaaaaaaKKK..",
    "..KKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKK...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const spread = Math.round(2 * pulse(t, 4, 12, 17, 29));
    paint(corner0, -spread, -spread);
    paint(corner1, 48 + spread, -spread);
    paint(corner2, -spread, 48 + spread);
    paint(corner3, 48 + spread, 48 + spread);
    return canvas;
  };
})();
return fullscreen_16bit;
},
function(){
const record_16bit = (() => {
  // 録画　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", I: "#ffada0", r: "#ff5155"
  };

  const circle = { x: -25, y: -25, rows: [
    "....................KKKKKKKKKKK....................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKEEEEEEEEEKKKKKKK..............",
    "............KKKKKKEEEEEEEEEEEEEEEKKKKKK............",
    "...........KKKKEEEEEPPPPPRRRRRREEEEEKKKK...........",
    "..........KKKEEEEPPPPPPPPPRRRRRRRREEEEKKK..........",
    "........KKKKEEEPPPIIIPRPPPPRRRRRRRRREEEKKKK........",
    ".......KKKKEEPPIIIIIIIIIRRRPRRRRRRRRRREEKKKK.......",
    "......KKKEEEPIIIWWWWWWIIRRRRRRRRRRPPRRREEEKKK......",
    "......KKEEEPIIWWWWWWWWIIRRRRRRRRRRPPPPRREEEKK......",
    ".....KKKEEPIWWWWWWWWWWIRRRRRRRRRRRRPPPPPREEKKK.....",
    "....KKKEEPIWWWWWWWWWWWIRRRRRRRRRRRRRRPPPPEEEKKK....",
    "...KKKEEPIWWWWWWWWWWIIRRRRRRRRRRRRRRRRRPPREEEKKK...",
    "...KKEEPPIWWWWWWWIIIRRRRRRRRRRRRRRRRRRRRRREEEEKK...",
    "..KKKEEPIWWWWWWIIIRRRRRRRRRRRRRRRRRRRRRRRRREEEKKK..",
    "..KKEERPWWWWWWIIRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK..",
    "..KKEERIWWWWWIIRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK..",
    ".KKKERRIWWWWIIRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK.",
    ".KKEERRPIIIIIPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKK.",
    ".KKEERRRIIIIPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKK.",
    "KKKERRRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK",
    "KKEERRRWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKEERRWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKEERRWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKEERRWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKMMRRRWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKK",
    "KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKK",
    "KKMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKK",
    "KKMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKK",
    "KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKK",
    "KKKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKKK",
    ".KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKK.",
    ".KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEPPMMKK.",
    ".KKKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEPPPMKKK.",
    "..KKMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPPPMKK..",
    "..KKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPPPMMKK..",
    "..KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEMPPPMKKK..",
    "...KKMMEEEEEERRRRRRRRRRRRRRRRRRRRREEEEEEMPPPMMKK...",
    "...KKKMMEEEEEEERRRRRRRRRRRRRRRRREEEEEEEMPPPMMKKK...",
    "....KKKMMEEEEEEEERRRRRRRRRRRRREEEEEEEEMPPPMMKKK....",
    ".....KKKMMEEEEEEEEEEEEEREEEEEEEEEEEEEPPPPPMKKK.....",
    "......KKMMMMEEEEEEEEEEEEEEEEEEEEEEEPPPPPPMMKK......",
    "......KKKMMMMMEEEEEEEEEEEEEEEEEEEPPPPPPMMMKKK......",
    ".......KKKKMMMMMMEEEEEEEEEEEEEMMMPPPPPMMKKKK.......",
    "........KKKKMMMMMMMMMMMMMMMMMMMMMPPMMMMKKKK........",
    "..........KKKMMMMMMMMMMMMMMMMMMMMMMMMMKKK..........",
    "...........KKKKMMMMMMMMMMMMMMMMMMMMMKKKK...........",
    "............KKKKKKMMMMMMMMMMMMMMMKKKKKK............",
    "..............KKKKKKKMMMMMMMMMKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKK.................",
    "....................KKKKKKKKKKK...................."
  ] };

  const circle1 = { x: -26, y: -26, rows: [
    ".....................KKKKKKKKKKK.....................",
    "..................KKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKEEEEEEEEEKKKKKKK...............",
    ".............KKKKKKEEEEEEEEEEEEEEEKKKKKK.............",
    "............KKKKEEEEEPPPPPRRRRRREEEEEKKKK............",
    "..........KKKKEEEEPPPPPPPPPPRRRRRRREEEEKKKK..........",
    ".........KKKKEEEPPPPPPPRPPPPPRRRRRRRREEEKKKK.........",
    "........KKKEEEPPPPPIIIRRRRRRPPRRRRRRRRREEEKKK........",
    ".......KKKEEEPPPIIIIIIIIIRRRRRRRRRRRRRRREEEKKK.......",
    "......KKKEEPPPIIIWWWWWWIIRRRRRRRRRRPPRRRRREEKKK......",
    ".....KKKEEPPPIIWWWWWWWWIIRRRRRRRRRRPPPPRRREEEKKK.....",
    ".....KKEEPPPIWWWWWWWWWWIRRRRRRRRRRRRPPPPPRREEEKK.....",
    "....KKKEEPPIWWWWWWWWWWWIRRRRRRRRRRRRRRPPPPREEEKKK....",
    "...KKKEEPPIWWWWWWWWWWIIRRRRRRRRRRRRRRRRRPPRREEEKKK...",
    "...KKEEPPPIWWWWWWWIIIRRRRRRRRRRRRRRRRRRRRRRREEEEKK...",
    "..KKKEEPPIWWWWWWIIIRRRRRRRRRRRRRRRRRRRRRRRRRREEEKKK..",
    "..KKEERPPWWWWWWIIRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK..",
    "..KKEERPIWWWWWIIRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK..",
    ".KKKERRPIWWWWIIRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK.",
    ".KKEERRPPIIIIIPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKK.",
    ".KKEERRPPIIIIPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKK.",
    "KKKERRRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK",
    "KKEERRRRWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKEERRRWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKEERRRWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKEERRRWWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKMMRRRRWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKK",
    "KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKK",
    "KKMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKK",
    "KKMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKK",
    "KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKK",
    "KKKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKKK",
    ".KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKK.",
    ".KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEPPMMKK.",
    ".KKKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEPPPMKKK.",
    "..KKMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPPPMKK..",
    "..KKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEPPPMMKK..",
    "..KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEPPPMKKK..",
    "...KKMMEEEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEPPPMMKK...",
    "...KKKMMEEEEEERRRRRRRRRRRRRRRRRRRRREEEEEEEPPPMMKKK...",
    "....KKKMMEEEEEEERRRRRRRRRRRRRRRRREEEEEEEEPPPPMKKK....",
    ".....KKMMMEEEEEEEERRRRRRRRRRRRREEEEEEEEMPPPPMMKK.....",
    ".....KKKMMMEEEEEEEEEEEEEREEEEEEEEEEEEEPPPPPMMKKK.....",
    "......KKKMMMMEEEEEEEEEEEEEEEEEEEEEEEPPPPPPMMKKK......",
    ".......KKKMMMMMEEEEEEEEEEEEEEEEEEEPPPPPPPMMKKK.......",
    "........KKKMMMMMMMEEEEEEEEEEEEEMMMPPPPPMMMKKK........",
    ".........KKKKMMMMMMMMMMMMMMMMMMMMMPPPMMMKKKK.........",
    "..........KKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKK..........",
    "............KKKKMMMMMMMMMMMMMMMMMMMMMKKKK............",
    ".............KKKKKKMMMMMMMMMMMMMMMKKKKKK.............",
    "...............KKKKKKKMMMMMMMMMKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKKK....................."
  ] };

  const circle2 = { x: -27, y: -27, rows: [
    "......................KKKKKKKKKKK......................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "................KKKKKKKEEEEEEEEEKKKKKKK................",
    "..............KKKKKEEEEEEEEEEEEEEEEEKKKKK..............",
    "............KKKKKEEEEPPPPPPPrrrrrrEEEEKKKKK............",
    "...........KKKKEEEPPPPPPPPPPPrrrrrrrrEEEKKKK...........",
    "..........KKKEEEPPPPPPPPrPPPPPrrrrrrrrrEEEKKK..........",
    ".........KKKEEEPPPPPrrrrrrrrrPPrrrrrrrrrEEEKKK.........",
    "........KKKEEPPPPPrrIIIrrrrrrrrPrrrrrrrrrrEEKKK........",
    ".......KKKEEPPPPPIIIIIIIIIrrrrrrPrrrrrrrrrrEEKKK.......",
    "......KKKEEPPPPIIIWWWWWWIIrrrrrrrrrrPPrrrrrrEEKKK......",
    ".....KKKEEPPPPIIWWWWWWWWIIrrrrrrrrrrPPPPrrrrrEEKKK.....",
    "....KKKEEPPPPIWWWWWWWWWWIrrrrrrrrrrrrPPPPPrrrEEEKKK....",
    "....KKEEPPPPIWWWWWWWWWWWIrrrrrrrrrrrrrrPPPPrrrEEEKK....",
    "...KKKEEPPPIWWWWWWWWWWIIrrrrrrrrrrrrrrrrrPPrrrEEEKKK...",
    "...KKEEPPPPIWWWWWWWIIIrrrrrrrrrrrrrrrrrrrrrrrrEEEEKK...",
    "..KKKEPPPPIWWWWWWIIIrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEKKK..",
    "..KKEErPPPWWWWWWIIrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEKK..",
    ".KKKErrPPIWWWWWIIrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEKKK.",
    ".KKEErrPPIWWWWIIrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEKK.",
    ".KKEErrPPPIIIIIPrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEKK.",
    ".KKErrrPPPIIIIPPrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEKK.",
    "KKKErrrrPPPPPPPPrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEKKK",
    "KKEErrrrrWWWrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEEKK",
    "KKEErrrrWWWWWrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEEKK",
    "KKEErrrrWWWWWrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEEKK",
    "KKEErrrrWWWWWrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEEKK",
    "KKMMrrrrrWWWrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEMMKK",
    "KKMMrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEMMKK",
    "KKMMErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEMMKK",
    "KKMMErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEMMMKK",
    "KKMMErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEMMMKK",
    "KKKMEErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEMMMKKK",
    ".KKMEErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEMMMKK.",
    ".KKMMEErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEPPMMKK.",
    ".KKMMEEErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEPPPMMKK.",
    ".KKKMEEEErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEPPPMKKK.",
    "..KKMMEEErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEPPMMKK..",
    "..KKKMEEEErrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEPPPMKKK..",
    "...KKMMEEEEErrrrrrrrrrrrrrrrrrrrrrrrrrrEEEEEEPPPMMKK...",
    "...KKKMMEEEEErrrrrrrrrrrrrrrrrrrrrrrrrEEEEEEPPPPMKKK...",
    "....KKMMEEEEEErrrrrrrrrrrrrrrrrrrrrrrEEEEEEMPPPMMKK....",
    "....KKKMMEEEEEEErrrrrrrrrrrrrrrrrrrEEEEEEEPPPPMMKKK....",
    ".....KKKMMEEEEEEEEErrrrrrrrrrrrrEEEEEEEEEPPPPMMKKK.....",
    "......KKKMMMEEEEEEEEEEEEErEEEEEEEEEEEEEMPPPPMMKKK......",
    ".......KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEPPPPPPMMKKK.......",
    "........KKKMMMMMEEEEEEEEEEEEEEEEEEEPPPPPPPMMKKK........",
    ".........KKKMMMMMMEEEEEEEEEEEEEEEMMPPPPPMMMKKK.........",
    "..........KKKMMMMMMMMMMMMMMMMMMMMMMPPPMMMMKKK..........",
    "...........KKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKK...........",
    "............KKKKKMMMMMMMMMMMMMMMMMMMMMKKKKK............",
    "..............KKKKKMMMMMMMMMMMMMMMMMKKKKK..............",
    "................KKKKKKKMMMMMMMMMKKKKKKK................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 42;
    const beat = pulse(t, 2, 12, 14, 31);
    paint([circle, circle1, circle2][Math.round(2 * beat)]);
    return canvas;
  };
})();
return record_16bit;
},
function(){
const fastforward_16bit = (() => {
  // 早送り　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const triangle = { x: -2, y: -2, rows: [
    "....KKKKKK....................",
    "...KKKKKKKK...................",
    "..KKKaaaaKKKK.................",
    ".KKKaccccaKKKK................",
    "KKKaccdcccaaKKK...............",
    "KKacdddnccccaKKK..............",
    "KKacdnnnndcccaKKKK............",
    "KKacdnWWnnncccaKKKK...........",
    "KKacdnWWWWnncccbaKKK..........",
    "KKacdnWWWWWnndccbaKKKK........",
    "KKacdnWWnWWWWndcccaKKKK.......",
    "KKacdnWWnnWWWWndcccaaKKK......",
    "KKacdnWWnddnWWnnndccbaKKK.....",
    "KKacdnWWddddddnnnndccbaKKKK...",
    "KKacdnWWdddddddddnndccbaKKKK..",
    "KKacdnndddddccddddddddccbaKKK.",
    "KKacdndddddcccccccccdddccbaKKK",
    "KKaccdnddddcccccccccccccccbaKK",
    "KKaccddnddccccccccccccccccbaKK",
    "KKaccdddddccccccccccccccccbaKK",
    "KKaccdddddccccccccccccccccbaKK",
    "KKaccddddcccccccccccccccbbbaKK",
    "KKaccddddcccccccccccdccbbbaaKK",
    "KKaccdddcccccccccccdcbbbbaaKKK",
    "KKaccdddccccccccccdcbbbbaaKKK.",
    "KKaccdddccccccccddcbbbaaKKKK..",
    "KKaccddccccccccdcbbbbaaKKKK...",
    "KKaccddcccccccdcbbbbaaKKK.....",
    "KKaccdcccccccccbbbbaaKKK......",
    "KKaccdcccccccbbbbbaKKKK.......",
    "KKacccccccccbbbbaaKKKK........",
    "KKaccccccccbbbbaaKKK..........",
    "KKaccccccbbbbbaaKKK...........",
    "KKacccccbbbbbaKKKK............",
    "KKaccccbbbbbaKKKK.............",
    "KKabbccbbbaaKKK...............",
    "KKaabbbbbaaKKK................",
    "KKKabbbbaKKKK.................",
    ".KKKaaaaKKKK..................",
    "..KKKKKKKK....................",
    "...KKKKKK....................."
  ] };

  const lit = { x: -2, y: -2, rows: [
    "....KKKKKK....................",
    "...KKKKKKKK...................",
    "..KKKbbbbKKKK.................",
    ".KKKbddddbKKKK................",
    "KKKbddndddbbKKK...............",
    "KKbdnnnCddddbKKK..............",
    "KKbdnCCCCndddbKKKK............",
    "KKbdnCWWCCCdddbKKKK...........",
    "KKbdnCWWWWCCdddcbKKK..........",
    "KKbdnCWWWWWCCnddcbKKKK........",
    "KKbdnCWWCWWWWCndddbKKKK.......",
    "KKbdnCWWCCWWWWCndddbbKKK......",
    "KKbdnCWWCnnCWWCCCnddcbKKK.....",
    "KKbdnCWWnnnnnnCCCCnddcbKKKK...",
    "KKbdnCWWnnnnnnnnnCCnddcbKKKK..",
    "KKbdnCCnnnnnddnnnnnnnnddcbKKK.",
    "KKbdnCnnnnndddddddddnnnddcbKKK",
    "KKbddnCnnnndddddddddddddddcbKK",
    "KKbddnnCnnddddddddddddddddcbKK",
    "KKbddnnnnnddddddddddddddddcbKK",
    "KKbddnnnnnddddddddddddddddcbKK",
    "KKbddnnnndddddddddddddddcccbKK",
    "KKbddnnnndddddddddddnddcccbbKK",
    "KKbddnnndddddddddddndccccbbKKK",
    "KKbddnnnddddddddddndccccbbKKK.",
    "KKbddnnnddddddddnndcccbbKKKK..",
    "KKbddnnddddddddndccccbbKKKK...",
    "KKbddnndddddddndccccbbKKK.....",
    "KKbddndddddddddccccbbKKK......",
    "KKbddndddddddcccccbKKKK.......",
    "KKbdddddddddccccbbKKKK........",
    "KKbddddddddccccbbKKK..........",
    "KKbddddddcccccbbKKK...........",
    "KKbdddddcccccbKKKK............",
    "KKbddddcccccbKKKK.............",
    "KKbccddcccbbKKK...............",
    "KKbbcccccbbKKK................",
    "KKKbccccbKKKK.................",
    ".KKKbbbbKKKK..................",
    "..KKKKKKKK....................",
    "...KKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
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
    const t = frame % 42;
    const step = Math.round(3 * pulse(t, 11, 17, 19, 27));
    paint(t >= 4 && t < 13 ? lit : triangle);
    paint(t >= 13 && t < 23 ? lit : triangle, 25 + step);
    return canvas;
  };
})();
return fastforward_16bit;
},
function(){
const shuffle_16bit = (() => {
  // シャッフル　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const under = { x: -2, y: 2, rows: [
    "...KKKKKKKKKKKKKKK........................................",
    "..KKKKKKKKKKKKKKKKKK......................................",
    ".KKKaaaaaaaaaaaaaKKKKK....................................",
    "KKKabbbbbbccccccaaaKKKKK..................................",
    "KKacdWWWWWWWnnnnccaaaKKKK.................................",
    "KKacdWWWWWWWnnnnddccaaaKKK................................",
    "KKacddddddddddddddddcbaaKK................................",
    "KKabdddddddddddddddddcbaKKK...............................",
    "KKabccccccccccccddddddbaaKK...............................",
    "KKabcccccccccccccdddddcbaKKK..............................",
    "KKabcccccccccccccccddddcbaKKK.............................",
    "KKabbbbbbbccccccccccddddbaaKK.............................",
    "KKKbbbbbbbbbbbbbbcccddddcbaKKK............................",
    ".KKKaaaaaaaaaaabbccccddddcbaKK............................",
    "..KKKKKKKKKKKKabbbccccddddbaKKK...........................",
    "...KKKKKKKKKKKaabbbccccdddcbaKK...........................",
    "............KKKaabbccccddddcbKKK..........................",
    ".............KKKabbbccccddddcaKKK.........................",
    "..............KKKabbbccccddddbaKK.........................",
    "...............KKaabbcccccdddcaKKK........................",
    "...............KKKaabbccccddddcaKK........................",
    "................KKKabbbccccddddbKKK.......................",
    ".................KKKabbbccccdddcaKKK......................",
    "..................KKaabbccccddddcaKK....KKKKK.............",
    "..................KKKabbbccccddddbKKK..KKKKKKK............",
    "...................KKKabbbccccdddcaKK..KKaaaKKK...........",
    "....................KKaabbcccccdddcKKK.KKacbbKKKK.........",
    "....................KKKabbbccccddddbKKKKKaccbbKKKK........",
    ".....................KKKabbbccccdddcKKKKKaccccbaKKK.......",
    "......................KKKabbcccccddddcKKKaccnncbaKKK......",
    ".......................KKaabbcccccdddddddccdnnncbaKKK.....",
    ".......................KKKabbbccccdddddddddddnnncbbKKKK...",
    "........................KKKabbcccccdddddddddddnnncbbKKKK..",
    ".........................KKKabbccccccccddddddddnnnccbaKKK.",
    "..........................KKabbbcccccccccccccdddnndccbaKKK",
    "..........................KKKabbbccccccccccccccccdddccbaKK",
    "...........................KKKabbbbccccccccccccccccccbbaKK",
    "............................KKKabbbbccccccccccccccccbbbaKK",
    ".............................KKKaabbbbbbbbcccccccccbbbaKKK",
    "..............................KKKKabbbbbbbccccccccbbbaKKK.",
    "...............................KKKKaaaabbbccccccbbbaaKKK..",
    ".................................KKKKKaaaacccccbbbaaKKK...",
    "..................................KKKKKKKaccccbbbaaKKK....",
    ".....................................KKKKacccbbbaKKKK.....",
    ".......................................KKaccbbbaKKKK......",
    ".......................................KKabbbaaKKK........",
    ".......................................KKabbaaKKK.........",
    ".......................................KKaaaaKKK..........",
    ".......................................KKKKKKKK...........",
    "........................................KKKKKK............"
  ] };

  const over = { x: -2, y: -2, rows: [
    "..........................................KKKK............",
    "........................................KKKKKKK...........",
    ".......................................KKKKaaKKK..........",
    ".......................................KKabbbaKKK.........",
    ".......................................KKacbbbaKKK........",
    ".......................................KKaccbbbaKKK.......",
    ".......................................KKacdcbbbaKKK......",
    ".......................................KKacWWcbbbaKKK.....",
    ".....................................KKKKacWWWcbbbaKKK....",
    ".................................KKKKKKKKacdWWWccbbaKKK...",
    "................................KKKKKKaaaadddWWWdcbbaKKK..",
    "..............................KKKKaaaaabbbddddWWddcbbaKKK.",
    ".............................KKKKabddddddddddddddddcbbaKKK",
    "............................KKKaacdddddddddddcccddddcbbaKK",
    "...........................KKKacddddddddddddccccccccccbaKK",
    "..........................KKKacdddddddddddddcccccccccbbaKK",
    "..........................KKacdddddcccccccccccccccccbbaKKK",
    ".........................KKKadnnddccccccccccccccccbbaaKKK.",
    "........................KKKacnnndccccccccccccccccbbaKKKK..",
    "........................KKabdnndccccaaaaaaccccccbbaKKKK...",
    ".......................KKKadnnndcccaaKKKKabccccbaaKKK.....",
    ".......................KKacdnndccbbaKKKKKabccbbaaKKK......",
    "......................KKKadWWnccbbaKKK.KKabcbbaaKKK.......",
    ".....................KKKacWWWdccbaKKK..KKabbaaKKKK........",
    ".....................KKabdWWdccbaKKK...KKaaaaKKKK.........",
    "....................KKKadWWWccbbaKK....KKKKKKKK...........",
    "...................KKKacnWWdccbaKKK.....KKKKKK............",
    "...................KKabdWWWccbbaKK........................",
    "..................KKKadnWWdcbbaKKK........................",
    "..................KKacdnndccbaaKK.........................",
    ".................KKKadnnnccbbaKKK.........................",
    "................KKKacnnndccbaKKK..........................",
    "................KKabdnndccbbaKK...........................",
    "...............KKKadnnnccbbaKKK...........................",
    ".............KKKKacdnndccbaaKK............................",
    "...KKKKKKKKKKKKKacddddccbbaKKK............................",
    "..KKKKKKKKKKKKaabddddccbbaaKK.............................",
    ".KKKaaaaaaaaaaaddddddccbbaKKK.............................",
    "KKKaabbbbbddddddddddccbbaKKK..............................",
    "KKacdWWWWWWnnnnddddccbbaaKK...............................",
    "KKacdWWWWWWnnnndddcccbbaKKK...............................",
    "KKacddddddddddddccccbbaaKK................................",
    "KKacdddddddddddccccbbbaKKK................................",
    "KKacccccccccccccccbbbaaKK.................................",
    "KKacccccccccccccbbbbaaKKK.................................",
    "KKaccccccccccccbbbaaaKKK..................................",
    "KKabbbbbbbbbbbbbbaaKKKK...................................",
    "KKKaaaaaabbbbbbaaaKKKK....................................",
    ".KKKaaaaaaaaaaaaKKKK......................................",
    "..KKKKKKKKKKKKKKKKK.......................................",
    "...KKKKKKKKKKKKKK........................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    for (const part of [under, over]) {
      const offset = part === over ? -2 : 1;
      paint(part, 0, offset);
      const time = t - (part === over ? 10 : 0);
      if (time < 0 || time > 34) continue;
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i;
          const d = x - Math.round(1.8 * time);
          const c = row[i];
          if (d >= 0 && d <= 4 && (c === "c" || c === "d" || c === "n")) {
            dot(x, part.y + j + offset, d < 2 ? "n" : "W");
          }
        }
      });
    }
    return canvas;
  };
})();
return shuffle_16bit;
},
function(){
const repeat_16bit = (() => {
  // リピート　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const upper = { x: -2, y: -3, rows: [
    ".......................................KKK..............",
    ".....................................KKKKKK.............",
    "....................................KKKKaKKKK...........",
    "...................................KKKaacaKKKK..........",
    "...................................KKacdccaaKKK.........",
    "...................................KKacdddccaKKKK.......",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKacWWddccaKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKadWWWWdccaaKKK.....",
    ".......KKKKKKaaaaaaaaaaaaaaaaaaaaaaaaaddWWWWddccaKKKK...",
    "......KKKKaabdddddddddddddddddddddddddddddWWdddccaKKKK..",
    "....KKKKaabddnWWWWWWWWWnnnnddddddddddddddcccccccccaaKKK.",
    "...KKKKabddnWWWWWWWWWWWnnnnddddddddddddddcccccccccccaKKK",
    "..KKKabdddWWWWWddddddddddddddddddddddddddccccccccccccaKK",
    "..KKabddnnWWWdccccccccccccccccccccccccccccccccccccccbaKK",
    ".KKKacdnnnndccccccccccccccccccccccccccccccccccccccbbbaKK",
    ".KKabddnndcccccccccccccccccccccccccccccccccccccccbbbaKKK",
    "KKKacddddcccccbbbbbbbbbbbbbbbbbbbbbbbbbccccccccbbbaKKKK.",
    "KKacddddccccbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccccbbaaKKKK..",
    "KKacnddccccbbbaaKKKKKKKKKKKKKKKKKKKKKabccccccbbaKKKK....",
    "KKacnddccccbbaKKKKKKKKKKKKKKKKKKKKKKKabccccbbaaKKKK.....",
    "KKacnddcccbbbaKKK..................KKabcccbbaaKKK.......",
    "KKacnddcccbbaaKK...................KKabcbbaaKKKK........",
    "KKacdddcccbbaKKK...................KKabbaaaKKKK.........",
    "KKabbbbbbbbbaKK....................KKKKaaKKKK...........",
    "KKKabbbbbbbaKKK.....................KKKKKKKK............",
    ".KKKaaaaaaaKKK........................KKKK..............",
    "..KKKKKKKKKKK...........................................",
    "...KKKKKKKKK............................................"
  ] };

  const lower = { x: 1, y: 19, rows: [
    "............................................KKKKKKKKK...",
    "...........................................KKKKKKKKKKKK.",
    "..............KKKK........................KKKaaaaaaaKKKK",
    "............KKKKKKKK.....................KKKaabbbbbbaaKK",
    "...........KKKKaaKKKK....................KKabWWWWWdcbaKK",
    ".........KKKKaadcbaKK....................KKabWWWWWdcbaKK",
    "........KKKKaaddcbaKK...................KKKabdddddccbaKK",
    ".......KKKaaddWWcbaKK..................KKKabddddddccbaKK",
    ".....KKKKaaddWWWcbaKKKKKKKKKKKKKKKKKKKKKKKabdddddcccbaKK",
    "....KKKKabdWWWWdcbaKKKKKKKKKKKKKKKKKKKKKaadddddddcccbaKK",
    "..KKKKaabdWWWWdddnnWWWWWWWnnnnnnnnddddddddddddddddcbbaKK",
    ".KKKKabddnWWnddddnnWWWWWWWnnnnnnnnddddddddddddcdddcbaKKK",
    "KKKabbddnnndddddddddddddddddddddddddddddddddccdddcbbaKK.",
    "KKabcdddnnddddddddddddddddddddddddddddddddcccdddcbbaKKK.",
    "KKacccdddddddcccccccccccccccccccccccccccccccdddcbbbaKK..",
    "KKabccccddccccccccccccccccccccccccccccccccccddbbbbaKKK..",
    "KKKabbccccccccccccccccccccccccccccccccccccccbbbbbaKKK...",
    ".KKKabbbcccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKKK....",
    "..KKKKabbccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKKKK.....",
    "...KKKKabbbccccccbaaaaaaaaaaaaaaaaaaaaaaaaaKKKKKK.......",
    ".....KKKabbbcccccbaKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "......KKKKabbbcccbaKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".......KKKKabbbbcbaKK...................................",
    ".........KKKabbbbbaKK...................................",
    "..........KKKKabbaKKK...................................",
    "...........KKKKaKKKK....................................",
    ".............KKKKKK.....................................",
    "..............KKK......................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const segment = Math.floor(t / 30);
    const progress = t % 30;
    const front = Math.round(progress * 2.3) - 8;
    for (const arrow of [upper, lower]) {
      arrow.rows.forEach((row, j) => {
        const y = arrow.y + j;
        for (let i = 0; i < row.length; i++) {
          const x = arrow.x + i;
          const u = arrow === upper ? x : 54 - x;
          const v = arrow === upper ? y : 43 - y;
          const path = u + (u < 14 ? Math.max(0, 22 - u - v) * .4 - Math.max(0, v - 10) * .7 : 0);
          const d = path - front;
          const c = row[i];
          const light = (segment === 0 ? arrow === upper : arrow === lower)
            && (c === "c" || c === "d" || c === "n") && Math.abs(d) < 4;
          dot(x, y + (arrow === lower ? 4 : 0), light ? (Math.abs(d) < 2 ? "W" : "n") : c);
        }
      });
    }
    return canvas;
  };
})();
return repeat_16bit;
}
]);
