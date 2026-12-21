window.pixelBatch("2131-16bit",[
function(){
const waterdispenser_16bit = (() => {
  // ウォーターサーバー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", Z: "#008c9a",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    n: "#a6f2ff"
  };

  const unit = { x: -16, y: -26, rows: [
    ".......KKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKcccccccccccccccccKKK.....",
    "....KKKccnnnnnnnnnnnnddcccKKK....",
    "...KKKccnWWWWWnnnnnnnnddcccKKK...",
    "..KKKccdnWWWWWnnnnnnnndddcccKKK..",
    "..KKBcdddnnnnnnnnnnnndddddccBKK..",
    "..KKBbbddddddddddddddddcccbbBKK..",
    "..KKBcdWWddddddddddddddcccccBKK..",
    "..KKBcdWWddddddddddddddcccccBKK..",
    "..KKBcdWWddddddddddddddcccccBKK..",
    "..KKBcdWWddddddddddddddcccccBKK..",
    "..KKBcccccccccccccccccccccccBKK..",
    "..KKBbcnncccccccccccccccccbbBKK..",
    "..KKBBcnndddddddddddddddcccBBKK..",
    "..KKKBBccddddddddddddddcccBBKKK..",
    "...KKKBBcccccccccccccccccBBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBKKK....",
    "..KKKKKKBBBBBBBBBBBBBBBBBKKKKKK..",
    ".KKKKKKKKKKSAAAAAASSSSKKKKKKKKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDWWWWWWWWWWAAAAAAAAAAAAAAAAADKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSZZZSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSZZZSBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDAAADBBBBBBBBBBBBBBBBDDASSSBDKK",
    "KKDAADBSSSSSSSSSSSSSSSSBDDSSSBDKK",
    "KKDAADBSSSSSSSSSSSSSSSSBDDSSSBDKK",
    "KKDAADBSSSSSSSSSSSSSSSSBDDSSSBDKK",
    "KKDAADBSSSSSSSSSSSSSSSSBDDSSSBDKK",
    "KKDAADBSSSSSSSSSSSSSSSSBDDSSSBDKK",
    "KKDAADBSSDDDSSSSSSDDDSSBDDSSSBDKK",
    "KKDAADBSSDDDSSSSSSDDDSSBDDSSSBDKK",
    "KKDAADDBBBBBBBBBBBBBBBBDDDSSSBDKK",
    "KKDAAACCCCCCCCCCCCCCCCCCCASSSBDKK",
    "KKDAABWDDDDDDDDDDDDDDDDDWBSSSBDKK",
    "KKDAABAAAAAAAAAAAAAAAAAASBSSSBDKK",
    "KKDAABACCCCCCCCCCCCCCCCCSBSSSBDKK",
    "KKDAABACWWWCCCCCCCCCCCCCSBSSSBDKK",
    "KKDAABACWWWCCCCCCCCCCCCCSBSSSBDKK",
    "KKDAABACWWWCCCCCCCCCCCCCSBSSSBDKK",
    "KKDAABACWWWCCCCCCCCCCCCCSBSSSBDKK",
    "KKDAABACWWWCCCCCCCCCCCCCSBSSSBDKK",
    "KKDAABACCCCCBBBBBBBBCCCCSBSSSBDKK",
    "KKDAABSAAAAAAAAAAAAAAAASSBSSSBDKK",
    "KKDAABBSSSSSSSSSSSSSSSSSBBSSSBDKK",
    "KKDBAABBBBBBBBBBBBBBBBBBBAAABBDKK",
    "KKKDBKKKKKBBBBBBBBBBBBBKKKKKBDKKK",
    ".KKKDKKKKKDDDDDDDDDDDDDKKKKKDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const hot = { x: -10, y: -2, rows: [
    "..KKKK..",
    ".KMEEMK.",
    "KMWWPPMK",
    "KMRRREMK",
    "KMPPPEMK",
    "KMPPPMMK",
    ".KPPPMK.",
    "..KKKK.."
  ] };

  const cold = { x: -1, y: -2, rows: [
    "..KKKK..",
    ".KabbaK.",
    "KannddaK",
    "KacccbaK",
    "KadddbaK",
    "KadddaaK",
    ".KdddaK.",
    "..KKKK.."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tap = Math.round(2 * pulse(t, 5, 10, 23, 28));
    paint(unit);
    paint(hot);
    paint(cold, 0, tap);
    for (let i = 0; i < 3; i++) {
      const rise = t - 9 - i * 6;
      if (rise < 0 || rise > 15) continue;
      const x = 1 + Math.round(2 * Math.sin(rise / 3 + i));
      const y = -9 - Math.round(.83 * rise);
      disk(x, y, 1 + i % 2, "c");
      disk(x, y, i % 2, "n");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return waterdispenser_16bit;
},
function(){
const condenserunit_16bit = (() => {
  // エアコンの室外機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", O: "#e67926",
    G: "#ffbf24", X: "#1adac3"
  };

  const body = { x: -26, y: -19, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK...",
    "KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWSKKK..",
    "KKBCWWWWWWWWWWWWWSSSSSWWWWWWWWWWWWWWWWWWWWWCCAASBKK..",
    "KKBCCCCCCCCCCCSSSDDDDDSSSCCCCCCCCCCACCCCCCCCCAASBKK..",
    "KKBCCCCCCCCCSSDDDKKKKKDDDSSCCCCCCCCAWCCCCCCCCAASBKK..",
    "KKBCCCCCCCSSDDKKKKKKKKKKKDDSSCCCCCCAWCCBBBCCCAASBKK..",
    "KKBCCCCCCSSDKKKKKKKKKKKKKKKDSSCCCCCAWCBXXXBCCAASBKK..",
    "KKBCCCCCSSDKKKKKKKKKKKKKKKKKDSSCCCCAWCBXXXBCCAASBKK..",
    "KKBCCCCCSDKKKKKKKKKKKKKKKKKKKDSCCCCAWCCBBBCCCAASBKK..",
    "KKBCCCCSDKKKKKKKKKKKKKKKKKKKKKDSCCCAWCCCCCCCCAASBKK..",
    "KKBCCCCSDKKKKKKKKKKKKKKKKKKKKKDSCCCAWCCCCCCCCAASBKK..",
    "KKBCCCSDKKKKKKKKKKKKKKKKKKKKKKKDSCCAWCCSSSSCCAASBKK..",
    "KKBCCCSDKKKKKKKKKKKKKKKKKKKKKKKDSCCAWCCCCCCCCAASBKK..",
    "KKBCCCSDKKKKKKKKKKKKKKKKKKKKKKKDSCCAWCCCCCCCCAASBKK..",
    "KKBCCSDKKKKKKKKKKKKKKKKKKKKKKKKKDSCAWCCSSSSCCAASBKK..",
    "KKBCCSDKKKKKKKKKKKKKKKKKKKKKKKKKDSCAWCCCCCCCCAASBKK..",
    "KKBCCSDKKKKKKKKKKKKKKKKKKKKKKKKKDSCAWCCCCCCCCAASBKK..",
    "KKBCCSDKKKKKKKKKKKKKKKKKKKKKKKKKDSCAWCCSSSSCCAASBKK..",
    "KKBCCSDKKKKKKKKKKKKKKKKKKKKKKKKKDSCAWCCCCCCCCAASBKK..",
    "KKBCCCSDKKKKKKKKKKKKKKKKKKKKKKKDSCCAWCCCCCCCCAASBKK..",
    "KKBCCCSDKKKKKKKKKKKKKKKKKKKKKKKDSCCAWCCCCCCCCAASBKKK.",
    "KKBCCCSDKKKKKKKKKKKKKKKKKKKKKKKDSCCAWCCCCCCCCABBBBKKK",
    "KKBCCCCSDKKKKKKKKKKKKKKKKKKKKKDSCCCAWCCCCCCCCABBOOOKK",
    "KKBCCCCSDKKKKKKKKKKKKKKKKKKKKKDSCCCAWCCCCCCCCABBOOOKK",
    "KKBCCCCCSDKKKKKKKKKKKKKKKKKKKDSCCCCAWCCCCCCCCABBOOOKK",
    "KKBCCCCCSSDKKKKKKKKKKKKKKKKKDSSCCCCAWCCCCCCCCABBBBKKK",
    "KKBCCCCCCSSDKKKKKKKKKKKKKKKDSSCCCCCAWCCCCCCCCABBGGGKK",
    "KKBCCCCCCCSSDDKKKKKKKKKKKDDSSCCCCCCAWCCCCCCCCABBGGGKK",
    "KKBCCCCCCCCCSSDDDKKKKKDDDSSCCCCCCCCAWCCCCCCCCABBGGGKK",
    "KKBSCCCCCCCCCCSSSDDDDDSSSCCCCCCCCCCACCCCCCCCAABBBBKKK",
    "KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKKK.",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK..",
    "..KKKKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDKKKKK....",
    "...KKKDBBBBBDDKKKKKKKKKKKKKKKKKKKKKKDBBBBBDDKKKK.....",
    "....KKDDDDDDDDKK..................KKDDDDDDDDKK.......",
    "....KKKKKKKKKKKK..................KKKKKKKKKKKK.......",
    ".....KKKKKKKKKK....................KKKKKKKKKK........"
  ] };

  const rotor = { x: -11, y: -11, rows: [
    "...........BBB........",
    "........BBSSSBBB......",
    "........BSSSSSSSBB....",
    "........SSSSSSSBBB....",
    ".......BBSSSSBBBBB....",
    ".......BBSSBBBBB......",
    "........BBBBBBB.......",
    "........BBBBBB........",
    ".........BBBBB........",
    "..B......BBBB.........",
    "BBBB..........BB......",
    "BBBBBBBBBB...BBBBBB...",
    "BSBBBBBBBB...BBBBSSSB.",
    ".SSSBBBBBBB.BBBBBSSSBB",
    ".BSSSBBBBBB..BBBBSSSSB",
    ".BSSSSSBBB....BBBSSSSB",
    ".BBSSSSSBB....BBBSSSB.",
    "..BSSSSSB......BBSSSB.",
    "...BBSSB.......BBSSB..",
    "....BB........BBBSB...",
    "..............BBBB....",
    "...............BB....."
  ] };

  const wire = { x: -20, y: -14, rows: [
    "...........AAAAA...........",
    "........AAA..A..AAA........",
    "......AA.....A.....AA......",
    ".....A.......A.......A.....",
    "....A......SSASS......A....",
    "...A.A...SS..A..SS...A.A...",
    "..A...ASS....A....SSA...A..",
    "..A...SA....SAS....AS...A..",
    ".A....S.A.SS.A.SS.A.S....A.",
    ".A...S...A..SSS..A...S...A.",
    ".A...S..S.AAAASSA.S..S...A.",
    "A...S...S.ACCAASS.S...S...A",
    "A...S..S.DSAAASSSD.S..S...A",
    "AAAAAAAAADSSSSSSSDAAAAAAAAA",
    "A...S..S.DDSSSSSDD.S..S...A",
    "A...S...S.DDSSSDD.S...S...A",
    ".A...S..S.ADDDDDA.S..S...A.",
    ".A...S...A..DDD..A...S...A.",
    ".A....S.A.SS.A.SS.A.S....A.",
    "..A...SA....SAS....AS...A..",
    "..A...ASS....A....SSA...A..",
    "...A.A...SS..A..SS...A.A...",
    "....A......SSASS......A....",
    ".....A.......A.......A.....",
    "......AA.....A.....AA......",
    "........AAA..A..AAA........",
    "...........AAAAA..........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(body);
    const angle = Math.PI * (1 - Math.cos(Math.PI * t / 48));
    tilt(rotor, 0, 0, angle, -7, -1);
    paint(wire);
    return canvas;
  };
})();
return condenserunit_16bit;
},
function(){
const soupspoon_16bit = (() => {
  // れんげ　12fps・38コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", S: "#788eb7", A: "#abc4e5", C: "#daeefe",
    W: "#fffefb", b: "#1a54b2"
  };

  const spoon = { x: -26, y: -24, rows: [
    ".............................................KKKK....",
    "..........................................KKKKKKKKK..",
    "........................................KKKKKKWWKKKK.",
    ".......................................KKKKWWWWCCSKKK",
    "......................................KKKWWWWWWCCCSKK",
    "......................................KKWWWWWWWCCASKK",
    ".....................................KKKWWWWWCCCASSKK",
    "....................................KKKWWWWWCCCAASKKK",
    "....................................KKWWWWWCCCAASSKK.",
    "...................................KKKWWWWWCCAAASSKK.",
    "...................................KKWWWWWCCAAASSKKK.",
    "..................................KKKWWWWCCCAAASSKK..",
    ".................................KKKWWWWWCCAAASSKKK..",
    ".................................KKWWWWWCCCAASSKKK...",
    "................................KKKWWWWCCCAAASSKK....",
    "...............................KKKWWWWCCCAAASSKKK....",
    "...............................KKWWWWWCCCAASSKKK.....",
    ".............................KKKKWWWWCCCAAASSKK......",
    "............................KKKKWWWWCCCAAASSKKK......",
    "..........................KKKKWWWWWWCCCAAASKKK.......",
    "............KKKKKKKKKKKKKKKKKWWWWWWWCCAAASKKK........",
    "........KKKKKKKKKKKKKKKKKKKWWWWWWWWWCCAASSKK.........",
    "......KKKKKKKCCCCCCCCCCCCCCCCWWWWWAACAAASKKK.........",
    "....KKKKKCCCCbbbbbbbCWWWWWWWWWWWAAAAAAASKKK..........",
    "...KKKKCCbbbbbbbbbbbbbbbCWWWWWAAAAAAAASSKK...........",
    "..KKKCCbbbWWWWSSSSSWWWWbbWWWAAAAAAAAAASKKK...........",
    ".KKKCbbbWWSSSSSSSSSSSSSWWbbAAAAAAAAAASKKK............",
    ".KKCbbWWSSSSSAAAAAAASSSSSWWAACAAAAAASKKK.............",
    "KKKCbWWSSAAAAAAAAAAAAAAASSWWbCAAAASSKKK..............",
    "KKCbbWSAAAAAACCCCCCCAAAAAASWbbCASSKKKK...............",
    "KKCbbWSAACWWWCCCCCCCCCCCAASWbbCASKKKK................",
    "KKCbbWAAWWWWWWWCCCCCCCCCCAAWbbCSSKK..................",
    "KKKCbWWWWWWWWWWWCCCCCCCCCCWWbCASKKK..................",
    "KKSCbbWAWWWWWWWCCCCCCCCCCAWbbCSSKK...................",
    "KKSSCbbbWCWWWCCCCCCCCCCCWbbbCASKKK...................",
    "KKSSSCCbbbWWWCCCCCCCWWWbbbCCASSKK....................",
    "KKKSSSACCbbbbbbbbbbbbbbbCCAAASKKK....................",
    ".KKSSSACCCCCCbbbbbbbCCCCAAAASSKK.....................",
    ".KKSSSSCCCAAACCCCCCCAAAAAASSSKKK.....................",
    ".KKKSSSCCCCCCAAAAAAAAAAASSSSKKK......................",
    "..KKKSSSACCCCAAAAAAAAASSSSKKKK.......................",
    "...KKKSSSSSSSAAAAAAASSSSSKKKK........................",
    "....KKKKSSSSSSSSSSSSSSSSKKK..........................",
    ".....KKKKSSSSSSSSSSSSSKKKK...........................",
    ".......KKKKKKKKKKKKKKKKKK............................",
    "........KKKKKKKKKKKKKKK.............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const t = frame % 38;
    const scoop = pulse(t, 3, 14, 16, 32);
    const lift = Math.round(5 * scoop);
    tilt(spoon, 17, -15, .15 * scoop, 0, Math.round(2 * scoop));
    if (scoop > 0) span(-16 + lift, 7 - lift, 4, "W");
    return canvas;
  };
})();
return soupspoon_16bit;
},
function(){
const floursieve_16bit = (() => {
  // 粉ふるい　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const cup = { x: -25, y: -21, rows: [
    ".............KKKKKKKKKKKK.........................",
    ".......KKKKKKKKKKKKKKKKKKKKKKKK...................",
    "....KKKKKKKKKKWWWWWWWWWCKKKKKKKKKK................",
    "..KKKKKKWWWWWWWDDDDDDDDDWWWWWCKKKKKK..............",
    ".KKKKWWWWDDDDDDDDDDDDDDDDDDDDDWWCKKKK.............",
    ".KKWWWWDDDDDDDDDBBBBBBBBBDDDDDDDWWCKKK............",
    "KKKWWWDDDDBBBBBBBBBBBBBBBBBBBBBDDWCCKKK...........",
    "KKWWWDDDBBBBBBBBBBBBBBBBBBBBBBBBBDWCCKK...........",
    "KKCWWWDBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCKK...........",
    "KKCWWWWDBBBBBBBBBBBBBBBBBBBBBBBBBWCCCKKKKKKKKK....",
    "KKSCCWWWWDBBBBBBBBBBBBBBBBBBBBBWCCCCSKKKKKKKKKK...",
    "KKKSCCCCWWWWWWWDBBBBBBBBBWWWWCCCCCCSKKBBBBBBBKKK..",
    ".KKBSSCCCCCCCCWWWWWWWWWCCCCCCCCCCSSBKCCCCCCCCBKKK.",
    ".KKBAASSSCCCCCCCCCCCCCCCCCCCCCSSSBABBCCCCCCCCABKKK",
    ".KKBAACCWSSSSSSCCCCCCCCCSSSSSSSBBBABAAAASSSSCCABKK",
    ".KKBASSSSSSSSSSSSSSSSSSSSSSSSSSSSBABAAASSSSSCCABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKKKKKKKSCCABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKKKKKKKSCCABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKK...KKSCCABKK",
    ".KKBAACCWWCCAAADDDDDDCAAAAASSSSBBBABKK...KKSCCABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKK...KKSCCABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKK...KKSCCABKK",
    ".KKBAACCWWCCAAADDDDCCCAAAAASSSSBBBABKK...KKSCCABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKK...KKSCCABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKK...KKSSSABKK",
    ".KKBAACCWWCCAAADDDDDDCAAAAASSSSBBBABKKKKKKKSSSABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKKKKKKKSSSABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABAAASSSSSSSABKK",
    ".KKBAACCWWCCAAADDDDCCCAAAAASSSSBBBABAAASSSSSSSABKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABBAAASSSSSABKKK",
    ".KKBAACCWWCCAAAAAACCCCAAAAASSSSBBBABKBAAAAAAABKKK.",
    ".KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKBBBBBBBKKK..",
    ".KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBKKKKKKKKKKK...",
    ".KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKKKKKKKKK....",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK............",
    ".KKSAACDADDADDADDADDADDADDADDADDSSASKK............",
    ".KKBSSSDADDADDADDADDADDADDADDADDSSSBKK............",
    ".KKKBSSDADDADDADDADDADDADDADDADDSSBKKK............",
    "..KKBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBKK.............",
    "..KKKKBBBBBBBBSSSSSSSSSSSBBBBBBBBKKKK.............",
    "...KKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKK..............",
    ".....KKKKKKKKKKBBBBBBBBBKKKKKKKKKK................",
    "........KKKKKKKKKKKKKKKKKKKKKKK...................",
    "..............KKKKKKKKKKK........................."
  ] };

  const lever = { x: 11, y: -7, rows: [
    "..KK..",
    ".KDDK.",
    "KDWWDK",
    "KDSBDK",
    "KDSBDK",
    "KDSBDK",
    "KDSBDK",
    "KDSBDK",
    "KDSBDK",
    "KDSBDK",
    "KDSBDK",
    "KDBBDK",
    "KDDDDK",
    ".KDDK.",
    "..KK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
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
    const t = frame % 40;
    const press = pulse(t, 4, 10, 12, 17) + pulse(t, 18, 23, 24, 30);
    paint(cup);
    paint(lever, Math.round(3 * press));
    const angle = Math.PI * (Math.min(1, Math.max(0, (t - 4) / 9)) + Math.min(1, Math.max(0, (t - 18) / 7)));
    const x = Math.round(10 * Math.cos(angle));
    const y = Math.round(2 * Math.sin(angle));
    stroke(-6 - x, -14 - y, -6 + x, -14 + y, 2, "A");
    disk(-6, -14, 2, "S");
    span(-7, -15, 2, "W");
    return canvas;
  };
})();
return floursieve_16bit;
},
function(){
const earthenpot_16bit = (() => {
  // 土鍋　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", C: "#9cb3ccc2", W: "#fffefcea",
    j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", G: "#ffbf55", I: "#ffd588", F: "#fff1c0"
  };

  const pot = { x: -27, y: -15, rows: [
    "....................KKKKKKKKK..........................",
    "................KKKKKKKKKKKKKKKKK......................",
    "..............KKKKKKKJJJJJJJKKKKKKK....................",
    "............KKKKKJJJJJJJJJJJJJJJKKKKK..................",
    "...........KKKKJJJJJJJJJJJJJJJJJJJKKKKKK...............",
    "..........KKKJJJOOOJJJJJJJJJJJJJJJJJKKKKKK.............",
    ".........KKKJJOOOOOOOJJJJJJJJJJJJJJJJHHKKKKK...........",
    "........KKKJOOOOOOOOOOOJJJJJJJJJJJJJJJHHHKKKK..........",
    ".......KKKJOOOOOOOOOOOKKKKKKKKKKKJJJJJJHHHDKKK.........",
    ".......KKJJOOOOKKKKKKKKKKKKKKKKKKKKKKKKKHHHHKKK........",
    "..KKKKKKKJOOKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHKKKKKKKK..",
    ".KKKKKKKJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHKKKKKKKK.",
    "KKKTTTTJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKOOOOJJKKK",
    "KKJTTTTJJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJOOOOJJJKK",
    "KKJJJJJJJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJJJJJJKK",
    "KKHJJJJJJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHJJJJJJHKK",
    "KKHHHHHHHHJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJHHHHHHHHKK",
    "KKKHHHHHHjJJJJJKKKKKKKKKKKKKKKKKKKKKKKKKJJJJJjHHHHHHKKK",
    ".KKKHHHHjjjjjjJJJJJJJJKKKKKKKKKKKJJJJJJJJjjjjjjHHHHKKK.",
    "..KKKKDHHHjjjjjjjjjjjJJJJJJJJJJJJJjjjjjjjjjjjHHHDKKKK..",
    "...KKKDDHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHDDKKK...",
    "....KKKDHJJHHHHHHHHHHHjjjjjjjjjjjHHHHHHHHHHHHHHDKKK....",
    ".....KKDDHJTTTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDKK.....",
    ".....KKKDHHTTTTOOOOOOOHHHHHHHHHHHJJJJJHHHHHHHHDKKK.....",
    "......KKDDHHJJOOOOOOOJJJJJJJJJJJJJJJJHHHHHHHHDDKK......",
    "......KKKDDHHJJJOOOJJJJJJJJJJJJJJJJJHHHHHHHHDDKKK......",
    ".......KKKDDDHHJJJJJJJJJJJJJJJJJJJHHHHHHHHDDDKKK.......",
    "........KKKDDDHHHJJJJJJJJJJJJJJJHHHHHHHHHDDDKKK........",
    ".........KKKDDDDHHHHHJJJJJJJHHHHHHHHHHHDDDDKKK.........",
    "..........KKKKDDDDDHHHHHHHHHHHHHHHHHDDDDDKKKK..........",
    "...........KKDDDDDDDDDDDHHHHHHHDDDDDDDDDDDKK...........",
    "...........KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...........",
    "............KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const lid = { x: -21, y: -21, rows: [
    ".................KKKKKKKK..................",
    "...............KKTTTTTTTJKKK...............",
    "..............KTTIFFFITTTTJJK..............",
    ".............KTTIIFFFIITTTTJK..............",
    ".............KHTTIIIIITTTTJJHK.............",
    "..............KHHTTTTTTTJHHHK..............",
    "...............KHHHHHHHHHHHK...............",
    "............KKKKJHHHHHHHHHJKKKK............",
    ".........KKKIIIJJHHHHHGGHHJJIIIKKK.........",
    ".......KKIFFFFJJJJHHHHHHHJJJJIIIIIKK.......",
    "......KIFFFFFFFJJJJJJJJJJJJJFIIIIIIIK......",
    ".....KFFFFFFFFFFJJJJJJJJJJJFFFFIIIIIIK.....",
    "....KIFFWWWWWFFFFFFJJJJJFFFFFFFIIIIIIIK....",
    "...KIFFFWWWWWFFFFFFFFFFFFFFFFFHHHIIIIIIK...",
    "..KKIIFFFFFFFFFFFFFFFFFFFFFFFHHKKHIIIIIKK..",
    ".KITIIFFFFFFFFFFFFFFFFFFFFFFFFHHHIIIIIITIK.",
    ".KITOIIIFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIOTIK.",
    "KIITTOIIIIFFFFFFFFFFFFFFFFFIIIIIIIIIIOTTIIK",
    "KHIITTOIIIIIIIIFFFFFFFIIIIIIIIIIIIIIOTTIIHK",
    "KHIIIITTOIIIIIIIIIIIIIIIIIIIIIIIIIOTTIIIIHK",
    ".KHHIIIITTTOIIIIIIIIIIIIIIIIIIIOTTTIIIIHHK.",
    "..KHHHIIIIITTTTTTIIIIIIIIITTTTTTIIIIIHHHK..",
    "...KKHHHHIIIIIIIITTTTTTTTTIIIIIIIIHHHHKK...",
    ".....KKHHHHHHHHHIIIIIIIIIIIHHHHHHHHHKK.....",
    ".......KKKHHHHHHHHHHHHHHHHHHHHHHHKKK.......",
    "..........KKKKKKKHHHHHHHHHKKKKKKK..........",
    ".................KKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 37, 1, 1);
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
    const t = frame % 44;
    paint(pot);
    const heat = pulse(t, 4, 11, 13, 17) + .7 * pulse(t, 17, 20, 21, 24);
    tilt(lid, -16, -3, -.065 * heat, 0, -Math.round(heat));
    for (let i = 0; i < 2; i++) {
      const age = t - i * 9 - 2;
      if (age < 1 || age > 21) continue;
      for (let j = Math.max(0, age - 11); j < Math.min(16, age); j++) {
        const x = 11 + Math.round(j * .32 + Math.sin((j + i * 3) * .56) * 2);
        span(x, -10 - j, j < 10 ? 2 : 3, j < 8 ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return earthenpot_16bit;
},
function(){
const tableknife_16bit = (() => {
  // テーブルナイフ　12fps・38コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const knife = { x: -26, y: -26, rows: [
    ".........................................KKKKKKK....",
    ".......................................KKKKKKKKKK...",
    ".....................................KKKKKBCCBBKKK..",
    "...................................KKKKKBCWWCCCCKKK.",
    "..................................KKKKBCWWWWCCCCBKKK",
    ".................................KKKBCWWWWWCCCCAABKK",
    "................................KKKBCWWWWCCCCAAACBKK",
    "...............................KKKBCWWWCCCAAAAACSSKK",
    "..............................KKKBCWWWCCAAAAAACSSBKK",
    ".............................KKKBCWWWCCAAAAAACSSSBKK",
    "............................KKKBCWWWCCAAAAAACSSSBKKK",
    "............................KKBCWWWCCAAAAAACSSSSBKK.",
    "...........................KKKCWWWCCAAAAAACSSSSBKKK.",
    "..........................KKKCWWWCCAAAAAACSSSSSBKK..",
    ".........................KKKCWWWCCAAAAAACSSSCSBKKK..",
    "........................KKKCWWWCCAAAAAACSSSCSBKKK...",
    ".......................KKKCWWWCCAAAAAACSSSCSBBKK....",
    "......................KKKCWWWCCAAAAAASSSSCSBBKKK....",
    "...................KKKKKCWWWCCAAAAAAASSSCSBBKKK.....",
    "..................KKKKKCWWWCCAAAAAAASSSCSBBKKK......",
    "..................KKDDCWWWCCAAAAAAASSSCSBBKKK.......",
    "..................KKWWDWWCCAAAAAAASSSCSBBKKK........",
    ".................KKKWWWDCCCCAAAAASSSCBBBKKK.........",
    "................KKKDDWWWDCCCCCAASSSCBBBKKK..........",
    "...............KKKDDSAWWWDCCCCSSSSCBBKKKK...........",
    "..............KKKDDSAAAWWSDCCSSSSCBBKKKK............",
    "..............KKDDSAAAAASSSDBSSSCBBKKK..............",
    ".............KKKDSACCAAAASSSDBBCBBKKK...............",
    "............KKKDSACCCAAAAASSSDBBBKKK................",
    "...........KKKDSACCCAAAAASSSSSDBKKK.................",
    "..........KKKDSACCCAAAAASSSDSSDKKK..................",
    ".........KKKDSACCCAAAAASSSDDKKKKK...................",
    "........KKKDDACCCAAAAASSSDDKKKKK....................",
    ".......KKKDDSCCCAAAAASSSDDKKK.......................",
    "......KKKDDSCCCAAAAASSSSDDKK........................",
    ".....KKKDDSCCCAAAAASSSSDDKKK........................",
    ".....KKDDSWCCAAAAASSSSDDKKK.........................",
    "....KKKDSWCCAAAAASSSSDDKKK..........................",
    "...KKKDSWCCAAAAASSSSDDKKK...........................",
    "..KKKDSWCCAAAAASSSSDDKKK............................",
    ".KKKDSWCCAAAAASSSSDDKKK.............................",
    "KKKDSWCCAAAAASCSSDDKKK..............................",
    "KKDDSCCAAAAASCSSDDKKK...............................",
    "KKDDAAAAAAASCSSSDKKK................................",
    "KKDSAAAAAASCSSSDDKK.................................",
    "KKDSSAAAASCSSSDDKKK.................................",
    "KKDDSSSASCSSSDDKKK..................................",
    "KKDDSSSSSSSSDDKKK...................................",
    "KKKDDSSSSDDDDKKK....................................",
    ".KKKDDDDDDDKKKK.....................................",
    "..KKKKDDKKKKKK......................................",
    "...KKKKKKKKK........................................",
    ".....KKKK..........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 32, 1, 1);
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
    const t = frame % 38;
    const draw = Math.round(3 * pulse(t, 4, 16, 18, 31));
    paint(knife, -draw, draw);
    if (t > 9 && t < 23) {
      const x = t - 2 - draw;
      stroke(x - 2, -x - 3, x + 2, -x + 1, 2, "W");
    }
    return canvas;
  };
})();
return tableknife_16bit;
},
function(){
const embroideryhoop_16bit = (() => {
  // 刺繍枠　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#ffbf55", Y: "#fff393",
    I: "#ffd588", F: "#fff1c0", w: "#f1ddc3"
  };

  const folds = { x: -26, y: -21, rows: [
    "............................KKKKKKK..................",
    ".....................KKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKKKKKKKKKIIIIIKKKKKK.............",
    ".....KKKKKKKKKKKKKKKKKIIIIIIIIIIIIIIKKKKKK...........",
    "....KKKKKKKKKIIIIIIIIIIIIIIIIIIIIIIIIIIKKKKK.........",
    "....KKFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKKK........",
    "....KKFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIKK........",
    "...KKKFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIKKK.......",
    "...KKJFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIKK.......",
    "...KKJFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKK......",
    "...KKJFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKK......",
    "...KKIFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKK.....",
    "...KKIFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKK.....",
    "..KKKFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKK....",
    "..KKJFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITIIIKK....",
    "..KKJFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITIIIKK....",
    "..KKJFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIIKKK...",
    "..KKJFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITIIJKK...",
    ".KKKJFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIIKK...",
    ".KKJIFFIFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIIKKK..",
    ".KKJIIIFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTIJKK..",
    ".KKJIIFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIJKK..",
    "KKKJIFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIKK..",
    "KKJIFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIKKK.",
    "KKJIIIFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTJKK.",
    "KKKJIIIIFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITJKK.",
    ".KKKJIIIIIFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKK",
    "..KKJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKK",
    "..KKKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKK",
    "...KKJIIFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKKK",
    "..KKKIIIFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKKK.",
    "..KKJIIFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJKK..",
    "..KKJIIFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKKK..",
    "..KKJIFFFFFFIITIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKKK...",
    ".KKKIIIIFFFFFTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKKK....",
    ".KKJIIIIIIFFFTTTTIIIIIIIIIIIIIIIIIIIITIIIIIIJJKK.....",
    ".KKJJJJJIIIITTTTTTIIIIIIIIIIIIIIIIIITTTIIIIIJJKK.....",
    ".KKKKJJJJJJIITTTTTIIIIIIIIIIIIIIIIIITTTIIIIIJJKK.....",
    "..KKKKKKKJJJIIITTTTIIIIIIIIIIIIIIIITTTTTIIIIJJKK.....",
    "....KKKKKKJJIIIIITTTIIIIIIIIIIIIIITTTTTJIIIIJKKK.....",
    "........KKKJJIIIIIITTIIIIIIIIIIIITTTTJJJJJJJJKK......",
    ".........KKJJIIIIIJJJJJJIIIIIIIIITTJKKJJJJJJJKK......",
    ".........KKKJJJJJJJJJJJJJJIIIIIITJJKKKKKKKJJJKK......",
    "..........KKJJJJJKKKKKKJJJJJJIIJJJKKKKKKKKKKKKK......",
    "..........KKKKKKKKKKKKKKKKJJJJJJKKKK.....KKKKK.......",
    "...........KKKKKKK....KKKKKKKJJKKKK..................",
    ".........................KKKKKKKK....................",
    "............................KKKK....................."
  ] };

  const hoop = { x: -20, y: -24, rows: [
    "..............KKKK.....KKK...............",
    "..........KKKKKKGGKKKKKGKKKKK............",
    ".........KAAAAKKGGAAAAAGKKAABK...........",
    ".........KBBBBKKGGBBBBBGKKBBBK...........",
    ".........KBBBBKKGGBBBBBGKKBBBK...........",
    "..........KKKKKKGGHHHHHGKKHKK............",
    "...........KKKKKHHOOOOOHKKHKKK...........",
    "..........KHHIIHHOGGGGGOHHOHHHK..........",
    "........KKHIIIIIGOOOOOOOGGGOOHHKK........",
    ".......KHIIIIIIOOFFFFFIHOOOGGOOHHK.......",
    "......KHIIIIIIFFFFFFFFFFFIHOOGGOHHK......",
    ".....KHIIIIIFFFWWWWWFFFFFFFIHOGGOHHK.....",
    "....KHIIIIOFWWWWWWWWWWWFFFFFFIOOGGHHK....",
    "....KIIIIOFWwWWwWWwWWwWWwFFwFFIOOGGHK....",
    "...KIIIIOFWWWWWWWWWWWWWWWFFFFFFIOGGOHK...",
    "..KIIIIOFWWWWWWWWWWWWWWWWWFFFFFIIOGGHHK..",
    "..KIIIOFWwWWwWWwWWwWWwWWwWWwFFwFIHOGGHK..",
    ".KIIIIOFWWWWWWWWWWWWWWWWWWWFFFFFIIOGGHK..",
    ".KIIIOFFWWWWWWWWWWWWWWWWWWWFFFFFFIIOGGHK.",
    ".KIIIOFWWwWWwWWwWWwWWwWWwWWwFFwFFIIOGGHK.",
    "KIIIIOFWWWWWWWWWWWWWWWWWWWWWFFFFFIIOGGHK.",
    "KIIIOFFWWWWWWWWWWWWWWWWWWWWWFFFFFFIHOGOHK",
    "KHIGOFFFWwWWwWWwWWwWWwWWwWWwFFwFFwIIOGGHK",
    "KHGGOFFFWWWWWWWWWWWWWWWWWWWFFFFFFFIIOGGHK",
    "KHGGOFFFWWWWWWWWWWWWWWWWWWWFFFFFFFIIOGGHK",
    "KHGGOFFFFwWWwWWwWWwWWwWWwWFwFFwFFwIIOGGHK",
    "KHGGOIFFFFWWWWWWWWWWWWWWWFFFFFFFFIIIOGGHK",
    "KHOGOHFFFFFWWWWWWWWWWWWWFFFFFFFFFIIHOGOHK",
    "KHHGGOFFFwFFwWWwWWwWWwWFwFFwFFwFFwIOGGHHK",
    ".KHGGOIFFFFFFFFWWWWWFFFFFFFFFFFFIIIOGGHK.",
    ".KHGGOIFFFFFFFFFFFFFFFFFFFFFFFFFIIIOGGHK.",
    ".KHHGGOIFwFFwFFwFFwFFwFFwFFwFFwIIIOGYYHK.",
    "..KHGGOHFFFFFFFFFFFFFFFFFFFFFFFIIHOGYHK..",
    "..KHHGGOIFFFFFFFFFFFFFFFFFFFFFIIIOGYYHK..",
    "..KHHOGGOIFFwFFwFFwFFwFFwFFwFIIIOGYYHHK..",
    "...KHHGGOOIIFFFFFFFFFFFFFFFIIIIOOYYHHK...",
    "....KHHGGOOIIIFFFFFFFFFFFIIIIIOOYYHHK....",
    "....KHHHOGGOHIIIIFwFFwIIwIIIHOGYYHHHK....",
    ".....KHHHOGGOOHIIIIIIIIIIIHOOYYYHHHK.....",
    "......KHHHOOGGOOOHIIIIIHOOOYYYOHHHK......",
    ".......KHHHHOOGGGOOOOOOOGGYYOHHHHK.......",
    "........KKHHHHOOOOGGGGGOOOOHHHHKK........",
    "..........KKHHHHHHOOOOOHHHHHHKK..........",
    "............KKHHHHHHHHHHHHHKK............",
    "..............KKKKHHHHHKKKK..............",
    "..................KKKKK.................."
  ] };

  const bolt = { x: 6, y: -25, rows: [
    "...KKK...",
    "..KBBBK..",
    ".KBWDWBK.",
    "KDSSDSBDK",
    "KDSSDSBDK",
    "KDBSDBBDK",
    ".KDBDBDK.",
    "..KDDDK..",
    "...KKK..."
  ] };

  const crease = { x: -14, y: -8, rows: [
    ".........................II..",
    ".II....................IIIII.",
    ".IIIII...............IIIIIII.",
    ".IIIIIIII..........IIIIIIIIII",
    "IIIIIIIIIII.............IIIII",
    "IIIIII.......................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".........I...................",
    ".......III.......II..........",
    "......III.........III........",
    "....IIIII..........IIIII.....",
    "...IIIII............IIIIII...",
    "....IIII............IIIII....",
    ".....II..............III.....",
    "......I...............I......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const t = frame % 42;
    const tension = pulse(t, 4, 19, 24, 38);
    stretch(folds, 0, 0, 1 - .05 * tension, 1 - .07 * tension);
    paint(hoop);
    if (tension < .8) stretch(crease, 0, 0, 1 + tension * .12, 1);
    const adjust = Math.round(tension * 3);
    stretch(bolt, 7, -21, 1, 1 - .43 * Math.abs(Math.sin(tension * Math.PI * 2)), -adjust, 0);
    return canvas;
  };
})();
return embroideryhoop_16bit;
},
function(){
const threadsnips_16bit = (() => {
  // 糸切りばさみ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const spring = { x: -26, y: 5, rows: [
    ".....KKKKK............",
    "....KKKKKKK...........",
    "...KKKDDDKKK..........",
    "..KKKDDDDDKK..........",
    ".KKKDDDDDDKK..........",
    ".KKDSSDDDDKK..........",
    "KKKDSDDDDDKK..........",
    "KKDSSDDDDKKK..........",
    "KKDSDDDDKKK...........",
    "KKDSDDDKKK............",
    "KKDSDDDKK.....KKKKKK..",
    "KKDSDDDKKK...KKKKKKKK.",
    "KKDSDDDDKKK.KKKDDDDKKK",
    "KKDSSDDDDKKKKKDDDDDDKK",
    "KKKDSDDDDDKKKDDDDDDDKK",
    ".KKDSSDDDDDDDDDDDDDDKK",
    ".KKKDSSDDDDDDDDDDDDKKK",
    "..KKKDSSSDDDDDDDDDKKK.",
    "...KKKDDSSSSSSDDDKKK..",
    "....KKKDDDDDDDDDKKK...",
    ".....KKKKKKKKKKKKK....",
    "......KKKKKKKKKKK....."
  ] };

  const upper = { x: -23, y: -26, rows: [
    "...................................KKK.",
    ".................................KKKKKK",
    "...............................KKKKKSKK",
    "..............................KKKKSCKKK",
    "............................KKKKDSCSKK.",
    "..........................KKKKKDSCCKKK.",
    "........................KKKKKDSSWCDKK..",
    ".......................KKKKDDSSWCCKKK..",
    "......................KKKDDSSSWCCKKK...",
    ".....................KKKDDSSSSWCDKK....",
    "....................KKKDDSSSSWCCKKK....",
    "...................KKKDDSSSSWCCDKK.....",
    "...................KKDDSSSSWCCCKKK.....",
    "..................KKKSSSSSCCCCKKK......",
    ".................KKKSSSSSCCCCDKK.......",
    "................KKKSSSSSSCCCCKKK.......",
    "................KKSSSSSSCCCCDKK........",
    "...............KKKSSSSSCCCCDKKK........",
    "..............KKKDDSSSCCCCCKKK.........",
    ".............KKKEDDSSCCCCCDKK..........",
    "............KKKERRDDSSCCCCKKK..........",
    "...........KKKERPREDDDSSCDKK...........",
    "..........KKKERMRPEEDDDDDKKK...........",
    ".........KKKERRRMEPMMMMKKKK............",
    "........KKKERRREEMMMMMKKKK.............",
    ".......KKKERPREEEMMMMKKK...............",
    "......KKKERMRPEEMMMMKKK................",
    ".....KKKERRRMEPMMMMKKK.................",
    "....KKKERRREEMMMMMKKK..................",
    "...KKKERPREEEMMMMKKK...................",
    "...KKERMRPEEMMMMKKK....................",
    "...KKERRMEPMMMMKKK.....................",
    "..KKKEEEEMMMMMKKK......................",
    ".KKKBEEEEMMMMKKK.......................",
    "KKKBDMMMMMMMKKK........................",
    "KKBDDMMMMMMKKK.........................",
    "KKDDDDKKKKKKK..........................",
    "KKDDDKKKKKKK...........................",
    "KKKKKKK................................",
    ".KKKKK................................."
  ] };

  const lower = { x: -14, y: -15, rows: [
    ".....................................KKK.",
    "...................................KKKKKK",
    "..................................KKKKDKK",
    "................................KKKKDAKKK",
    "...............................KKKKAADKK.",
    ".............................KKKKDAABKKK.",
    "............................KKKKAAABDKK..",
    "..........................KKKKDAWABDKKK..",
    "........................KKKKKAWWABBDKK...",
    ".......................KKKKDAWAABBDKKK...",
    ".....................KKKKDAWWAABBDDKK....",
    "....................KKKKDAWAAABBDDKKK....",
    "..................KKKKDAWWAAABBBDDKK.....",
    ".................KKKKDAWAAAABBBDDKKK.....",
    "................KKKDAWWAAAABBBDDDKK......",
    "................KKDAWAAAAABBBBDDKKK......",
    "...............KKKDBAAAAABBBBDDKKK.......",
    "..............KKKEDDBBAABBBBDDKKK........",
    ".............KKKERRDBBBBBBBDDKKK.........",
    "............KKKERRRDDDBBBDDKKKK..........",
    "...........KKKERPREDDDDDDDKKKK...........",
    "..........KKKERMRPEEMMDDDKKK.............",
    ".........KKKERRRMEPMMMMKKKK..............",
    "........KKKERRREEMMMMMKKKK...............",
    ".......KKKERPREEEMMMMKKK.................",
    "......KKKERMRPEEMMMMKKK..................",
    ".....KKKERRRMEPMMMMKKK...................",
    "....KKKERRREEMMMMMKKK....................",
    "...KKKERPREEEMMMMKKK.....................",
    "...KKERMRPEEMMMMKKK......................",
    "...KKERRMEPMMMMKKK.......................",
    "..KKKEEEEMMMMMKKK........................",
    ".KKKDEEEEMMMMKKK.........................",
    "KKKDDMMMMMMMKKK..........................",
    "KKDDSMMMMMMKKK...........................",
    "KKDSDDDDKKKKK............................",
    "KKDDDDDKKKKK.............................",
    "KKDDDDKKK................................",
    "KKKKKKKK.................................",
    ".KKKKKK.................................."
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
    const t = frame % 42;
    const close = pulse(t, 6, 11, 12, 16) + pulse(t, 17, 21, 22, 28);
    paint(spring);
    tilt(upper, -20, 10, .145 * close);
    tilt(lower, -10, 20, -.145 * close);
    return canvas;
  };
})();
return threadsnips_16bit;
},
function(){
const gluegun_16bit = (() => {
  // グルーガン　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", H: "#773520",
    J: "#af5126", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    Q: "#104a64", Z: "#008c9a", X: "#1adac3", z: "#9effe4"
  };

  const body = { x: -26, y: -21, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKK...................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKK.................",
    ".........KKKQQQQQQQQQQQQQQQQQQQQQKKKKK...............",
    ".........KKQZXXXXXXXXXXXXXXXXXXXZQQKKKKK.............",
    "........KKKZXzWWWWWWWzzzzzzzzzzXXXZQQKKKKK...........",
    ".......KKKQZXzWWWWWWWzzzzzzzzzzXXXXZZQQKKKK..........",
    "..KKKKKKKQZXXXXXXXXXXXXXXXXXXXXXXXXXXZQQQKKKKKKK.....",
    ".KKKKKKKKQXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQQKKKKKKKKKKK.",
    "KKKBSSSSQZXXXQQQQQQXXXXXXXXXQQXXQQXXXXQQQJJJJJHKKKKKK",
    "KKBCWWWWQZXXDDDDDDDDXXXXXXXXQQXXQQXXXXQQQQGGGGHHHHHKK",
    "KKBAWWWWQZXQDCCCCCCDQXXXXXXQQQXQQQXXXXQQQQOOOOHHYYYKK",
    "KKBAAAAAQZXQDCCCCCCDQXXXXXXQQXXQQXXXXXQQQQOOOOHHHHHKK",
    "KKBSAAAAQZXXDDDDDDDDXXXXXXQQQXQQQZZZZZQQQQOOOJHHHHHKK",
    "KKBBSSSSQZXXXQQQQQQZZZZZZZQQZZQQZZZZZZQQQQQJJJHHKKKKK",
    "KKKBBBBBQZZZZZZZZZZZZZZZZZQQZZQQZZZZZZQQQQQHHHHKKKKK.",
    ".KKKKKKKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQKKKKKK....",
    "..KKKKKKQQQZZZZZZZZZZZZZZZZZZZZZZQQQQQQQQQKKKKKK.....",
    "......KKKQQQZZZZZZZQQQQQQQQQQQQQQQQQQQQQQKKK.........",
    ".......KKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKK..........",
    "........KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKK...........",
    ".........KKQQQQQQQZZZZZQKKKKKKKKKKKKKKKK.............",
    ".........KKQZZZZZZZZZZZQKKKKKKKKKKKKKKK..............",
    ".........KKQZZZZZZZZZZQQKK...........................",
    ".........KKKZZZZZZZZZZQQKK...........................",
    ".........KKZZZZZZZZZZZQKKK...........................",
    ".........KKZZZZZZZZZZQQKK............................",
    ".........KKZZZZXXZZQZQQKK............................",
    ".........KKZZZZXXZQZZQQKK............................",
    "........KKKZZZXXXZQZQQQKK............................",
    "........KKZZZZXXZQZZQQKKK............................",
    "........KKZZZXXXZZQQQQKK.............................",
    "........KKZZZXXZZQZQQQKK.............................",
    "........KKZZZXXZZQZQQKKK.............................",
    ".......KKKZZXXXZQZQQQKK..............................",
    ".......KKZZZXXZZZQQQKKK..............................",
    "......KKKZZXXXZZQQQQKK...............................",
    "......KKQZZXXZZZQQQQKK...............................",
    "......KKQZZXXZZQZQQKKK...............................",
    ".....KKKQZZZZZZZQQQKK................................",
    ".....KKQQQQQQQQQQQQKK................................",
    "....KKKDQQQQQQQQDQKKK................................",
    "....KKDzzzzXXXXXXDKK.................................",
    "....KKDQZZZZZZZQQDKK.................................",
    "....KKDDQQQQQQQQDDKK.................................",
    "....KKKDDDDDDDDDDKKK.................................",
    ".....KKKKKKKKKKKKKK..................................",
    "......KKKKKKKKKKKK..................................."
  ] };

  const trigger = { x: -7, y: -3, rows: [
    ".KKKKKKKKK...",
    "KJJJJJJJJJK..",
    "KJJOOOOOOJK..",
    "KJJOOGGOOJK..",
    ".KJJOGGOOK...",
    ".KJJOGGOJK...",
    ".KJJOGGOJK...",
    "..KJJGGOOJK..",
    "...KJOOOOOK..",
    "...KJJOOOOJK.",
    "....KJJJOOOK.",
    ".....KKKJJJJK",
    "........KKKK."
  ] };

  const drop = { x: 21, y: -10, rows: [
    "...K......",
    "..KSK.....",
    "..KSSK....",
    ".KSSSSK...",
    ".KSSSSSK..",
    ".KSCCCSSK.",
    "KSCWWCCSK.",
    "KCCWWCCCSK",
    "KCCWWCCCSK",
    "KCCCCCCCSK",
    "KSCCCCCSK.",
    ".KSCCCSSK.",
    "..KSSSSK..",
    "...KKKK..."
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
    const t = frame % 42;
    const pull = pulse(t, 2, 10, 18, 26);
    tilt(trigger, -5, -2, .36 * pull);
    paint(body);
    const size = pulse(t, 8, 21, 23, 35);
    if (size > 0) stretch(drop, 24, -9, size, size);
    return canvas;
  };
})();
return gluegun_16bit;
},
function(){
const weldingmask_16bit = (() => {
  // 溶接面　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", W: "#ffffff", V: "#124135", N: "#167341",
    U: "#43b746", L: "#b1ed58", Q: "#104a64", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  const mask = { x: -23, y: -26, rows: [
    "...............KKKKKKKKKKKKKKKKKKK............",
    ".............KKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKKKKKKKKKKKKBBBBBBBBDKKKKKK........",
    "........KKKKKKBBBBBBBBBBBBBBBBBBDKKKKKK.......",
    ".......KKKKKKSSSSSSBBBBBBBBBBBBBBDDKKKKKK.....",
    "......KKKKKKSSSSSSBBBBBBBBBBBBBBBBBDKKKKKK....",
    ".....KKKKKKSSSSSSSBBBBBBBBBBBBBBBBBBDKKKKKK...",
    ".....KKKKBSSSSSSSBBBBBBBBBBBBBBBBBBBBBDKKKKK..",
    "....KKKKBBSSSSSSBBBBBBBBBBBBBBBBBBBBBBBDKKKK..",
    "...KKKKBBSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBDKKKK..",
    "..KKKKBBSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKKBBSSSSSSSBWWWWWWWWWWAAAAAAAAAAAAAAAABKKK.",
    ".KKKDBBSSSSSSDSQQQQQQQQQQQQQQQQQQQQQQQQQQBDKK.",
    ".KKKDBBSSSSBBDSQdnnnnnnnnnnnddddddddddddQBDKK.",
    ".KKKDBBSSBBBBDSQdnWWWWWWWnnddddddddddddcQBDKK.",
    ".KKKDDDDDBBBBDSQdnnnnnnnnnddddddddddddccQBDKK.",
    ".KKKBSSSBDDBBDSQdnnnnnnnndddddddddddccccQBDKK.",
    "KKKBSSSSSBDKBDSQdnnnnnnndddddddddddcccccQBDKK.",
    "KKBBSAASSBBDBDSQnnnnnnndddddddddddccccccQBDKK.",
    "KKBBSAASSBBDBDSQnnnnnndddddddddddcccccccQBDKK.",
    "KKBBBSSSSBBDKDSQnnnnnddddddddddcccccccccQBDKK.",
    "KKBBBSSSSBBDKDSQnnnnddddddddddccccccccccQBDKK.",
    "KKBBBBBBBBBDKDSQnnnddddddddddcccccccccccQBDKKK",
    "KKKBBBBBBBDKBDSQddddddddddddddddddddddddQBDKKK",
    ".KKKBBBBBDDKBDBQQQQQQQQQQQQQQQQQQQQQQQQQQBDKKK",
    ".KKKKKDDDKKKBBDBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    ".KKKKKKKKKKBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDBDKKK",
    "..KKKKKKKBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDBDKKK",
    "..KKKKDDBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDBBDKKK",
    "..KKKKDDBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDSSBKKKK",
    "..KKKKDDDBBBBDBBSSDDDDDBBBBBBBBBBBBBBDDSSBKKKK",
    "...KKKKDDBBBBDBBSSDDDDDBBBBBBBBBBBBBBDSSSKKKK.",
    "...KKKKDDDBBDDBBSSSDDDDBBBBBBBBBBBBBDDSSBKKKK.",
    "...KKKKDDDBBDDDBBSSDDDDDDDDDDDDDBBBBDDSSDKKKK.",
    "...KKKKDDDDBDDDBBSSSDDDDDDDDDDDDBBBBDSSSKKKK..",
    "...KKKKKDDDDDDDBBDSSDDDDBBBBBBBBBBBBDSSDKKKK..",
    "...KKKKKKDDDDDDDBBSSSDDDBBBBBBBBBBBDSSSDKKKK..",
    "...KKKKKKKDDDDDDBBDSSDDDDDDDDDDDBBBDSSBKKKK...",
    "....KKKKKKKDDDDDDBDSSDDDDDDDDDDDBBBDSSDKKKK...",
    ".....KKKKKKDDDDDDBDDDDDDDBBBBBBBBBDDBBKKKKK...",
    "......KKKKKKDDDDDBBDDDDDDBBBBBBBBBDDBDKKKK....",
    ".......KKKKKKDDDDDBDDDDDDBBBBBBBBDDDBDKKKK....",
    "........KKKKKKDDDDBBBDDDDDBBBBBBDDDBDKKKKK....",
    ".........KKKKKKKDDDDBBBDDDDDBBDDDDDBDKKKK.....",
    "..........KKKKKKKKKDDDDBBBDDDDDDDBBDKKKKK.....",
    "...........KKKKKKKKKKKDDDDBBDDDBBDDDKKKKK.....",
    "............KKKKKKKKKKKKKKDDDBBDDDKKKKKK......",
    ".............KKKKKKKKKKKKKKKKDDDKKKKKKKK......",
    "................KKKKKKKKKKKKKKKKKKKKKKK.......",
    "....................KKKKKKKKKKKKKKKKKK........",
    "........................KKKKKKKKKKKK..........",
    "............................KKKKKK............"
  ] };

  const screen = { x: -12, y: -16, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".KDAAAAAAAAAAASSSSSSSSSSSSSSSSSDK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKBDKK",
    "KKBKKVVVVVVVVVVVVVVVVVVVVVVVVKKDKK",
    "KKBKKVUUUUUUUUUUUNNNNNNVVVVVVKKDKK",
    "KKBKKVULLLLLLUUUNNNNNNVVVVVVVKKDKK",
    "KKBKKVUUUUUUUUUNNNNNNVVVVVVVVKKDKK",
    "KKBKKVUUUUUUUUNNNNNNVVVVVVVVVKKDKK",
    "KKBKKVUUUUUUUNNNNNVVVVVVVVVVVKKDKK",
    "KKBKKVUUUUUNNNNNNVVVVVVVVVVVVKKDKK",
    "KKBKKVUUUUNNNNNNVVVVVVVVVVVVVKKDKK",
    "KKBKKVUUUNNNNNNVVVVVVVVVVVVVVKKDKK",
    "KKBKKVNNNNNNNNNNNNNNNNNNNNNNVKKDKK",
    "KKBKKVVVVVVVVVVVVVVVVVVVVVVVVKKDKK",
    "KKBKKKKKKKKKKKKKKKKKKKKKKKKKKKKDKK",
    "KKDBKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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
    const open = pulse(t, 5, 18, 26, 40);
    paint(mask);
    const angle = Math.PI * .65 * open;
    const scale = Math.cos(angle);
    stretch(screen, -10, -15, 1 + open * .06, Math.max(.17, Math.abs(scale)), -Math.round(open), scale < 0 ? Math.round(18 * scale) : 0);
    return canvas;
  };
})();
return weldingmask_16bit;
}
]);
