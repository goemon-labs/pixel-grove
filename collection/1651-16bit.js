window.pixelBatch("1651-16bit",[
function(){
const carabiner_16bit = (() => {
  // カラビナ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", a: "#1b2b61",
    b: "#1a54b2", c: "#198be8", d: "#55cdff"
  };

  const bow = { x: -20, y: -26, rows: [
    "..............KKKKKKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKbbbbbbbbbbbKKKKK..........",
    "........KKKKKbdddddddddddbbbbKKKK........",
    ".......KKKKbdddWWWWWWWddddddbbKKKK.......",
    "......KKKbdddddddddddddddddddbbbKKK......",
    ".....KKKdddWWddddcccccdddddddddbbKKK.....",
    "....KKKdddWWWdcccccccccccdddddddbbKKK....",
    "...KKKdddWWWcccccbbbbbcccccddddddbbKKK...",
    "..KKKcddWWWcccbbbbaaaaabbcccdddddcbbKKK..",
    "..KKaddWWWccbbbaaaaKKKaaaabccdddddbbaKK..",
    ".KKKcdWWWccbbaaaKKKKKKKKKaaaccddddcbbKKK.",
    ".KKaddWWccbbaaKKKKKK.KKKKKKaaccddddbbaKK.",
    "KKKcddddcbbaaKKKK.......KKKKaacddddcbbKKK",
    "KKacddddcbbaKKK...........KKKacddddcbbaKK",
    "KKacdddccbbaKK.............KKaccdddcbbaKK",
    "KKacdddcbbaaKK.............KKaaDDDDDDbaKK",
    "KKacdddcbbaKKK.............KKKDDDDDDDDaKK",
    "KKacWWdcbbaKK...............KKDDDDDDDDaKK",
    "KKacWWdcbbaKK...............KKDSSSSSSSaKK",
    "KKacWWdcbbaKK...............KKDSSSSSSSKKK",
    "KKacWWdcbbaKK...............KKKDDDDDDKKK.",
    "KKacWWdcbbaKK................KKKKKKKKKK..",
    "KKacWWdcbbaKK.................KKKKKKKK...",
    "KKacWWdcbbaKK............................",
    "KKacWWdcbbaKK............................",
    "KKacWWdcbbaKK............................",
    "KKacWWdcbbaKK............................",
    "KKacdddcbbaKK.............KKKKK..........",
    "KKacdddcbbaKK............KKKKKKK.........",
    "KKacdddcbbaKK...........KKKbbbKKK........",
    "KKacdddcbbaKK..........KKKdddbbKKK.......",
    "KKacdddcbbaKK.........KKKcdddcbbKKK......",
    "KKacdddcbbaKK.........KKaddddcbbaKK......",
    "KKacdddcbbaKK........KKKcddddcbbaKK......",
    "KKacdddcbbaKK........KKaddddccbbaKK......",
    "KKacdddcbbaKK.......KKKcddddcbbaaKK......",
    "KKacddddbbaKK.......KKaddddccbbaKKK......",
    "KKacddddcbbKKK.....KKKcddddcbbaaKK.......",
    "KKacdddddbbaKKKK.KKKKadddddcbbaKKK.......",
    "KKaccdddddbbKKKKKKKKKdddddccbbaKK........",
    "KKaacddddddbbbbKKKbbddddddcbbaaKK........",
    "KKKaccCdddddddbbbddddddddccbbaKKK........",
    ".KKaaccCddddddddddddddddccbbaaKK.........",
    ".KKKaaccCdddddddddddddcccbbaaKKK.........",
    "..KKKaaccCcdddddddddccccbbaaKKK..........",
    "...KKKaabcccccccccccccbbbaaKKK...........",
    "....KKKaaabcccccccccbbbaaaKKK............",
    ".....KKKKaaabbbbbbbbbaaaKKKK.............",
    "......KKKKKaaaaaaaaaaaKKKKK..............",
    "........KKKKKKKKKKKKKKKKK................",
    "..........KKKKKKKKKKKKK.................."
  ] };

  const gate = { x: 4, y: -10, rows: [
    ".......KKK.....",
    "......KBBBKKKK.",
    "......KSCCBBBBK",
    ".....KBSWCCCSBK",
    ".....KSCWCCCSK.",
    ".....KDDCCCSBK.",
    "....KBDAADDSBK.",
    "....KDWWAAAADK.",
    "....KDAAAAAADK.",
    "...KDSAAAAADK..",
    "...KDASSAAADK..",
    "..KDAAAASSDK...",
    "..KBDAAAAADK...",
    "..KBCCDAADK....",
    "..KSCCCCDDK....",
    ".KBSCCCSBK.....",
    ".KBCCCCSBK.....",
    ".KBCCCSBBK.....",
    "KBSSCCSBK......",
    "KBSSSSBBK......",
    ".KBBSSBBK......",
    "..KKBBBK.......",
    "....KKBK.......",
    "......K........"
  ] };

  const pin = { x: 2, y: 6, rows: [
    "....DDD....",
    "..DDAAADD..",
    ".DDCCCAADD.",
    "DDBCCDAABDD",
    "DDBCDDDABDD",
    "DDBBADABBDD",
    ".DDBBBBBDD.",
    "..DDBBBDD..",
    "....DDD...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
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
    const t = frame % 54;
    const open = pulse(t, 4, 18, 25, 31) + .105 * pulse(t, 32, 34, 35, 39);
    paint(bow);
    tilt(gate, 7, 10, -.84 * open);
    paint(pin);
    return canvas;
  };
})();
return carabiner_16bit;
},
function(){
const metalfile_16bit = (() => {
  // 金属やすり　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 62;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefd", H: "#691d23",
    J: "#98291f", O: "#cd4322", T: "#ff8650", I: "#ffd588"
  };

  const tool = { x: -24, y: -18, rows: [
    "......................................KKKK......",
    "....................................KKKKKKK.....",
    "...................................KKKKDDKK.....",
    "..................................KKKACCDKKK....",
    "................................KKKKAASSCDKKK...",
    "...............................KKKKASCASCCDKKK..",
    "..............................KKKWAASCSSCCDDKK..",
    "............................KKKKWWCCACSASBCDKKK.",
    ".........................KKKKKKWCASCSASASCBBDKKK",
    "........................KKKKKWWSCASCBABASBBBDDKK",
    "......................KKKKDDWWAASSSSBABABBBDDKKK",
    ".....................KKKKDWWASCACSBSBSBBBBDKKKK.",
    "....................KKKDDWWCASCSASASBABBDDKKKK..",
    "..................KKKKDDWASSCSCBASASBBBDDKKK....",
    ".................KKKKDWWSCACSBABABBABBDKKKK.....",
    "................KKKDDWWASCSSSASBABBBDDKKKK......",
    "..............KKKKDDWSCCACBASBSBABBDDKKK........",
    ".............KKKKDWWAASSSASABAABBBDKKKK.........",
    ".............KKDDAWAAASCBSBASBBBDDKKKK..........",
    "............KKKBDDAAASASBABABBBDKKKK............",
    ".........KKKKKBBAKDSSSBSASBBBDDKKKK.............",
    ".......KKKKKKHWWWKKDSBASBABBDDKKK...............",
    "......KKKKJJHDWSWWKDDSABBBBDKKKK................",
    ".....KKKJJOJOODSWSSKDBBABDDKKKK.................",
    "...KKKKJJOTOOOODSSSBKDBBDDKKK...................",
    "..KKKKJOOTTTOOJDDBSBKDBDKKKK....................",
    ".KKKJJOOTTTOOOJJDBDDDDDKKKK.....................",
    ".KKJJOIITTOOOOJHHDDDKKKKK.......................",
    ".KKJOIITOOOOOHHJHHHKKKKK........................",
    ".KKOOTTOOOOOHHJJHHHKK...........................",
    "KKKJOOOOOOOJHJJJHKKKK...........................",
    "KKJJOOOOOJJHHJHHKKKK............................",
    "KKKJJJJOJJHJJHHKKK..............................",
    ".KKKJJJJJHJJHHHKK...............................",
    "..KKKHJJJJHHHHKKK...............................",
    "...KKHHHHHHHKKKK................................",
    "...KKKKKKKKKKKK.................................",
    "....KKKKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const strokePhase = t * Math.PI / 10;
    const dx = Math.round(2.25 * Math.sin(strokePhase));
    const dy = -Math.round(1.5 * Math.sin(strokePhase));
    paint(tool, dx, dy);
    tool.rows.forEach((line, j) => {
      const y = tool.y + j;
      for (let i = 0; i < line.length; i++) {
        const x = tool.x + i;
        if (x - y > -4 && "SAC".includes(line[i]) && Math.abs(x - y - (t % 20) * 2 + 5) <= 2) dot(x + dx, y + dy, "W");
      }
    });
    return canvas;
  };
})();
return metalfile_16bit;
},
function(){
const woodchisel_16bit = (() => {
  // のみ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", I: "#ffe1ab"
  };

  const chisel = { x: -18, y: -28, rows: [
    "....................KKK.................",
    "...................KKKKKK...............",
    "...................KKDKKKK..............",
    "..................KKKDWWKKKK............",
    "..................KKDWWWWKKKKK..........",
    ".................KKKDAAWWWWKKKKK........",
    ".................KKDAAAAAWWWWKKKKK......",
    "................KKKDAAAAAAAWWWWKKKKK....",
    "................KKDBCCAAAAAAAWWWWKKKKK..",
    "...............KKKDSBBCCAAAAAAAWWWWKKKK.",
    "...............KKDSSSWBBCCAAAAAAAWWWWKKK",
    "...............KKDSSWCCCBBCCAAAASSSWWDKK",
    "...............KKDSSWCCCCCBBCCAASSSBDDKK",
    "..............KKKDSWCCCCCCAABBCCSSSBDKKK",
    "..............KKDSWWCCCCCAAAAABBCCBDKKK.",
    ".............KKKDSWCCCCCCAAAAASBBBBDKK..",
    ".............KKDSWWCCCCCAAAAAASBBBDKKK..",
    "............KKKDSWCCCCCCAAAAASBBBSDKK...",
    "............KKDSSSCCCCCAAAAASSBBSDKKK...",
    "...........KKKDSSCCCCACAAAASSBBBDDKK....",
    "...........KKDDSSACCCAAAAAASSBBDKKKK....",
    "...........KKKDSSAACAAAAAASSBBBDKKK.....",
    "............KKDSSSACAAAAAASSBBDKKK......",
    "............KKDDSSAAAAAAASSBBBDKK.......",
    "...........KKKKKSSAAAAAAASSBBDKKK.......",
    "..........KKKKKDSSAAAAAASSSBBDKK........",
    "..........KKDWBBSSSAASSSSSSSDKKK........",
    ".........KKKDWWBBBSSSSSSSDDDDKK.........",
    ".........KKDDSSWWBBBSSDDDDDKKKK.........",
    ".........KKKDBBSSAABBBDKKKKKKK..........",
    ".........KKKKDDBBSSAABBKKKKK............",
    "........KKKKKJJDDBBSSAAKKK..............",
    ".......KKKHOOOJJDDDBBBBDKK..............",
    "......KKKKHTOOOOJJDDDDDKKK..............",
    "......KKJOIITOOOOOJKDDDKK...............",
    ".....KKKJOIIOOOOOOJJKKKKK...............",
    "....KKKJOIIIOOOOOOJHKKKK................",
    "....KKJJOIIOOOJJOOJHKK..................",
    "...KKKJOTTOOOOJOOOJKKK..................",
    "...KKJJOTTOOOJOOOOJKKK..................",
    "...KKJOTTOOOOOOTOJJJKK..................",
    "..KKKKJTTOOOOJJTOJJKKK..................",
    ".KKKKJJTOOOOOJTOJJJKK...................",
    ".KKDWDBOOOOOJJTOJJKKK...................",
    "KKKDSWWBBOOOJOOJJKKK....................",
    "KKDBBWWWWBBOJOJJJKK.....................",
    "KKDDWWWSSAABBJJJKKK.....................",
    "KKDDBBWSSSSAABDKKK......................",
    "KKKKDDBBSSSSSADKK.......................",
    ".KKKKKDDBBSSSBDKK.......................",
    "...KKKKKDDBBBDKKK.......................",
    ".....KKKKKDDDDKK........................",
    ".......KKKKKKKKK........................",
    ".........KKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 35, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const lift = pulse(t, 3, 17, 19, 37);
    const angle = .13 * lift;
    tilt(chisel, -8, 15, angle, -Math.round(lift));
    if (t >= 12 && t < 25) {
      const v = t - 17;
      const x = Math.round(15 + .85 * v);
      const y = Math.round(-18 + .55 * v);
      shine(x, y, Math.round(3 * pulse(t, 11, 17, 19, 25)));
    }
    return canvas;
  };
})();
return woodchisel_16bit;
},
function(){
const solderingiron_16bit = (() => {
  // はんだごて　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", H: "#883b20", J: "#ad531d",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76",
    I: "#ffe1ab", a: "#1b2b61"
  };

  const iron = { x: -25, y: -19, rows: [
    "............................................KKKKK.",
    ".........................................KKKKKKKKK",
    "......................................KKKKKKKHHHKK",
    ".....................................KKKKKHKHOOKKK",
    "....................................KKKHKHOOOOHKK.",
    ".................................KKKKKHOOIOOHHKKK.",
    "..............................KKKKKKKHOOIOOOHKKK..",
    "............................KKKKKKAHHOOIOOOHHKK...",
    "...........................KKKKBCAAHOIIOOOHHKKK...",
    "..........................KKKBBBCAAAIIOOOHKKKK....",
    ".........................KKKBBCABAADOOOOHKKKK.....",
    ".................KKKK..KKKKWCCAAABBDOOHHKKK.......",
    "...............KKKKKKKKKKKWCCAAADBBBDHHKKK........",
    "..............KKKKDDKKKKWWCCAAASDDBBBDKKK.........",
    "..............KKDJIIDKKWWCAAADDSDDDBDDKK..........",
    "..............KKKIOJDDWCCAAASDDDSDDBBDKK..........",
    "..............KKDOOOJDDCAAADSSDDDBBDBKKK..........",
    "............KKKKJDOOOJDAAADDSSSDBBDKKKK...........",
    "...........KKKKJTTDOOOJDSSSDDSSBDDKKKK............",
    "..........KKKDDGGGGDOOJJDSSDDDBDDKKK..............",
    "........KKKKDDHHOGGDDOOJDDSSBBDDKKK...............",
    ".......KKKKDaaDHOOGGDOOOJDSBBDKKKK................",
    "......KKKDDaDBSDHOGGGDOOOJDDDKKKK.................",
    ".....KKKDDaBBDSDDHOGGODOOJJDKKK...................",
    "...KKKKDaaBBSSDBDHHOOODDOOJDDKKK..................",
    "..KKKKDaaBAASSDDBDHOOOODOOOJDDKK..................",
    ".KKKDDaaBAASBBBDBBDHOOOODOOJJDKK..................",
    ".KKDDaBBASSBBBBBDBDDHOOJJDJJJDKK..................",
    ".KKDDKKSSSBBBBBBODaDHHJJJHDDDKKK..................",
    ".KKKDKKSSBBBBBBMODDaDHHHHKKKKKK...................",
    ".KKDaaKKBBBBBBMMMODaaaDHKKKKKK....................",
    ".KKDBBKKKBBBMMMMOaaaaDKKKK........................",
    ".KKBBBBKKKBOMMOOaaaDDKKKK.........................",
    "KKKDDBBBKKaaOOOaaaDDKKK...........................",
    "KKDDDDBBBKKaOOaaaDKKKK............................",
    "KKDDDDDBBKKKaaaDDKKKK.............................",
    "KKKDDDDDDaKKKaDDKKK...............................",
    ".KKDDDKDDDDDaDDKKK................................",
    ".KKKDKKKKDDDDKKKK.................................",
    "..KKKKKKKKKKKKKK..................................",
    "...KKK..KKKKKK...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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
    const t = frame % 54;
    const heat = pulse(t, 3, 22, 28, 47);
    paint(iron);
    if (t > 1 && t < 32) {
      span(-12, 10, 3, "R");
      span(-12, 11, 2, "P");
    }
    iron.rows.forEach((row, j) => {
      const y = iron.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = iron.x + i;
        if (x - y > 17 && x - y <= 19 + 23 * heat && "HOI".includes(row[i])) {
          dot(x, y, row[i] === "H" ? "R" : row[i] === "I" ? "Y" : "G");
        }
      }
    });
    return canvas;
  };
})();
return solderingiron_16bit;
},
function(){
const adjustablecaliper_16bit = (() => {
  // ノギス　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Y: "#ffed76",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8"
  };

  const beam = { x: -26, y: -18, rows: [
    ".KKK..................................................",
    "KKKKKK................................................",
    "KKDKKKKK..............................................",
    "KKDADKKKK.............................................",
    "KKDCADDKKK............................................",
    "KKDCCADDKKK...........................................",
    "KKDCCCADDKK...........................................",
    "KKDCCCCADKKK..........................................",
    "KKDCCCCAADKKK.........................................",
    "KKDCCCCCAADKK.........................................",
    "KKDCCCCCCADKK.........................................",
    "KKDCCCCCCAAKKK........................................",
    "KKDCCCCCCAADKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKDCWWCCCAADKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKDCWWCCCAADBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDAWWCCCAADCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK",
    "KKDAWWCCCAADCDCCDCCDCCDCCDCCDCCDCCDCCDCCDCCDCCDCCDBDKK",
    "KKDAWWAACAADCDCCDCCDCCDCCDCCDCCDCCDCCDCCDCCDCCDCCDBDKK",
    "KKDAWWAAAAADSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSDBDKK",
    "KKDAWWAAAAADSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSDBDKK",
    "KKDSWWAAAAADSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKK",
    "KKDSSSSSSCADBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKDAWSSSSCSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKDDSWSSSCSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKDAWSSSCSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKDDSWSSCSDKK........................................",
    ".KKKDASWSCSDKK........................................",
    "..KKDDSWSCSDKK........................................",
    "..KKKDASWCSDKK........................................",
    "...KKKDAWCSDKK........................................",
    "....KKDASCSDKK........................................",
    "....KKKDACSDKK........................................",
    ".....KKDDCSDKK........................................",
    ".....KKKDDADKK........................................",
    "......KKKDDDKK........................................",
    ".......KKKKDKK........................................",
    "........KKKKKK........................................",
    "..........KKK........................................."
  ] };

  const jaw = { x: -12, y: -17, rows: [
    "........K.........",
    "......KKBK........",
    ".....KBBBK........",
    "....KBBCBK........",
    "...KBBCCBK........",
    "...KBCCCBK........",
    "..KBBCCCBK........",
    "..KBCCCCBK........",
    ".KBCCCCCBK........",
    ".KBCCCCBK.........",
    ".KBCCCCBKKKKKKK...",
    ".KDaaaaaaaaaaaDK..",
    "KDWWWWWccccccccDK.",
    "KDbbbbbbbbbbbbaDK.",
    "KDbbCCDCCDCCCbaDK.",
    "KDbbCCDCCDCCCbaDK.",
    "KDbbCCDCCDCCCbaDK.",
    "KDbbSSDSSSSSSbaDK.",
    "KDbbbbbbbbbbbbaDK.",
    "KDbbYYYYYbbbbbaDK.",
    "KDbbbbbbbbbSSSaDK.",
    "KDabbbbbbbAAASSDK.",
    "KDDaaaaaaACCAASSK.",
    ".KDDDDDDDSAAASSSDK",
    ".KWSAAAADSSSSSSSDK",
    ".KWSAAAADDSSSSSDDK",
    ".KWSAAAASDDSSSDDK.",
    ".KWSAAASSKDDDDDK..",
    ".KWAAAASSKKDDDK...",
    ".KWAAASSK..KKK....",
    ".KWAASSK..........",
    ".KWASSK...........",
    ".KWSSK............",
    ".KSSK.............",
    ".KSK..............",
    "..K..............."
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
    const t = frame % 58;
    const open = pulse(t, 2, 19, 23, 44);
    const dx = Math.round(16 * open);
    paint(beam);
    paint(jaw, dx);
    const a = open * Math.PI * 1.4;
    const x = Math.round(2 * Math.cos(a)), y = Math.round(2 * Math.sin(a));
    stroke(dx - x, 7 - y, dx + x, 7 + y, 1, "D");
    dot(dx + x, 7 + y, "W");
    return canvas;
  };
})();
return adjustablecaliper_16bit;
},
function(){
const screwnut_16bit = (() => {
  // 六角ナット　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const facet0 = { x: -25, y: -23, rows: [
    "..............KKKKKKKK.............................",
    ".............KKKKKKKKKKKKKKKKKKKKK.................",
    "............KKKCCCCCCKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKCCCCCCCCCCCCCCCCCCCKKKKKKKK..........",
    "..........KKKCCCCCCCCCCCCCCCCCCCCCCCCCCKKK.........",
    ".........KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK........",
    "........KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKK........",
    ".......KKKCCCCCCCCCCCCCAAAAACCCCCCCCCCCCCKKK.......",
    "......KKKCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCKKK......",
    ".....KKKCCCCCCCCCAAAAAADDDDDAAAAAACCCCCCCCCKKK.....",
    "....KKKCCCCCCCCAAAADDSSSSSSSSSDDAAAACCCCCCCCKK.....",
    "...KKKCCCCCCCCAAADSSSDDDDDDDDDSSSDAAACCCCCCCKKK....",
    "..KKKCCCCCCCCCAADSDDDDBBBBBBBDDDDSDAACCCCCCCCKKK...",
    ".KKKCCCCCCCCCAADSDDBBSSSSSSSSSBBDDSDAACCCCCCCCKKK..",
    "KKKCCCCCCCCCCADSDDSSSDDDDDDDDDSSSBDSDACCCCCCCCCKK..",
    "KKWCCCCCCCCCAASDBSDDDDBBBBBBBDDDDSBDSAACCCCCCCCKKK.",
    "KKSWCCCCCCCCADBDSDDBBSKKKKKKKSBBDDSBBDACCCCCCCCCKKK",
    "KKDSWCCCCCCCADBSDDKKKKKKKKKKKKKKKBDSBDACCCCCCCCCSKK",
    "KKDAWCCCCCCCCDSDKKKKKK.......KKKKKKDSDCCCCCCCCCSSKK",
    "KKDASWCCCCCCCADDKKK.............KKKBDACCCCCCCCSSSKK",
    "KKDAWSWCCCCCCCDKKK...............KKKDCCCCCCCCSSSSKK",
    "KKDAWWSWCCCCCCSDKKK.............KKKDSCCCCCCCSSSSSKK",
    "KKDAWWWWCCCCCCCDKKKKKK.......KKKKKKACCCCCCCSSSSSSKK",
    "KKDAWWWSWCCCCCCCCDKKKKKKKKKKKKKKKDCCCCCCCCSSSSSSSKK",
    "KKDAWWWASWCCCCCCCCCDDDKKKKKKKDDDCCCCCCCCCSSSSSSSSKK",
    "KKDAWWWAASWCCCCCCCCCCCCDDDDDCCCCCCCCCCCCSSSSSSSSSKK",
    "KKDAAAAAAAWCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSKK",
    "KKDAAAAAAASWCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSKK",
    "KKDAAAAAAAASWWWWWWCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSSKK",
    "KKDDAAAAAAAASSSSSSWWWWWWWWWWWWCCCCCCSSSSSSSSSSSSSKK",
    "KKKDAAAAAAAADCCCCASSSSSSSSSSSSWWWWWWSSSSSSSSSSSSDKK",
    ".KKKDAAAAAAADCCCCAAAAAAAAAAAAASSSSSSASSSSSSSSSSDDKK",
    "..KKDDAAAAAADCCCCAAAAAAAAAAAAAAAAAADACCCSSSSSSDDKKK",
    "..KKKDDAAAAADCCCCAAAAAAAAAAAAAAAAAADACCCSSSSSDDKKK.",
    "...KKKDAAAAADCCCCAAAAAAAAAAAAAAAAAADACCCSSSSDDKKK..",
    "....KKKDAAAADCCCCAAAAAAAAAAAAAAAAAADACCCSSSDDKKK...",
    ".....KKDDAAADCCCCAAAAAAAAAAAAAAAAAADACCCSSDDKKK....",
    ".....KKKDDAADCCCCAAAAAAAAAAAAAAAAAADACCCSDDKKK.....",
    "......KKKDAADCCCCAAAAAAAAAAAAAAAAAADACCCDDKKK......",
    ".......KKKDADCAAAAAAAAAAAAAAAAAAAAADACCCDKKK.......",
    "........KKDDDAAAAAAAAAAAAAAAAAAAAAADACCCKKK........",
    "........KKKDDDDDDDAAAAAAAAAAAAAAAAADADDKKK.........",
    ".........KKKDDDDDDDDDDDDDDDDDDAAAAADDDKKK..........",
    "..........KKKKKKKKDDDDDDDDDDDDDDDDDDDKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKDDDDDDKKK............",
    ".................KKKKKKKKKKKKKKKKKKKKK.............",
    ".............................KKKKKKKK.............."
  ] };

  const facet1 = { x: -25, y: -23, rows: [
    ".................KKKKKK............................",
    "...............KKKKKKKKKKKKKKK.....................",
    "..............KKKKCCCCKKKKKKKKKKKKKKKK.............",
    "............KKKKCCCCCCCCCCCCCKKKKKKKKKKKKK.........",
    "...........KKKKCCCCCCCCCCCCCCCCCCCCCCKKKKKK........",
    "..........KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK.......",
    "........KKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKK.......",
    ".......KKKKCCCCCCCCCCCCAAAAACCCCCCCCCCCCCCKKK......",
    ".....KKKKCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCCKK......",
    "....KKKKCCCCCCCCCAAAAAADDDDDAAAAAACCCCCCCCCKKK.....",
    "..KKKKCCCCCCCCCAAAADDSSSSSSSSSDDAAAACCCCCCCCKK.....",
    ".KKKKCCCCCCCCCAAADSSSDDDDDDDDDSSSDAAACCCCCCCKKK....",
    "KKKCCCCCCCCCCCAADSDDDDBBBBBBBDDDDSDAACCCCCCCCKKK...",
    "KKWCCCCCCCCCCAADSDDBBSSSSSSSSSBBDDSDAACCCCCCCCKK...",
    "KKSWCCCCCCCCCADSDDSSSDDDDDDDDDSSSBDSDACCCCCCCCKKK..",
    "KKDWCCCCCCCCAASDBSDDDDBBBBBBBDDDDSBDSAACCCCCCCCKK..",
    "KKDSWCCCCCCCADBDSDDBBSKKKKKKKSBBDDSBBDACCCCCCCCKKK.",
    "KKDAWCCCCCCCADBSDDKKKKKKKKKKKKKKKBDSBDACCCCCCCCCKK.",
    "KKDASWCCCCCCCDSDKKKKKK.......KKKKKKDSDCCCCCCCCCCKKK",
    "KKDAWWCCCCCCCADDKKK.............KKKBDACCCCCCCCCCSKK",
    "KKDAWSWCCCCCCCDKKK...............KKKDCCCCCCCCCSSSKK",
    "KKDAWWSWCCCCCCSDKKK.............KKKDSCCCCCCCCSSSSKK",
    "KKDAWWWWCCCCCCCDKKKKKK.......KKKKKKACCCCCCCSSSSSSKK",
    "KKDAWWWSWCCCCCCCCDKKKKKKKKKKKKKKKDCCCCCCCCSSSSSSSKK",
    "KKDAAAAAWCCCCCCCCCCDDDKKKKKKKDDDCCCCCCCCCSSSSSSSSKK",
    "KKDAAAAASWCCCCCCCCCCCCCDDDDDCCCCCCCCCCCSSSSSSSSSSKK",
    "KKDAAAAAAWCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSKK",
    "KKDAAAAAASWWWWCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSSSKK",
    "KKKDAAAAAASSSSWWWWWWWCCCCCCCCCCCCCCSSSSSSSSSSSSSSKK",
    ".KKDAAAAAADCCCSSSSSSSWWWWWWWWCCCCSSSSSSSSSSSSSSSSKK",
    ".KKKDAAAAADCCCCAAAAAASSSSSSSSWWWWSSSSSSSSSSSSSSSSKK",
    "..KKDAAAAADCCCCAAAAAAAAAAAAAASSSSASSSSSSSSSSSSSSSKK",
    "..KKKDAAAADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSDKK",
    "...KKDDAAADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSSSSDDDKK",
    "...KKKDAAADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSSSDDDKKK",
    "....KKKDAADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSDDDKKKK.",
    ".....KKDAADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSDDDKKKK..",
    ".....KKKDADCCCCAAAAAAAAAAAAAAAAADACCCSSSSDDKKKK....",
    "......KKDADCAAAAAAAAAAAAAAAAAAAADACCCSSDDDKKKK.....",
    "......KKKDDAAAAAAAAAAAAAAAAAAAAADACCCSDDDKKK.......",
    ".......KKDDDDDAAAAAAAAAAAAAAAAAADACCCDDKKKK........",
    ".......KKKDDDDDDDDDDDAAAAAAAAAAADASDDDKKKK.........",
    "........KKKKKKDDDDDDDDDDDDDDDAAADDDDKKKK...........",
    ".........KKKKKKKKKKKKDDDDDDDDDDDDDDKKKK............",
    ".............KKKKKKKKKKKKKKKKDDDDKKKK..............",
    "....................KKKKKKKKKKKKKKKK...............",
    "............................KKKKKK................."
  ] };

  const facet2 = { x: -24, y: -24, rows: [
    "..................KKKKK..........................",
    "................KKKKKKKKKKK......................",
    "..............KKKKKCCCKKKKKKKKK..................",
    ".............KKKKCCCCCCCCCKKKKKKKKKK.............",
    "...........KKKKCCCCCCCCCCCCCCCKKKKKKKKKK.........",
    ".........KKKKKCCCCCCCCCCCCCCCCCCCCCKKKKKKKK......",
    ".......KKKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKKK.....",
    "......KKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKK.....",
    "....KKKKCCCCCCCCCCCCCCAAAAACCCCCCCCCCCCCCCKKK....",
    "..KKKKKCCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCCCKK....",
    ".KKKKCCCCCCCCCCCAAAAAADDDDDAAAAAACCCCCCCCCCKK....",
    "KKKCCCCCCCCCCCAAAADDSSSSSSSSSDDAAAACCCCCCCCKKK...",
    "KKWCCCCCCCCCCAAADSSSDDDDDDDDDSSSDAAACCCCCCCCKK...",
    "KKWCCCCCCCCCCAADSDDDDBBBBBBBDDDDSDAACCCCCCCCKK...",
    "KKSWCCCCCCCCAADSDDBBSSSSSSSSSBBDDSDAACCCCCCCKKK..",
    "KKDWCCCCCCCCADSDDSSSDDDDDDDDDSSSBDSDACCCCCCCCKK..",
    "KKDWCCCCCCCAASDBSDDDDBBBBBBBDDDDSBDSAACCCCCCCKK..",
    "KKDSWCCCCCCADBDSDDBBSKKKKKKKSBBDDSBBDACCCCCCCKKK.",
    "KKDAWCCCCCCADBSDDKKKKKKKKKKKKKKKBDSBDACCCCCCCCKK.",
    "KKDAWCCCCCCCDSDKKKKKK.......KKKKKKDSDCCCCCCCCCKK.",
    "KKDASWCCCCCCADDKKK.............KKKBDACCCCCCCCCKKK",
    "KKDAAWCCCCCCCDKKK...............KKKDCCCCCCCCCCCKK",
    "KKDAAWCCCCCCCSDKKK.............KKKDSCCCCCCCCCCSKK",
    "KKDAASWCCCCCCCDKKKKKK.......KKKKKKACCCCCCCCCSSSKK",
    "KKDAAAWCCCCCCCCCDKKKKKKKKKKKKKKKDCCCCCCCCCSSSSSKK",
    "KKDAAAWCCCCCCCCCCCDDDKKKKKKKDDDCCCCCCCCCCSSSSSSKK",
    "KKDAAASWCCCCCCCCCCCCCCDDDDDCCCCCCCCCCCCSSSSSSSSKK",
    "KKDAAAAWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSKK",
    "KKKAAAASSSWWWWCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSSKK",
    ".KKDAAADCCSSSSWWWWCCCCCCCCCCCCCCCCSSSSSSSSSSSSSKK",
    ".KKDAAADCCCCAASSSSWWWWWCCCCCCCCCSSSSSSSSSSSSSSSKK",
    ".KKKAAADCCCCAAAAAASSSSSWWWWCCCSSSSSSSSSSSSSSSSSKK",
    "..KKDAADCCCCAAAAAAAAAAASSSSWWWSSSSSSSSSSSSSSSSSKK",
    "..KKDAADCCCCAAAAAAAAAAAAAAASSSASSSSSSSSSSSSSSSSKK",
    "..KKKAADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSKK",
    "...KKDADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSDKK",
    "...KKDADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSDDDKK",
    "...KKKADCCCCAAAAAAAAAAAAAAAAADACCCSSSSSSSSDDDDKKK",
    "....KKDDCAAAAAAAAAAAAAAAAAAAADACCCSSSSSSSDDDKKKK.",
    "....KKDDAAAAAAAAAAAAAAAAAAAAADACCCSSSSSDDDKKKKK..",
    "....KKKDDDAAAAAAAAAAAAAAAAAAADACCCSSSDDDDKKKK....",
    ".....KKDDDDDDDAAAAAAAAAAAAAAADACCCSDDDDKKKK......",
    ".....KKKKKDDDDDDDDAAAAAAAAAAADACCCDDDKKKKK.......",
    "......KKKKKKKKDDDDDDDDDAAAAAADASDDDKKKKK.........",
    ".........KKKKKKKKKDDDDDDDDDAADDDDDKKKK...........",
    ".............KKKKKKKKKKDDDDDDDDDKKKK.............",
    ".................KKKKKKKKKKDDDKKKKK..............",
    "......................KKKKKKKKKKK................",
    "..........................KKKKK.................."
  ] };

  const facet3 = { x: -23, y: -24, rows: [
    "...................KKKKK.......................",
    ".................KKKKKKKKKKK...................",
    "...............KKKKKCCCKKKKKKKK................",
    ".............KKKKKCCCCCCCCCKKKKKKKK............",
    "...........KKKKKCCCCCCCCCCCCCCKKKKKKKK.........",
    ".........KKKKKCCCCCCCCCCCCCCCCCCCCKKKKKKKK.....",
    ".......KKKKKCCCCCCCCCCCCCCCCCCCCCCCCCKKKKKKK...",
    ".....KKKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKK..",
    "...KKKKKCCCCCCCCCCCCCAAAAACCCCCCCCCCCCCCCCCKK..",
    ".KKKKKCCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCCCCKK..",
    "KKKKCCCCCCCCCCCAAAAAADDDDDAAAAAACCCCCCCCCCCKK..",
    "KKWCCCCCCCCCCAAAADDSSSSSSSSSDDAAAACCCCCCCCCKKK.",
    "KKWCCCCCCCCCAAADSSSDDDDDDDDDSSSDAAACCCCCCCCCKK.",
    "KKWCCCCCCCCCAADSDDDDBBBBBBBDDDDSDAACCCCCCCCCKK.",
    "KKWCCCCCCCCAADSDDBBSSSSSSSSSBBDDSDAACCCCCCCCKK.",
    "KKSWCCCCCCCADSDDSSSDDDDDDDDDSSSBDSDACCCCCCCCKK.",
    "KKDWCCCCCCAASDBSDDDDBBBBBBBDDDDSBDSAACCCCCCCKK.",
    "KKDWCCCCCCADBDSDDBBSKKKKKKKSBBDDSBBDACCCCCCCKK.",
    "KKDWCCCCCCADBSDDKKKKKKKKKKKKKKKBDSBDACCCCCCCKK.",
    "KKDWCCCCCCCDSDKKKKKK.......KKKKKKDSDCCCCCCCCKKK",
    "KKDWCCCCCCCADDKKK.............KKKBDACCCCCCCCCKK",
    "KKDWCCCCCCCCDKKK...............KKKDCCCCCCCCCCKK",
    "KKDWCCCCCCCCSDKKK.............KKKDSCCCCCCCCCCKK",
    "KKDSWCCCCCCCCDKKKKKK.......KKKKKKACCCCCCCCCSSKK",
    "KKDAWCCCCCCCCCCDKKKKKKKKKKKKKKKDCCCCCCCCCSSSSKK",
    "KKAAWCCCCCCCCCCCCDDDKKKKKKKDDDCCCCCCCCCSSSSSSKK",
    "KKAAWWCCCCCCCCCCCCCCCDDDDDCCCCCCCCCCCSSSSSSSSKK",
    "KKDASSWWWWCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSKK",
    "KKDADCSSSSWWWCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSSKK",
    "KKKADCCCCASSSWWWWCCCCCCCCCCCCCCSSSSSSSSSSSSSSKK",
    ".KKADCCCCAAAASSSSWWWCCCCCCCCCSSSSSSSSSSSSSSSSKK",
    ".KKADCCCCAAAAAAAASSSWWWWCCCSSSSSSSSSSSSSSSSSSKK",
    ".KKADCCCCAAAAAAAAAAASSSSWWSSSSSSSSSSSSSSSSSSSKK",
    ".KKADCCCCAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSKK",
    ".KKADCCCCAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSSSKK",
    ".KKDDCCCCAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSSSKK",
    ".KKDDCCCCAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSDDKK",
    ".KKKDCAAAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSDDDDKK",
    "..KKDAAAAAAAAAAAAAAAAAAAADACCCSSSSSSSSSDDDDKKKK",
    "..KKDDAAAAAAAAAAAAAAAAAAADACCCSSSSSSSDDDDKKKKK.",
    "..KKDDDDDDAAAAAAAAAAAAAAADACCCSSSSSDDDDKKKKK...",
    "..KKKKDDDDDDDAAAAAAAAAAAADACCCSSSDDDDKKKKK.....",
    "...KKKKKKKDDDDDDDAAAAAAAADACCCSDDDDKKKKK.......",
    ".....KKKKKKKKDDDDDDDAAAAADASSDDDDKKKKK.........",
    ".........KKKKKKKKDDDDDDDADSDDDDKKKKK...........",
    "............KKKKKKKKDDDDDDDDDKKKKK.............",
    "................KKKKKKKKDDDKKKKK...............",
    "...................KKKKKKKKKKK.................",
    ".......................KKKKK..................."
  ] };

  const facet4 = { x: -22, y: -24, rows: [
    "....................KKKKK....................",
    ".................KKKKKKKKKK..................",
    "..............KKKKKKKCCCKKKKKK...............",
    "............KKKKKKCCCCCCCCKKKKKK.............",
    ".........KKKKKKCCCCCCCCCCCCCCKKKKKK..........",
    "......KKKKKKKCCCCCCCCCCCCCCCCCCKKKKKK........",
    "...KKKKKKKCCCCCCCCCCCCCCCCCCCCCCCCKKKKKK.....",
    ".KKKKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKKKK...",
    "KKKKCCCCCCCCCCCCCCCCAAAAACCCCCCCCCCCCCCKKKKK.",
    "KKWCCCCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCCCKKKK",
    "KKWCCCCCCCCCCCAAAAAADDDDDAAAAAACCCCCCCCCCCCKK",
    "KKWCCCCCCCCCAAAADDSSSSSSSSSDDAAAACCCCCCCCCCKK",
    "KKWCCCCCCCCAAADSSSDDDDDDDDDSSSDAAACCCCCCCCCKK",
    "KKWCCCCCCCCAADSDDDDBBBBBBBDDDDSDAACCCCCCCCCKK",
    "KKWCCCCCCCAADSDDBBSSSSSSSSSBBDDSDAACCCCCCCCKK",
    "KKWCCCCCCCADSDDSSSDDDDDDDDDSSSBDSDACCCCCCCCKK",
    "KKWCCCCCCAASDBSDDDDBBBBBBBDDDDSBDSAACCCCCCCKK",
    "KKWCCCCCCADBDSDDBBSKKKKKKKSBBDDSBBDACCCCCCCKK",
    "KKWCCCCCCADBSDDKKKKKKKKKKKKKKKBDSBDACCCCCCCKK",
    "KKWCCCCCCCDSDKKKKKK.......KKKKKKDSDCCCCCCCCKK",
    "KKWCCCCCCCADDKKK.............KKKBDACCCCCCCCKK",
    "KKWCCCCCCCCDKKK...............KKKDCCCCCCCCCKK",
    "KKWCCCCCCCCSDKKK.............KKKDSCCCCCCCCCKK",
    "KKWCCCCCCCCCDKKKKKK.......KKKKKKACCCCCCCCCCKK",
    "KKWWCCCCCCCCCCDKKKKKKKKKKKKKKKDCCCCCCCCCCCCKK",
    "KKSSWWCCCCCCCCCCDDDKKKKKKKDDDCCCCCCCCCCCCSSKK",
    "KKDCSSWWWCCCCCCCCCCCDDDDDCCCCCCCCCCCCCSSSSSKK",
    "KKDCCCSSSWWCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSKK",
    "KKDCCCCAASSWWWCCCCCCCCCCCCCCCCCCCSSSSSSSSSSKK",
    "KKDCCCCAAAASSSWWCCCCCCCCCCCCCCSSSSSSSSSSSSSKK",
    "KKDCCCCAAAAAAASSWWWCCCCCCCCSSSSSSSSSSSSSSSSKK",
    "KKDCCCCAAAAAAAAASSSWWCCCSSSSSSSSSSSSSSSSSSSKK",
    "KKDCCCCAAAAAAAAAAAASSWWSSSSSSSSSSSSSSSSSSSSKK",
    "KKDCCCCAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSKK",
    "KKDCCCCAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSSSSKK",
    "KKDCAAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSSSSKK",
    "KKDAAAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSSSSKK",
    "KKDDAAAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSSSSKK",
    "KKDDDDAAAAAAAAAAAAAAAADACCCSSSSSSSSSSSSSSDDKK",
    "KKKKDDDDDAAAAAAAAAAAAADACCCSSSSSSSSSSSDDDDDKK",
    ".KKKKKDDDDDAAAAAAAAAAADACCCSSSSSSSSDDDDDDKKKK",
    "...KKKKKKDDDDDAAAAAAAADACCCSSSSSSDDDDDKKKKKK.",
    ".....KKKKKKDDDDDAAAAAADACCCSSSDDDDDKKKKKKK...",
    "........KKKKKKDDDDDAAADASSSDDDDDDKKKKKK......",
    "..........KKKKKKDDDDDADSDDDDDDKKKKKK.........",
    ".............KKKKKKDDDDDDDDKKKKKKK...........",
    "...............KKKKKKDDDKKKKKKK..............",
    "..................KKKKKKKKKK.................",
    "....................KKKKK...................."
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
    const t = frame % 62;
    const turn = pulse(t, 6, 22, 28, 48);
    paint([facet0, facet1, facet2, facet3, facet4][Math.round(4 * turn)]);
    if (t >= 7 && t < 27) {
      const x = -12 + Math.round((t - 7) * 1.19);
      shine(x, -17, Math.round(2 * pulse(t, 6, 12, 20, 27)));
    }
    return canvas;
  };
})();
return screwnut_16bit;
},
function(){
const doorhinge_16bit = (() => {
  // 蝶番　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", H: "#883b20", J: "#ad531d", O: "#d97a12",
    T: "#f79f2a", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab",
    F: "#fffbd0"
  };

  const left = { x: -22, y: -19, rows: [
    "...KKKKKKKKKKKKKKKK...",
    "..KJJJJJJJJJJJJJJJJK..",
    ".KJYYYYYYYGGGGGGGGGJK.",
    "KHOOOOOOOOOOOOOOOOOJHK",
    "KHYOOOOOHHHOOOOOOOOJHK",
    "KHYTTTOHKKKHOOOOOOOJHK",
    "KHYTTTHK...KHOOOOOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGYJK...KJYGGGOOJHK",
    "KHYTGGYJKKKJYGGGGOOJHK",
    "KHYTGGGYJJJYGGGGGOOJHK",
    "KHYTGGGGYYYGGGGGGOOJHK",
    "KHYTGGGGGGGGGGGGGOOJHK",
    "KHYTGGGGHHHGGGGGGOOJHK",
    "KHYTGGGHKKKHGGGGGOOJHK",
    "KHYTGGHK...KHGGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGYJK...KJYGGGOOJHK",
    "KHYTGGYJKKKJYGGGGOOJHK",
    "KHYTGGGYJJJYGGGGGOOJHK",
    "KHYTGGGGYYYGGGGGGOOJHK",
    "KHYTGGGGGGGGGGGGGOOJHK",
    "KHYTGGGGHHHGGGGGGOOJHK",
    "KHYTGGGHKKKHGGGGGOOJHK",
    "KHYTGGHK...KHGGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGJK.....KJGGGOOJHK",
    "KHYTGYJK...KJYGGGOOJHK",
    "KHYTTTYJKKKJYOOOOOOJHK",
    "KHOOOOOYJJJYOOOOOOOJHK",
    "KHJOOOOOYYYOOOOOOOJJHK",
    ".KHJJJJJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKK..."
  ] };

  const right = { x: 1, y: -19, rows: [
    "...KKKKKKKKKKKKKKKK...",
    "..KJJJJJJJJJJJJJJJJK..",
    ".KJYYYYYYYGGGGGGGGGJK.",
    "KHOOOOOOOOOOOOOOOOOJHK",
    "KHYOOOOOOOOHHHOOOOOJHK",
    "KHYTTTOOOOHKKKHOOOOJHK",
    "KHYTTTOOOHK...KHOOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGYJK...KJYOOJHK",
    "KHYTGGGGGYJKKKJYGOOJHK",
    "KHYTGGGGGGYJJJYGGOOJHK",
    "KHYTGGGGGGGYYYGGGOOJHK",
    "KHYTGGGGGGGGGGGGGOOJHK",
    "KHYTGGGGGGGHHHGGGOOJHK",
    "KHYTGGGGGGHKKKHGGOOJHK",
    "KHYTGGGGGHK...KHGOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGYJK...KJYOOJHK",
    "KHYTGGGGGYJKKKJYGOOJHK",
    "KHYTGGGGGGYJJJYGGOOJHK",
    "KHYTGGGGGGGYYYGGGOOJHK",
    "KHYTGGGGGGGGGGGGGOOJHK",
    "KHYTGGGGGGGHHHGGGOOJHK",
    "KHYTGGGGGGHKKKHGGOOJHK",
    "KHYTGGGGGHK...KHGOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGJK.....KJOOJHK",
    "KHYTGGGGYJK...KJYOOJHK",
    "KHYTTTOOOYJKKKJYOOOJHK",
    "KHOOOOOOOOYJJJYOOOOJHK",
    "KHJOOOOOOOOYYYOOOOJJHK",
    ".KHJJJJJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKK..."
  ] };

  const pivot = { x: -7, y: -24, rows: [
    "..KKKKKKKKKKK..",
    ".KKKKKKKKKKKKK.",
    "KKKHJJJJJJJHKKK",
    "KKHYYYYGGGGGHKK",
    "KKHHJJJJJJJHHKK",
    "KKKHHHHHHHHHKKK",
    ".KKHTFYOOOJHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTYYOOOJHKK.",
    ".KKHTYYOOJJHKK.",
    ".KKHTTJJJJHHKK.",
    ".KKKHHHHHHHKKK.",
    ".KKKHJJJJJHKKK.",
    ".KKHYYYGGGGHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTYYOOOJHKK.",
    ".KKHTYYOOJJHKK.",
    ".KKHTTJJJJHHKK.",
    ".KKKHHHHHHHKKK.",
    ".KKKHJJJJJHKKK.",
    ".KKHYYYGGGGHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTYYOOOJHKK.",
    ".KKHTYYOOJJHKK.",
    ".KKHTTJJJJHHKK.",
    ".KKKHHHHHHHKKK.",
    ".KKKHJJJJJHKKK.",
    ".KKHYYYGGGGHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTYYOOOJHKK.",
    ".KKHTYYOOJJHKK.",
    ".KKHTTJJJJHHKK.",
    ".KKKHHHHHHHKKK.",
    ".KKKHJJJJJHKKK.",
    ".KKHYYYGGGGHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTFYOOOJHKK.",
    ".KKHTYYOOOJHKK.",
    ".KKHTYYOOJJHKK.",
    ".KKHTTJJJJHHKK.",
    "KKKHJJJJJJJHKKK",
    "KKHIIIIIIIIIHKK",
    "KKHHJJJJJJJHHKK",
    "KKKHHHHHHHHHKKK",
    ".KKKKKKKKKKKKK.",
    "..KKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 56;
    const fold = pulse(t, 2, 19, 23, 42);
    paint(left);
    const width = 1 - .78 * fold;
    if (fold > .2) {
      const x = 2 + Math.round(19 * width);
      for (let y = -18; y <= 18; y++) {
        span(x, y, 4, "K");
        if (Math.abs(y) < 18) span(x, y, 3, "J");
      }
    }
    stretch(right, 2, 0, width, 1 + .1 * fold, 0, Math.round(2 * fold));
    paint(pivot);
    return canvas;
  };
})();
return doorhinge_16bit;
},
function(){
const paintcan_16bit = (() => {
  // ペンキ缶　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", b: "#1a54b2",
    c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const can = { x: -23, y: -24, rows: [
    ".................KKKKKKKKKKKK..................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKKKKWWWWWWWWWAKKKKKKKKKKK........",
    "......KKKKKKWWWWWWWWWWWWWWWWWWWWWAAKKKKKK......",
    "....KKKKKWWWWWWWWWWBBBBBBBBBWWWWWWWWAAKKKKK....",
    "...KKKKWWWWWBBBBBBBBBBBBBBBBBBBBBBBWWWAAKKKK...",
    "..KKKWWWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWAAKKK..",
    ".KKKWWWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWAAKKK.",
    ".KKAWWWBBBBBBBBBBBdddcccccccccBBBBBBBBBBWAAAKK.",
    ".KKAWWBBBBBBddnnnnnnncccccccccccccccBBBBBAAAKK.",
    ".KKAAWWBBdddnWWWWWnnnnncccccccccccccccBBAAAAKK.",
    ".KKDAAAWddddccnnnnnnnccccccccccccccccccAAAADKK.",
    ".KKKDAAAAddddcccccccccccccccccccccccccAAAADKKK.",
    "..KKDDDAAAAAdddcccccccccccccccccccccAAAADDDKK..",
    "..KKDSADDAAAAAAAAAdddcccccccccAAAAAAAADDBSDKK..",
    "..KKDSAAADDDAAAAAAAAAAAAAAAAAAAAAAADDDBBBSDKK..",
    ".KKKDDDAAACWDDDDDDDAAAAAAAAADDDDDDDAABBBDDDKKK.",
    "KKKDDCDDAACWWCCCCAADDDDDDDDDASSSSSSAABBDDADDKKK",
    "KKDDCCCDDACWWCCCCAAAAAAAAAAAASSSSSSAABDDAAADDKK",
    "KKDCCCCCDACWWCCCCAAAAAAAAAAAASSSSSSAABDAAAAADKK",
    "KKDDCCCDDACWWCCCCAAAAAAAAAAAASSSSSSAABDDAAADDKK",
    "KKKDDCDDAACWWCCCCAAAAAAAAAAAASSSSSSAABBDDADDKKK",
    ".KKKDDDAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBDDDKKK.",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDSAAAACWWCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDDDDAACCCCCCCAAAAAAAAAAAASSSSSSAABBBBSDKK..",
    "..KKDDDDAAAAAAAAAAAAAAAAAAAAASSSSSSAAAASSSDKK..",
    "..KKDDDDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSDKK..",
    "..KKKDDDSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSDKKK..",
    "...KKDDDSSSSSSSSSSSAAAAAAAAASSSSSSSSSSSDDDKK...",
    "...KKKKDDDSSSCCCCCCCCCCCCCSSSSSSSSSSSDDDKKKK...",
    "....KKKKKDDDDSSSSSSSSSSSSSSSSSSSSSDDDDKKKKK....",
    "......KKKKKKDDDDDDDSSSSSSSSSDDDDDDDKKKKKK......",
    "........KKKKKKKKKKDDDDDDDDDDDKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".................KKKKKKKKKKKKK................."
  ] };

  const spill = { x: -14, y: -15, rows: [
    ".......ddd..............",
    "....ddddddddd...........",
    "..cdddddddddddcccccccc..",
    ".cnnddddddddddccccccccc.",
    ".cnnnddddddddddccccccccc",
    "ccdnWWnddddddddccccddccc",
    "ccddWWnndddddnnnnnddddc.",
    "cccdddnnndddddcccdddddd.",
    ".ccddddnnddddd...dddddd.",
    ".cccddddddddd....dddcdd.",
    "..cccccdddc.....dddddcd.",
    ".....ccc........dddddcc.",
    "................dddddcc.",
    "................cdddccc.",
    ".................cdccc..",
    "..................ccc..."
  ] };

  const drip = { x: -11, y: -9, rows: [
    "..cc...",
    ".ddcc..",
    "ddddcc.",
    "ddddccb",
    "ddddccb",
    "ddddccb",
    "ddddccb",
    "ddddccb",
    "ddddccb",
    "dWWdccb",
    "dWWdccb",
    "cWWcccb",
    "ccccccb",
    ".ccccb.",
    "..ccb..",
    "...b..."
  ] };

  const wire = { x: -20, y: -6, rows: [
    "DDD...................................DDD",
    "DAD...................................DAD",
    "DAD...................................DAD",
    "DAD...................................DAD",
    "DAD...................................DAD",
    "DADD.................................DDAD",
    "DDAD.................................DADD",
    ".DAD.................................DAD.",
    ".DADD...............................DDAD.",
    ".DACD...............................DAAD.",
    ".DDCDD.............................DDADD.",
    "..DCCD.............................DAAD..",
    "..DDCDD...........................DDADD..",
    "...DCCDD.........................DDADD...",
    "....DCCDD.......................DDAAD....",
    "....DDCCDD.....................DDAADD....",
    ".....DDCCDD...................DDAADD.....",
    "......DDCCDDD................DDAADD......",
    ".......DDCCCDDD...........DDDDADDD.......",
    ".........DDAAADDDD.....DDDDAAADD.........",
    "..........DDDAAAADDDDDDDAAAADDD..........",
    "............DDDDAAAAAAAAADDDD............",
    "...............DDDDDDDDDDD..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 56;
    const swing = Math.sin(t * Math.PI / 28);
    const amount = pulse(t, 1, 19, 27, 48);
    paint(can);
    span(Math.round(7 * swing) - 2, -14, 6, "n");
    paint(drip, 0, Math.round(5 * amount));
    paint(spill, 0, Math.round(swing));
    stretch(wire, 0, -5, 1, .87 - .29 * swing);
    return canvas;
  };
})();
return paintcan_16bit;
},
function(){
const pencilcase_16bit = (() => {
  // 筆箱　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Q: "#104a64",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff"
  };

  const caseBody = { x: -26, y: -14, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.....",
    "...KKKbbbddddddddddddddddddddddddddddddddddddaKKK....",
    "..KKKbbbddSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSbbaKKK...",
    ".KKKbbddddSSCCSCCSCCSCCSCCSCCSCCSCCSCCSCCSCCAbbaKKK..",
    "KKKbbdCCddSSCCSCCSCCSCCSCCSCCSCCSCCSCCSCCSCCAbbbaKKK.",
    "KKabddWWdDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAbbbaaKKK",
    "KKadddCCbDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbcbaaDKK",
    "KKadddCCbbbddddddddddddddddcccccccccccccccbbaacbaaDKK",
    "KKadddddbbbcccccccccccccccccccccccccccccccbbaacbaaDKK",
    "KKadddddbbbcccccccccccccccccccccccccccccccbbaacbaaDKK",
    "KKadcccdbbbcccccccccccccccccccccccccccccccbbaacbaaDKK",
    "KKadcccdbbbcccccccccccccccccccccccccccccccbbaacbaaDKK",
    "KKadcccdbbbcccccccccccccccccccccccccccccccbbaabbaaDKK",
    "KKadcccdbbbccdddddddddddddddddddddddddccccbbaabbaaDKK",
    "KKadcccdbbbcccccccccccccccccccccccccccccccbbaabbaaDKK",
    "KKabcccdbbbcccccccccccccccccccccccccccccccbbaabbaaDKK",
    "KKabcccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaabaaaDKK",
    "KKabcccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaDKK",
    "KKDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaDDKK",
    "KKDDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaDDDKK",
    "KKKDDabaaaaaaQQQQQQQQQQQQQQQQQQQQQQQQaaaaabbbbaDDDKKK",
    ".KKKDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDKKK.",
    "..KKKDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const zipper = { x: -4, y: -13, rows: [
    "..KKKKK....",
    ".KDBBBDK...",
    "KDWWWAADK..",
    "KDSSSSBDK..",
    "KDDADDDDK..",
    "KDDCAADDK..",
    ".KDACAADK..",
    ".KDACAADK..",
    ".KDAACAADK.",
    ".KDAAWWADK.",
    ".KDAAWWAADK",
    ".KDAADDAADK",
    ".KDAADDAADK",
    ".KDDAAAAADK",
    "..KDDAADDDK",
    "...KDDDKKK.",
    "....KKK...."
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
    const amount = pulse(t, 5, 23, 29, 48);
    const x = 15 - Math.round(27 * amount);
    paint(caseBody);
    for (let u = x; u < 17; u++) {
      const gap = Math.round((17 - x) * .20 * Math.sin(Math.PI * (u - x) / (17 - x)));
      for (let j = 0; j <= gap; j++) dot(u, -8 + j, j < 3 ? "K" : "a");
      dot(u, -7 + gap, u % 3 ? "A" : "S");
    }
    tilt(zipper, 0, -9, .36 * Math.sin(t * Math.PI / 15), x);
    return canvas;
  };
})();
return pencilcase_16bit;
},
function(){
const draftingtriangle_16bit = (() => {
  // 三角定規　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", A: "#abc7ea", W: "#ffffff", Q: "#104a64",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    n: "#a6f2ff"
  };

  const square = { x: -23, y: -24, rows: [
    ".KKKK............................................",
    "KKKKKK...........................................",
    "KKbbKKK..........................................",
    "KKbbbKKK.........................................",
    "KKbcbbKKK........................................",
    "KKbcdbbKKK.......................................",
    "KKbcdAQbKKK......................................",
    "KKbcdQAbbKKK.....................................",
    "KKbcQndAbbKKK....................................",
    "KKbQdnndAbbKKK...................................",
    "KKbcdWnndAQbKKK..................................",
    "KKbcdWnnnQAbbKKK.................................",
    "KKbcdWnnnddAbbKKK................................",
    "KKbcdWnnnddddbbKKK...............................",
    "KKbcdWnnndddddQbKKK..............................",
    "KKbcdWnnnddddQdbbKKK.............................",
    "KKbcdWnnndddQdddbbKKK............................",
    "KKbcdWnnnddQdddddbbKKK...........................",
    "KKbcdWnnndddddddddQbKKK..........................",
    "KKbcdWnndddddddddQdbbKKK.........................",
    "KKbcdWnnddddddddddddbbKKK........................",
    "KKbcdWnndddbdddndddddbbKKK.......................",
    "KKbcdWnndddbbdddndddddQbKKK......................",
    "KKbcdWnndddbKbdddndddQdbbKKK.....................",
    "KKbcdWnndddbKKbdddndQdddbbKKK....................",
    "KKbcdWnndddbKKKbdddQddddcbbKKK...................",
    "KKbcnWnndddbKKKKbdddnddddcQbKKK..................",
    "KKbcnnnndddbKKKKKbdddndddQcbbKKK.................",
    "KKbcnWnndddbKK.KKKbdddnddddcbbKKK................",
    "KKbcnWnndddbKK..KKKbdddnddddcbbKKK...............",
    "KKbcnWnndddbKK...KKKbdddnddddcQbKKK..............",
    "KKbcnWnndddbKK....KKKbdddndddQcbbKKK.............",
    "KKbcnWnndddbKK.....KKKbdddndQddcbbKKK............",
    "KKbcnnnddddbKK......KKKbdddQddddcbbKKK...........",
    "KKbcnnnddddbKK.......KKKbdddnddddcQbKKK..........",
    "KKbcnnnddddbKK........KKKbdddndddQcbbKKK.........",
    "KKbcnnnddddbKKKKKKKKKKKKKKbdddnddddcbbKKK........",
    "KKbcnnnddddbKKKKKKKKKKKKKKKbdddnddddcbbKKK.......",
    "KKbcnnnddddbbbbbbbbbbbbbbbbbbddddddddcQbKKK......",
    "KKbcnnnddddbbbbbbbbbbbbbbbbbbbdddddddQcbbKKK.....",
    "KKbcnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnQddcbbKKK....",
    "KKbcnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnQnnddcbbKKK...",
    "KKbcnnnnnnnnWWWWWWWWWWnnnnnnnnnnnnnnnnnndcQbKKK..",
    "KKbcnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnQcbbKKK.",
    "KKbcccccccccccccccccccccccccccccccccccccccccbbKKK",
    "KKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 30, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const angle = .07 * pulse(t, 5, 17, 20, 38);
    tilt(square, -20, 21, angle);
    if (t > 2 && t < 36) {
      const u = (t - 2) / 34;
      const x = -17 + 37 * u, y = x - 2;
      const px = -20 + Math.round((x + 20) * Math.cos(angle) - (y - 21) * Math.sin(angle));
      const py = 21 + Math.round((x + 20) * Math.sin(angle) + (y - 21) * Math.cos(angle));
      shine(px, py + 2, 2);
    }
    return canvas;
  };
})();
return draftingtriangle_16bit;
}
]);
