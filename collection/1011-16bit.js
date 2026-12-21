window.pixelBatch("1011-16bit",[
function(){
const school_16bit = (() => {
  // 学校　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5",
    A: "#9dbbdb", C: "#dcf1ff", W: "#fffefc", M: "#78192e",
    E: "#ba2333", R: "#f43a41", P: "#ff7c67", j: "#4d2128",
    H: "#7d3b22", J: "#ae5530", O: "#ce7546", T: "#e9995b",
    G: "#ffbf2f", I: "#f5c78b", F: "#ffeac3", a: "#183359",
    b: "#145b9a", c: "#229bed", d: "#5cdcff", n: "#bcfaff",
    w: "#da976d"
  };

  const school = { x: -2, y: -2, rows: [
    "..........................KKKKK..........................",
    ".........................KKKKKKK.........................",
    "........................KKKRRRKKK........................",
    ".......................KKKRPPRRKKK.......................",
    "......................KKKRPPPRRRKKK......................",
    "....................KKKKRPPPRRRRRKKKK....................",
    "...................KKKKRPPPRMRRERRKKKK...................",
    "....KKKKKKKKKKKKKKKKKRPPPPRMMMRRERRRKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKRPPPPMMMFMMMRERRRKKKKKKKKKKKKKKKKK...",
    "..KKKEEEEEEEEEEEEEERPPPRMMJJJJJMMRERRREEEEEEEEEEEEEEKKK..",
    ".KKKEERPPPPPPPPPPPRPPPRMJFFFFFJJJMRERRRPPPPPPPPPRRREEKKK.",
    "KKKEERRRRRRRRRRRRRPPPRMFFFFWBWFFJJMRERRRRRRRRRRRRRRREEKKK",
    "KKEERRRRRRRRRRRRRRPPMMFFFWWWBWWWFJHMMRRRRRRRRRRRRRRRREEKK",
    "KKMEEEEEEEEEEEEEMRRMMFFFWWWWWWWWWJJMMMRRMEEEEEEEEEEEEEMKK",
    "KKMMMMMMMMMMMMMMMMMHHFFFWWWWWWWWWFJIMMMMMMMMMMMMMMMMMMMKK",
    "KKMMMMMMMMMMMMMMMMHHFFFWWWWWWWWWWWJHIHHMMMMMMMMMMMMMMMMKK",
    "KKKHTTTTTTTTTTTTTTHTFFFBBWWWWWWWBBJHITHTTTTTTTTTTTTTTHKKK",
    ".KKHTjjjjjjjjjjjjjHTFHFWWWWWWWWWWWJHITHjjjjjjjjjjjjjTHKK.",
    ".KKHIjaaaaajaaaaajHTFFFFWWWWWWWWWJHIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFHFWWWWWWWWWJHIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFHHJWWWBWWWJHHIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFFHHHJWBWJHHHFIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFFFHHHHHHHHHFFIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFFFFFFHHHFFFFFIITHjaaaaajaaaaajIHKK.",
    ".KKHIjjjjjjjjjjjjjHTRPPPPPPPPPPPPPPPRTHjjjjjjjjjjjjjIHKK.",
    ".KKHWwIIIIIwIIIIIwHTRRRRRRRRRRRRRRRRRTHwIIIIIwIIIIIwWHKK.",
    ".KKIIIIIIIIIIIIIIIHTRRRRRRRRRRRRRRRRRTHIIIIIIIIIIIIIIIKK.",
    ".KKHHHHHHHHHHHHHHHHTHHHHHHHHHHHHHHHHHTHHHHHHHHHHHHHHHHKK.",
    ".KKHIjjjjjjjjjjjjjHTFFjJJJJJJJJJJJjIITHjjjjjjjjjjjjjIHKK.",
    ".KKHIjaaaaajaaaaajHTFFjJOOOOHOOOOJjIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFjJOOOOHOOOOJjIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFjJOOOOHOOOOJjIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFjJOOOOHOOOOJjIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFjJOOOOHOOOOJjIITHjaaaaajaaaaajIHKK.",
    ".KKHIjaaaaajaaaaajHTFFjJOOOOHOOOOJjIITHjaaaaajaaaaajIHKK.",
    ".KKHIjjjjjjjjjjjjjHTFFjJOOOOHOOOOJjIITHjjjjjjjjjjjjjIHKK.",
    ".KKHIwIIIIIwIIIIIwHTFFjJOOGOHOGOOJjIITHwIIIIIwIIIIIwIHKK.",
    ".KKBBBBBBBBBBBBBBBHTFFjJOOGOHOGOOJjIITHBBBBBBBBBBBBBBBKK.",
    ".KKBSSSSSSSSSSSSSSHTFFjJOOOOHOOOOJjIITHSSSSSSSSSSSSSSBKK.",
    ".KKBSSSSSSSSSSSSSSHTAAWWWWWWWWWWWWWAATHSSSSSSSSSSSSSSBKK.",
    ".KKBBBBBBBBBBBBBBBHHAAAAAAAAAAAAAAAAAHHBBBBBBBBBBBBBBBKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const windows = { x: 4, y: 16, rows: [
    "ddbdc.ddbdc.......................ddbdc.ddbdc",
    "dnbdc.dnbdc.......................dnbdc.dnbdc",
    "ndbdc.ndbdc.......................ndbdc.ndbdc",
    "ccbcc.ccbcc.......................ccbcc.ccbcc",
    "bbbbb.bbbbb.......................bbbbb.bbbbb",
    "ccbcc.ccbcc.......................ccbcc.ccbcc",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    "ddbdc.ddbdc.......ddcb.ddcb.......ddbdc.ddbdc",
    "dnbdc.dnbdc.......ddcb.ddcb.......dnbdc.dnbdc",
    "ndbdc.ndbdc.......cccb.cccb.......ndbdc.ndbdc",
    "ccbcc.ccbcc.......cccb.cccb.......ccbcc.ccbcc",
    "bbbbb.bbbbb.......bbbb.bbbb.......bbbbb.bbbbb",
    "ccbcc.ccbcc.......................ccbcc.ccbcc"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const t = frame % 72;
    paint(school);
    paint(windows);
    if (t < 31) reflect(windows, 9 + t * 2);
    const theta = Math.floor(t / 3) * Math.PI / 12;
    stroke(26, 14, 28, 15, 2, "H");
    stroke(26, 14, 26 + Math.round(Math.sin(theta) * 4), 14 - Math.round(Math.cos(theta) * 4), 1, "K");
    disk(26, 14, 1, "M");
    return canvas;
  };
})();
return school_16bit;
},
function(){
const hospital_16bit = (() => {
  // 病院　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", G: "#ffbf2f",
    Q: "#125066", Z: "#058884", X: "#24d3b3", z: "#9affdf",
    a: "#1a436c", b: "#126ca0", c: "#309ce6", d: "#60daff",
    n: "#bcf4ff"
  };

  const hospital = { x: -2, y: -2, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".............KKQXzzzzzzzzzzzzzzzzzzzXXXQKK.............",
    ".............KKQXXXXXXXXXXXXXXXXXXXXXXXQKK.............",
    ".............KKQXXXXXXXXXXXXXXXXXXXXXXXQKK.............",
    ".............KKQZZZZZZZZZZZZZZZZZZZZZZZQKK.............",
    ".............KKQQQQQQQQQQQQQQQQQQQQQQQQQKK.............",
    ".............KKBAAAAAAAAAAAAAAAAAAAAAAABKK.............",
    ".............KKBACWWWWWWWWWWWWWWWWWWCCABKK.............",
    ".............KKBACWWWWWWWQzzZQWWWWWWCCABKK.............",
    ".............KKBACWWWWWWWQzzZQWWWWWWCCABKK.............",
    ".............KKBACWWWWWWWQXXZQWWWWWWCCABKK.............",
    ".KKKKKKKKKKKKKKBACWWWWZzzzzzXXXXZWWWCCABKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKBACWWWWZXXXXXXXXXZWWWCCABKKKKKKKKKKKKKKK",
    "KKZXzzzzzzzzzzzBACWWWWZZZZXXZZZZZWWWCCABzzzzzzzzzzXXZKK",
    "KKZXXXXXXXXXXXXBACWWWWQQQQXXZQQQQWWWCCABXXXXXXXXXXXXZKK",
    "KKZZZZZZZZZZZZZBACWWWWWWWQXXZQWWWWWWCCABZZZZZZZZZZZZZKK",
    "KKZZZZZZZZZZZZZBACWWWWWWWQZZZQWWWWWWCCABZZZZZZZZZZZZZKK",
    "KKBCCCCCCCCCCCCBACWWWWWWWQQQQQWWWWWWCCABCCCCCCCCCCCCBKK",
    "KKBCaaaaaaaaaaCBACWWWWWWWWWWWWWWWWWWCCABaaaaaaaaaaCCBKK",
    "KKBAanddbanddbWBACWaaaaaWaaaaaWaaaaaCCABanddbanddbWABKK",
    "KKBAadddbadddbWBACWadddnWadddnWadddnCCABadddbadddbWABKK",
    "KKBAacccbacccbWBACWaddncWaddncWaddncCCABacccbacccbWABKK",
    "KKBAacccbacccbWBACWbbbbbWbbbbbWbbbbbCCABacccbacccbWABKK",
    "KKBAabbbbabbbbWBACWanddcWanddcWanddcCCABabbbbabbbbWABKK",
    "KKBAWWWWWWWWWWWBACWaccccWaccccWaccccCCABWWWWWWWWWWWABKK",
    "KKBCCCCCCCCCCCCBACWaccccWaccccWaccccCCABCCCCCCCCCCCCBKK",
    "KKBCaaaaaaaaaaCBACWaaaaaWaaaaaWaaaaaCCABaaaaaaaaaaCCBKK",
    "KKBAanddbanddbWBACWWWWWWWWWWWWWWWWWWCCABanddbanddbWABKK",
    "KKBAadddbadddbWBACWWWWWWWWWWWWWWWWWWCCABadddbadddbWABKK",
    "KKBAacccbacccbWQzzzzzzzzzzzzzzzzzzzzzzXQacccbacccbWABKK",
    "KKBAacccbacccbWQXXXXXXXXXXXXXXXXXXXXXXXQacccbacccbWABKK",
    "KKBAabbbbabbbbWQXXXXXXXXXXGGGXXXXXXXXXXQabbbbabbbbWABKK",
    "KKBAWWWWWWWWWWWQZZZZZZZZZZZZZZZZZZZZZZZQWWWWWWWWWWWABKK",
    "KKBCCCCCCCCCCCCQQQQQQQQQQQQQQQQQQQQQQQQQCCCCCCCCCCCCBKK",
    "KKBCaaaaaaaaaaCBABDCCKKKKKKKKKKKKKCCDBABaaaaaaaaaaCCBKK",
    "KKBAanddbanddbWBABDCCKKKKKKKKKKKKKCCDBABanddbanddbWABKK",
    "KKBAadddbadddbWBABDCCKKKKKKKKKKKKKCCDBABadddbadddbWABKK",
    "KKBAacccbacccbWBABDCCKKKKKKKKKKKKKCCDBABacccbacccbWABKK",
    "KKBAacccbacccbWBABDCCKKKKKKKKKKKKKCCDBABacccbacccbWABKK",
    "KKBAabbbbabbbbWBABDCCKKKKKKKKKKKKKCCDBABabbbbabbbbWABKK",
    "KKBAWWWWWWWWWWWBABDCCKKKKKKKKKKKKKCCDBABWWWWWWWWWWWABKK",
    "KKSSSSSSSSSSSSSBABDCCKKKKKKKKKKKKKCCDBABSSSSSSSSSSSSSKK",
    "KKSSSSSSSSSSSSSBABDCCKKKKKKKKKKKKKCCDBABSSSSSSSSSSSSSKK",
    "KKSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSSSSBBSSSSSSSSSSSSSKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const left = { x: 19, y: 33, rows: [
    "addddca",
    "adddnna",
    "addnnna",
    "adnnWca",
    "CCCCWCa",
    "anndWca",
    "addddca",
    "accccca",
    "aaaaaaa"
  ] };

  const right = { x: 26, y: 33, rows: [
    "dddnna",
    "ddnnna",
    "dnnnca",
    "nWndca",
    "CWCCCa",
    "dWddca",
    "ddddca",
    "ccccca",
    "aaaaaa"
  ] };

  const walls = { x: 14, y: 33, rows: [
    "WWSCC.............CCSAA",
    "WWSCC.............CCSAA",
    "WWSCC.............CCSAA",
    "WWSCC.............CCSAA",
    "WWSCC.............CCSAA",
    "WWSCC.............CCSAA",
    "WWSCC.............CCSAA",
    "WWSCC.............CCSAA",
    "..SCC.............CCSAA"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(hospital);
    const open = Math.round(5 * pulse(t, 5, 15, 29, 42));
    paint(left, -open);
    paint(right, open);
    paint(walls);
    if (open) span(24, 30, 3, "z");
    return canvas;
  };
})();
return hospital_16bit;
},
function(){
const apartment_16bit = (() => {
  // マンション　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5",
    A: "#9dbbdb", H: "#7d3b22", J: "#ae5530", O: "#ce7546",
    T: "#e9995b", G: "#ffbf2f", Y: "#fff28a", I: "#f5c78b",
    F: "#ffeac3", a: "#183359", b: "#145b9a", c: "#229bed",
    d: "#5cdcff", w: "#da976d"
  };

  const block = { x: -2, y: -2, rows: [
    ".................................KKKKKKKKKKKKK..",
    "................................KKKKKKKKKKKKKKK.",
    "...............................KKKDBBBBBBBBBDKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDAAAAAAAAAAADKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBBBBBBBBBDDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDKKK",
    "KKDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADIIIIIIIOHKK.",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDIIIIIIIOHKK.",
    "KKHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOIHHHHHIOHKK.",
    "KKHIJJJJJJJJJwJJJJJJJJJwJJJJJJJJJwHOIHdddHIOHKK.",
    "KKHIJccdHcbHJwJccdHcbHJwJccdHcbHJwHOIHdddHIOHKK.",
    "KKHIJcddHcbHJwJcddHcbHJwJcddHcbHJwHOIHaaaHIOHKK.",
    "KKHIJdddHcbHJwJdddHcbHJwJdddHcbHJwHOIHaaaHIOHKK.",
    "KKHIJddcHcbHJwJddcHcbHJwJddcHcbHJwHOIHHHHHFOHKK.",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOIIIIFFJJHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOIIFFJJJJHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOFFJJJJJOHKK.",
    "KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHOJJJJJIIOHKK.",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJHHHHHIOHKK.",
    "KKHIJJJJJJJJJwJJJJJJJJJwJJJJJJJJJwHOIHdddHIOHKK.",
    "KKHIJccdHcbHJwJccdHcbHJwJccdHcbHJwHOIHdddHIOHKK.",
    "KKHIJcddHcbHJwJcddHcbHJwJcddHcbHJwHOIHaaaHIOHKK.",
    "KKHIJdddHcbHJwJdddHcbHJwJdddHcbHJwHOIHaaaHIOHKK.",
    "KKHIJddcHcbHJwJddcHcbHJwJddcHcbHJwHOIHHHHHFOHKK.",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOIIIIFFJJHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOIIFFJJJJHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOFFJJJJJOHKK.",
    "KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHOJJJJJIIOHKK.",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJHHHHHIOHKK.",
    "KKHIJJJJJJJJJwJJJJJJJJJwJJJJJJJJJwHOIHdddHIOHKK.",
    "KKHIJccdHcbHJwJccdHcbHJwJccdHcbHJwHOIHdddHIOHKK.",
    "KKHIJcddHcbHJwJcddHcbHJwJcddHcbHJwHOIHaaaHIOHKK.",
    "KKHIJdddHcbHJwJdddHcbHJwJdddHcbHJwHOIHaaaHIOHKK.",
    "KKHIJddcHcbHJwJddcHcbHJwJddcHcbHJwHOIHHHHHFOHKK.",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOIIIIFFJJHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOIIFFJJJJHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOFFJJJJJOHKK.",
    "KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHOJJJJJIIOHKK.",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOJHHHHHIOHKK.",
    "KKHIJJJJJJJJJwJJJJJJJJJwJJJJJJJJJwHOHHHHHHHHHKK.",
    "KKHIJccdHcbHJwJccdHcbHJwJccdHcbHJwHOHaaaaaJHHKK.",
    "KKHIJcddHcbHJwJcddHcbHJwJcddHcbHJwHOHaccdcJHHKK.",
    "KKHIJdddHcbHJwJdddHcbHJwJdddHcbHJwHOHacdccJHHKK.",
    "KKHIJddcHcbHJwJddcHcbHJwJddcHcbHJwHOHadcccJHHKK.",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOHaccccJHHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOHaaaaaJHHKK.",
    "KKHIwIIIIIIIIIwIIIIIIIIIwIIIIIIIIwHOHJJJJYJHHKK.",
    "KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHOHJJJJYJHHKK.",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHSHJJJJJJHBKK.",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAABKK.",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAABKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const light = { x: 3, y: 8, rows: [
    "FFYHYG",
    "FFYHYG",
    "YYYHYG",
    "GGGHGG"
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
    const t = frame % 84;
    paint(block);
    const rooms = [[2, 0], [0, 2], [1, 1], [2, 3], [0, 0], [1, 3], [2, 2], [0, 1]];
    rooms.forEach(([col, row], i) => {
      if (t >= 4 + i * 5 && t < 45 + i * 5) paint(light, 10 * col, 10 * row);
    });
    return canvas;
  };
})();
return apartment_16bit;
},
function(){
const officetower_16bit = (() => {
  // オフィスビル　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#18203d", B: "#32365d", S: "#596595",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", a: "#163374",
    b: "#144399", c: "#1975c7", d: "#41bdf5", n: "#95ebff"
  };

  const tower = { x: -2, y: -2, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".........KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    ".......KKKKKDDSSSSSSSSSSSSSSSSSSSSSSSSDKK",
    ".....KKKKKDDSCCCCCCCCCCCCCCCCCCCCSSSASDKK",
    "...KKKKKDDSCCCBBBBBBBBBBBBBBBBBCSSAASSDKK",
    "..KKKKDDSCCCBBBBBBBBBBBBBBBBBBSSAASBBBDKK",
    ".KKKDDSCCCBBBBBBBBBBBBBBBBBBSSAASBBSSBDKK",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBSAASBBDSacBDKK",
    ".KKBCAAAAAAAAAAAAAAAAAAAAABSSBBDDDccbBDKK",
    ".KKBCASSSSSSSSSSSSSSSSSSSABBBSacDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBccbDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDbbSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDSSSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbDDDSacBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSSDDDccbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSacDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBccbDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDbbSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDSSSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbDDDSacBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSSDDDccbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSacDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBccbDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDbbSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDSSSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbDDDSacBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSSDDDccbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSacDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBccbDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDbbSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDSSSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbDDDSacBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSSDDDccbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSacDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBccbDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDbbSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDSSSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbDDDSacBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSSDDDccbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSacDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBccbDDbbbBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDbbSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbbDDSSSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBbbDDDSSSBDKK",
    ".KKBCADDDDDDDDDDDDDDDDDDDABBBSSDDDSSBBDKK",
    ".KKBCDAAAAAAAAAAAAAAAAAADDBBBSSDDDBBBBDKK",
    ".KKBCDDaaaaaaSSSSSaaaaaaDDBBBSSDDDBBBDDKK",
    ".KKBCDDaddcccSSSSSdddccaDDBBBSBDDBBDDDKKK",
    ".KKBCDDaddcccSSSSSdddccaDDBBBBBBBDDDKKKK.",
    ".KKBCDDaddcccSSSSSdddccaDDBBBBBDDDKKKKK..",
    "KKKBADDaddcccSSSSSdddccaDDBBBDDDDKKKK....",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSDDDDKKKK......",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK.......",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const glass = { x: 5, y: 9, rows: [
    "nnndc.nnndc.nnnnn",
    "ddddc.ddddc.nnnnc",
    "ccccc.ccccc.nnnnc",
    "bbbbb.bbbbb.nnnbb",
    ".................",
    ".................",
    "nnndc.nnndn.nnndc",
    "ddddc.dddnn.ndddc",
    "ccccc.cccnn.ncccc",
    "bbbbb.bbnnn.bbbbb",
    ".................",
    ".................",
    "ddddc.dnnnn.ddddc",
    "ddddc.nnnnc.ddddc",
    "ccccc.nnnnc.ccccc",
    "bbbbb.nnnbb.bbbbb",
    ".................",
    ".................",
    "ddddn.nnddc.ddddc",
    "dddnn.ndddc.ddddc",
    "cccnn.ncccc.ccccc",
    "bbnnn.bbbbb.bbbbb",
    ".................",
    ".................",
    "cdddd.ccccc.ccccc",
    "ddddc.ccccc.ccccc",
    "ddddc.ccccc.ccccc",
    "dddbb.bbbbb.bbbbb",
    ".................",
    ".................",
    "ddccc.ccccc.ccccc",
    "dcccc.ccccc.ccccc",
    "dcccc.ccccc.ccccc",
    "bbbbb.bbbbb.bbbbb"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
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
    const t = frame % 60;
    paint(tower);
    paint(glass);
    if (t < 38) reflect(glass, t + 6);
    return canvas;
  };
})();
return officetower_16bit;
},
function(){
const bank_16bit = (() => {
  // 銀行　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", j: "#482333",
    H: "#753921", J: "#aa5626", O: "#ca7336", T: "#ef9215",
    G: "#ffc429", Y: "#ffef75"
  };

  const bank = { x: -2, y: -2, rows: [
    ".........................KKKKK.........................",
    ".......................KKKKKKKKK.......................",
    ".....................KKKKKWWWKKKKK.....................",
    "...................KKKKKWWWWWWWKKKKK...................",
    ".................KKKKKWWWWWAWWWWWKKKKK.................",
    "...............KKKKKWWWWWAASAAWWWWWKKKKK...............",
    "..............KKKKWWWWWAASSSSSAAWWWWWKKKK..............",
    "............KKKKWWWWWAASSSSBSSSSAAWWWWWKKKK............",
    "..........KKKKKWWWWAASSSSBBBBBSSSSAAWWWWKKKKK..........",
    "........KKKKKWWWWAASSSSBBBBBBBBBSSSSAAWWWWKKKKK........",
    "......KKKKKWWWWWAASSSCCBBBBBBBBBBCCSSAAWWWWWKKKKK......",
    "....KKKKKWWWWWAASSSCCCCBBBBBBBBBBCCCCSSAAWWWWWKKKKK....",
    "..KKKKKWWWWWAASSSCCCCCBBBBBBBBBBBBCCCCCSSAAWWWWWKKKKK..",
    ".KKKKWWWWWAASSSCCCCCBBBBBBBBBBBBBBBBCCCCCSSAAWWWWWKKKK.",
    "KKKWWWWWAASSSBCCCCBBBBBBBBBBBBBBBBBBBBCCCCSSSAAWWWWWKKK",
    "KKWWWWAAASSSBBCCBBBBBBBBBBBBBBBBBBBBBBBBCCBSSSAAAWWWWKK",
    "KKWWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWKK",
    "KKWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWKK",
    "KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK",
    "KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKK",
    ".KKKKWWWWWWWWBWWWWWWWWBBBBBBBBBBBWWWWWWWWBWWWWWWWWKKKK.",
    "...KKWWWWWWWWBWWWWWWWWBBBBBBBBBBBWWWWWWWWBWWWWWWWWKK...",
    "...KKSCCCCCCSBSCCCCCCSBBBBBBBBBBBSCCCCCCSBSCCCCCCSKK...",
    "...KKSSSSSSSSBSSSSSSSSBBBBBBBBBBBSSSSSSSSBSSSSSSSSKK...",
    "...KKKCWWACBBBBCWWACBBBBBBBBBBBBBBCWWACBBBBCWWACBKKK...",
    "....KKCWWACBBBBCWWACBjjjjjjjjjjjjjCWWACBBBBCWWACBKK....",
    "....KKCWWACBAAACWWACBjHHHHHHHHHHHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJJJJHJJJJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOOOHOOOJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOOOHOOOJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOOOHOOOJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOOOHOOOJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOOOHOOOJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOGOHOGOJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOGOHOGOJHjCWWACBAAACWWACBKK....",
    "....KKCWWACBAAACWWACBjHJOGOHOGOJHjCWWACBAAACWWACBKK....",
    "...KKKCWWACBAAACWWACBjHJOOOHOOOJHjCWWACBAAACWWACBKKK...",
    "...KKWWWWWWWBAWWWWWWWBHJOOOHOOOJHWWWWWWWBAWWWWWWWBKK...",
    "...KKBBBBBBBBABBBBBBBBHJOOOHOOOJHBBBBBBBBABBBBBBBBKK...",
    "...KKKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBKKK...",
    "..KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK..",
    ".KKKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKKK.",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCKK.",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const medallion = { x: 19, y: 4, rows: [
    "....JJJJJ....",
    "..GYYYGGGJ...",
    ".GYYYGGGGGJ..",
    ".YYWGGYYGGJJ.",
    "GGYGWWYYGGGJ.",
    "GGTGWWYGGGTJH",
    "GGTYYYGGGGTJH",
    "HGTYYGGGGTTJH",
    ".GGTTGGGTTJH.",
    ".HGGTTTTTJHH.",
    "..HHJTTTJHH..",
    "...HHHHHHH...",
    ".....HHH....."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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
    paint(bank);
    paint(medallion);
    if (t >= 5 && t <= 17) reflect(medallion, 11 + t * 2);
    const flash = Math.round(2 * pulse(t, 19, 23, 24, 28));
    if (flash) shine(23, 32, flash);
    if (t >= 27 && t <= 35) shine(27, 33, Math.round(2 * pulse(t, 27, 30, 31, 35)));
    return canvas;
  };
})();
return bank_16bit;
},
function(){
const factory_16bit = (() => {
  // 工場　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5",
    A: "#9dbbdb", C: "#dcf1ff", H: "#68262b", J: "#9e3928",
    O: "#cd5336", T: "#ff8b56", G: "#ffbf2f", Y: "#fff28a",
    I: "#f5c78b", F: "#ffeac3", a: "#183359", b: "#145b9a",
    c: "#229bed", d: "#5cdcff"
  };

  const works = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKK......................................",
    ".....KKKKKKKKKKKKK.....................................",
    ".....KKSCCCCCSSSKK.....................................",
    ".....KKSSSSSSSSSKK.....................................",
    ".....KKDDDDDDDDDKK.....................................",
    ".....KKKHOOOJJHKKK.....................................",
    "......KKHOOOJJHKK.KKKKKKKKKKK..........................",
    ".....KKKFFFFFIIKKKKKKKKKKKKKKK.........................",
    ".....KKHFFFFFIIHKKKSCCCCSSSSKK.........................",
    ".....KKHFFFFFIIHKKKSSSSSSSSSKK.........................",
    ".....KKHFFFFFIIHKKKDDDDDDDDDKK.........................",
    ".....KKHHOOOJJHHKKKKHTTTJJHKKK.........................",
    ".....KKHHOOOJJHHKKKKHTTTJJHKKK..KKKK.............KKKK..",
    ".....KKHHOOOJJHHKKKKFFFFIIIHKKKKKKKKK..........KKKKKKK.",
    ".....KKHJOOOJJJHAAKKFFFFIIIHKKKKKAAKKK........KKKKAAKKK",
    ".....KKHJOOOJJACAABKFFFFIIIHKKKACAABKK......KKKKACAABKK",
    ".....KKHJOOOJCCAABBKHTTTJJHHKKCCAABBKK.....KKKKCCAABBKK",
    ".....KKHJOOCCAABBBBHHTTTJJJHCCAABBBBKK...KKKKCCAABBBBKK",
    "....KKKHJOCAAABBBBDHJTTTJJJCAAABBBBDKK.KKKKKCAAABBBBDKK",
    "....KKHHCCAABBBBaDDHJTTTJCCAABBBBaDDKKKKKKCCAABBBBaDDKK",
    "..KKKKCCAAABBBBcaDDHJTTCCAAABBBBcaDDKKKKCCAAABBBBcaDDKK",
    ".KKKKCAAABBBBcccaDDHJTCAAABBBBcccaDDKKKCAAABBBBcccaDDKK",
    "KKKAAAABBBBBbcccaDDHAAAABBBBBbcccaDDKAAAABBBBBbcccaDDKK",
    "KKAAAABBBBccbcccaDDAAAABBBBccbcccaDDAAAABBBBccbcccaDDKK",
    "KKAABBBBccccbaaaaDDAABBBBccccbaaaaDDAABBBBccccbaaaaDDKK",
    "KKBBBBBDDDDDDDDDDDDBBBBBDDDDDDDDDDDDBBBBBDDDDDDDDDDDDKK",
    "KKBBBDDDDDDDDDDDDDDBBBDDDDDDDDDDDDDDBBBDDDDDDDDDDDDDDKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    ".KKTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHHHHHHHHHHHHHHHHHTTKK",
    ".KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOHDDDDDDYYYYGGDDDDDDHJHKK",
    ".KKHJOHHHHHHHOHHHHHHHOHHHHHHHOOHDBAAAAAAAAAAAAAABDHJHKK",
    ".KKHJOHccDdcHOHccDdcHOHccDdcHOOHDBAAAAAAAAAAAAAABDHJHKK",
    ".KKHJOHcdDdcHOHcdDdcHOHcdDdcHOOHDBBBBBBBBBBBBBBBBDHJHKK",
    ".KKHJOHddDccHOHddDccHOHddDccHOOHDBSSSSSSSSSSSSSSBDHJHKK",
    ".KKHJOHddDccHOHddDccHOHddDccHOOHDBSSSSSSSSSSSSSSBDHJHKK",
    ".KKHJOHaaDaaHOHaaDaaHOHaaDaaHOOHDBBBBBBBBBBBBBBBBDHJHKK",
    ".KKHJOHHHHHHHOHHHHHHHOHHHHHHHOOHDBSSSSSSSSSSSSSSBDHJHKK",
    ".KKHJOJJJOOOOOOOOOOOOOOOTTTOOOOHDBSSSSSSSSSSSSSSBDHJHKK",
    ".KKHJOOOOOOOOOJJJJJOOOOOOOOOOOOHDBBBBBBBBBBBBBBBBDHJHKK",
    ".KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSHDBSSSSSSSSSSSSSSBDHSBKK",
    ".KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSHDBSSSSSSSSSSSSSSBDHSBKK",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBHDBBBBBBBBBBBBBBBBDHBBKK",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBHDDDDDDDDDDDDDDDDDDHBBKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const steam = { x: -4, y: -4, rows: [
    "......SAS..",
    "..CCCAAAAS.",
    ".CCCCCAAAAS",
    "AACCCAAAASS",
    "SAAAAAAASSS",
    "SSSAAASSSS.",
    ".SSSSSSSS..",
    "...SSS....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 72;
    for (const [x, y, lag] of [[9, 0, 0], [21, 6, 17]]) {
      for (let age of [0, 18]) {
        const u = (t + lag + age) % 36;
        const s = .8 * pulse(u, -2, 10, 18, 34);
        if (s > .13) stretch(steam, 0, 0, s, s, x + Math.round(u / 6), y - 1 - Math.round(u / 4));
      }
    }
    paint(works);
    return canvas;
  };
})();
return factory_16bit;
},
function(){
const church_16bit = (() => {
  // 教会　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5",
    A: "#9dbbdb", C: "#dcf1ff", W: "#fffefc", R: "#f43a41",
    H: "#7d3b22", J: "#ae5530", O: "#ce7546", T: "#e9995b",
    G: "#ffbf2f", Y: "#fff28a", F: "#ffeac3", X: "#3bd7bf",
    a: "#142553", b: "#284f99", c: "#347dd6", d: "#73d9ff",
    h: "#9c6cfa"
  };

  const chapel = { x: -2, y: -2, rows: [
    "......................KKKKK......................",
    ".....................KKKKKKK.....................",
    ".....................KKYGHKK.....................",
    "...................KKKKYGHKKKK...................",
    "..................KKKKKYGHKKKKK..................",
    "..................KKGWWWWGGGHKK..................",
    "..................KKGGGYGGGGHKK..................",
    "..................KKHHHYGHHHHKK..................",
    "..................KKKKKYGHKKKKK..................",
    "...................KKKKYaHKKKK...................",
    "....................KKKabaKKK....................",
    "...................KKKabcbaKKK...................",
    "..................KKKabccbaaKKK..................",
    "..................KKabcddbbaaKK..................",
    ".................KKKabdddbbbaKKK.................",
    "................KKKabcddbbbbbaKKK................",
    "................KKabcdddbbbbbaaKKK...............",
    "...............KKKbcdddcbbbbbbaaKK...............",
    "..............KKKbbcddcbbbbbbbbaKKK..............",
    ".............KKKabcccccbbbbbbbbbaKKK.............",
    ".............KKabccccccbbbbbbbbbaaKK.............",
    "............KKKbcccccccccccccccccaKKK............",
    "............KKaaaaaaaaaaaaaaaaaaaaaKK............",
    "............KKaaaaaaaaaaaaaaaaaaaaaKK............",
    "............KKKKKSCWWWWccbWWWCCSKKKKK............",
    ".............KKKKSCWWcdccbbbWCCSKKKK.............",
    "...............KKSCbddccbbbbbbCSKK...............",
    "..............KKKScdccbbabbbbbbSKKK..............",
    "............KKKKbddccbaaaaabbbbbbKKKK............",
    "..........KKKKKcdccbaaaDDDaaabbbbbKKKKK..........",
    ".........KKKKbddccbaaDDGGGDDaabbbbbbKKKK.........",
    ".......KKKKbddccbaaaDGGKKKGGDaaabbbbbbKKKK.......",
    "......KKKKcdcccaaaaDGGKKKKKGGDaaaabbbbbKKKK......",
    "....KKKKbddccbaaaWWDGKKKKKKKGDWWaaabbbbbbKKKK....",
    "..KKKKKcdccbaaaaWWDGKKKKKKKKKGDWWaaaabbbbbKKKKK..",
    ".KKKKbccccaaaaWWWWDGKKKKKKKKKGDWWWWaaaabbbbbKKKK.",
    "KKKbccccbaaaaWWWWWDGKKKKKKKKKGDWWWWWaaaabbbbbbKKK",
    "KKbccccaaaaWWWWWWWWDGKKKKKKKGDWWWWWWWWaaaabbbbbKK",
    "KKaccaaaaWWWWWWWWWWDGGKKKKKGGDWWWWWWWWWWaaaabbaKK",
    "KKaaaaaaWWWDDWWWWWWWDGGKKKGGDWWWWWWWDDWWWaaaaaaKK",
    "KKaaaaCWWWDDDDWWWWWWWDDHHHDDWWWWWWWDDDDWWCCaaaaKK",
    "KKKKBACWWDDBddDWWWWWHHHJHJHHHWWWWWDDBddDWCCABKKKK",
    ".KKKBACWWDcBddDWWWWHHJJOHOJJHHWWWWDcBddDWCCABKKK.",
    "..KKBACWWDdBdcDWWWHHJOOOHOOOJHHWWWDdBdcDWCCABKK..",
    "..KKBACWWDdBccDWWWHHOTTOHOOOOHHWWWDdBccDWCCABKK..",
    "..KKBACWWDcBccDWWHHJOTTOHOOOOJHHWWDcBccDWCCABKK..",
    "..KKBACWWDDBcDDWWHHJOTTOHOOOOJHHWWDDBcDDWCCABKK..",
    "..KKBACWWWDBDDWWWHHJOTGOHOGOOJHHWWWDBDDWWCCABKK..",
    "..KKBACWWWWDDWWWWHHJOTGOHOGOOJHHWWWWDDWWWCCABKK..",
    "..KKBACWWWWWWWWWWHHJOTTOHOOOOJHHWWWWWWWWWCCABKK..",
    "..KKSACCCCCCCCCCCHHJOTTOHOOOOJHHCCCCCCCCCAAASKK..",
    "..KKSAAAAAAAAAAAAHHJOTTOHOOOOJHHAAAAAAAAAAAASKK..",
    "..KKSSSSSSSSSSSSSHHJOOOOHOOOOJHHSSSSSSSSSSSSSKK..",
    "..KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const glass = { x: 19, y: 30, rows: [
    ".R...d.",
    "RRR.ddd",
    ".RYYYd.",
    "..YFY..",
    ".XYYYh.",
    "XXX.hhh",
    ".X...h."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(chapel);
    paint(glass);
    const panes = [[20, 31], [24, 31], [24, 35], [20, 35]];
    panes.forEach(([x, y], i) => {
      const step = (t - 12 * i + 56) % 56;
      if (step < 14) {
        disk(x, y, 1, step < 6 ? "W" : "Y");
        if (step >= 2 && step <= 5) shine(x, y, 2);
      }
    });
    return canvas;
  };
})();
return church_16bit;
},
function(){
const library_16bit = (() => {
  // 図書館　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5",
    A: "#9dbbdb", C: "#dcf1ff", W: "#fffefc", E: "#ba2333",
    R: "#f43a41", j: "#4d2128", H: "#7d3b22", J: "#9e4129",
    O: "#c4603d", T: "#ef9a5b", G: "#ffbf2f", I: "#f5c78b",
    F: "#ffeac3", X: "#3bd7bf", a: "#183359", c: "#229bed",
    d: "#5cdcff", h: "#9c6cfa", w: "#da976d"
  };

  const library = { x: -2, y: -1, rows: [
    "...............KKKKKKKKK.......KKKKKKKKK...............",
    "..............KKKKKKKKKKKK...KKKKKKKKKKKK..............",
    "............KKKKWWWWWWWKKKKKKKKKFWWWWWWKKK.............",
    "...........KKKKwWWWWWWWWWKKKKKFWWWWWWWWwKKK............",
    "...........KKjjwWWWWWWWWWWWKFWWWWWWWWWWwKKKK...........",
    "...........KKjEwWWWWWWWWWWWTWWWWWWWWWWWwEjKK...........",
    "...........KKjEwWWWWWWWWWWWTWWWWWWWWWWWwEjKK...........",
    "...........KKjEwWWWWWWWWWWWTWWWWWWWWWWWwEjKK...........",
    "...........KKjEwWWWWWWWWWWWTWWWWWWWWWWWwEjKK...........",
    "...........KKjEwFIIFFFFWWWWTWWWWFFFFIIFwEjKK...........",
    ".KKKKKKKKKKKKjEwFFFIIIIFFWWTWWFFIIIIFFFwEjKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKjEwFFFFFFFIIFFTFFIIFFFFFFFwEjKKKKKKKKKKKKK",
    "KKjJTTTTTTTTTjEwwwwwwwwFFFFTFFFFwwwwwwwwEjTTTTTTTJJJjKK",
    "KKjJJJJJJJJJJjEEEEEwwwwwwFFTFFwwwwwwEEEEEjJJJJJJJJJJjKK",
    "KKjHHHHHHHHHHjjjEEEEEEEEwwwFwwwEEEEEEEEjjjHHHHHHHHHHjKK",
    "KKjHHHHHHHHHHHHjjjjjEEEEEEwwwEEEEEEjjjjjHHHHHHHHHHHHjKK",
    "KKjjjjjjjjjjjjjjjjjjjjjjEEEEEEEjjjjjjjjjjjjjjjjjjjjjjKK",
    "KKKKHJOOOOOOOOOOOOHHHHHjjjjjjjjjHHHHHOOOOOOOOOOOOJHKKKK",
    ".KKKHJTTTTOOOOOOOOJTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJHKKK.",
    "..KKHJOOOOOIIIOOOOJJJJJJJJJJJJJJJJJJJOOOOIIIOOOOOJHKK..",
    "..KKHJOOOIIHHHIIOOJJJJJJJJJJJJJJJJJJJOOIIHHHIIOOOJHKK..",
    "..KKHJOOIHHDHDHHIJJHHHHHHHHHHHHHHHHHHOIHHDHDHHIJJJHKK..",
    "..KKHJOIHHDcHcDHHIOHTIDDDDDDDDDDDITHOIHHDcHcDHHIOJHKK..",
    "..KKHJOIHDccHccDHIOHTIDHHHHHHHHHDITHOIHDccHccDHIOJHKK..",
    "..KKHJIHDcccHcccDHIHTIDHJJJJJJJHDITHIHDcccHcccDHIJHKK..",
    "..KKHJIHaaaaHaaaaHIHTIDHaaaDaaaHDITHIHaaaaHaaaaHIJHKK..",
    "..KKHJIHaaaaaaaaaHIHTIDHaccDccaHDITHIHaaaaaaaaaHIJHKK..",
    "..KKHJIHGDccXccDRHIHTIDHacdDccaHDITHIHCDcchccDGHIJHKK..",
    "..KKHJIHFDCcXcFDRHIHTIDHadcDccaHDITHIHFDXchcFDGHIJHKK..",
    "..KKHJIHGDCDXDhDRHIHTIDHaccDccaHDITHIHCDXDhDRDGHIJHKK..",
    "..KKHJIHTTTTTTTTTHIHTIDHaccDccaHDITHIHTTTTTTTTTHIJHKK..",
    "..KKHJIHDDDDDDDDDHIHTIDHaaaDaaaHDITHIHDDDDDDDDDHIJHKK..",
    "..KKHJIHGDDDXDDDRHIHTIDHJJJHJJJHDITHIHCDDDhDDDGHIJHKK..",
    "..KKHJIHFDCDXDFDRHIHTIDHOOOHOOOHDITHIHFDXDhDFDGHIJHKK..",
    "..KKHJIHGDCDXDhDRHIHTIDHOGOHOGOHDITHIHCDXDhDRDGHIJHKK..",
    "..KKHJIHTTTTTTTTTHIHTIDHOGOHOGOHDITHIHTTTTTTTTTHIJHKK..",
    "..KKHJIHHHHHHHHHHHIHTIDHOOOHOOOHDITHIHHHHHHHHHHHIJHKK..",
    "..KKHJIIIIIIIIIIIIIHTIDHOOOHOOOHDITHIIIIIIIIIIIIIJHKK..",
    ".KKKHJOOOOOOOOOOOOOHTIDHOOOHOOOHDITHOOOOOOOOOOOOOJHKKK.",
    ".KKBSAAAAAAAAAAAAAAHTIDHJJJHJJJHDITHAAAAAAAAAAAAAASBKK.",
    ".KKBSSSSSSSSSSSSSSSHAWWWWWWWWWWWWWAHSSSSSSSSSSSSSSSBKK.",
    ".KKBSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSBKK.",
    ".KKBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const under = { x: 25, y: 1, rows: [
    ".........wII",
    ".....wwIIIII",
    "...wwIIIIIII",
    ".wwwIIIIIIII",
    "wwIIIIIIIIII",
    "wIIIIIIIIIII",
    "wIIIIIIIIIII",
    "wIIIIIIIIIII",
    "wIIIIIIIwwww",
    "wIIIwwwww...",
    "wIww........",
    "ww.........."
  ] };

  const leaf = { x: 25, y: 0, rows: [
    "........CCCS",
    "......CCWWWS",
    "....CCWWWWWS",
    "..CCWWWWWWWS",
    "CCWWWWWWWWWS",
    "CWWWWWWWWWWS",
    "CWWWWWWWWWWS",
    "CWWWWWWWWWWS",
    "CWWWWWCCCCCS",
    "CWWWCCCCSSSS",
    "CWCCCSSSS...",
    "CCCSS.......",
    "CSS.........",
    "S..........."
  ] };

  const turned = { x: 14, y: 0, rows: [
    "TFFF........",
    "TWWWFF......",
    "TWWWWWFF....",
    "TWWWWWWWFF..",
    "TWWWWWWWWWFF",
    "TWWWWWWWWWWF",
    "TWWWWWWWWWWF",
    "TWWWWWWWWWWF",
    "TFFFFFWWWWWF",
    "TTTTFFFFWWWF",
    "...TTTTFFFWF",
    ".......TTFFF",
    ".........TTF",
    "...........T"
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
    const t = frame % 60;
    paint(library);
    const page = pulse(t, 4, 21, 30, 49);
    if (page > 0) {
      paint(under);
      const angle = Math.PI * page;
      stretch(page < .5 ? leaf : turned, 25, 13, Math.max(.12, Math.abs(Math.cos(angle))), 1 + .35 * Math.sin(angle));
    }
    return canvas;
  };
})();
return library_16bit;
},
function(){
const keep_16bit = (() => {
  // 天守閣　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#718bb2",
    A: "#9ab6cd", C: "#daefff", W: "#fffef9", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", a: "#17244b", b: "#234373",
    c: "#4285b8"
  };

  const keep = { x: -2, y: -4, rows: [
    ".............KKKKKKKK.............KKKKKKKK.............",
    "............KKKKKKKKKK...........KKKKKKKKKK............",
    "............KKGGKKHHKKK.........KKKHHKKGGKK............",
    "............KKKGGGGHHKKK.......KKKHHGGGGKKK............",
    ".............KKKGYYYGHKKKKKKKKKKKHGYYYGKKK.............",
    "..............KKKKGGGHKKKKKKKKKKKHGGGKKKK..............",
    "...............KKKGGGHSSSSSSSSSSSHGGGKKK...............",
    "................KKHHHHDDDDDDDDDDDHHHHKK................",
    "................KKDDDDDDDDDDDDDDDDDDDKK................",
    "...........KKKK.KKKKKKKaabbbbbaaKKKKKKK.KKKK...........",
    "..........KKKKKKKKKKKaabbbbbbbbbaaKKKKKKKKKKK..........",
    "..........KKaaKKKbSbbbSbbbSbSbbbSbbbSbKKKaaKK..........",
    "..........KKDabbbbSbbbSbbbSbbSbbbSbbbSbbbaaKK..........",
    "..........KKDaabbSbbbSbbbSbbbSbbbSbbbSbbbaDKK..........",
    "..........KKKDacAAAAAAAccccccccccccccccbaaKKK..........",
    "...........KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK...........",
    "...........KKKDDDDDDDDDDDDDSDDDDDDDDDDDDDKKK...........",
    "............KKDDDDDDDDDDDDSSSDDDDDDDDDDDDKK............",
    "............KKKKKBCWWWWWWSSDSSWWWWWCCBKKKKK............",
    ".............KKKKBCWWWWWSSDWDSSWWWWCCBKKKK.............",
    "......KKKK.KKKKKKBCWWWSSSDWWWDSSSWWCCBKKKKKK.KKKK......",
    ".....KKKKKKKKKKKaBCCCSSDDWWWWWDDSSCCCBaKKKKKKKKKKK.....",
    ".....KKaaKKKbSbbbBBBSSDDWWBBBWWDDSSBBBbSbbbKKKaaKK.....",
    ".....KKDabbbbSbbbSbSSDDWWWBBBWWWDDSSSbbbSbbbbbaaKK.....",
    ".....KKDaabbSbbbSbSSDDWWWWBBBWWWWDDSSbbbSbbbbbaDKK.....",
    ".....KKKDacAAAAAADDDDDDDDDDDDDDDDDDDDDccccccbaaKKK.....",
    "......KKDaaaaaaaaaaaaaaaaaSSSaaaaaaaaaaaaaaaaaDKK......",
    "......KKKDDDDDDDDDDDDDDDSSSDSSSDDDDDDDDDDDDDDDKKK......",
    ".......KKDDDDDDDDDDDDDDSSDDCDDSSDDDDDDDDDDDDDDKK.......",
    ".......KKKKKBCWWWWWDDDSSDDCWCDDSSDDDWWWWCCBKKKKK.......",
    "........KKKKBCWWWWWBSSSDDCWWWCDDSSSDWWWWCCBKKKK........",
    ".KKKK.KKKKKKBCWWWWWSSDDDCWWWWWCDDDSSWWWWCCBKKKKKK.KKKK.",
    "KKKKKKKKKKKaBCCCCCSSDDCCWDDDDDWCCDDSSCCCCCBaKKKKKKKKKKK",
    "KKaaKKKbSbbbBBBBSSSDDCCWWDBBBDWCCCDDSSSBBBBbbbSbKKKaaKK",
    "KKDabbbbSbbbSbbSSDDDCCWWWDBBBDWWCCCDDDSSbbbSbbbSbbbaaKK",
    "KKDaabbSbbbSbbSSDDDCCWWWWDBBBDWWWCCCDDDSSbbSbbbSbbbaDKK",
    "KKKDacAAAAAAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDcccccccbaaKKK",
    ".KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKKKKBCWWWDDDWWWWDDDWWWWDDDWWWWDDDWWWWDDDWWCCBKKKKK..",
    "...KKKKBCWWWBBDWWWWBBDWWWWBBDWWWWBBDWWWWBBDWWCCBKKKK...",
    ".....KKBCWWWBBDWWWWBBDWWWWBBDWWWWBBDWWWWBBDWWCCBKK.....",
    ".....KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK.....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.....",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    ".....KKBBSSBAAAAAAABAAAAAAABAAAAAAABAAAASSSBSSBBKK.....",
    "....KKKBSSABAAAAAAABAAAAAAABAAAAAAABAAAAASSBSSBBKKK....",
    "....KKBBSSBAAAAAAABAAAAAAABAAAAAAABAAAAAAABSSSSBBKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "...KKBBSSAAAAAABAAAAAAABAAAAAAABAAAAAAABAAASSSSSBBKK...",
    "..KKKBBSSAAAAAABAAAAAAABAAAAAAABAAAAAAABAAAASSSSBBKKK..",
    "..KKBBSSAAAAAABAAAAAAABAAAAAAABAAAAAAABAAAAASSSSSBBKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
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
    paint(keep);
    for (const [x, lag] of [[16, 5], [34, 25]]) {
      const glint = Math.round(3 * pulse(t, lag, lag + 5, lag + 7, lag + 14));
      if (glint) shine(x, 0, glint);
    }
    return canvas;
  };
})();
return keep_16bit;
},
function(){
const shrine_16bit = (() => {
  // 神社　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", S: "#797fa5", W: "#fffefc",
    M: "#78192e", E: "#ba2333", R: "#ff522d", j: "#4d2128",
    H: "#7d3b22", J: "#ae5530", O: "#ce7546", T: "#e9995b",
    G: "#ffbf2f", Y: "#fff28a", I: "#f5c78b", F: "#ffeac3",
    V: "#10323a", N: "#116050", Q: "#084042", Z: "#148579",
    X: "#55ceb0"
  };

  const shrine = { x: -1, y: -2, rows: [
    "...................KKKK........KKKK..................",
    "..................KKKKKK......KKKKKK.................",
    "..................KKGGKKKKKKKKKKGGKK.................",
    "..................KKGGGKKKKKKKKGGGKK.................",
    "..................KKKGGGGVVVVGGGGKKK.................",
    "................KKKKVVGGGGDNGGGGVKKKK................",
    "...............KKKKVVNNNGGGGGGNNVVKKKK...............",
    "..............KKKVVNNNNNDGGGGNNNNVVVKKK..............",
    "............KKKKVVNNNNNDHHHHHHNNNNNVVKKKK............",
    "..........KKKKKVNNNNNNDHHHHHHHHNNNNNVVKKKKK..........",
    ".KKKK..KKKKKKVNNZZZNNDHHHJFJJHHHNNNZZZVVKKKKKK..KKKK.",
    "KKKKKKKKKKKVNZZZZZZDDDHHJFFFJJHHDDNZZZZZZVKKKKKKKKKKK",
    "KKVVKKKKVVZZZZZZZNDDJJJJFFEFFJJJJDDNNZZZZZZZVKKKKVVKK",
    "KKDVNNNNZZZZZZNNNDDJJJFFFEEEFFFJJJDDNNNNZZZZZZNNNVDKK",
    "KKDVVNNNZZZNNNNNDDJJJFFFFEEEEFFFJJJDDNNNNNNZZZNNVVDKK",
    "KKKDVVXXXXXNNNNDDJJJFFFFEEEEEFFFFJJJDDNNNNXXXXXVVDKKK",
    ".KKDVVVVVVNXXXDDJJJFFFFEEEEEEEFFFFJJJDDXXXVVVVVVVDKK.",
    ".KKKGGGGQQQVVDDDDDDDDDDDDDDDDDDDDDDDDDDDVVQQQVGGGGKK.",
    "..KKGGGGDDVQQQQVVVVVVVVVVVVVVVVVVVVVVVQQQQVDDDGGGGKK.",
    "..KKMRRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDRRMKKK.",
    "..KKMRRRRRRRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDRRRRRRRMKK..",
    "..KKMRRIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIRRMKK..",
    "..KKMMMMMMMGGGHMMMMMMMMMMMMMMMMMMMMMMMGGGHMMMMMMMKK..",
    "..KKMMMMMMMHHHGYYYHMMMMMMMMMMMMMMGYYYGHHHHMMMMMMMKK..",
    "..KKKKjMREMTTTHHHHGGGGHHHHHGGGGGGHHHHHHTTTMREMjKKKK..",
    "...KKKjMREMIIIMREMHHHHGYYYYYHHHHHHJMREMIIIMREMjKKK...",
    "....KKjMREMIIIMREMJOOOHHHHHHOOOOOOJMREMIIIMREMjKK....",
    "....KKjMREMIHIMREMJOHTHTHTjTHTHTHOJMREMIHIMREMjKK....",
    "....KKjMREMIHIMREMJOHTHTHTjTHTHTHOJMREMIHIMREMjKK....",
    "....KKjMREMIHIMREMJOHTHTHTjTHTHTHOJMREMIHIMREMjKK....",
    "....KKjMREMIHIMREMJOHTHTHTjTHTHTHOJMREMIHIMREMjKK....",
    "....KKjMREMIHIMREMJOHTHTHTjTHTHTHOJMREMIHIMREMjKK....",
    "....KKjMREMIHIMREMJOHTHTHTjTHTHTHOJMREMIHIMREMjKK....",
    "....KKjMREMIHIMREMJOHHHHHHjHHHHHHOJMREMIHIMREMjKK....",
    "....KKjMREMIIIMREMJOOOOOOOjOOOOOOOJMREMIIIMREMjKK....",
    "....KKHHHHHHIHHHHHHOOOOOOOjOOOOOOOHHHHHHIHHHHHHKK....",
    "...KKKHGGGGHIHGGGGHOOOOOOOjOOOOOOOHGGGGHIHGGGGHKKK...",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "...KKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHKK...",
    "...KKHJJJJJJjOIIIIIIIIIIIIIIIIIIIIIIIIIOjJJJJJJHKK...",
    "...KKHJJJJJJjOOOOOOOOOOOOOOOOOOOOOOOOOOOjJJJJJJHKK...",
    "...KKHHHHHHHjHHHHHHHHHHHHHHHHHHHHHHHHHHHjHHHHHHHKK...",
    "...KKKKKKKKKjOTTTTTTTTTTTTTTTTTTTTTTTTTOjKKKKKKKKK...",
    "....KKKKKKKKjOOOOOOOOOOOOOOOOOOOOOOOOOOOjKKKKKKKK....",
    "..........KKjHHHHHHHHHHHHHHHHHHHHHHHHHHHjKK..........",
    "..........KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const paper = { x: -3, y: -1, rows: [
    "...HHH..",
    "..HWWSH.",
    ".HWWWH..",
    ".HWWSH..",
    "HWWWSHH.",
    "HWWWWWSH",
    ".HSWWWH.",
    "..HWWWH.",
    ".HWWWH..",
    ".HWWH...",
    "..HH...."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(shrine);
    const phase = t * Math.PI / 24;
    [[12, 21], [20, 23], [29, 23], [37, 21]].forEach(([x, y], i) => {
      const sway = .26 * Math.sin(phase - .52 * i) + .08 * Math.sin(phase * 2);
      bend(paper, (j, row) => x + sway * row, y);
    });
    return canvas;
  };
})();
return shrine_16bit;
}
]);
