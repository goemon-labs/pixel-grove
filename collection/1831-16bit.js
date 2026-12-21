window.pixelBatch("1831-16bit",[
function(){
const firewood_16bit = (() => {
  // 薪　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1824", j: "#442026", H: "#713324", J: "#99512e",
    O: "#c4773a", T: "#e9a455", I: "#ffcf81", F: "#ffedbc"
  };

  const base = { x: -13, y: -11, rows: [
    "...........KKKKK.........................",
    "........KKKKKKKKKKKK.....................",
    "......KKKKKKjjjKKKKKKKKK.................",
    ".....KKKKjjHTTTTOjjKKKKKKKKK.............",
    "....KKKHTTTTTTTTTTTTOOjKKKKKKKKKKK.......",
    "....KKjTTIITTTTTTTTTTTTOOOjKKKKKKKK......",
    "...KKKHTTTTIIIITTTTTTTTTTTOOOOOKjKKK.....",
    "...KKjTTTTTTTTTIIIITTTTTTTTTTTjjIjKK.....",
    "..KKKTTTTTTTTTTTTTTIIIITTTTTjjIIFIKKK....",
    ".KKKOOOOOTTTTTTTTTTTTTTIITTjIIFFFIjKK....",
    ".KKjOOOOOHHHOOOOTTTTTTTTTjOIIFFFFFIKKK...",
    "KKKOOOOOOOOOHHHHOOOOOOOjOIIFFFFFFFIjKKK..",
    "KKjHHHOOOOOOOOOOHHHOOjOIIIFFFFFFFFFIjKK..",
    "KKjHHHHHHHHHOOOOOOOOjOIITFFFFFFFFFFIjKKK.",
    "KKjHHHjjjHHHHHHHHHOOjOIFTFFFOFFFOFIIIjKK.",
    "KKjjHHHHHjjjjHHHHHHHjOIITTFFOOFOOIITIjKKK",
    "KKjjHHHHHHHHHjjjjHHHjOIIITIIFOOOIIITIOjKK",
    "KKjjHHHHJJJHHHHHHjjjjOIIITTIIIIIIITTOOjKK",
    "KKjjjjHHHHHJJJJHHHHHjOIIIITTTIIITTTIOOjKK",
    "KKKKKjjjjjHHHHHJJJHHjOIIIIIITTTTTITOOOjKK",
    ".KKKKKKKKjjjjHHHHHHHjOOIIIIIIIHIIIITOjKKK",
    "....KKKKKKKKKjjjHHHHjOOOIIIIIIHIIIOOOjKK.",
    "........KKKKKKKKKjjjHjOOOOOIIHIIOOOOjjKK.",
    "............KKKKKKKKKjjjOOOOOHOOOOjjKKKK.",
    "................KKKKKKKjjjjOOOOOjjKKKKK..",
    "....................KKKKKKKjjjjjKKKKK....",
    "......................KKKKKKKKKKKKK......",
    "..........................KKKKKKK........"
  ] };

  const near = { x: -30, y: -5, rows: [
    "...........KKKKK.........................",
    "........KKKKKKKKKKKK.....................",
    "......KKKKKKjjjKKKKKKKKK.................",
    ".....KKKKjjHTTTTOjjKKKKKKKKK.............",
    "....KKKHTTTTTTTTTTTTOOjKKKKKKKKKKK.......",
    "....KKjTTIITTTTTTTTTTTTOOOjKKKKKKKK......",
    "...KKKHTTTTIIIITTTTTTTTTTTOOOOOKjKKK.....",
    "...KKjTTTTTTTTTIIIITTTTTTTTTTTjjIjKK.....",
    "..KKKTTTTTTTTTTTTTTIIIITTTTTjjIIFIKKK....",
    ".KKKOOOOOTTTTTTTTTTTTTTIITTjIIFFFIjKK....",
    ".KKjOOOOOHHHOOOOTTTTTTTTTjOIIFFFFFIKKK...",
    "KKKOOOOOOOOOHHHHOOOOOOOjOIIFFFFFFFIjKKK..",
    "KKjHHHOOOOOOOOOOHHHOOjOIIIFFFFFFFFFIjKK..",
    "KKjHHHHHHHHHOOOOOOOOjOIITFFFFFFFFFFIjKKK.",
    "KKjHHHjjjHHHHHHHHHOOjOIFTFFFOFFFOFIIIjKK.",
    "KKjjHHHHHjjjjHHHHHHHjOIITTFFOOFOOIITIjKKK",
    "KKjjHHHHHHHHHjjjjHHHjOIIITIIFOOOIIITIOjKK",
    "KKjjHHHHJJJHHHHHHjjjjOIIITTIIIIIIITTOOjKK",
    "KKjjjjHHHHHJJJJHHHHHjOIIIITTTIIITTTIOOjKK",
    "KKKKKjjjjjHHHHHJJJHHjOIIIIIITTTTTITOOOjKK",
    ".KKKKKKKKjjjjHHHHHHHjOOIIIIIIIHIIIITOjKKK",
    "....KKKKKKKKKjjjHHHHjOOOIIIIIIHIIIOOOjKK.",
    "........KKKKKKKKKjjjHjOOOOOIIHIIOOOOjjKK.",
    "............KKKKKKKKKjjjOOOOOHOOOOjjKKKK.",
    "................KKKKKKKjjjjOOOOOjjKKKKK..",
    "....................KKKKKKKjjjjjKKKKK....",
    "......................KKKKKKKKKKKKK......",
    "..........................KKKKKKK........"
  ] };

  const upper = { x: -22, y: -22, rows: [
    "...........KKKKK.........................",
    "........KKKKKKKKKKKK.....................",
    "......KKKKKKjjjKKKKKKKKK.................",
    ".....KKKKjjHTTTTOjjKKKKKKKKK.............",
    "....KKKHTTTTTTTTTTTTOOjKKKKKKKKKKK.......",
    "....KKjTTIITTTTTTTTTTTTOOOjKKKKKKKK......",
    "...KKKHTTTTIIIITTTTTTTTTTTOOOOOKjKKK.....",
    "...KKjTTTTTTTTTIIIITTTTTTTTTTTjjIjKK.....",
    "..KKKTTTTTTTTTTTTTTIIIITTTTTjjIIFIKKK....",
    ".KKKOOOOOTTTTTTTTTTTTTTIITTjIIFFFIjKK....",
    ".KKjOOOOOHHHOOOOTTTTTTTTTjOIIFFFFFIKKK...",
    "KKKOOOOOOOOOHHHHOOOOOOOjOIIFFFFFFFIjKKK..",
    "KKjHHHOOOOOOOOOOHHHOOjOIIIFFFFFFFFFIjKK..",
    "KKjHHHHHHHHHOOOOOOOOjOIITFFFFFFFFFFIjKKK.",
    "KKjHHHjjjHHHHHHHHHOOjOIFTFFFOFFFOFIIIjKK.",
    "KKjjHHHHHjjjjHHHHHHHjOIITTFFOOFOOIITIjKKK",
    "KKjjHHHHHHHHHjjjjHHHjOIIITIIFOOOIIITIOjKK",
    "KKjjHHHHJJJHHHHHHjjjjOIIITTIIIIIIITTOOjKK",
    "KKjjjjHHHHHJJJJHHHHHjOIIIITTTIIITTTIOOjKK",
    "KKKKKjjjjjHHHHHJJJHHjOIIIIIITTTTTITOOOjKK",
    ".KKKKKKKKjjjjHHHHHHHjOOIIIIIIIHIIIITOjKKK",
    "....KKKKKKKKKjjjHHHHjOOOIIIIIIHIIIOOOjKK.",
    "........KKKKKKKKKjjjHjOOOOOIIHIIOOOOjjKK.",
    "............KKKKKKKKKjjjOOOOOHOOOOjjKKKK.",
    "................KKKKKKKjjjjOOOOOjjKKKKK..",
    "....................KKKKKKKjjjjjKKKKK....",
    "......................KKKKKKKKKKKKK......",
    "..........................KKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 36, 1, 1);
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
    const t = frame % 68;
    const fall = pulse(t, 4, 24, 42, 63);
    const rock = pulse(t, 23, 27, 28, 34) - .4 * pulse(t, 34, 37, 38, 41);
    paint(base);
    paint(near);
    tilt(upper, 7, -5, -.16 + .22 * fall - .06 * rock, Math.round(3 * fall), Math.round(2 * fall - rock));
    return canvas;
  };
})();
return firewood_16bit;
},
function(){
const elbowpipe_16bit = (() => {
  // 曲がり管　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#2b283b", B: "#495370", S: "#738caf",
    A: "#b2cbe3", C: "#d9f0fa", W: "#fffcf5"
  };

  const tube = { x: -25, y: -24, rows: [
    "....................................KKKKKKKKKKK......",
    "..................................KKKKKKKKKKKKKK.....",
    "....................KKKKKKKKKKKKKKKKKDDDDDDDDDKKK....",
    "..................KKKKKKKKKKKKKKKKKAAAAAAADCCCDKKK...",
    "................KKKKKDDDDDDDDDDDBBBAAAAAADCWWWCDKKK..",
    "..............KKKKKDDDBSSSSSSSSSBBDCWWWWDCCWWWCCDKK..",
    "............KKKKKDDBAAAAAAAAAAAABBDCWWWWDCCCKCCCDKKK.",
    "...........KKKKDBBAAACCCCCCCCCCCBBDCCCCDCCKKKKKCCDKK.",
    "..........KKKDBBSAACCCCCCCCCCCCCBBDCCCCDCCKDKKKCCDKK.",
    ".........KKKDBBAACCCCCCCCCCCCCCCBBDAAAADCKDDDKKKCDKK.",
    "........KKKDBAAACCCCCCCCCCCCCCCCBBDAAAACCKDDDKKKCCKKK",
    ".......KKKDBAAACCCCCAAAAAAAAAAAABBDAAADCCKDDDKKKCCDKK",
    "......KKKDBAACCWWCCAAAAAAAAAAAAABBDAAADCKDDDDDKKKCDKK",
    ".....KKKDBSACCWWWAAAAAAAAAAAAAAABBDAAADCKDDDDDKKKCDKK",
    ".....KKDBBAACWWWAAAAAASSSSSSSSSSBBDSSSDCKDDDDDKKKCDKK",
    "....KKKDBAACWWWCAAAASSSSSSSSSSSSBBDSSSDAKDDDDDKKKADKK",
    "....KKDBAAAWWWCAAAASSSSSSSSSSSSSBBDSSSDAKDDDDDKKKADKK",
    "....KKDBAACWWCCAASSSSSSSSSSSSSSSBBDSSSDACKDDDKKKCADKK",
    "...KKKBAAACCCCAAASSSSSSSCCCCCCCCBBDSSSSDAKDDDKKKADKKK",
    "...KKDBAACCCCCAASSSSSSSSSSSSSSSSBBDSCCCDAKDDDKKKADKK.",
    "...KKBBAACCCCAAASSSSSSSSBBBBBBBBBBDBBBBDAAKDKKKAADKK.",
    "..KKKBSACCCCCAASSSSSSSBBBBBBBBBBBBDBBBBDAAKKKKKAADKK.",
    "..KKDBSACCCCAAASSSSSSBBBBBBBBBBBBBDBBBBBDAAAKSSADKKK.",
    "..KKDBSACCCCAASSSSSSSBBBDDDDDDDDDDDBBBBBDAAAASSADKK..",
    "..KKDBSACCCCAASSSSSSBBBBDDDDDDDDDDDBBBBBBDAAAAADKKK..",
    "..KKDBSACCCCAASSSSSSABBBDKKKKKKKKKKKDDDDDDDAAADKKK...",
    "..KKDBSACCCCAASSSSSSABBBDKKKKKKKKKKKKDDDDDDDDDKKK....",
    "..KKDBSACCCCAASSSSSSABBBDKK........KKKKKKKKKKKKK.....",
    "..KKDBSACCCCAASSSSSSABBBDKK.........KKKKKKKKKKK......",
    "..KKDBAACCCCAASSSSSSABBBDKK..........................",
    "..KKDBAACCCCAASSSSSSABBBDKK..........................",
    "..KKDBAACCCCAASSSSSSABBBDKK..........................",
    "..KKDBAACCCCAASSSSSSABBDDKKK.........................",
    "..KKDBAACCCCAASSSSSSABBDDDKK.........................",
    "..KKDBAACCCCAASSSSSSABBDDDKK.........................",
    "..KKDDDDDDDDDDDDDDDDDDDDDDKK.........................",
    ".KKKDAWWWWWWWWWWSSCCSSBBBDKKK........................",
    "KKKDSAAWWWCAAAASSSCCSSSBBBDKKK.......................",
    "KKDBSAAWWWCAAAASSSCCSSSBBBBDKK.......................",
    "KKDBSAAWWWCAAAASSSCCSSSBBBBDKK.......................",
    "KKDBSAAWWWCAAAASSSCCSSSBBBBDKK.......................",
    "KKDBSAAWWWCAAAASSSCCSSSBBBBDKK.......................",
    "KKDBSAACCCCAAAASSSCCSSSBBBBDKK.......................",
    "KKDBSAACCCCAAAASSSCCSSSBBBBDKK.......................",
    "KKKDSAACCCCAAAASSSCCSSSBBBDKKK.......................",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDKKK........................",
    "..KKDDDDDDDDDDDDDDDDDDDDDDKK.........................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK.........................",
    "...KKKKKKKKKKKKKKKKKKKKKKKK.........................."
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
    paint(tube);
    const a = Math.min(1, t / 38);
    const x = -14 + Math.round(a < .33 ? 0 : a < .67 ? 13 * (1 - Math.cos((a - .33) * 4.62)) : 1 + 53 * (a - .67) + 12);
    const y = a < .33 ? Math.round(10 - a * 30) : a < .67 ? -Math.round(14 * Math.sin((a - .33) * 4.62)) : -14;
    if (t < 37) shine(x, y, t % 12 < 5 ? 2 : 1, "W");
    const glint = pulse(t, 37, 43, 44, 50);
    if (glint) shine(17, -19, Math.round(glint * 3), "W");
    return canvas;
  };
})();
return elbowpipe_16bit;
},
function(){
const copperwire_16bit = (() => {
  // 銅線　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", j: "#582032", H: "#8f3221", J: "#bc4d25",
    O: "#e87338", T: "#ff9c57", G: "#ffbd32", I: "#ffc481",
    F: "#ffe2af", s: "#ff985c", t: "#ffdab5"
  };

  const bundle = { x: -30, y: -23, rows: [
    "...................KKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKKKKKK............",
    ".............KKKKKKKTTTTTTTTTTTKKKKKKK.........",
    "............KKKKKIIITOOOOOOOOOTTTTKKKKK........",
    "..........KKKKIIIIOOOOHHHHHHHOOOOOTTTKKK.......",
    ".........KKKKIIOOOHTTTTTTTTTTTHHHOOOOOKKK......",
    "........KKKTIIOOIIITOOOOOOOOOTTTTHHOOOOKKK.....",
    "........KKTTOIIIIOOOOHHHHHHHOOOOOTTTHOOOKKK....",
    ".......KKKTOIIOOOHTTTTTTTTTTTHHHOOOOOHOOOKKK...",
    "......KKKTTIIOOIIITOOOOOOOOOTTTTHHOOOOHOOOKKK..",
    ".....KKKTTTOIIIIOOOOHHHHHHHOOOOOTTTHOOOHOOjKKK.",
    ".....KKjTTOIIOOOHTTTTTTTTTTTHHHOOOOOHOOOHOOjKK.",
    ".....KKjTTIIOOIIITOOOOOOOOOTTTTHHOOOOHOOOOOjKK.",
    "....KKKTTTOIIIIOOOOHHHHHHHOOOOOTTTHOOOHOOjOOKKK",
    "....KKjTTOIIOOOHTTTTTTTTTTTHHHOOOOOHOOOHOOjOjKK",
    "....KKjTTIIOOIIITOOOOOOOOOTTTTHHOOOOHOOOOOjOjKK",
    "...KKKTTTOIIIIOOOOHHHHHHHOOOOOTTTHOOOHOOjOOOjKK",
    "...KKjTTOIIOOOHHHHHHHHHHHHHHHOOOOOHOOOHOOjOjjKK",
    "...KKjTTIIOOHHHHHHKKKKKKKHHHHHHOOOOHOOOOOjOjjKK",
    "..KKKTTTOOHHHHKKKKKKKKKKKKKKKHHHHOOOHOOjOOOjKKK",
    "..KKjTTOOHHHKKKKKKK.....KKKKKKKHHHOOOHOOjOjjKK.",
    "..KKjTOOHHOOKKK.............KKKKKHHOOOOOjOjjKK.",
    ".KKKTTOHHHJOOKKKK.............KKKKHHOOjOOOjKKK.",
    ".KKjTOHHOOsJOOKKKKK.............KKKHHOOjOjjKK..",
    ".KKjTOHOJOOsJOOOKKKKKKK.....KKKKKKKOHOOjOjjKK..",
    "KKKOOHHOHJOOssOOOOKKKKKKKKKKKKKKKOOOHHOOOjKKK..",
    "KKjOOHHOOsJOOFFJOOOOOOKKKKKKKOOOOOOJOHOOjjKK...",
    "KKjOOHOJOOsJOOOFFFOOOOOOOOOOOOOOOHOOOHOOjjKK...",
    "KKjOOHOHJOOssOOOOFsssHOOOOOOOHJJOOOOOHOOjKKK...",
    "KKjOOHOOsJOOFFJOOOOOOsssssssOOOOOOJOOHOOjKK....",
    "KKjHOOJOOsJOOOFFFOOOOOOOOOOOOOOOHOOOOOJHjKK....",
    "KKKjOOHJOOssOOOOFsssHOOOOOOOHJJOOOOOHOJjKKK....",
    ".KKjHOOsJOOFFJOOOOOOsssssssOOOOOOJOOOJJjKK.....",
    ".KKjjJOOsJOOOFFFOOOOOOOOOOOOOOOHOOOOOJjjKK.....",
    ".KKKjJJOOssOOOOFsssHOOOOOOOHJJOOOOOOJJjKKK.....",
    "..KKKjsJOOFFJOOOOOOsssssssOOOOOOJOOJJjKKK......",
    "...KKKssJOOOFFFOOOOOOOOOOOOOOOHOOOJJjKKK.......",
    "....KKKsssOOOOFsssHOOOOOOOHJJOOOOJJjKKK........",
    ".....KKKjFFJOOOOOOsssssssOOOOOOJJJjKKK.........",
    "......KKKjFFFFOOOOOOOOOOOOOOOHJJjjKKK..........",
    ".......KKKKjjFsssHOOOOOOOHJJJJjjKKKK...........",
    "........KKKKKjjjsssssssssJJjjjKKKKK............",
    "..........KKKKKKKKjjjjjjjKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKKK................",
    ".................KKKKKKKKK....................."
  ] };

  const lead = { x: -14, y: -4, rows: [
    "........................................KKKK...",
    "....................................KKKKjjjjK..",
    "...................................KjjjjjjGGjK.",
    ".................................KKjjtttttGGjjK",
    "................................KjjjOOOOjjGGjK.",
    "...............................KjjjOjjjjjjjjK..",
    "..............................KjjOOjjjjjKKKK...",
    ".............................KjjOjjjKKKK.......",
    "............................KjjOjjjK...........",
    "............................KjjOjjK............",
    "...........................KjjOjjK.............",
    "...........................KjjOjjK.............",
    "..........................KjjOjjK..............",
    "..........................KjIOjjK..............",
    "........................KKjIOjjK...............",
    ".......................KjjIOjjK................",
    ".....................KKjjIOjjK.................",
    ".................KKKKjjjIOjjK..................",
    ".........KKKKKKKKjjjjjjIjjjK...................",
    "...KKKKKKjjjjjjjjjjjjOOjjjK....................",
    "..KjjjjjjjjjjjjjjOOOOjjjKK.....................",
    ".KjjjjjjjOOOOOOOOjjjjjjK.......................",
    "KjjOOOOOOjjjjjjjjjjjjKK........................",
    ".KjjjjjjjjjjjjjjjKKKK..........................",
    "..KjjjjjjKKKKKKKK..............................",
    "...KKKKKK......................................"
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
    const t = frame % 72;
    const pull = pulse(t, 4, 21, 26, 43) - .32 * pulse(t, 42, 48, 51, 57);
    paint(bundle);
    wave(lead, x => -Math.max(0, x - 1) * .21 * pull);
    for (let j = 0; j < 5; j++) {
      const h = (t + j * 3) % 72;
      if (h > 27) continue;
      const a = 3.34 + h * .077;
      span(-6 - j + Math.round(17 * Math.cos(a)), -7 + j * 3 + Math.round(13 * Math.sin(a)), 3, "I");
    }
    return canvas;
  };
})();
return copperwire_16bit;
},
function(){
const propeller_16bit = (() => {
  // プロペラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23192a", D: "#2d2b41", B: "#495479", S: "#829cbe",
    A: "#accde7", C: "#def8ff", W: "#fffcf5", M: "#7e1933",
    R: "#f53a49", P: "#ff837f"
  };

  const blade = { x: -6, y: -28, rows: [
    "........KK......",
    "......KKMMKKK...",
    "....KKMMRRMMMK..",
    "...KMMRPPRRRMMK.",
    "...KRRPPPRRRRMK.",
    "..KMRRPPRRRRRMMK",
    "..KMRPPPRRRRRRMK",
    "..KRRPPMMMMRRRMK",
    ".KMRRMCCCASMMMMK",
    ".KMMCCCCCASSBBDK",
    ".KDAWWCCCASSBBK.",
    ".KDAWWCCCASSBDK.",
    ".KDAWWCCAASSBDK.",
    ".KDAWWCCASSBBDK.",
    ".KDCCCCAASSBBDK.",
    ".KBCCCAASSBBDK..",
    "KDBCCAAASSBBDK..",
    "KDBCCAAASBBDK...",
    "KDBCAAASBBBDK...",
    "KDBAAAASBBDK....",
    "KDBAAASBBBDK....",
    "KDBAAABBBDK.....",
    "KDBAASBBBDK.....",
    ".KBAABBBBDK.....",
    ".KDASBBBBK......",
    ".KDSBBBBDK......",
    ".KDBBBBBDK......",
    "..KBBBDDDK......",
    "..KDDDDDDK......",
    "..KDDDDDDK......",
    "...KKKDDDK......",
    "......KKK......."
  ] };

  const hub = { x: -9, y: -9, rows: [
    "......KKKKKKK......",
    "....KKKKKKKKKKK....",
    "...KKKKBBBBBKKKK...",
    "..KKKBSSSSSBBBKKK..",
    ".KKKSAAADDDSSBBKKK.",
    ".KKSAADDAAADDSBDKK.",
    "KKKSADDWWWAADDBBKK.",
    "KKSSADWWWWWAADSBKKK",
    "KKSSDBAWWWAAABDBDKK",
    "KKSSDBAAAAAAABDBDKK",
    "KKDSDBBADDDABBDBDKK",
    "KKKSSDBBAAABBDBDKKK",
    ".KKDSDDBBBBBDDBDKK.",
    ".KKDDBDDBBBDDBDDKK.",
    ".KKKDDDBDDDBDDDKKK.",
    "..KKKDDDDDDDDDKKK..",
    "...KKKKKDDDKKKKK...",
    "....KKKKKKKKKKK....",
    ".......KKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 36, 1, 1);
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
    const turn = t * Math.PI / 24;
    for (let j = 0; j < 3; j++) {
      const a = turn + j * 2 * Math.PI / 3;
      tilt(blade, 0, 0, a);
      if (Math.cos(a + .55) > .88) {
        const x = Math.round(15 * Math.sin(a)), y = Math.round(-15 * Math.cos(a));
        shine(x, y, 1, "W");
      }
    }
    paint(hub);
    return canvas;
  };
})();
return propeller_16bit;
},
function(){
const tire_16bit = (() => {
  // タイヤ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181424", D: "#262031", B: "#57576d", S: "#8485a1",
    q: "#393448"
  };

  const rubber = { x: -26, y: -25, rows: [
    "................KKKKKKKKK...........................",
    ".............KKKKKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKBBBBBBBKKKKKKKKKKKKKKK.............",
    "..........KKKKBBBBBBBBBBBBBBBBBBBBBKKKKKK...........",
    ".........KKKKBBBBSSSBBBBBBBBBBBBBBBBBBKKKKK.........",
    "........KKKBBBSSSBBBBBBBBBBBBBBBBBBBBBBBKKKK........",
    ".......KKKBBSSSBBBBBBBBBBBBqqqBBBBBBBBBBBBKKK.......",
    "......KKKBBSSBBBBDDDDDDDBBqqqqqBBBBBBBBBBBBKKK......",
    ".....KKKBBSSBBBDDDqqqqqqDDqqqqqqBBBBBBBBBBBBKKK.....",
    "....KKKBBSSBBDDqqqqqqqqqqqDDqqqqqBBBBBBBBBBBBKK.....",
    "....KKBBSSBBDDqqqBBBBBBBqqqqDqqqqBBBBBBBBBBBBKKK....",
    "...KKKBBSBBDqqqqBBqKKKqBBqqqDDqqqqBBBBBBBBBBBBKKK...",
    "...KKBBSSBDqqqqBBKKKKKKKBBqqqDDqqqqBBBBBBBBBBBBKK...",
    "..KKKBBSBDDqqqBKKKKDDDKKKKBqqqDqqqqDDDDDDDDDDDDKKK..",
    "..KKBBSSBDqqqBBKKDDDDKKKKKBBqqqDqqqqDDDDDDDDDDDDKK..",
    ".KKKBBSBDqqqBBKKDDDDKKK.KKKBBqqqDqqqDDDDDDDDDDDDKK..",
    ".KKBBBBBDqqqBKKKDDDKK.....KKBqqqDqqqDDDDDDDDDDDDKKK.",
    ".KKBBBBDqqqBBKKDDDDKK.....KKBBqqDqqqqDDDDDDDDDDDDKK.",
    ".KKBBBBDqqqBKKDDDDKK.......KKBqqqDqqqDDDDDDDDDDDDKK.",
    "KKKBBBBDqqqBKKDDDDKK.......KKqqqqDqqqDDDDDDDDDDDDKK.",
    "KKBBBBBDqqBBKKDDDDKK.......KKqqqqqDqqDDDDDDDDDDDDKKK",
    "KKBBBBDqqqBqKKDDDDKK.......KKqqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqBKKDDDDKK.........KKqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqBKKDDDDKK.........KKqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqBKKDDDDKK.........KKqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqBKKDDDDKK.........KKqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqqKKDDDDKK.........KKqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqqKKDDDDKK.........KKqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqqKKDDDDKK.........KKqqqqDqqqDDDDDDDDDDDDKK",
    "KKBBBBDqqqqqKKDDDDKK.......KKqqqBqDqqqDDDDDDDDDDDDKK",
    "KKBBBBBDqqqqKKDDDDKK.......KKqqBqqDqqDDDDDDDDDDDDKKK",
    "KKKBBBBDqqqqKKDDDDKK.......KKqqBqDqqqDDDDDDDDDDDDKK.",
    ".KKBBBBDqqqqKKDDDDKK.......KKqqBqDqqqDDDDDDDDDDDDKK.",
    ".KKBBBBDqqBqqKKDDDDKK.....KKqqBBDqqqqDDDDDDDDDDDDKK.",
    ".KKKBBBqDqBqqKKKDDDKK.....KKSqBqDqqqDDDDDDDDDDDDKKK.",
    "..KKKBqqDqBBqqKKDDDDKKK.KKKSSBBqDqqqDDDDDDDDDDDDKK..",
    "...KKqqqqDqBBqqKKDDDDKKKKKSSBBqDqqqqDDDDDDDDDDDDKK..",
    "...KKKqqqDDqBqqKKKKDDDKKKKSqBqDqqqqDDDDDDDDDDDDKKK..",
    "....KKqqqqDqqBqqqKKKKKKKSSSBqDDqqqqDDDDDDDDDDDDKK...",
    "....KKKqqqqDqqBBqqqKKKqSSBBqDDqqqqDDDDDDDDDDDDKKK...",
    ".....KKKqqqqDDqBBBqSSSSBBBqqDqqqqDDDDDDDDDDDDKKK....",
    "......KKqqqqqDDqqBBBBBBBqqDDqqqqqDDDDDDDDDDDDKK.....",
    "......KKKqqqqqqDDDqqqqqqDDqqqqqqDDDDDDDDDDDDKKK.....",
    ".......KKKqqqqqqqDDDDDDDqqqqqqqDDDDDDDDDDDDKKK......",
    "........KKKqqqqqqqqqqqqqqqqqqqDDDDDDDDDDDDKKK.......",
    ".........KKKKqqqqqqqqqqqqqqqDDDDDDDDDDDDKKKK........",
    "..........KKKKKqqqqqqqqqqqDDDDDDDDDDDDKKKKK.........",
    "............KKKKKKqqqqqDDDDDDDDDDDDKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".................KKKKKKKKKKKKKKKKKKK................"
  ] };

  const tread = { x: -5, y: -22, rows: [
    "BBSSSBBBBBBB.................",
    ".....BBSSSBBBBBBB............",
    ".......BBSSSBBBBBBB..........",
    ".........BBSSSBBBBBBB........",
    "..........BBSSSBBBBBBB.......",
    "...........BBSSSBBBBBBB......",
    "............BBSSSBBBBBBB.....",
    "............BBSSSBBBBBBB.....",
    ".............BBSSSBBBBBBB....",
    "..............BBSSSBBBBBBB...",
    "..............BBSSSBBBBBBB...",
    "...............qqSSSqqqqqqq..",
    "...............qqSSSqqqqqqq..",
    "................qqSSSqqqqqqq.",
    "................qqqqqqqqqqqq.",
    "................qqqqqqqqqqqq.",
    "................qqqqqqqqqqqq.",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    ".................qqqqqqqqqqqq",
    "................qqqqqqqqqqqq.",
    "................DDDDDDDDDDDD.",
    "................DDDDDDDDDDDD.",
    "................DDDDDDDDDDDD.",
    "...............DDDDDDDDDDDD..",
    "...............DDDDDDDDDDDD..",
    "..............DDDDDDDDDDDD...",
    "..............DDDDDDDDDDDD...",
    ".............DDDDDDDDDDDD....",
    "............DDDDDDDDDDDD.....",
    "............DDDDDDDDDDDD.....",
    "...........DDDDDDDDDDDD......",
    "..........DDDDDDDDDDDD.......",
    ".........DDDDDDDDDDDD........",
    ".......DDDDDDDDDDDD..........",
    ".....DDDDDDDDDDDD............",
    "DDDDDDDDDDDD................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 36, 1, 1);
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
    const roll = pulse(t, 0, 20, 22, 48);
    const squash = pulse(t, 14, 19, 21, 26) + .6 * pulse(t, 30, 33, 35, 39);
    const x = Math.round(4 * roll), sy = 1 - squash * .06;
    const y = -Math.round(pulse(t, 21, 26, 27, 33) * 3);
    stretch(rubber, 0, 22, 1, sy, x, y);
    tread.rows.forEach((row, j) => {
      const v = tread.y + j;
      const h = y + 22 + Math.round((v - 22) * sy);
      const a = Math.asin(v / 22) * 22 - roll * 9;
      const first = row.search(/[^.]/);
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const gap = (Math.round(a + Math.abs(i - first - 5) * .65) + 60) % 6;
        dot(x + i + tread.x, h, gap < 2 ? "K" : gap === 2 && v < 5 ? "B" : row[i]);
      }
    });
    return canvas;
  };
})();
return tire_16bit;
},
function(){
const bugnet_16bit = (() => {
  // 虫取り網　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231a2b", B: "#565576", S: "#889dc6bd", A: "#9cc1ea",
    C: "#b5ddff70", W: "#fffeff", H: "#783725", J: "#a84e29",
    O: "#cf722e", T: "#ef9945", I: "#ffdc98", b: "#2453aa",
    c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
  };

  const bag = { x: -20, y: -25, rows: [
    ".........................BBBBBBBBBBB.........",
    ".......................BBSWSSWSWSSWSB........",
    "......................BWSSSWWSSSWWSSSB.......",
    ".....................BWWSSSWWCSSWWSSSWB......",
    "...................BBWSSWSWCCWCWSSWSWSSBB....",
    "..................BSWSSCCWCCCCWCCCSWSSSSAB...",
    "................BBSWCWCCWCWCCWCWCCWCWSSASAB..",
    "...............BSWWCCCWWCCCWWCCCWWCCCWASSSAB.",
    ".............BBSCWWCCCWWCCCWWCCCWWCCCAACSSAAB",
    "...........BBSWCWCCWCWCCWCWCCWCWCCWCACCACASSB",
    ".........BBSSCCWCCCCWCCCCWCCCCWCCCCACCCCASSSB",
    "........BWSWCCWCWCCWCWCCWCWCCWCWCCACACCACASSB",
    ".......BWSSCWWCCCWWCCCWWCCCWWCCCWACCCAACCSAAB",
    "......BWWSCCWWCCCWWCCCWWCCCWWCCCAACCCAACCSAAB",
    ".....BWSCWCWCCWCWCCWCWCCWCWCCWCACCACACCACASSB",
    "....BWSCCCWCCCCWCCCCWCCCCWCCCCACCCCACCCCACSSB",
    "....BSWCCWCWCCWCWCCWCWCCWCWCCACACCACACCACASSB",
    "...BSSCWWCCCWWCCCWWCCCWWCCCWACCCAACCCAACCCAAB",
    "..BWSSCWWCCCWWCCCWWCCCWWCCCAACCCAACCCAACCCAAB",
    ".BSSWCWCCWCWCCWCWCCWCWCCWCACCACACCACACCACASSB",
    ".BSSSWCCCCWCCCCWCCCCWCCCCACCCCACCCCACCCCACSB.",
    ".BSSWCWCCWCWCCWCWCCWCWCCACACCACACCACACCACAB..",
    ".BWWSCCWWCCCWWCCCWWCCCWACCCAACCCAACCCAACSB...",
    "BSWWCCCWWCCCWWCCCWWCCCAACCCAACCCAACCCAASSB...",
    "BWSSWCWCCWCWCCWCWCCWCACCACACCACACCACASSAB....",
    "BSSSSWCCCCWCCCCWCCCCACCCCACCCCACCCCASSSB.....",
    "BWSSWCWCCWCWCCWCWCCACACCACACCACACCASASB......",
    ".BWWSSCWWCCCWWCCCWACCCAACCCAACCCAASSSB.......",
    ".BWWSSCWWCCCWWCCCAACCCAACCCAACCSAASSB........",
    "..BSWSWCCWCWCCWCACCACACCACACCASASSBB.........",
    "...BSWSCCCWCCCCACCCCACCCCACSSSASSB...........",
    "...BWSWSSWCWCCACACCACACCASASSASBB............",
    "....BSSWWSSSWACCCAACCCAASSSAASB..............",
    ".....BBWWSSSAASCCAASSSAASSSABB...............",
    ".......BBBBASSASASSASASSABBB.................",
    "...........BBBBASSSSBBBBB....................",
    "...............BBBBB........................."
  ] };

  const handle = { x: -27, y: -5, rows: [
    "........................KKKKKKKK.",
    ".......................KKKKKKKKKK",
    "......................KKKCCCBBBKK",
    ".....................KKKCWCCBBBKK",
    "....................KKKCWCCCBBBKK",
    "...................KKKCWCCCBBBBKK",
    "...................KKCCCCCBBBBBKK",
    "..................KKKCCCCBBBBBBKK",
    ".................KKKOCCCBBBBBBKKK",
    "................KKKOIBBBBBBBBKKK.",
    "...............KKKOIOBBBBBBBKKK..",
    "..............KKKOIOOBBBBBBKKK...",
    ".............KKKOIOOOHHHHKKKK....",
    "............KKKOIOOOHHHHKKKK.....",
    "...........KKKOIOOOHHHHKKK.......",
    "..........KKKOIOOOHHHHKKK........",
    ".........KKKOIOOOHHHHKKK.........",
    "........KKKOIOOOHHHHKKK..........",
    ".......KKKOIOOOHHHHKKK...........",
    "......KKKOIOOOHHHHKKK............",
    ".....KKKOIOOOHHHHKKK.............",
    "....KKKTTJJJHHHHKKK..............",
    "...KKKTTTJJJHHHKKK...............",
    "..KKKTTTJJJJHHKKK................",
    ".KKKTTTJJJJJHKKK.................",
    "KKKTTTJJJJJJKKK..................",
    "KKTTTJJJJJJKKK...................",
    "KKTTJJJJJJKKK....................",
    "KKJJJJJJJKKK.....................",
    "KKJJJJJJKKK......................",
    "KKJJJJJKKK.......................",
    "KKKKKKKKK........................",
    ".KKKKKKK........................."
  ] };

  const rim = { x: -5, y: -27, rows: [
    ".............KKKKKKK.............",
    "..........KKKcccccccKKK..........",
    "........KKccdddddddddccKK........",
    ".......KccnnncbbbbbcdddccK.......",
    ".....KKcWnnbbbbbbbbbbbdddcKK.....",
    "....KKcWWbbbbbKKKKKbbbbbddcKK....",
    "....KcWWbbbKKK.....KKKbbbcccK....",
    "...KcnnbbbK...........KbbbcccK...",
    "..KcnnbbbK.............KbbbcccK..",
    "..KcnbbbK...............KbbbccK..",
    ".KcddbbK.................KbbcccK.",
    ".KcdbbK...................KbbccK.",
    ".KddbbK...................KbbccK.",
    "KcdcbbK...................KbbcccK",
    "KcdbbK.....................KbbccK",
    "KccbbK.....................KbbccK",
    "KccbbK.....................KbbccK",
    "KccbbK.....................KbbccK",
    "KccbbK.....................KbbccK",
    "KcccbbK...................KbbcccK",
    ".KccbbK...................KbdccK.",
    ".KccbbK...................KbdccK.",
    ".KcccbbK.................KbddccK.",
    "..KccbbbK...............KbbdccK..",
    "..KcccbbbK.............KbbddccK..",
    "...KcccbbbK...........KbbddccK...",
    "....KcccbbbKKK.....KKKbbddccK....",
    "....KKcccbbbbbKKKKKbbbdddccKK....",
    ".....KKccccbbbbbbbbbdddcccKK.....",
    ".......KccccccbbbbbddccccK.......",
    "........KKcccccccccccccKK........",
    "..........KKKcccccccKKK..........",
    ".............KKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 37, 1, 1);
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
    const sweep = pulse(t, 4, 20, 24, 41);
    const lag = pulse(t, 9, 26, 31, 48);
    tilt(bag, -14, 14, .17 * lag - .07, -Math.round(3 * (sweep - lag)), 1);
    tilt(handle, -14, 14, .17 * sweep - .07);
    tilt(rim, -14, 14, .17 * sweep - .07);
    return canvas;
  };
})();
return bugnet_16bit;
},
function(){
const fishingreel_16bit = (() => {
  // 釣り用リール　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21182c", D: "#2d293e", B: "#505773", S: "#7e8eb5",
    A: "#c0d3e6", C: "#dfefff", W: "#fffcf5", J: "#a84e29",
    T: "#ef9945", G: "#ffbd32", Y: "#fff38b", I: "#ffdc98",
    a: "#192d61", b: "#2453aa", c: "#198fe5", d: "#5bd4ff"
  };

  const body = { x: -27, y: -24, rows: [
    "........................KKKKKKKKKKKKKKKKKKKK..",
    ".......................KKKKKKKKKKKKKKKKKKKKKK.",
    "......................KKKDAAAAAAAAAAAAAAAADKKK",
    "......................KKDDAAAAAAAAAAAAAAAADDKK",
    "......................KKDDDDDDDDDDDDDDDDDDDDKK",
    "......................KKKDDDDDDDBSSSSBBDDDDKKK",
    ".......................KKKKKKKKKBCCSSBBKKKKKK.",
    "........................KKKKKKKKBCCSSBBKKKKK..",
    "..............................KKBCCSBBKKK.....",
    "..............................KKBCCSBBKK......",
    "..............................KKSCCSBBKK......",
    "..............................KKSCCSBBKK......",
    "..................KKKK........KKSSSSBKKK......",
    ".................KKKKKK.......KKSSSBBKK.......",
    ".......KKKKKKKKKKKKBBKKK......KKSSSBBKK.......",
    "...KKKKKKKKKKKKKKKBWWBKKK....KKKSSSBBKKK......",
    "..KKKKKKDDDDDDDDDDSSSBDKK....KKBSSSBBBKK......",
    ".KKKBBKDaaaaaaaaaDWWSBDKKKKKKKKBSSSSBBKKK.....",
    "KKKBCCBDaaaaabbbbDWWSBDKKKKKKKKSSDDDDBBKK.....",
    "KKDSSSBDcccccaaaaDWWSBDKKKDDDDSSSSSBBDBKKK....",
    "KKDCCSBDdddddddddDWWSBDDDDDBSSAAASSSSBDBKK....",
    "KKDCCSBDaaaaaddddDWWSBDBBBBSAAAAAAASSSBDKKK...",
    "KKDCCSBDdddddaaaaDWWSBDBBBSSAAAAJJJSSSSBDKKK..",
    "KKDCCSBDdddddddddDSSSBDBCCSAATTTTTTTJSSBBDKK..",
    "KKDSSSBDaaaaaddddDSSSBDSCCSSATGYYGGTJJSBBDKK..",
    "KKDSSSBDcccccaaaaDSSSBDSSSSSTTGYYGGTTJSSBDKK..",
    "KKDSSSBDcccccccccDSSSBDSSDSSTTGGGGGTTJDBBDKK..",
    "KKDSSSBDaaaaaccccDSSSBDSSDSSTTTTTTTTTJDBBDKK..",
    "KKDSSSBDcccccaaaaDSSSBDSSDSSDTTTTTTTJJDBBDKK..",
    "KKDSSSBDcccccccccDSSSBDSSSBSSTTTTTTTJDBBBDKK..",
    "KKDSSSBDaaaaabbbbDSSSBDSSSDBSDDDJJJDDDBBDDKK..",
    "KKDSSSBDbbbbbaaaaDSGGGDSSSDDBBDDDDDDDBBDDDKK..",
    "KKDSSSBDbbbbbbbbbDSGGGDSSSSDDBBBDDDBBBDDDKKK..",
    "KKDBSBBDaaaaaaaaaDSSSBDSSSSBDDDBBBBBDDDKKKK...",
    "KKKDBBDDaaaaaaaaaDSSSBDSSSBBBDDDDDDDDDKKKK....",
    ".KKKDDKDaaaaaaaaaDBSBBDSSBBBBBBBDDDDKKKK......",
    "..KKKKKKDDDDDDDDDDDBBDBSSBBBBBDDDDKKKKK.......",
    "...KKKKKKKKKKKKKKKKDDKDSBBBBBDDDDKKKK.........",
    ".......KKKKKKKKKKKKKKKGGGGBDDDDDKKK...........",
    "..................KKKDGGGGDDDDKKKK............",
    "...................KKDGGGGDDDKKKK.............",
    "...................KKDDDDDDDKKK...............",
    "...................KKKKDDDKKKK................",
    "....................KKKKKKKKK.................",
    "......................KKKKK..................."
  ] };

  const roller = { x: -23, y: 0, rows: [
    "...KKK............",
    "..KSSSK...........",
    ".KAWWSSKKKKKKKKKK.",
    "KDAWWSSDCCCCCCCSSK",
    "KDAAASSDSSSSSSSSSK",
    "KDDSSSDDSSSSSSSSSK",
    ".KDDDDDKKKKKKKKKK.",
    "..KDDDK...........",
    "...KKK............"
  ] };

  const knob = { x: -4, y: -7, rows: [
    ".........KK....",
    "........KKKK...",
    ".......KKDDKK..",
    "..KKKKKKAAADKK.",
    ".KDBBBKDAAADDKK",
    "KDWWWWKDBBDDDKK",
    "KDSSSSKDBBDDDKK",
    "KDSSSSKDBBDDDKK",
    "KDBSSSKDBBDDDKK",
    "KDDBBBKDBBDDDKK",
    ".KDDDDKDDDDDDKK",
    "..KKKKKKDDDDKK.",
    ".......KKDDKK..",
    "........KKKK...",
    ".........KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 38, 1, 1);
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const x = Math.round(Math.cos(a) * 8), y = Math.round(Math.sin(a) * 14);
    const h = Math.round(14 * Math.sin(2 * a));
    function bail() {
      stroke(-8, 2, -8, h + 2, 4, "D");
      stroke(-8, 2, -8, h + 2, 2, "A");
      stroke(-19, h + 2, -25, 2 + Math.round(h * .65), 3, "D");
      stroke(-19, h + 2, -25, 2 + Math.round(h * .65), 1, "C");
      paint(roller, 0, h - 2);
    }
    if (Math.cos(2 * a) < 0) bail();
    paint(body);
    if (Math.cos(2 * a) >= 0) bail();
    stroke(6, 3, 14 + x, 3 + y, 6, "K");
    stroke(6, 3, 14 + x, 3 + y, 3, "S");
    stroke(6, 2, 14 + x, 2 + y, 1, "W");
    disk(6, 3, 3, "D");
    disk(6, 2, 2, "I");
    paint(knob, 15 + x, 3 + y);
    return canvas;
  };
})();
return fishingreel_16bit;
},
function(){
const wickerbasket_16bit = (() => {
  // 手提げかご　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", j: "#502226", H: "#773120", J: "#aa5826",
    O: "#dc8037", T: "#f4a948", I: "#ffdc83", F: "#fff1ca"
  };

  const handle = { x: -22, y: -26, rows: [
    "..................KKKKKKKKK..................",
    "...............KKKKKKKKKKKKKKK...............",
    ".............KKKKKKHHHHHHHKKKKKK.............",
    "...........KKKKKHHHTTJTTTTJHHKKKKK...........",
    "..........KKKKHHJTTOOOJOOOJTTHHKKKK..........",
    "........KKKKHHTIIJJOOOJOOOOJOTJHHKKKK........",
    ".......KKKKHJIIIOOOJHHHJHOOJOOJTTHKKKK.......",
    "......KKKHHTIIJOHHHHKKKKKHHJHOJOOTHHKKK......",
    ".....KKKHHTIIOOJHKKKKKKKKKKKHHJOOOJHHKKK.....",
    ".....KKHHJIIOHHKKKKKK...KKKKKKJHOOJTHHKK.....",
    "....KKKHTIIJJHKKKK.........KKKKHHJOOTHKKK....",
    "...KKKHTIIOHKKKK.............KKKKJOOOJHKKK...",
    "...KKHHIIOHKKKK...............KKKKHOOJHHKK...",
    "..KKKHJIJJHKK...................KKHHOJTHKKK..",
    "..KKHTTOOHKKK...................KKKHJOTTHKK..",
    "..KKHTOOHKKK.....................KKKJOOTHKK..",
    ".KKKHTOOHKK.......................KKHOOJHKKK.",
    ".KKHTOJJHKK.......................KKHHJOTHKK.",
    ".KKHJJOHKKK.......................KKKHJOTHKK.",
    ".KKHTOOHKK.........................KKJOOTHKK.",
    "KKKHTOOHKK.........................KKHOOTHKKK",
    "KKHTOOHKKK.........................KKKHOOTHKK",
    "KKHTOOHKK...........................KKHOOTHKK",
    "KKHTOOHKK...........................KKHOOTHKK",
    "KKHTOOHKK...........................KKHOOTHKK",
    "KKHTOOHKK...........................KKHOOTHKK",
    "KKHTOOHKK...........................KKHOOTHKK",
    "KKHTOOHKKK.........................KKKHOOTHKK",
    "KKKHTOOHKK.........................KKHOOTHKKK",
    ".KKKKKKKKK.........................KKKKKKKKK.",
    "..KKKKKKK...........................KKKKKKK.."
  ] };

  const basket = { x: -27, y: -9, rows: [
    "....................KKKKKKKKKKKKKKK....................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKKKTTTTTTTTTTTTTKKKKKKKKKKKKKK.......",
    "....KKKKKKKKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKKKKKKKK....",
    "...KKKKKTTTTTTTTTTTTTJJJJJJJJJJJJJTTTTTTTTTTTTTKKKKK...",
    "..KKKTTTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTTTTTTTTKKK..",
    ".KKKTTTTTJJJJJJJJJJJHHHHHHHHHHHHHHHJJJJJJJJJJJTTTTTKKK.",
    "KKKTTTTJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJTTTTKKK",
    "KKTTTTJJHHHHHHHHHHHHHjjjjjjjjjjjjjjjHHHHHHHHHHHJJTTTTKK",
    "KKHTTOTHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHTTTTHKK",
    "KKKHTOIIIHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjOHTTTTHKKK",
    ".KKHOTTTTTOTHjjOjjjjjjjjjjjjjjjjjjjjjjjjOjjjTOIIITHHKK.",
    ".KKHHHHHTTOIIITOIIITOjjjjOjjjjOjjjjOTTTTOIIIOTTHHHHHKK.",
    ".KKKHOHHHOHHTTOTTTTTOIIITOIIITOIIITOIIIOTTTHHHHHHOHKKK.",
    "..KKHHJOOHHHHHHHHHHOHTTTOTTTTOTTTTOHHHHHHHHHHHJOJHHKK..",
    "..KKHHJJJJJJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJJJJJJHHKK..",
    "..KKKHJIIJIIJJJJJJOOOHHHHHHHHHHHHHOOJJJJJJJTJTTTJHKKK..",
    "...KKHHTTJTTIIJIIIJJJJJJJJJJJJJJJJJJJTTJTTTOJOOOHHKK...",
    "...KKHHOOJOOTTJTTTIJIIIIJIIIIJIITTJTTOOJOOOOJOOOHHKK...",
    "...KKKHJJJJJOOJOOOTJTTTTJTTTTJTTOOJOOOOJOOOJJJJJHKKK...",
    "....KKHJIIIJJJJJJJOJOOOOJOOOOJOOOOJOOJJJJJJTTTJHHKK....",
    "....KKHHTTTJIIIIJIJJJJJJJJJJJJJJJJJJJTTTTJTOOOJHHKK....",
    "....KKHHOOOJTTTTJTIIIJIIIIJIIIIJTTTTJOOOOJOOOOJHKKK....",
    "....KKKHJJJJOOOOJOTTTJTTTTJTTTTJOOOOJOOOOJOJJJHHKK.....",
    ".....KKHHJIIJJJJJJOOOJOOOOJOOOOJOOOOJJJJJJJTJJHHKK.....",
    ".....KKHHJTTIIJIIIJJJJJJJJJJJJJJJJJJJTTJTTTOJJHKKK.....",
    ".....KKKHHOOTTJTTTIJIIIIJIIIIJIITTJTTOOJOOOOJHHKK......",
    "......KKHHHJOOJOOOTJTTTTJTTTTJTTOOJOOOOJOOOJJHKKK......",
    "......KKKHHHJJJJJJOJOOOOJOOOOJOOOOJOOJJJJJJJHKKK.......",
    ".......KKKHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK........",
    "........KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.........",
    ".........KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const pins = { x: -24, y: -2, rows: [
    "...KKK.....................................KKK...",
    "..KTTTK...................................KTTTK..",
    ".KIFFTTK.................................KIFFTTK.",
    "KHIFFTTHK...............................KHIFFTTHK",
    "KHIIITTHK...............................KHIIITTHK",
    "KHHTTTHHK...............................KHHTTTHHK",
    ".KHHHHHK.................................KHHHHHK.",
    "..KHHHK...................................KHHHK..",
    "...KKK.....................................KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 37, 1, 1);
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
    const down = pulse(t, 4, 24, 31, 50);
    const swing = Math.round(Math.sin(t * Math.PI / 16) * down * 2);
    stretch(handle, 0, 2, 1, 1 - .32 * down, swing);
    paint(basket, swing);
    paint(pins, swing);
    return canvas;
  };
})();
return wickerbasket_16bit;
},
function(){
const earthenjar_16bit = (() => {
  // 壺　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2d1824", j: "#4b232b", H: "#74312c", J: "#a9432c",
    O: "#cf6436", T: "#ef8a4d", I: "#ffb469", F: "#ffefbf"
  };

  const pot = { x: -23, y: -27, rows: [
    "..................KKKKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKTTTTTTTTTKKKKKKK............",
    "...........KKKKTTTTTHHHHHHHTTTTTKKKK...........",
    "..........KKKTTTHHHHHHHHHHHHHHHTTTKKK..........",
    "..........KKTTTHHHHjjjjjjjjjHHHHTTTKK..........",
    "..........KKHTTIIIIIjjjjjjjjjjjTTTHKK..........",
    "..........KKHHHIIIIIjjjjjjjjTTTTHHHKK..........",
    "..........KKKHHHHHHTTTTTTTTTHHHHHHKKK..........",
    "...........KKKHHHHHHHHHHHHHHHHHHHKKK...........",
    "............KKKHHHHHHHHHHHHHHHHjKKK............",
    ".............KKHHHTTTTJJJJJHHHHjKK.............",
    "...........KKKKjOOTTTTJJJJJOOOHjKKK............",
    ".........KKKKKjHOOTTTTOOOOOOOOHjKKKKK..........",
    ".......KKKKKjHHOOTTTTTTTTTTTOOHHHjKKKKK........",
    "......KKKKjHHTTTTTTTTTTTTTTTTOOOHHHjKKKKK......",
    "...KKKKKjHHTTTTTTTTTTTTTTTTTTTOOOOHHHjKKKKKK...",
    "..KKKKKjHOTTTTTTTTTTTTTTTOOOOOOOOOOOHHHjKKKKK..",
    "..KKHHjTOTITTTTTTTTTOOOOOOOOOOOOOOOOOOHHjHHKK..",
    "..KKKHHTTIIITTTTTTTOOOOOOOOOOOOOOOTTTOHHHHKKK..",
    "..KKKjOHIFFIITTTTOOOOOOOOOJJJJJJJJJOOHHHHjKKK..",
    ".KKKjOTTIFFIIHHTTTTTTTTTTTTTJJJHHHHHHHHHHHjKK..",
    ".KKjOOTTIFFIITTHHHHHHHHHHHHHHHHHJJJJJOHHHHjKKK.",
    ".KKHOOTTTIIITOOOOOOOOOJJJJJJJJJJJJJJJJHHOHHjKK.",
    ".KKHOOTTTTITOOOOOOOOOJJJJJJJJJJJJJJJJJHHOHHjKK.",
    ".KKHOTTTTTTTOOOOOOOOJJJJJJJJJJJJJJJJJJHHOHHjKK.",
    "KKKHOTTTTTTOOOOOOOOOJJJJJJJJJJJJJJJJJJHHOHHjKKK",
    "KKjHOTTTTTTOOOOOOOOJJJJJJJJJJJJJJJJJJJJHHHHHjKK",
    "KKjHOOOTTTOOOOOOOOJJJJJJJJJJJJJJJJJJJJJHHHHHjKK",
    "KKjHOOOTTOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJHHHHHjKK",
    "KKjHOOOOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJHHHHHjKK",
    "KKjHOOOOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJHHHHHjKK",
    "KKjHHOOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJHHHHHHjKK",
    "KKKjHJOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJHHHHHjKKK",
    ".KKjHJJOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJHHHHHjKK.",
    ".KKjjHJJOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJHHHHjjKK.",
    ".KKKjHHJJOOOJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHjKKK.",
    "..KKjjHHOOJJJJJJJJJJJJJJJJJJJJJJOOJJHHHHHjjKK..",
    "..KKKjHHHHOOOOOJJJJJJJJJJJJJOOOOOJJJHHHHHjKKK..",
    "...KKKjHJJHHHHOOOOOOOOOOOOOOOJJHHHHHHHHHjjKK...",
    "....KKjjHJJJJJJHHHHHHHHHHHHHHHHHJJHHHHHjjKKK...",
    "....KKKjjHJJJJJJJJJJJJJJJJJJJJJJJHHHJJjjKKK....",
    ".....KKKjjJJJJJJJJJJJJJJJJJJJJJJHHJJJjjKKK.....",
    "......KKKjjjJJJJJJJJJJJJJJJJJJJJJJJHjjKKK......",
    ".......KKjjjjHHJJJJJJJJJJJJJJJHHHHHjjKKK.......",
    ".......KKKjjjjHHHHHJJJJJHHHHHHHHHHjjKKK........",
    "........KKKjjjjjjjjjjHHHHHHHHHHjjjjKKK.........",
    ".........KKKKjjjjjjjjjjjjjjjjjjjjjKKK..........",
    "..........KKKjHjjjjjjjjjjjjjjjjHHjKK...........",
    "...........KKKHHJJJJJJJJJJJJHHHHHKKK...........",
    "............KKKjjjjjjjjjjjjjjjjjKKK............",
    ".............KKKKKKKKKKKKKKKKKKKKK.............",
    "..............KKKKKKKKKKKKKKKKKKK.............."
  ] };

  const gloss = { x: -13, y: -8, rows: [
    "....III",
    ".......",
    ".......",
    ".......",
    ".......",
    "...II..",
    "..III..",
    "..II...",
    ".III...",
    ".II....",
    "TT.....",
    "TT.....",
    "TT....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const t = frame % 68;
    const a = t * Math.PI / 34;
    const angle = .088 * Math.sin(a);
    tilt(pot, 0, 21, angle);
    tilt(gloss, 0, 21, angle, Math.round(3 * Math.sin(a + .65)));
    return canvas;
  };
})();
return earthenjar_16bit;
},
function(){
const cork_16bit = (() => {
  // コルク栓　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#372124", j: "#5d332b", H: "#84472c", J: "#aa632d",
    O: "#c2803f", T: "#dfa753", I: "#efbf74", F: "#ffdb94"
  };

  const stopper = { x: -25, y: -24, rows: [
    "...........................KKKKK...............",
    "..........................KKKKKKK..............",
    ".........................KKKjTOKKK.............",
    "........................KKKjTITOKKK............",
    ".......................KKKjTIIITOKK............",
    "......................KKKjTIIIIITKKK...........",
    ".....................KKKjTIIIIIIITKKK..........",
    "....................KKKjTIIIIIIIITTKKK.........",
    "...................KKKjTIIIIIIIIIITTKKK........",
    "..................KKKjTIIIIIIIIIIIITOKKK.......",
    ".................KKKjTIIIIIIIIIIIIIITOKKK......",
    "................KKKjTIFFIIIIOIIIIIITTTjKKK.....",
    "...............KKKjTIFFFIIIOIIIIIITTTTTjKKK....",
    "..............KKKjTIFFFIIIIIIIIIITTTTTTJjKKK...",
    ".............KKKHOIFFFIIIIIIIIITTTTTTTJTTjKKK..",
    "............KKKHOHFFFIIIIIIIIITTTTJTTTTTOOjKK..",
    "...........KKKHIIFFFIIIIIIIIITTTTJTTTTTOOOHKKK.",
    "..........KKKHIIFFFIIIIIIIIITJTTTTTTTTOOOOOHKK.",
    ".........KKKHIIFFFIIIIIOIIITJHTTTTTTTOOOOOOOKK.",
    "........KKKOIIFFFIIIIIOHIITTTTTTTTTTOOOOJOOOKK.",
    ".......KKKOIIFFFIIOIIIIIITTTTTTOTTOOOOOJOOOOKKK",
    "......KKKOIIFFFIIOIIIIITTTTTTTOTTOOJOOOOOOOOOKK",
    ".....KKKOIIFFFIIIIIIIITTTTTTTOTTOOJHOOOOOOOOOKK",
    "....KKKOIIFFFIIIIIIIITTTTTTOOTJOOOOOOOOOOOOOOKK",
    "...KKKOIOFFFIIIIIIIITTTTJTOTTJOOOOOOOOOOOOOOOKK",
    "...KKHIOHFFIIIIIIIITTTTJTOTTTOOOOOOOOOOOOJOOHKK",
    "..KKKIIFFFIIIIIIIITJTTTTOTTTOOOOOOOOOOOOJHHHHKK",
    "..KKIIFFFIIIIIIITTJTTTTOTTTOOOOOTOOOJOOOOHHHKKK",
    ".KKKIIFFIIIIIIOTTTTTTTOTTTOOOOTTOOOJOOOOHHHKKK.",
    ".KKHIIIIIIIIIOHTTTTTOOTTOOOOOTOJOOOOOOHHHKKKK..",
    "KKKIIIIIIOIIITTTTTTOTTTOOOOOTOJOOOOOOHHHKKKK...",
    "KKHIIIIIOIIITTTTTTOTTTOOOOJTOOOOOOOOHHHKKK.....",
    "KKHIIIIIIIITTTTTTOTTJOOOOJHOOOOOOOHHHjKKK......",
    "KKjOIIIIIITTTTTTOTTJHOOOTOOOOOOOOHHHKKKK.......",
    "KKKHIIIITTTTTTTJTTTOOOTTOOOOOOOOHHHKKKK........",
    ".KKjTIITTTTTTOJTTTOOOTOOOOOOOOHHHjKKK..........",
    ".KKKOITTTTJTOTTTTOOTTOOOOOOOOHHHjKKK...........",
    "..KKOOTTTJTOTTTTOOTOOOOOOOOHHHHKKKK............",
    "..KKOOOTTTOTTTOOHTOOOJOOOOHHHjKKKK.............",
    "..KKKOOOTTTTTOHHTOOOJOOOOHHHjKKK...............",
    "...KKjOOOTTTHHTOJOOOOOOHHHHjKKK................",
    "...KKKHOOOHHOOOJOOOOOOHHHjKKKK.................",
    "....KKjHHHOJOOOOOOOOOHHHjKKKK..................",
    "....KKKjjHJHOOOOOOOHHHHjKKK....................",
    ".....KKKKjHHHHHHHHHHHjjKKK.....................",
    "......KKKKjjHHHHHHHHjKKKK......................",
    "........KKKKjjjjjjjjKKKK.......................",
    ".........KKKKKKKKKKKKK.........................",
    "...........KKKKKKKKKK.........................."
  ] };

  const top = { x: -6, y: -24, rows: [
    ".......KKKKKKKKKK..............",
    "......KKKKKKKKKKKKK............",
    "....KKKKHFKFFKKTKKKK...........",
    "...KKKKIFFFFFFOTTIKKKKK........",
    "..KKKHIIFFFFFOTFFFIKKKKK.......",
    "..KKHOIIFFFFFFFFTFFFIIKKK......",
    ".KKKHIIIFFTFFFFHOTFFFIIKKK.....",
    "KKKHOIIIFFFFFFOHHFFFFFIIKKK....",
    "KKHOOIIIFFFFFFFFHHHFFFFIIKKK...",
    "KKHHOHIIIFFOHFFFFOFHFFFIIIKK...",
    "KKKHOHHIFFFFFHFFFFFFFFFFIKKK...",
    "KKHHOIHHIFFFFTFFFFFTTFFFFIKKK..",
    "KKHHOIIIIIFFOTTFFFFFTFFFFIIKKK.",
    "KKKHOOOTIIIFFFFFFFFFFFFFFFITKK.",
    "KKHHHOIIIOTFFFTFFFFFOTFFFFIIKKK",
    "KKHHHOIITIIIFOOTFFFFFFFFFFIIIKK",
    "KKKHHOOOITITIFFFFTTFFFHFFFIIIKK",
    ".KKKHOOOIIOTTIIFHFFFFOHHFIIIKKK",
    "..KKHHOOIHHIIIIOHHFFFFFFOHIIIKK",
    "..KKKHHOOIHHHIIIIHOHFFFTTIHIIKK",
    "...KKKHOOOIOOHIIITIIHIIOTIIIKKK",
    "...KKHHHOOOIIIIIIITITIIIIIOTIKK",
    "...KKKHHHOOOITTIIIIOTTIIITIIHKK",
    "....KKKHHHOHOOTIIIIIIIIIOITIKKK",
    ".....KKKHHHHHOOIIIIIITIIIIIKKK.",
    "......KKKHHHHHOOOOIIOOTIIOHKK..",
    ".......KKKKKHHHHOOOOOOOOHHKKK..",
    "........KKKKKKHHHHHHHHHHKKKK...",
    "...........KKKKHKKHHKHHKKKK....",
    ".............KKKKKKKKKKKK......",
    "..............KKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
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
    const force = pulse(t, 2, 17, 24, 38) - .21 * pulse(t, 37, 42, 44, 49);
    const sx = 1 - force * .12, sy = 1 - force * .1;
    stretch(stopper, 0, 0, sx, sy);
    stretch(top, 0, 0, sx, sy);
    return canvas;
  };
})();
return cork_16bit;
}
]);
