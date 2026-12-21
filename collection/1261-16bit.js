window.pixelBatch("1261-16bit",[
function(){
const quartz_16bit = (() => {
  // 水晶　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#6893c6", A: "#9dc9ed",
    C: "#daefff", W: "#fffef9", d: "#65cfff", n: "#bcf6ff",
    x: "#8cdeff93"
  };

  const prism = { x: -2, y: -2, rows: [
    "...............KKK...............",
    "..............KKKKK..............",
    ".............KKKAKKK.............",
    "............KKKWAAKKK............",
    "...........KKKWWWAAKKK...........",
    "..........KKKWWWWAAAKKK..........",
    ".........KKKWWWWWnAAAKKK.........",
    "........KKKWWWWWWWAAAAKKK........",
    ".......KKKWWWWWWWWAAAAAKKK.......",
    ".......KKWWWWCWWWWnAAAAAKK.......",
    "......KKKWWWWWWWWWnAAAAAKKK......",
    ".....KKKWWWWCWWWWWnnAASAAKKK.....",
    "....KKKWWWWCCWWWWnnnAASSAAKKK....",
    "...KKKWWWWWCnWWWWnnnAAASSAAKKK...",
    "..KKKWWWWWCCWWWWnnnnnAASSSSAKKK..",
    ".KKKWWWWWWCnWWWnnnnnnAASSSSSAKKK.",
    "KKKWWWWWWCCnWWWnnnnnnnASSSSSSAKKK",
    "KKWWWWWWWCCWWWnnnnnnnnAASSSSSSAKK",
    "KKBCCWWWCCnWWnnnnnnnnnAASSSSAASKK",
    "KKBxxCCCCCnWnnnnnnnnnnnASSAAASSKK",
    "KKBxxxCCCCWWnnnnnnnnnnnAAAAASSSKK",
    "KKBxxxxCCnWnnnnnnnnnnnnnAASSSSSKK",
    "KKBCxxxxxWWnnnnnnnnnnnnnAdSSSSSKK",
    "KKBCxxxxxWWxxxxxxxxxxxAdddSSSSSKK",
    "KKBCxxxxxWWxxxxxxxxxxWAdddWSSSSKK",
    "KKBCxxxxxWWxxxxxxxxxWWAdddWSSSSKK",
    "KKBCxxxxxWWxxxxxxxxxWxAdddWSSSSKK",
    "KKBCxxxxxWWxxxxxxxxWWxAdddWSSSSKK",
    "KKBCxxxxxWWxxxxxxxWWWxAdddWSSSSKK",
    "KKBCxxxxxWWxxxxxxWWWxxAdddWSSSSKK",
    "KKBCxxxxxWWxxxxxxWWWxxAdddWSSSSKK",
    "KKBCxxxxxWWxxxxxWWWWxxAdddWSSSSKK",
    "KKBCxxxxxWWxxxxWWWWWxxAdddSSSSSKK",
    "KKBxxxxxxWWxxxxWWWWxxxAdddSSSCSKK",
    "KKBxxxxxxWWxxxxWWWWxxxAdddSSCCSKK",
    "KKBxxxxxAWWxxxWWWWWxxxAdddSSCCSKK",
    "KKBxxxxAAWWxxxWWWWxxxxAdddSCCCSKK",
    "KKBxxxAAAWWxxxWWWWxxxxAdddSCCCSKK",
    "KKBxxAAAAWWxxxWWWxxxxxAdddCCCCSKK",
    "KKBxAAAAAWWxxWWWWxxxxxAdddCCCSSKK",
    "KKBAAAAASWWxxWWWxxxxxAAddCCCSSSKK",
    "KKBAAAASSWWxxWWAAxxxxAAddCSSSSSKK",
    "KKBAAASSSWWxxWAAAAxxCCAdCdSSSSdKK",
    "KKBAASSSSWWxWWAAAAxCCCAdddSSSddKK",
    "KKBASSSSSCCxWAAAAACCCAAAddSddddKK",
    "KKBASSSSACCxxAAACCCCAAAAdddddddKK",
    "KKBASSSSACCxxAACCCCAAAAAddddddBKK",
    "KKBASSSSACCxxACCCAAAAAAAddddSBBKK",
    "KKBBSxSSACCxAACCCCAAAAAAdddBBBKKK",
    "KKKBBBSSxCCCAAASBCCCAAAAddBBKKKK.",
    ".KKKKBBBSSCCACBBBBBBBCAABBBKKKK..",
    "..KKKKKBBBSCBBBBBKKBBBBBBBKKK....",
    "....KKKKKBBBBBBKKKKKKKBBKKKK.....",
    "......KKKKKBBKKKKKKKKKKKKKK......",
    "........KKKKKKKK.....KKKK........",
    "..........KKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 9, 1, 1);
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
    paint(prism);
    const h = 56 - t;
    prism.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = prism.x + i, y = prism.y + j;
        const c = row[i];
        const d = y - h + Math.round((x - 13) * (x < 20 ? .8 : -.8));
        if (c === "K" || c === "." || d < -4 || d > 3) continue;
        dot(x, y, Math.abs(d) < 2 ? "W" : x > 20 ? "d" : "n");
      }
    });
    const glint = Math.round(3 * pulse(t, 45, 51, 53, 60));
    if (glint) shine(12, 7, glint);
    return canvas;
  };
})();
return quartz_16bit;
},
function(){
const stonewall_16bit = (() => {
  // 石壁　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", D: "#453449", B: "#5b5062", S: "#82798a",
    A: "#aaa0a4", C: "#dad1ca", W: "#fff5e6", k: "#706270",
    y: "#94878d", w: "#bbafb0"
  };

  const wall = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKKWWWWCCCCCCCDDDWWWWCCCCCCCCCBCCCCCDDDWWWWCCCCCCCCKKK.",
    "KKASyyyyyyyyySSDASAAAAAAAAAAABAAAAASSDASyyyyyyyyyySSKKK",
    "KKAyyyyyyyyyyySDAAAAyAAAAAAAABAAAAAASDAyyyyyyyyyyyySDKK",
    "KKAyyyyyyyyyyySDAAAyAAAAAAAABAAAAAAASDAyyyyyyyyyyyySDKK",
    "KKAyyyyyyyySSySDAAyAAAAAAAAAABAAASSASDAyyyyyyyyySSySDKK",
    "KKAyyyyyyyySSySDAAAAAAAAAAAAAASAASSASDAyyyyyyyyySSySDKK",
    "KKSSyyyyySSSSSSDSSAAAAAAAAAAAASkkSSSSDSSyyyyyySSSSSSDKK",
    "KKBSSSSSSSSSSSBDBSSSSSSSSSSSSSSSSSSSBDBSSSSSSSSSSSSBDKK",
    "KKBBBBBBBBBBBBBDBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBDDDBBBBBBBBBBBBBBBBBBBDDDBBBBBBBBBBBBDDKK",
    "KKDwwwwwDDDCCCCwwwwwwwwwDDDCCCCwwwwwwwwwwwDDDwwwwwwDDKK",
    "KKAkSSSkkDASyyyyyyyyyyySSDAkSSSSSSSSSSSSSkkDAkSSSSkkDKK",
    "KKASSSSSkDAyyyyyyyyyyyyySDASSSSSSSSSSSSSSSkDASSSSSSkDKK",
    "KKASSSSSkDAyyyyyyyyyyyyySDASSSSSSSSSSSSSSSkDASSSSSSkDKK",
    "KKASSSSSkDAyyyyyyyyyySSySDASSSSSSSSSSSSSSSkDASSSSSSkDKK",
    "KKASSSSSkDAyyyyyyyyyySSySDASSSSSSSSSSSSSSSkDASSSSSSkDKK",
    "KKkkSSSkkDSSyyyyyyySSSSSSDkkSSSSSSSSSkkSSkkDkkSSSSkkDKK",
    "KKBkkkkkBDBSSSSSSSSSSSSSBDBkkkkkkkkkkkkkkkBDBkkkkkkBDKK",
    "KKBBBBBBBDBBBBBBBBBBBBBBBDBBBBBBBBBBBBBBBBBDBBBBBBBBDKK",
    "KKDBBBBBDDDBBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBDDDBBBBBBDDKK",
    "KKDCCCCwwwwwwwwwwwDDDCCCCwwwwwwwwDDDCCCCwwwwwwwwwwwDDKK",
    "KKASAAAAAAAAAAAAASSDASAAAAAAAAAASSDASAAAAAAAAAAAAASSDKK",
    "KKAAAAyAAAAAAAAAAASDAAAAyAAAAAAAASDAAAAyAAAAAAAAAAASDKK",
    "KKAAAyAAAAAAAAAAAASDAAAyAAAAAAAAASDAAAyAAAAAAAAAAAASDKK",
    "KKAAyAASAAAAAAASSASDAAyAAAAAAASSASDAAyAAAAAAAAAASSASDKK",
    "KKAAAAAASAAAAAASSASDAAAAAAAAAASSASDAAAAAAAAAAAAASSASDKK",
    "KKSSAAAASBAAAkkSSSSDSSAAAAAAkkSSSSDSSAAAAAAAAAkkSSSSDKK",
    "KKBSSSSSSSBSSSSSSSBDBSSSSSSSSSSSSBDBSSSSSSSSSSSSSSSBDKK",
    "KKBBBBBBBBBBBBBBBBBDBBBBBBBBBBBBBBDBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBDDDBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBDDKK",
    "KKDwwwwwwwDDDCCCCwwwwwwwwwDDDCCCCwwwwwwwBwwwwDDDwwwDDKK",
    "KKASyyyyySSDAkSSSSSSSSSSSkkDASAAAAAAAAABAAAASSDASySSDKK",
    "KKAyyyyyyySDASSSSSSSSSSSSSkDAAAAyAAAAABAAAAAASDAyyySDKK",
    "KKAyyyyyyySDASSSSSSSSSSSSSkDAAAyAAAAAASAAAAAASDAyyySDKK",
    "KKAyyyyyyySDASSSSSSSSSSSSSkDAAyAAAAAAAASAASSASDAyyySDKK",
    "KKAyyyyyyySDASSSSSSSSSSSSSkDAAAAAAAAAAASAASSASDAyyySDKK",
    "KKSSyyyyySSDkkSSSSSSSkkSSkkDSSAAAAAAAAAAkkSSSSDSSySSDKK",
    "KKBSSSSSSSBDBkkkkkkkkkkkkkBDBSSSSSSSSSSSSSSSSBDBSSSBDKK",
    "KKBBBBBBBBBDBBBBBBBBBBBBBBBDBBBBBBBBBBBBBBBBBBDBBBBBKKK",
    "KKKBBBBBBBDDDBBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBBDDDBBBKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const front = t * 2 - 15;
    wall.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = wall.x + i, y = wall.y + j;
        const offset = Math.abs(x + Math.round(y * 1.35) - front);
        let c = row[i];
        if (offset < 7) {
          if (c === "C" || c === "w") c = "W";
          else if (c === "y" || c === "A") c = "w";
          else if (c === "S" && offset < 4) c = "y";
        }
        dot(x, y, c);
      }
    });
    return canvas;
  };
})();
return stonewall_16bit;
},
function(){
const stonestairs_16bit = (() => {
  // 石段　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", D: "#453449", B: "#524961", S: "#7a768b",
    A: "#a3a2b2", C: "#dedde1", W: "#fff5e6", k: "#706270",
    w: "#bbafb0"
  };

  const steps = { x: -2, y: -7, rows: [
    "...............................KKKKKKKKKKKKKKKKKKKKKKKK.",
    "..............................KKKKKKKKKKKKKKKKKKKKKKKKKK",
    "............................KKKKwwwwwwwwwwwwwAAAAAAAAAKK",
    "...........................KKKKwwwwwwwwwwwwwAAAAAAAAABKK",
    "..........................KKKwwwwwwwwwwwwwAAAAAAAAAASBKK",
    ".........................KKKwwwwwwwwwwwwAAAAAAAAAAASBDKK",
    "........................KKKwwwwwwwwwwwAAAAAAAAAAASSBBDKK",
    "........................KKCWWWWWWWCCCCCCCCCCCCCASBBBBDKK",
    "........................KKBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "........................KKSSSSSSSSSSSSSBSSSSSkkBBBBBBDKK",
    ".......................KKKSSSSSSSSSSSSSBSSSSSkkBBBBBBDKK",
    "......................KKKDSSSSSSSSSSSSSBSSSSSkkBBBBBDKKK",
    "......................KKDDSSSSSSSSSSSSSBSSSSSkkBBBDDDKK.",
    ".....................KKKDDkkkkkkkkkkkkkBkkkkkkkBDDDBDKK.",
    "....................KKKDwwwwwwwwwwwwwAAAAAAAAADDDBBBDKK.",
    "...................KKKDwwwwwwwwwwwwwAAAAAAAAABDDBBBBDKK.",
    "..................KKKwwwwwwwwwwwwwAAAAAAAAAASBBBBBBBDKK.",
    ".................KKKwwwwwwwwwwwwAAAAAAAAAAASBDBBBSBBDKK.",
    "................KKKwwwwwwwwwwwAAAAAAAAAAASSBBDBSSBBBDKK.",
    "................KKCWWWWWWWCCCCCCCCCCCCCASBBBBDSBBBBBDKK.",
    "................KKBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBDKK.",
    "...............KKKSSSSSSSBSSSSSSSSSSSkkBBBBBBDBBBBBBDKK.",
    "..............KKKDSSSSSSSBSSSSSSSSSSSkkBBBBBBDBBBBBBDKK.",
    "..............KKDDSSSSSSSBSSSSSSSSSSSkkBBBBBDDBBBBBBDKK.",
    ".............KKKDDSSSSSSSBSSSSSSSSSSSkkBBBDDDDBBBBBBDKK.",
    "............KKKDDDkkkkkkkBkkkkkkkkkkkkkBDDDBDDBBBBBBDKK.",
    "............KKDDwwwwwwwwwwwwwAAAAAAAAADDDBBBDDBBBBBBDKK.",
    "...........KKKDwwwwwwwwwwwwwAAAAAAAAABDDBBBBDDBBBBBBDKK.",
    "..........KKKwwwwwwwwwwwwwAAAAAAAAAASBBBBBBBDDBBBBBBDKK.",
    ".........KKKwwwwwwwwwwwwAAAAAAAAAAASBDBBBBSBDDBBBBBBDKK.",
    "........KKKwwwwwwwwwwwAAAAAAAAAAASSBBDBBSSBBDDBBBBBDDKK.",
    "........KKCWWWWWWWCCCCCCCCCCCCCASBBBBDSSBBBBDDBBBDDBDKK.",
    ".......KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBDDBDDBBBDKK.",
    ".......KKDSSSSSSSSSSSSSBSSSSSkkBBBBBBDBBBBBBDDDBBBBBDKK.",
    "......KKKDSSSSSSSSSSSSSBSSSSSkkBBBBBBDBBBBBBDDBBBBBBDKK.",
    ".....KKKDDSSSSSSSSSSSSSBSSSSSkkBBBBBDDBBBBBBDDBBBBBBDKK.",
    "....KKKDDDSSSSSSSSSSSSSBSSSSSkkBBBDDDDBBBBBBDDBBBBBBDKK.",
    "....KKDDDDkkkkkkkkkkkkkBkkkkkkkBDDDBDDBBBBBBDDBBBBBBDKK.",
    "...KKKDDwwwwwwwwwwwwwAAAAAAAAADDDBBBDDBBBBDDDDBBBBBBDKK.",
    "..KKKDDwwwwwwwwwwwwwAAAAAAAAABDDBBBBDDBBDDBBDDBBBBBDDKK.",
    ".KKKDwwwwwwwwwwwwwAAAAAAAAAASBBBBBBBDDDDBBBBDDBBBDDDKKK.",
    ".KKDwwwwwwwwwwwwAAAAAAAAAAASBDBBBBBBDDBBBBBBDDBDDDKKKK..",
    "KKKwwwwwwwwwwwAAAAAAAAAAASSBBDBBBBBBDDBBBBBBDDDDKKKKK...",
    "KKCWWWWWWWCCCCCCCCCCCCCASBBBBDBBBBBBDDBBBBDDDDKKKKK.....",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBDDBBDDDDKKKKK.......",
    "KKSSSSSSSBSSSSSSSSSSSkkBBBBBBDBBBBBBDDDDDDKKKKK.........",
    "KKSSSSSSSBSSSSSSSSSSSkkBBBBBBDBBBBBDDDDKKKKKK...........",
    "KKSSSSSSSBSSSSSSSSSSSkkBBBBBDBBBDDDDDKKKKKK.............",
    "KKSSSSSSSBSSSSSSSSSSSkkBBBDDBBDDDDKKKKKK................",
    "KKkkkkkkkBkkkkkkkkkkkkkBDDDBDDDDKKKKKK..................",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK.....................",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK.......................",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........................",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 60;
    paint(steps);
    for (let i = 0; i < 4; i++) {
      const energy = pulse(t - 10 * i, 1, 7, 10, 21);
      if (!energy) continue;
      const x = 8 * i, y = 12 * (3 - i);
      const n = Math.round(20 * energy);
      span(x + 1, y, n, "W");
      if (energy > .5) {
        span(x + 2, y - 1, n - 1, "C");
        span(x + 3, y + 1, n - 2, "A");
      }
    }
    return canvas;
  };
})();
return stonestairs_16bit;
},
function(){
const portcullis_16bit = (() => {
  // 落とし格子　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#322b42", B: "#52506b", S: "#837f97",
    A: "#b0b5c8", C: "#daefff", W: "#fffef9"
  };

  const posts = { x: -2, y: -2, rows: [
    "..KKKKKKKK...................................KKKKKKKK..",
    ".KKKKKKKKKK.................................KKKKKKKKKK.",
    "KKKDBBBBDKKK...............................KKKDBBBBDKKK",
    "KKDAAAAAADKK...............................KKDAAAAAADKK",
    "KKDSSSSSBDKK...............................KKDSSSSSBDKK",
    "KKDSSSSSBDKKK.............................KKKDSSSSSBDKK",
    "KKDSSSSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSSSSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDSBBSKKKKKK.............................KKKKKKSSSBDKK",
    "KKDDDDDDDDKKK.............................KKKDDDDDDDDKK",
    "KKDSSSSSDDDKK.............................KKDDDSSSSSDKK",
    "KKDSSSSSDDDKK.............................KKDDDSSSSSDKK",
    "KKDDDDDDDDDKK.............................KKDDDDDDDDDKK",
    "KKKDDDDDDDKKK.............................KKKDDDDDDDKKK",
    ".KKKKKKKKKKK...............................KKKKKKKKKKK.",
    "..KKKKKKKKK.................................KKKKKKKKK.."
  ] };

  const lintel = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK",
    "KKDSSAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSWWWASSSSSSSSWWWASSSSSSSSSSSSSSWWWASSSSSSSSWWWASBDKK",
    "KKDSKAAAKSSSSSSSKAAAKSSSSSSSSSSSSSKAAAKSSSSSSSKAAAKBDKK",
    "KKDSSAAASSSSSSSSSAAASSSSSSSSSSSSSSSAAASSSSSSSSSAAASBDKK",
    "KKDBSSKSSSSSSSSSSSKSSSSSSSSSSSSSSSSSKSSSSSSSSSSSKSBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const grille = { x: 4, y: 2, rows: [
    "....KKK.....KKK.....KKK.....KKK.....KKK....",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    ".KKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KSSSBBBSSSSSBBBSSSSSBBBSSSSSBBBSSSSSBBBSSSK",
    "KBBCAASBBBBCAASBBBBCAASBBBBCAASBBBBCAASBBBK",
    "KBBKSSSKBBBKSSSKBBBKSSSKBBBKSSSKBBBKSSSKBBK",
    "KBBBSSSBBBBBSSSBBBBBSSSBBBBBSSSBBBBBSSSBBBK",
    "KBBBBKBBBBBBBKBBBBBBBKBBBBBBBKBBBBBBBKBBBBK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKK.",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    ".KKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KSSSBBBSSSSSBBBSSSSSBBBSSSSSBBBSSSSSBBBSSSK",
    "KBBCAASBBBBCAASBBBBCAASBBBBCAASBBBBCAASBBBK",
    "KBBKSSSKBBBKSSSKBBBKSSSKBBBKSSSKBBBKSSSKBBK",
    "KBBBSSSBBBBBSSSBBBBBSSSBBBBBSSSBBBBBSSSBBBK",
    "KBBBBKBBBBBBBKBBBBBBBKBBBBBBBKBBBBBBBKBBBBK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKKKKSBDKKK.",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "...KSBDK...KSBDK...KSBDK...KSBDK...KSBDK...",
    "..KASSBBK.KASSBBK.KASSBBK.KASSBBK.KASSBBK..",
    "..KSASBBK.KSASBBK.KSASBBK.KSASBBK.KSASBBK..",
    "...KASBBK..KASBBK..KASBBK..KASBBK..KASBBK..",
    "...KSABK...KSABK...KSABK...KSABK...KSABK...",
    "...KSABK...KSABK...KSABK...KSABK...KSABK...",
    "...KBSBK...KBSBK...KBSBK...KBSBK...KBSBK...",
    "....KSBK....KSBK....KSBK....KSBK....KSBK...",
    "....KBK.....KBK.....KBK.....KBK.....KBK....",
    "....KBK.....KBK.....KBK.....KBK.....KBK....",
    ".....K.......K.......K.......K.......K....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 56;
    const raise = pulse(t, 5, 23, 32, 36);
    const rebound = pulse(t, 36, 38, 38, 41);
    const lift = Math.round(12 * raise + 2 * rebound);
    paint(posts);
    grille.rows.forEach((row, j) => {
      const y = grille.y + j - lift;
      if (y <= 6) return;
      for (let i = 0; i < row.length; i++) dot(grille.x + i, y, row[i]);
    });
    paint(lintel);
    return canvas;
  };
})();
return portcullis_16bit;
},
function(){
const stonecolumn_16bit = (() => {
  // 石柱　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", B: "#665767", S: "#99919a", A: "#c5c4c4",
    C: "#eeece0", W: "#fffef6"
  };

  const marble = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBKK",
    "KKBWWWWWWWWWWWWWWWWWWWWAAAAAAAAAASBKK",
    "KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKK",
    "KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    ".KKKBSSCCCCCCCCCCCCCCCCCCCCSSSSSBKKK.",
    "..KKKBSSCCCCCCCCCCCCCCCCCCSSSSSSKKK..",
    "...KKBSSSCCCCCCCCCCCCCCCCCSSSSSBKK...",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBKK.....",
    ".....KKBWWSSSASCCSSSAASCCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBWWSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBCCSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBCCSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBCCSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBCCSSAAACCSSAAAACCBSSSBKK.....",
    ".....KKBCCSSAAACCSSAAAACCBSSSBKK.....",
    "....KKKBCCSSAAACCSSAAAACCBSSSBKKK....",
    "....KKBBBBBBBBBBBBBBBBBBBBBBBBBKK....",
    "....KKBCCCCCCCCCCCAAAAAAAAAAABBKK....",
    "....KKBCCCCCCCCCCCAAAAAAAAAAABBKK....",
    "....KKBBBBBBBBBBBBBBBBBBBBBBBBBKK....",
    "...KKKSCCCCCCCCCCCCCCCCCCSSSSSSKKK...",
    "..KKKSCCCCCCCCCCCCCCCCCCCCSSSSSSKKK..",
    ".KKKSCCCCCCCCCCCCCCCCCCCCCSSSSSSSKKK.",
    "KKKWWWWWWWWWWWSSSSSSSSSSSSSSSSSSSBKKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBKK",
    "KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKK",
    "KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 9, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const light = t * .95 - 12;
    marble.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = marble.x + i, y = marble.y + j;
        const distance = Math.abs(x + Math.round(y / 6) - light);
        let c = row[i];
        if (distance <= 4 && c !== "K") {
          if (c === "C" || c === "A" && distance < 2) c = "W";
          else if (c === "A") c = "C";
          else if (c === "S") c = "A";
        }
        dot(x, y, c);
      }
    });
    return canvas;
  };
})();
return stonecolumn_16bit;
},
function(){
const gravestone_16bit = (() => {
  // 墓石　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", D: "#453449", B: "#5b5062", S: "#777687",
    A: "#999aac", C: "#aeb8d1", W: "#dde6f4", n: "#bee8f1"
  };

  const stone = { x: -2, y: -2, rows: [
    ".................KKKKKKKKKKKK...............",
    "..............KKKKKKKKKKKKKKKKK.............",
    "............KKKKKKSSSSSSSSSSKKKKK...........",
    "..........KKKKKBSSSSAAAAAAAASSKKKKK.........",
    ".........KKKKBSSAAAAAAAAAAAAAASBKKKK........",
    ".......KKKKBSSAAAAAAAAAAASSSAAASSBKKKK......",
    "......KKKKBSSAAAAAAAASSSWWWSSSSSASSKKKK.....",
    ".....KKKBSSAAAAAAASSCWWWAAAAASSSSSASBKKK....",
    "....KKKBSSAAAAAAASSCCCAAAAAAAAAAASSABBKKK...",
    "...KKKBSSAAAAAAASSCCCAAAAAAAAAAAAASSABBKK...",
    "..KKKSSAAAAAAASSCCCCAAAAAAAAAAAAAAASSBBKKK..",
    "..KKSSAAAAAAASSCCCCAAAAAAAAAAAAAAAAASSBBKK..",
    "..KKSSAAAAAASSCCCAAAAAAAAAAAAAAAAAAAASSBKKK.",
    ".KKKSAABAAAASCCCAAAAAADDDDDDDAAAAAAAAASSBKK.",
    ".KKSSAABAAASSCCAAAAAAADDDDDDDAAAAAAAAASSBKK.",
    ".KKSAABAAAASCCCAAAAAAADDBBBBBAAAAAAAAAASSKKK",
    "KKKSAABAAASSCCAAAAAAAADDBBBBBAAAAAAAAAASSBKK",
    "KKBAABAAAASCCCAAAAAAAADDBBBBBAAAAAAAAAASSBKK",
    "KKSAAAAAASSCCAAAAAAAAADDBBBBBAAAAAAAAAASSBKK",
    "KKSAAAAAASCCCAADDDDDDDDDBBBBBDDDDDDDAASASSKK",
    "KKBBBBBBSSCCAAADDDDDDDDDBBBBBDDDDDDDAASASSKK",
    "KKBBBBBBSSAAAAADDBBBBBBBBBBBBBBBBBBBAASASSKK",
    "KKBBBBBBSSAAAAADDBBBBBBBBBBBBBBBBBBBAASASSKK",
    "KKBBBBBBSSAASAADDBBBBBBBBBBBBBBBBBBBAAAASSKK",
    "KKBBBBBBSSAASAADDBBBBBBBBBBBBBBBBBBBAAAASSKK",
    "KKBBBBBBSSAASAACCCCCCCDDBBBBBCCCCCCCAAAASSKK",
    "KKBBBBBBSSAASAACCCCCCCDDBBBBBCCCCCCCAAAASSKK",
    "KKBBBBBBSSAASAAAAAAAAADDBBBBBAAAAAAAAAAASSKK",
    "KKBBBBBBSSAASAAAAAAAAADDBBBBBAAAAAAAAAAASSKK",
    "KKBBBBBBSSAASAAAAAAAAADDBBBBBAAAAAAAAAAASSKK",
    "KKBBBBBBSSAASAAAAAAAAADDBBBBBAAAAAAAAAAASSKK",
    "KKBBBBBBSSAASAAAAAAAAADDBBBBBAAAAAAAAAAASSKK",
    "KKKBBBBBSSAASAAAAAAAAADDBBBBBAAASAAAAAAASSKK",
    "KKKKKDDBSSAASAAAAAAAAADDBBBBBAAAASSAAAAASSKK",
    "KKKKKKKDSSAASAAAAAAAAADDBBBBBAAAAAASAAAASSKK",
    "KKKKKKDDSSAASAAAAAAAAADDBBBBBAAAAAASAAAASSKK",
    "KKKKDDDBSSAAAAAAAAAAAADDBBBBBAAAAAAASAAABBKK",
    "KKBBBBBBSSASAAAAAAAAAACCCCCCCAAAAAAASABBBBKK",
    "KKBBBBBBSSASAAAAAAAAAACCCCCCCAAAAAAABBBBBSKK",
    "KKBBBBBBSSASSAAAAAAAAAAAAAAAAAAAAAAABBBASSKK",
    "KKBBBBBBSSASSAAAAAAAAAAAAAAAAAAAAAAAAAAASSKK",
    "KKBBBBBBSSASSSAAAAAAAAAAAAAAAAAAAAAAAAAASSKK",
    "KKBBBBBBSSASSSAAAAAAAAAAAAAAAAAAAAAAAASASSKK",
    "KKBBBBBBSSASSSSSAAAAAAAAAAAAAAAAAAAAASSASSKK",
    "KKBBBBBBSSSSSSSSSSAAAAAAAAAAAAAAAAASSSSASSKK",
    "KKBBBBBBSSSSSSSSSSSSAAAAAAAAAAAAAASSSSSASSKK",
    "KKBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKBSBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKBBSSBBSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKKBBSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const inset = { x: 15, y: 13, rows: [
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    "SSSSSSSSSSSSSSSSSS",
    "SSSSSSSSSSSSSSSSSS",
    "SSSSSSSSSSSSSSSSSS",
    "SSSSSSSSSSSSSSSSSS",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS.......",
    ".......SSSS......."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(stone);
    if (t >= 4 && t < 25) {
      const x = t + 5;
      const y = 5 + Math.round((x - 23) ** 2 / 20);
      span(x, y, 2, "C");
    }
    const glow = pulse(t, 20, 35, 39, 57);
    inset.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === "." || glow < .14) continue;
        const color = glow < .4 ? "S" : glow < .75 ? "A" : glow < .89 ? "C" : "n";
        dot(inset.x + i, inset.y + j, color);
      }
    });
    return canvas;
  };
})();
return gravestone_16bit;
},
function(){
const candle_16bit = (() => {
  // ろうそく　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", E: "#d83816", R: "#f43c49",
    j: "#692032", T: "#ff9836", G: "#ffbc12", Y: "#fff363",
    I: "#ffd18b", F: "#fff2c8", t: "#ffdfb5", o: "#ff6714",
    w: "#bc8c73"
  };

  const wax = { x: -1, y: 11, rows: [
    ".............KKKK..............",
    "...........KKKKKKKKK...........",
    "......KKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKFFKKFFFKKKKKKKK....",
    "..KKKKKFFFFFFFKKFFFFFFFFKKKKK..",
    ".KKKKFFFFFFFFFKKFFFFFFFFFFKKKK.",
    ".KKFFFFFFFFFIIKKKIIFFFFFFFFFKK.",
    "KKKFFFFIIIIITTTKKTTIIIIIFFFFKKK",
    "KKFFFFIIITTTTTTKKTTTTTIIIFFFFKK",
    "KKwFFIIITTTTTTTKKTTTTTTIIIFFwKK",
    "KKWFFFIIITTTTTTKKTTTTTIIIFFFKKK",
    "KKWwwFFIIIIITTTTTTTIIIIIFFwwKKK",
    "KKWWWwwFFFFFIIIIIIIFFFFFwwWIwKK",
    "KKWWWWWwwwwwFFFFFFFwwwwwWWWIIKK",
    "KKWWWWIIIWWWwwwwwwwWIWWWWWWIIKK",
    "KKtIIIIIIWWWWWWWIIIIIIWWWWIIIKK",
    "KKtFFFIIIIWWWWWIIIIIIIWWWWIIIKK",
    "KKtFFFWWIIWWWWWIIIIFFIIWWWIIIKK",
    "KKtFFFWWIIWWWWWIIFFFFIIWWWIIwKK",
    "KKtFFFWWWIWWWWWIIFFFFFIIWWIIwKK",
    "KKtFFFWWWIWWWWIIFFFFFFFIIIIwwKK",
    "KKtFFFWWWIWWWWIIFFFFFFFIIIIwwKK",
    "KKtFFFWWWIIWWWIIFFFFFFFFtttwwKK",
    "KKtFFFWWWWIWWWIIFFFFFFFFtttwwKK",
    "KKtFFFWWWWIWWIIFFFFFFFFFtttwwKK",
    "KKtFFFWWWWIIIIIFFFFFFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFFFFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFFFFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFttFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFttFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFttFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFttFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFttFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFFFFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFFFFFFFtttwwKK",
    "KKtFFFWWWWWWWFFFFFFFFFFFtttwwKK",
    "KKttFFFFFFFFFFFFFFFFFFFttttwwKK",
    "KKwttFFFFFFFFFFFFFFFFFttttwwwKK",
    "KKKwtttttttttttttttttttttwwwKKK",
    ".KKKwwwwwwwwwwwwwwwwwwwwwwwKKK.",
    "..KKKwwwwwwwwwwwwwwwwwwwwwKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const flame = { x: 5, y: -2, rows: [
    "......jjj...........",
    ".....jjjjjj.........",
    ".....jjEjjjjj.......",
    ".....jjEoEjjjj......",
    ".....jjEooEEjjj.....",
    "....jjjEoooEEjj.....",
    "....jjEEoGooEjjj....",
    "....jjEooGooEEjj....",
    "...jjjEoGGGooEjjj...",
    "..jjjEEoGGGooEEjjj..",
    "..jjEEoGGYGGoEEEjj..",
    ".jjjEooGYYGGooEEjjj.",
    "jjjEooGGYYYGGooEEjjj",
    "jjEoooGYYYYGGGooEEjj",
    "jjEooGYYYWYYYGGooEjj",
    "jjEooGYYYWWYYYGooEjj",
    "jjEoGYYYWWWYYYGoojjj",
    "jjEooYYYWWWWYYGoEjj.",
    "jjEEoGYWWWWWYGGoEjj.",
    "jjjEEoYYYWWYYGoEjjj.",
    ".jjjEEoooGGGoEEjjj..",
    "..jjjjEEEEEEEjjjj...",
    "...jjjjjjjjjjjjj....",
    ".....jjjjjjjjj......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const strength = Math.sin(3 * a + .7) + .4 * Math.sin(7 * a);
    const lean = Math.sin(2 * a) * 2.1 + Math.sin(5 * a);
    paint(wax);
    span(9, 20, 11, strength > 0 ? "Y" : "G");
    span(11, 21, 7, strength > .8 ? "F" : "I");
    const dy = -Math.round(strength);
    bend(flame, (j, y) => lean * ((19 - y) / 19) ** 2, dy);
    stroke(14, 21, 13, 17 + dy, 2, "j");
    dot(13, 16 + dy, "R");
    return canvas;
  };
})();
return candle_16bit;
},
function(){
const ironnail_16bit = (() => {
  // 釘　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const shank = { x: 6, y: -2, rows: [
    "...........................................KKK.",
    ".........................................KKKKKK",
    ".......................................KKKKKAKK",
    ".....................................KKKKKAADKK",
    "...................................KKKKKCCABKKK",
    ".................................KKKKKCCCABDKK.",
    "...............................KKKKKCCCAABDKKK.",
    "..............................KKKKCCCCAABDDKK..",
    ".............................KKKSCCCCAABBDKKK..",
    "............................KKKCCSCAAABBDDKK...",
    "...........................KKKCCCCSAABBDDKKK...",
    "..........................KKKCCCAAASBBDDDKK....",
    ".........................KKKCCCAAAABSBDDKKK....",
    "........................KKKCCCAAAABBBSDDKK.....",
    ".......................KKKCCCAAAABBBDDSKKK.....",
    "......................KKKCCCAAAABBBDDDKKK......",
    ".....................KKKCCCAAAABBBDDDKKK.......",
    "....................KKKCCCAAAABBBDDDKKK........",
    "...................KKKCCCAAAABBBDDDKKK.........",
    "..................KKKCCCAAAABBBDDDKKK..........",
    ".................KKKCCCAAAABBBDDDKKK...........",
    "................KKKCCCAAAABBBDDDKKK............",
    "...............KKKCCCAAAABBBDDDKKK.............",
    "...............KKBCCAAAABBBDDDKKK..............",
    "..............KKKCCAAAABBBDDDKKK...............",
    ".............KKKCCAAAABBBDDDKKK................",
    "............KKKCCCAAABBBDDDKKK.................",
    "...........KKKCCCAAABBBDDDKKK..................",
    "..........KKKCBCAAABBBDDDKKK...................",
    ".........KKKCCBBCABBBDDDKKK....................",
    "........KKKCCCABBCBBDDDKKK.....................",
    ".......KKKCCCAAABBBDDKKKK......................",
    "......KKKCBCAAABBBBBKKKK.......................",
    ".....KKKCCBBCABBBDBBBKK........................",
    "....KKKCCCABBCBBDDKBBKK........................",
    "...KKKCCCAAABBBDDKKKKKK........................",
    "..KKKCBCAAABBBBBKKKKKK.........................",
    ".KKKCCBBCABBBDBBBKK............................",
    "KKKCCCABBCBBDDKBBKK............................",
    "KKBCCAAABBBDDKKKKKK............................",
    "KKDCAAABBBBBKKKKKK.............................",
    "KKKDAABBBDBBBKK................................",
    ".KKKABBBDDKBBKK................................",
    "..KKDDBDDKKKKKK................................",
    "..KKKDDDKKKKKK.................................",
    "...KKKDKKK.....................................",
    "....KKKKK......................................",
    ".....KKK......................................."
  ] };

  const head = { x: -2, y: 26, rows: [
    ".....KKKK..................",
    "....KKKKKKKK...............",
    "...KKKDDKKKKKK.............",
    "..KKKDBBDDDKKKK............",
    ".KKKBBBBBBDDDKKK...........",
    "KKKBBAABBBBBDDKKK..........",
    "KKAAACCAABBBBBDKKK.........",
    "KKACCWWCCAABBBBDKKK........",
    "KKKCCWWWWCAABBBBDKKK.......",
    ".KKCCCWWWWWCABBBBDKKK......",
    ".KKACCCCWWWWCABBBBDKKK.....",
    ".KKACCCCCCWWCCABBBBDKKK....",
    ".KKKCCCCCCCCCCCABBBBDKKK...",
    "..KKACCCCCCCCCCAABBBBDKKK..",
    "..KKDACCCCCCCCCCAABBBBDKKK.",
    "..KKKDACCCCCCCCCCAABBBDDKK.",
    "...KKKDACCCCCCCCCAAABBBDKK.",
    "....KKKDACCCCCCCCAAABBBDKKK",
    ".....KKKDDCCCCCCAAAAABBBDKK",
    "......KKKKDACCCCAAAAABBBDKK",
    ".......KKKKDAACCAAAAAABDDKK",
    ".........KKKDAAAAAAAAADDKKK",
    "..........KKKDDAAAAAADDKKK.",
    "...........KKKKDDDAADDKKK..",
    "............KKKKKKKDDKKK...",
    "..............KKKKKKKKK....",
    "..................KKKK....."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 52;
    paint(shank);
    const roll = pulse(t, 3, 23, 27, 47);
    const offset = Math.round(roll * 4);
    for (let i = 0; i <= 29; i++) {
      const x = 12 + i + offset, y = 32 - i;
      if (i + offset > 26) continue;
      if (i < 12 && (i + 3) % 4 < 2) continue;
      span(x, y, 2, offset < 4 ? "W" : "S");
    }
    paint(head);
    if (t > 19 && t < 35) reflect(head, t * 2 - 24);
    return canvas;
  };
})();
return ironnail_16bit;
},
function(){
const wagonwheel_16bit = (() => {
  // 車輪　12fps・96コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779"
  };

  const rim = { x: -2, y: -2, rows: [
    ".......................KKKKKKKKK.......................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKKKKSSSSSSSKKKKKKKKKK..............",
    "............KKKKKKKKSSSSKKKKKKKSSSSKKKKKKKK............",
    "...........KKKKKKSSAAKKKJJJJJJJKKKKSSSKKKKKK...........",
    "..........KKKKKSAAAKJJJJTTTTTTTJJJJKKSSSKKKKK..........",
    ".........KKKKKAAKKJJTTTTTTTTTTTTTTTJJKKSSKKKKK.........",
    "........KKKKSCCKJJTTTTTTTJJJJJTTTTTTTJJKKSSKKKK........",
    ".......KKKKSCCCJTTTTTJJJJKKKKKJJJJTTTTTJJKSSKKKK.......",
    "......KKKKSCCCJTTTTJJKKKKKKKKKKKKKJJTTTTJJKSSKKKK......",
    ".....KKKKSCCCOTTTJJKKKKKKKKKKKKKKKKKJJTTTOJKSSKKKK.....",
    "....KKKKSCCCOTTJJKKKKKKKKK...KKKKKKKKKJJTTOJKSSKKKK....",
    "....KKKKCCCOTTJJKKKKKK...........KKKKKKJJTTOJKSKKKK....",
    "...KKKKCCCOTTJJKKKKK...............KKKKKJJTTOJKSKKKK...",
    "...KKKSCCJTTJJKKKK...................KKKKJJTTJJSSKKK...",
    "..KKKKSKJOTTJKKKK.....................KKKKJTTOJKSKKKK..",
    "..KKKSSJOTTJKKKK.......................KKKKJTTOJSSKKK..",
    ".KKKKSKJOTJJKKK.........................KKKJJTOJKSKKKK.",
    ".KKKKSKJTTJKKKK.........................KKKKJTTJKSKKKK.",
    ".KKKSKJOTTJKKK...........................KKKJTTOJKSKKK.",
    ".KKKSKJOTJKKKK...........................KKKKJTOJKSKKK.",
    "KKKKSKJOTJKKK.............................KKKJTOJKSKKKK",
    "KKBKSJOTTJKKK.............................KKKJTTOJSKBKK",
    "KKKSKJOTJJKKK.............................KKKJJTOJKSKKK",
    "KKKSKJOTJKKKK.............................KKKKJTOJKSKKK",
    "KKKSKJOTJKKK...............................KKKJTOJKSKKK",
    "KKKSKJOTJKKK...............................KKKJTOJKSKKK",
    "KKKSKJOOJKKK...............................KKKJOOJKSKKK",
    "KKKBKJOOJKKKK.............................KKKKJOOJKBKKK",
    "KKKBKHJOJJKKK.............................KKKJJOJHKBKKK",
    "KKKKSKJOTJKKK.............................KKKJTOJKSKKKK",
    ".KKKSKJOOJKKK.............................KKKJOOJKSKKK.",
    ".KKKBKHJOJKKKK...........................KKKKJOJHKBKKK.",
    ".KKKBKHJOOJKKK...........................KKKJOOJHKBKKK.",
    ".KKKKBKJOOJKKKK.........................KKKKJOOJKBKKKK.",
    ".KKKKBKHJOJJKKK.........................KKKJJOJHKBKKKK.",
    "..KKKBBKJJOJKKKK.......................KKKKJOJJKSBKKK..",
    "..KKKKBKHJOOJKKKK.....................KKKKJOOJHKSKKKK..",
    "...KKKBBKHJOJJKKKK...................KKKKJJOJHKSBKKK...",
    "...KKKKBKHHJOJJKKKKK...............KKKKKJJOJHHKSKKKK...",
    "....KKKKBKHHJOJJKKKKKK...........KKKKKKJJOJHHKSKKKK....",
    "....KKKKDBKHHJJJJKKKKKKKKK...KKKKKKKKKJJJJHHKADKKKK....",
    ".....KKKKDBKHHJJOJJKKKKKKKKKKKKKKKKKJJOJJHHKADKKKK.....",
    "......KKKKDBKHHHJJOJJKKKKKKKKKKKKKJJOJJHHHKADKKKK......",
    ".......KKKKDBKHHHHJJOJJJJKKKKKJJJJOJJHHHHKADKKKK.......",
    "........KKKKDBKKHHHHJJJJOJJJJJOJJJJHHHHKKADKKKK........",
    ".........KKKKKDBKKHHHHHHJJJJJJJHHHHHHKKBDKKKKK.........",
    "..........KKKKKDDBKKHHHHHHHHHHHHHHHKKBDDKKKKK..........",
    "...........KKKKKKDDDKKKKHHHHHHHKKKKDDDKKKKKK...........",
    "............KKKKKKKKDDDDKKKKKKKDDDDKKKKKKKK............",
    "..............KKKKKKKKKKDDDDDDDKKKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKK......................."
  ] };

  const hub = { x: 16, y: 16, rows: [
    "......KKKKKK.......",
    "....KKOOOOOJKK.....",
    "...KOOTTTOOOOJK....",
    "..KOTTTTTTTOOOJK...",
    ".KOOTTTTKKKOOOOJK..",
    ".KOTTIKKAAAKKOOJJK.",
    ".KOOTKKCCCAAKKOJJK.",
    "KOOOTKCWWCCAAKOOJK.",
    "KKOOKBACCCAAABKJJKK",
    "KKOOKBAAAAAAABKJJKK",
    "KKOOKBBAAAAABBKJJKK",
    ".KJOOKBBAAABBKJJJK.",
    ".KKJOKKBBBBBKKJJKK.",
    ".KKKJJKKBBBKKJJKKK.",
    "..KKKJJJKKKJJJKKK..",
    "...KKKKJJJJJKKKK...",
    "....KKKKKKKKKKK....",
    ".....KKKKKKKKK.....",
    "........KKK........"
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
    const t = frame % 96;
    const angle = t * Math.PI / 48;
    const spokes = [];
    for (let i = 0; i < 8; i++) {
      const a = angle + i * Math.PI / 4;
      spokes.push([Math.round(25 + 19 * Math.cos(a)), Math.round(25 + 19 * Math.sin(a))]);
    }
    for (const [width, c, dy] of [[6, "K", 0], [4, "J", 0], [2, "T", -1]]) {
      for (const [x, y] of spokes) stroke(25, 25 + dy, x, y + dy, width, c);
    }
    paint(rim);
    for (let i = 0; i < 8; i++) {
      const a = angle + i * Math.PI / 4;
      const x = 25 + Math.round(20 * Math.cos(a));
      const y = 25 + Math.round(20 * Math.sin(a));
      disk(x, y, 1, "H");
      dot(x, y - 1, "I");
    }
    paint(hub);
    const x = Math.round(Math.cos(angle) * 2), y = Math.round(Math.sin(angle) * 2);
    stroke(25 - x, 25 - y, 25 + x, 25 + y, 1, "B");
    return canvas;
  };
})();
return wagonwheel_16bit;
},
function(){
const pawn_16bit = (() => {
  // チェスのポーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#868197",
    A: "#bbbacf", C: "#e9e7ef", W: "#fffdf4"
  };

  const piece = { x: -2, y: -3, rows: [
    ".............KKKKKKKKK...............",
    "...........KKKKKKKKKKKKKK............",
    ".........KKKKKCCCCCASKKKKK...........",
    "........KKKKCCCCCCCCCAASKKKK.........",
    ".......KKKCCCWWWCCCCCCCASKKKK........",
    "......KKKCWWWWWWWWWCCCCCASSKKK.......",
    "......KKCWWWWWWWWWWWCCCCCASSKK.......",
    "......KKCWWWWWWWWWWWCCCCCAASKKK......",
    ".....KKKWWWWWWWWWWWWWCCCCAASSKK......",
    ".....KKCWWWWWWWWWWWWWCCCCCASSKKK.....",
    ".....KKCWWWWWWWWWWWWWCCCCCAASSKK.....",
    ".....KKCCWWWWWWWWWWWCCCCCCAASSKK.....",
    ".....KKACWWWWWWWWWWWCCCCCAAASSKK.....",
    ".....KKSCCWWWWWWWWWCCCCCCAASSSKK.....",
    ".....KKSCCCCCWWWCCCCCCCCCAASSSKK.....",
    ".....KKBACCCCCCCCCCCCCCCAAASSBKK.....",
    ".....KKKSACCCCCCCCCCCCCAAASSSKKK.....",
    "......KKBSAACCCCCCCCCAAAASSSBKK......",
    "......KKBSSAAACCCCCAAAAASSSSBKK......",
    "......KKKBSSAAAAAAAAAAASSSSBKKK......",
    ".......KKKBBSSSAAAAASSSSSBBKKK.......",
    "......KKKKKBBSSSSSSSSSSSBBKKKK.......",
    ".....KKKCCCCBBBBSSSSSBBBBCCKKKK......",
    ".....KKCCCWWWBBBBBBBBBBBCCCCSKKK.....",
    ".....KKSCCWWWWWWBBBBBCCCCCCSSSKK.....",
    ".....KKKSSSSSCCCCCCCCCSSSSSSSKKK.....",
    ".....KKKKKSSSSSSSSSSSSSSSSSKKKKK.....",
    "......KKKKKKKKSSSSSSSSSKKKKKKKK......",
    ".......KKKKKSSKKKKKKKKKSSKKKKK.......",
    ".........KKKSSSSSSSSSSSSSKKK.........",
    "..........KKBACWWWWCCAAABKK..........",
    ".........KKKBACWWWWCCAAABKKK.........",
    ".........KKBBACWWWWCCCAABBKK.........",
    ".........KKBBAWWWWCCCCAAABKK.........",
    "........KKKBBAWWWWCCCCAAABKKK........",
    "........KKBBBAWWWWCCCCAAABBKK........",
    ".......KKKBBAWWWWWCCCCAAAABKKK.......",
    ".....KKKKBBBWWWWWCCCCCCAAABBKKKK.....",
    "....KKKKBBBAWWSSSSSSSSSCAAABBKKKK....",
    "...KKKBBSSSSCCCCCCCCCSSSSSSSSBBKKK...",
    "..KKKBSCCCWWWWWWWWCCCCCCCCSSSSSBKKK..",
    ".KKKBSCCCCWWWWWWWWCCCCCCCCCSSSSSBKKK.",
    ".KKBBBSCCCCCCCCCCCCCCCCCCCSSSSSBBBKK.",
    ".KKBBBBBSSSSCCCCCCCCCSSSSSSSSBBBBBKK.",
    "KKKBSWWBBBBBBBSSSSSSSSSBBBBBBBCCSBKKK",
    "KKBSAAWWWWWWWBBBBBBBBBBBAAAAAAAASSBKK",
    "KKBAACWWWWWWWWWCCCCCCCCCCCCAAAAAASBKK",
    "KKBAACWWWWWWWWWCCCCCCCCCCCCAAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 13, 1, 1);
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
    const up = Math.max(0, 1 - ((t - 18) / 7) ** 2);
    const bounce = Math.max(0, 1 - ((t - 30) / 3) ** 2);
    const y = -Math.round(up * 4 + bounce);
    paint(piece, 0, y);
    if (t >= 25 && t < 41) reflect(piece, 46 - (t - 25) * 2, y);
    return canvas;
  };
})();
return pawn_16bit;
}
]);
