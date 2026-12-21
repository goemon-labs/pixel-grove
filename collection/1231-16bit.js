window.pixelBatch("1231-16bit",[
function(){
const ricebowl_16bit = (() => {
  // 茶わん　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", B: "#5a5886", S: "#8189b7", A: "#afbde0",
    C: "#d8e3ff", W: "#fffffa", a: "#1c296a", b: "#2340a2",
    c: "#336ad7"
  };

  const bowl = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKKKKK.....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".........KKKKKKKKKKKKWWWWWWWWWWWCKKKKKKKKKKKK..........",
    "......KKKKKKKKWWWWWWWWWWWWWWWWWWWWWWWWWCKKKKKKKK.......",
    "....KKKKKKWWWWWWWWWWWWbbbbbbbbbbbWWWWWWWWWWCKKKKKK.....",
    "...KKKKWWWWWWWWbbbbbbbbbbbbbbbbbbbbbbbbbWWWWWWCKKKK....",
    "..KKKWWWWWWbbbbbbbbbbbSAAAAAAAAAAAbbbbbbbbbbWWWWCKKK...",
    ".KKKWWWWWbbbbbbSSAAAAAAAAAAAAAAAAAAAAAAAbbbbbbWWWCKKK..",
    "KKKWWWWbbbbSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASbbbbWWCKKK.",
    "KKWWWWbbbSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASbbbWWCKKK",
    "KKWWWbbSSSAAAAAAAAAAAAAAACCCCCCCCCAAAAAAAAAAAAASbbWCCKK",
    "KKWWWbbSSSAAAAAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAASbbWCCKK",
    "KKCWWbSSSAAAAAAAACCCCCCCCCCWWWWWWWCCCCCCCCAAAAAASbCCCKK",
    "KKSCWWbSSSAAAAAACCCCCCWWWWWWWWWWWWWWWWWCCCCAAAASbCCCSKK",
    "KKBSCWWWWSAAAAACCCCCCWWWWWWWWWWWWWWWWWWWCCCCAAASCCCSBKK",
    "KKKSSWWWWSSSAAAACCCCWWWWWWWWWWWWWWWWWWWWWCCAASCCCCSSKKK",
    ".KKaSWWWWCWSSSAAACCCCWWWWWWWWWWWWWWWWWWWCCASCCCCCSSaKK.",
    ".KKBbSSWWCCCCCWSSAACCCWWWWWWWWWWWWWWWWWCCCCCCCCSSSaBKK.",
    ".KKBabcWWWSCCCCCCCCCCWSAACCWWWWWWWCCCCCCCCCCSSSSbaaBKK.",
    ".KKKBaccWWSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSbbaaaKKK.",
    "..KKBabcWWWcSSSSSSSSSSCCCCCCCCCCCSSSSSSSSSSbbbbbaaBKK..",
    "..KKKSaccWWcccWWSSSSSSSSSSSSSSSSSSSSSSSbbbbbbbbaaaKKK..",
    "...KKBaaacccccWWccccccSSSSSSSSSSSbbbbbbbbbbbbbaaaBKK...",
    "...KKKSCaaaabccccccccccccccbbbbbbbbbbbbbbbbbaaaSBKKK...",
    "....KKBCWWaaaabbbcccccccccbbbbbbbbbbbCCCCaaaaSSBBKK....",
    "....KKKBCWWWaaaaabbbbcccbbbbbbbbbbbbaaaaaaaSSSBBKKK....",
    ".....KKKBCWWWWWWaaaaaaaaaaaaaaaaaaaaaaaCCCSSSSBKKK.....",
    "......KKKBSCCCCCCCCCCaaaaaaaaaaaaaCCCCCCCSSSSBKKK......",
    ".......KKBBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSBBKK.......",
    ".......KKKBBSCCCCCCCCCCCCCCCCCCCCCCCCCCSSSBBBKKK.......",
    "........KKKBBSSCCCCCCCCCCCCCCCCCCCCCCSSSSBBBKKK........",
    ".........KKKBBBSSCCCCCCCCCCCCCCCCCCSSSSSBBBKKK.........",
    "..........KKKKBBBSSSSCCCCCCCCCCCCSSSSSBBBKKKK..........",
    "...........KKKKKBBBSSSSSSSSSSSSSSSSSBBBKKKKK...........",
    ".............KKKKKBBBBBBBSSSSSSSBBBBBKKKKK.............",
    "..............KKAAKKKKKBBBBBBBBBKKKKKABKK..............",
    "..............KKAACCWWWKKKKKKKKKAAAAAABKK..............",
    "..............KKAACCWWWWWCCCCCAAAAAAAABKK..............",
    "..............KKAACCWWWWWCCCCCAAAAAAAASKK..............",
    "..............KKKSCCCCCCCCCCCCCCCCCSSSKKK..............",
    "...............KKKKSSSSCCCCCCCSSSSSSKKKK...............",
    "................KKKKKKKSSSSSSSSSKKKKKKK................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    const swing = Math.round(2 * Math.sin(phase));
    bend(bowl, (j, y) => swing * Math.min(1, (36 - y) / 28));
    const x = 12 + swing + Math.round(6 * Math.sin(phase + .4));
    const y = 15 + Math.round((x - 12) * .21);
    span(x, y, 5, "W");
    span(x + 1, y + 1, 3, "W");
    return canvas;
  };
})();
return ricebowl_16bit;
},
function(){
const chopsticks_16bit = (() => {
  // 箸　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", M: "#8a112e", R: "#df2435",
    P: "#ff7e65", H: "#703422", T: "#e99147", G: "#ffbf2f",
    I: "#ffc779"
  };

  const pair0 = { x: -4, y: -1, rows: [
    ".............................................KKK.....",
    "............................................KKKKK....",
    "..........................................KKKKTKKK...",
    ".........................................KKKKTTTKKK..",
    "........................................KKKTTTTKKKKK.",
    "......................................KKKKTTTTKKKTKKK",
    ".....................................KKKKTTITKKKTTTKK",
    "....................................KKKTTTITKKKTTTKKK",
    "..................................KKKKTTIIKKKKTTTKKK.",
    ".................................KKKKTTITKKKKTITTKK..",
    "................................KKKTTTITKKKKHITTKKK..",
    "..............................KKKKTTTITKKKKHITTKKK...",
    ".............................KKKKTTIITKKKKKTITKKK....",
    "............................KKKHTTITTKKKKKTITTKK.....",
    "..........................KKKKTTTITTKKKKKTITTKKK.....",
    ".........................KKKKTTTITTKKKKKTITTKKK......",
    "........................KKKHTTTITTKKKKKTITTKKK.......",
    "......................KKKKTTTIITKKKKKKTTITTKK........",
    ".....................KKKKTTTITTKKKKKKTTITTKKK........",
    "....................KKKHTTTITTKKKKKKHTITTKKK.........",
    "..................KKKKTTTTITTKKKKKKHTITTKKK..........",
    "................KKKKKTTTIITTKKKKKKHTITTTKK...........",
    "...............KKKKHTTTITTTKKKKKKHTTITTKKK...........",
    "..............KKKKTTTTITTTKKKKKKHTTITTKKK............",
    "............KKKKKKKTTITTTKKK.KKHTTITTKKK.............",
    "...........KKKKMKGKKITTKKKK.KKKTTITTKKK..............",
    "..........KKKMMKKKGKKTKKKK.KKKTTITTTKK...............",
    ".........KKKMMPRKKKGTKKK..KKKTTITTTKKK...............",
    ".......KKKKMMPRRRKKKKKK..KKKTTTITTKKK................",
    "......KKKKMPPRRRRRKKKK..KKKHTTITTKKK.................",
    ".....KKKMMPRRRRRRKKKK..KKKHTTITTTKK..................",
    "...KKKKMMWRRRRRRKKKK..KKKKTTITTTKKK..................",
    "..KKKKMMWRRRRRMKKK...KKKKKKITTTKKK...................",
    ".KKKMMPWRRRRRMKKK...KKKMGKKKTTKKK....................",
    "KKKKMPWRRRRRHKKK...KKKMKKGKKKTKK.....................",
    "KKKKKRRRRRRHKKK...KKKMMPKKGKTKKK.....................",
    "KKKKKKRRRRKKKK...KKKMMPRRKKKKKK......................",
    ".KKKKKKRMKKKK...KKKMMPRRRRKKKK.......................",
    "..KKKKKKKKK.....KKMMPRRRRMKKK........................",
    "...KKKKKKK.....KKKMPRRRRMKKK.........................",
    "....KKKKK.....KKKMWPRRRMKKK..........................",
    ".....KKK.....KKKMWPRRRMKKK...........................",
    "............KKKMWPRRRRMKK............................",
    "...........KKKMWPRRRRMKKK............................",
    "..........KKKKMPRRRRMKKK.............................",
    "..........KKKKKRRRRMKKK..............................",
    "..........KKKKKKRRMKKK...............................",
    "...........KKKKKKMMKK................................",
    "............KKKKKKKKK................................",
    ".............KKKKKKK.................................",
    "..............KKKKK..................................",
    "...............KKK..................................."
  ] };

  const pair1 = { x: -4, y: -2, rows: [
    "............................................KKK.......",
    "...........................................KKKKK......",
    ".........................................KKKKTKKK.....",
    "........................................KKKKTTTKK.....",
    ".......................................KKKTTTTKKK.....",
    ".....................................KKKKTTTTKKK.KKK..",
    "....................................KKKKTTITKKK.KKKKK.",
    "...................................KKKTTTITKKK.KKKTKKK",
    ".................................KKKKTTIIHKKK.KKKTTTKK",
    "................................KKKKTTITHKKK.KKKTTTKKK",
    "...............................KKKTTTITKKKK.KKKTTTKKK.",
    "..............................KKKTTTITKKKK.KKKTITTKK..",
    "............................KKKKTTIITKKK..KKKTITTKKK..",
    "...........................KKKKTTITTKKK..KKKTITTKKK...",
    "..........................KKKTTTITTKKK..KKKTITTKKK....",
    "........................KKKKTTTITTKKK..KKKTITTKKK.....",
    ".......................KKKKTTTITTKKK..KKKTTITKKK......",
    "......................KKKTTTIITHKKK..KKKTTITTKK.......",
    "....................KKKKTTTITTHKKK..KKKTTITTKKK.......",
    "...................KKKKTTTITTHKKK..KKKTTITTKKK........",
    "..................KKKTTTTITTHKKK..KKKTTITTKKK.........",
    "................KKKKTTTIITTHKKK..KKKHTITTKKK..........",
    "...............KKKKTTTITTTHKKK..KKKHTITTKKK...........",
    "..............KKKTTTTITTTKKKK..KKKHTITTTKK............",
    ".............KKKTKTTITTTKKKK..KKKHTTITTKKK............",
    "............KKKKKKKITTHKKK...KKKHTTITTKKK.............",
    "...........KKKKKGKKKTHKKK....KKHTTITTKKK..............",
    "..........KKKMPKKGKKKKKK....KKKTTITTKKK...............",
    "........KKKKMPRRKKGKKKK....KKKTTITTKKK................",
    ".......KKKKMPRRRRKMKKK....KKKTTITTTKK.................",
    "......KKKHMPRRRRRMKKK...KKKKTTITTTKKK.................",
    ".....KKKMRPRRRRRMKKK...KKKKTTITTTKKK..................",
    "...KKKKMPWRRRRMMKKK...KKKKTTTITTKKK...................",
    "..KKKKMPWRRRRMMKKK....KKKKKTITTKKK....................",
    ".KKKMMPWRRRRMMKKK....KKKKGKKTTKKK.....................",
    "KKKKMPWRRRRMKKKK....KKKKKKGKKTKK......................",
    "KKKKKRRRRRMKKKK....KKKMPKKKGTKKK......................",
    "KKKKKKRRMMKKK.....KKKMPRRKKKKKK.......................",
    ".KKKKKKMMKKK.....KKKMPRRRRKKKK........................",
    "..KKKKKKKKK.....KKKMPRRRRMKKK.........................",
    "...KKKKKKK.....KKKMPRRRRMKKK..........................",
    "....KKKKK.....KKKMWPRRRMMKK...........................",
    ".....KKK.....KKKMWPRRRMMKKK...........................",
    "............KKKMMWRRRRMKKK............................",
    "...........KKKMMWRRRRMKKK.............................",
    "..........KKKKMPRRRRMKKK..............................",
    "..........KKKKKRRRRMKKK...............................",
    "..........KKKKKKRRMMKK................................",
    "...........KKKKKKMMKKK................................",
    "............KKKKKKKKK.................................",
    ".............KKKKKKK..................................",
    "..............KKKKK...................................",
    "...............KKK...................................."
  ] };

  const pair2 = { x: -4, y: -3, rows: [
    "...........................................KKK.........",
    "..........................................KKKKK........",
    "........................................KKKKTKKK.......",
    ".......................................KKKKTTTKK.......",
    "......................................KKKTTTTKKK.......",
    ".....................................KKKTTTTKKK........",
    "....................................KKKTTITKKK.........",
    "..................................KKKKTTITKKK.....KKK..",
    ".................................KKKKTTITKKK.....KKKKK.",
    "................................KKKTTTITKKK.....KKKTKKK",
    "...............................KKKTTIITKKK.....KKKTTTKK",
    "..............................KKKTTITTKKK.....KKKTTTKKK",
    "............................KKKKTTITTKKK.....KKKTTTKKK.",
    "...........................KKKKTTITTKKK.....KKKTITKKK..",
    "..........................KKKTTTITTKKK.....KKKTITKKK...",
    ".........................KKKTTTITTKKK.....KKKTITTKK....",
    "........................KKKTTTITTKKK.....KKKTITTKKK....",
    "......................KKKKTTIITHKKK.....KKKTITTKKK.....",
    ".....................KKKKTTITTHKKK.....KKKTITTKKK......",
    "....................KKKTTTITTHKKK.....KKKTITTKKK.......",
    "...................KKKTTTITTHKKK....KKKKTITTKKK........",
    "..................KKKTTTITTHKKK....KKKKTITTKKK.........",
    "................KKKKTTTITTHKKK....KKKTTITTKKK..........",
    "...............KKKKTTTITTKKKK....KKKTTITTHKK...........",
    "..............KKKTTTIITTKKKK....KKKTTITTTKKK...........",
    ".............KKKTKTITTTKKK.....KKKTTTITTKKK............",
    "............KKKKGKKTTTKKK.....KKKTTTITTKKK.............",
    "..........KKKKKKKGKKTKKK.....KKKTTTITTKKK..............",
    ".........KKKKMPKKKGKKKK.....KKKTTTITTKKK...............",
    "........KKKMMPRRKKKKKKK....KKKTTTITTKKK................",
    ".......KKKMMPRRRRKKKKK....KKKTTTITTKKK.................",
    "......KKKMMPRRRRMKKKK....KKKTTTITTHKK..................",
    "....KKKKMRPRRRRMKKK.....KKKTTTITTHKKK..................",
    "...KKKKMPWRRRRMKKK.....KKKTTTITTHKKK...................",
    "..KKKMMWWRRRRMKKK.....KKKTKTITTTKKK....................",
    ".KKKMMWRRRRMMKKK.....KKKKGKKTTTKKK.....................",
    "KKKKMPRRRRMMKKK.....KKKKKKGKKTKKK......................",
    "KKKKKRRRRMMKKK.....KKKHPKKKGKKKK.......................",
    "KKKKKKRRMMKKK.....KKKHPRRKKKKKKK.......................",
    ".KKKKKKMMKKK.....KKKHPRRRRKMKKK........................",
    "..KKKKKKKKK.....KKKHPRRRRMMKKK.........................",
    "...KKKKKKK.....KKKMPRRRRMMKKK..........................",
    "....KKKKK.....KKKMWPRRRMMKKK...........................",
    ".....KKK.....KKKMWPRRRMMKKK............................",
    "............KKKMMWRRRRMKKK.............................",
    "...........KKKMMWRRRRMMKK..............................",
    "..........KKKKMPRRRRMMKKK..............................",
    "..........KKKKKRRRRMMKKK...............................",
    "..........KKKKKKRRMMKKK................................",
    "...........KKKKKKMMKKK.................................",
    "............KKKKKKKKK..................................",
    ".............KKKKKKK...................................",
    "..............KKKKK....................................",
    "...............KKK....................................."
  ] };

  const pair3 = { x: -4, y: -4, rows: [
    "..........................................KKK...........",
    ".........................................KKKKK..........",
    "........................................KKKTKKK.........",
    ".......................................KKKTTTKK.........",
    ".....................................KKKKTTTKKK.........",
    "....................................KKKKTTTKKK..........",
    "...................................KKKTTITKKK...........",
    "..................................KKKTTITKKK............",
    ".................................KKKTTITKKK.............",
    "................................KKKTTITKKK.........KKK..",
    "...............................KKKTTITKKK.........KKKKK.",
    ".............................KKKKTTITKKK.........KKKTKKK",
    "............................KKKKTTITKKK.........KKKTTTKK",
    "...........................KKKHTTITKKK.........KKKTTTKKK",
    "..........................KKKHTTITKKK.........KKKTTTKKK.",
    ".........................KKKTTTITKKK........KKKKTITKKK..",
    "........................KKKTTTITKKK........KKKKTITKKK...",
    ".......................KKKTTTITTKK........KKKHTITKKK....",
    ".....................KKKKTTIITTKKK.......KKKTTITKKK.....",
    "....................KKKKTTITTTKKK.......KKKTTITTKK......",
    "...................KKKHTTITTTKKK.......KKKTTITTKKK......",
    "..................KKKHTTITTTKKK.......KKKTTITTKKK.......",
    ".................KKKHTTITTTKKK.......KKKTTITTKKK........",
    "...............KKKKTTTITTTKKK.......KKKTTITTKKK.........",
    "..............KKKKTTTITTTKKK.......KKKTTITTKKK..........",
    ".............KKKKTTTITTTKKK.......KKKTTITTKKK...........",
    "............KKKKKKTITTTKKK.......KKKTTITTKKK............",
    "...........KKKHKGKKTTTKKK.......KKKTTITTKKK.............",
    "..........KKKHKKKGKKTKKK......KKKKTTITTKKK..............",
    ".........KKKHMPKKKGTKKK......KKKKTTITTKKK...............",
    "........KKKMMPRRKKKKKK......KKKHTTITTKKK................",
    ".......KKKMMPRRRRKKKK......KKKTTTITTKKK.................",
    ".....KKKKMMPRRRRMKKK......KKKTTTITTHKK..................",
    "....KKKKMRPRRRRMKKK......KKKTTTITTTKKK..................",
    "...KKKHMPWRRRRMKKK.....KKKKTTTITTTKKK...................",
    "..KKKMMWWRRRRMKKK.....KKKKKTTITTTKKK....................",
    ".KKKMMWRRRRMMKKK.....KKKKKKKITTTKKK.....................",
    "KKKKMPRRRRMMKKK......KKKKGKKKTTKKK......................",
    "KKKKKRRRRMMKKK......KKKRKKGKKKKKK.......................",
    "KKKKKKRRMMKKK......KKKRPRKKGKKKK........................",
    ".KKKKKKMMKKK.....KKKKRPRRRKKKKK.........................",
    "..KKKKKKKKK.....KKKKRPRRRRRKKKK.........................",
    "...KKKKKKK.....KKKMRPRRRRRKKKK..........................",
    "....KKKKK.....KKKMMPRRRRRKKKK...........................",
    ".....KKK.....KKKMMWRRRRRKKK.............................",
    "............KKKMMWRRRRRKKK..............................",
    "...........KKKMMWRRRRMMKK...............................",
    "..........KKKKMPRRRRMMKKK...............................",
    "..........KKKKKRRRRMMKKK................................",
    "..........KKKKKKRRMMKKK.................................",
    "...........KKKKKKMMKKK..................................",
    "............KKKKKKKKK...................................",
    ".............KKKKKKK....................................",
    "..............KKKKK.....................................",
    "...............KKK......................................"
  ] };

  const pair4 = { x: -4, y: -5, rows: [
    ".........................................KKK.............",
    "........................................KKKKK............",
    ".......................................KKKTKKK...........",
    "......................................KKKTTTKK...........",
    ".....................................KKKTTTKKK...........",
    "....................................KKKTTTKKK............",
    "..................................KKKKTITKKK.............",
    ".................................KKKKTITKKK..............",
    "................................KKKHTITKKK...............",
    "...............................KKKTTITKKK................",
    "..............................KKKTTITTKK.................",
    ".............................KKKTTITTKKK............KKK..",
    "............................KKKTTITTKKK............KKKKK.",
    "...........................KKKTTITTKKK............KKKTKKK",
    "..........................KKKTTITTKKK............KKKTTTKK",
    ".........................KKKTTITTKKK...........KKKKTTTKKK",
    "........................KKKTTITTKKK...........KKKKTTTKKK.",
    ".......................KKKTTITTKKK...........KKKTTITKKK..",
    "......................KKKTTITTKKK...........KKKTTITKKK...",
    "....................KKKKTTITTKKK...........KKKTTITKKK....",
    "...................KKKKTTITTKKK...........KKKTTITKKK.....",
    "..................KKKHTTITTKKK...........KKKTTITKKK......",
    ".................KKKTTTITTKKK..........KKKKTTITKKK.......",
    "................KKKTTTITTHKK..........KKKKTTITKKK........",
    "...............KKKTTTITTTKKK.........KKKHTTITKKK.........",
    ".............KKKKTTTITTTKKK.........KKKHTTITKKK..........",
    "............KKKKKTTITTTKKK.........KKKTTTITKKK...........",
    "...........KKKKKKKITTTKKK.........KKKTTTITKKK............",
    "...........KKKKGKKKTTKKK.........KKKTTTITTKK.............",
    "..........KKKRKKGKKKKKK........KKKKTTIITTKKK.............",
    ".........KKKRPRKKGKKKK........KKKKTTITTTKKK..............",
    ".......KKKKRPRRRKKKKK........KKKHTTITTTKKK...............",
    "......KKKKRPRRRRRKKKK.......KKKHTTITTTKKK................",
    ".....KKKMRPRRRRRKKKK.......KKKHTTITTTKKK.................",
    "....KKKMMPRRRRRKKKK......KKKKTTTITTTKKK..................",
    "...KKKMMWRRRRRKKK.......KKKKTTTITTTKKK...................",
    "..KKKMMWRRRRRKKK.......KKKKTTTITTTKKK....................",
    ".KKKMMWRRRRMMKK.......KKKKKKTITTTKKK.....................",
    "KKKKMPRRRRMMKKK......KKKHKGKKTTTKKK......................",
    "KKKKKRRRRMMKKK......KKKHKKKGKKTKKK.......................",
    "KKKKKKRRMMKKK......KKKHMPKKKGTKKK........................",
    ".KKKKKKMMKKK......KKKMMPRRKKKKKK.........................",
    "..KKKKKKKKK......KKKMMPRRRRKKKK..........................",
    "...KKKKKKK.....KKKKMMPRRRRMKKK...........................",
    "....KKKKK.....KKKKMRPRRRRMKKK............................",
    ".....KKK.....KKKHMPWRRRRMKKK.............................",
    "............KKKMMWWRRRRMKKK..............................",
    "...........KKKMMWRRRRMMKKK...............................",
    "..........KKKKMPRRRRMMKKK................................",
    "..........KKKKKRRRRMMKKK.................................",
    "..........KKKKKKRRMMKKK..................................",
    "...........KKKKKKMMKKK...................................",
    "............KKKKKKKKK....................................",
    ".............KKKKKKK.....................................",
    "..............KKKKK......................................",
    "...............KKK......................................."
  ] };

  const pair5 = { x: -4, y: -6, rows: [
    "........................................KKK...............",
    ".......................................KKKKK..............",
    "......................................KKKTKKK.............",
    ".....................................KKKTTTKK.............",
    "....................................KKKTTTKKK.............",
    "...................................KKKTTTKKK..............",
    "..................................KKKTITKKK...............",
    ".................................KKKTITKKK................",
    "................................KKKTITTKK.................",
    "...............................KKKTITTKKK.................",
    "..............................KKKTITTKKK..................",
    ".............................KKKTITTKKK...................",
    "............................KKKTITTKKK....................",
    "..........................KKKKTITTKKK................KKK..",
    ".........................KKKKTITTKKK................KKKKK.",
    "........................KKKTTITTKKK...............KKKKTKKK",
    ".......................KKKTTITTHKK...............KKKKTTTKK",
    "......................KKKTTITTTKKK..............KKKTTTTKKK",
    ".....................KKKTTTITTKKK..............KKKTTTTKKK.",
    "....................KKKTTTITTKKK..............KKKTTITKKK..",
    "...................KKKTTTITTKKK.............KKKKTTITKKK...",
    "..................KKKTTTITTKKK.............KKKKTTITKKK....",
    ".................KKKTTTITTKKK.............KKKTTTITKKK.....",
    "................KKKTTTITTKKK.............KKKTTIITKKK......",
    "...............KKKTTTITTHKK.............KKKTTITTKKK.......",
    "..............KKKTTTITTHKKK...........KKKKTTITTKKK........",
    ".............KKKTTTITTHKKK...........KKKKTTITTKKK.........",
    "............KKKTKTITTTKKK...........KKKTTTITTKKK..........",
    "...........KKKKGKKTTTKKK...........KKKTTTITTKKK...........",
    "..........KKKKKKGKKTKKK...........KKKTTTITTKKK............",
    ".........KKKHPKKKGKKKK..........KKKKTTIITHKKK.............",
    "........KKKHPRRKKKKKKK.........KKKKTTITTHKKK..............",
    ".......KKKHPRRRRKMKKK.........KKKTTTITTHKKK...............",
    "......KKKHPRRRRMMKKK.........KKKTTTITTHKKK................",
    ".....KKKMPRRRRMMKKK.........KKKTTTITTHKKK.................",
    "....KKKMWPRRRMMKKK........KKKKTTTITTHKKK..................",
    "...KKKMWPRRRMMKKK........KKKKTTTITTKKKK...................",
    "..KKKMMWRRRRMKKK........KKKTTTIITTKKKK....................",
    ".KKKMMWRRRRMMKK........KKKTKTITTTKKK......................",
    "KKKKMPRRRRMMKKK.......KKKKGKKTTTKKK.......................",
    "KKKKKRRRRMMKKK......KKKKKKKGKKTKKK........................",
    "KKKKKKRRMMKKK......KKKKMPKKKGKKKK.........................",
    ".KKKKKKMMKKK......KKKMMPRRKKKKKKK.........................",
    "..KKKKKKKKK......KKKMMPRRRRKKKKK..........................",
    "...KKKKKKK......KKKMMPRRRRMKKKK...........................",
    "....KKKKK.....KKKKMRPRRRRMKKK.............................",
    ".....KKK.....KKKKMPWRRRRMKKK..............................",
    "............KKKMMWWRRRRMKKK...............................",
    "...........KKKMMWRRRRMMKKK................................",
    "..........KKKKMPRRRRMMKKK.................................",
    "..........KKKKKRRRRMMKKK..................................",
    "..........KKKKKKRRMMKKK...................................",
    "...........KKKKKKMMKKK....................................",
    "............KKKKKKKKK.....................................",
    ".............KKKKKKK......................................",
    "..............KKKKK.......................................",
    "...............KKK........................................"
  ] };

  const pair6 = { x: -4, y: -7, rows: [
    ".......................................KKK.................",
    "......................................KKKKK................",
    ".....................................KKKTKKK...............",
    "....................................KKKTTTKK...............",
    "...................................KKKTTTKKK...............",
    "..................................KKKTTTKKK................",
    ".................................KKKTITTKK.................",
    "................................KKKTITTKKK.................",
    "...............................KKKTITTKKK..................",
    "..............................KKKTITTKKK...................",
    ".............................KKKTITTKKK....................",
    "............................KKKTTITKKK.....................",
    "...........................KKKTTITTKK......................",
    "..........................KKKTTITTKKK......................",
    ".........................KKKTTITTKKK.......................",
    "........................KKKTTITTKKK...................KKK..",
    ".......................KKKHTITTKKK...................KKKKK.",
    "......................KKKHTITTKKK..................KKKKTKKK",
    ".....................KKKHTITTTKK..................KKKKTTTKK",
    "....................KKKHTTITTKKK.................KKKTTTTKKK",
    "...................KKKHTTITTKKK................KKKKTTTTKKK.",
    "...................KKHTTITTKKK................KKKKTTITKKK..",
    "..................KKKTTITTKKK................KKKTTTITKKK...",
    ".................KKKTTITTKKK...............KKKKTTIIHKKK....",
    "................KKKTTITTTKK...............KKKKTTITHKKK.....",
    "..............KKKKTTITTTKKK..............KKKTTTITKKKK......",
    ".............KKKKTTITTTKKK..............KKKTTTITKKKK.......",
    "............KKKKTTTITTKKK.............KKKKTTIITKKK.........",
    "............KKKKKTITTKKK.............KKKKTTITTKKK..........",
    "...........KKKKGKKTTKKK.............KKKTTTITTKKK...........",
    "..........KKKKKKGKKTKK............KKKKTTTITTKKK............",
    ".........KKKMPKKKGTKKK...........KKKKTTTITTKKK.............",
    "........KKKMPRRKKKKKK...........KKKTTTIITHKKK..............",
    ".......KKKMPRRRRKKKK..........KKKKTTTITTHKKK...............",
    "......KKKMPRRRRMKKK..........KKKKTTTITTHKKK................",
    ".....KKKMPRRRRMKKK..........KKKTTTTITTHKKK.................",
    "....KKKMWPRRRMMKK.........KKKKTTTIITTHKKK..................",
    "...KKKMWPRRRMMKKK........KKKKTTTITTTHKKK...................",
    "..KKKMMWRRRRMKKK........KKKTTTTITTTKKKK....................",
    ".KKKMMWRRRRMKKK........KKKTKTTITTTKKKK.....................",
    "KKKKMPRRRRMKKK........KKKKKKKITTHKKK.......................",
    "KKKKKRRRRMKKK........KKKKKGKKKTHKKK........................",
    "KKKKKKRRMMKK........KKKMPKKGKKKKKK.........................",
    ".KKKKKKMMKKK......KKKKMPRRKKGKKKK..........................",
    "..KKKKKKKKK......KKKKMPRRRRKMKKK...........................",
    "...KKKKKKK......KKKHMPRRRRRMKKK............................",
    "....KKKKK......KKKMRPRRRRRMKKK.............................",
    ".....KKK.....KKKKMPWRRRRMMKKK..............................",
    "............KKKKMPWRRRRMMKKK...............................",
    "...........KKKMMPWRRRRMMKKK................................",
    "..........KKKKMPWRRRRMKKKK.................................",
    "..........KKKKKRRRRRMKKKK..................................",
    "..........KKKKKKRRMMKKK....................................",
    "...........KKKKKKMMKKK.....................................",
    "............KKKKKKKKK......................................",
    ".............KKKKKKK.......................................",
    "..............KKKKK........................................",
    "...............KKK........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const t = frame % 52;
    const open = 3 + 3 * pulse(t, 3, 10, 12, 15) - 3 * pulse(t, 12, 16, 18, 25)
      + 2 * pulse(t, 19, 25, 26, 31) - 3 * pulse(t, 28, 32, 34, 42);
    paint([pair0, pair1, pair2, pair3, pair4, pair5, pair6][Math.max(0, Math.min(6, Math.round(open)))]);
    return canvas;
  };
})();
return chopsticks_16bit;
},
function(){
const ladle_16bit = (() => {
  // おたま　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#703422", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const ladle = { x: -2, y: -2, rows: [
    ".............................................KKKKKKK....",
    "............................................KKKKKKKKK...",
    "...........................................KKKOOOOOKKK..",
    "..........................................KKKOTTTTTOKKK.",
    ".........................................KKKOTIHHHTOOKKK",
    "........................................KKKOTIHHKHHOOHKK",
    ".......................................KKKOTIHHKKKHHOHKK",
    "......................................KKKOTIIHKKKKKHOHKK",
    ".....................................KKKOTIIIHHKKKHHOHKK",
    "....................................KKKOTFIITTHHKHHOHHKK",
    "...................................KKKOTFIITTTTHHHOHHKKK",
    "..................................KKKOTFIITTTTOOOOHHKKK.",
    ".................................KKKOTFIITTTTOOOOHHKKK..",
    "................................KKKOTFIITTTTOOOOHHKKK...",
    "...............................KKKOTFIITTTTOOOOHHKKK....",
    "..............................KKKOTFIITTTTOOOOHHKKK.....",
    ".............................KKKOTFIITTTTOOOOHHKKK......",
    "............................KKKOTIIITTTTOOOOHHKKK.......",
    "...........................KKKKOTIITTTTOOOOHHKKK........",
    "...........................KKKAATTTTTTOOOOHHKKK.........",
    "...........................KKKAAATTTTOOOOHHKKK..........",
    "...........................KKKKAAAOTOOOOHHKKK...........",
    "............KKKKKKKKKK.....KKKSKAAAOOOOHHKKK............",
    "........KKKKKKKKKKKKKKKKKKKKKSWWKAAAOOHHKKK.............",
    "......KKKKKKKWWWWWWWCKKKKKKKSWWWSKAAAHHKKK..............",
    "....KKKKKWWWWWWWWWWWWWWWCKKSWWWSSSKAAAKKK...............",
    "...KKKKWWWWWWWBBBBBBBWWWWWCCWWSSSBBKAAKK................",
    "..KKKWWWWWBBBBBBBBBBBBBBBWWWCCSSBBBBKKKK................",
    ".KKKWWWWBBBBBBBSSSSSSSBBBBBWWCCBBBBKKKKK................",
    ".KKWWWWBBBBSSSSSSSSSSSSSSSBBWWCCBBKKKKK.................",
    "KKKWWWBBBSSSSSSSSSAAAAASSSSSBWCCBKKK....................",
    "KKWWWBBBSSSSSSSAAAAAAAAAAASSSBWCCKKK....................",
    "KKWWWBBSSSSSSAAAAAACCCCCAAWWSSWCCBKK....................",
    "KKWWWBBSSSSSAAAAACCCCCCCWWWWASWCCBKK....................",
    "KKBWWWBSSSSSAAAACCCCCCCWWWWAASCCBBKK....................",
    "KKBWWWWBSSSSAAACCCCCCWWWWWWCAWCCBBKK....................",
    "KKBBWWWWBSSSSAAACCCCWWWWWWCAWCCBBBKK....................",
    "KKKSBWWWWWBSSSSAACCWWWWWCCWWCCBBBBKK....................",
    ".KKBABBWWWWWWWBSSSACCCCCWWCCBBSBBKKK....................",
    ".KKBAABBBWWWWWWWWWWWWWWWCBBBBSSBBKK.....................",
    ".KKBSACCBBBBBWWWWWWWCBBBBBBSSSSBBKK.....................",
    ".KKBSAACCCBBBBBBBBBBBBBBBSSSSSSBBKK.....................",
    ".KKKBAACCCCCCABBBBBBBSSSSSSSSSBBBKK.....................",
    "..KKBSAACCCCAAAAAAAAASSSSSSSSBBBKKK.....................",
    "..KKKBSAAACCAAAAAAAAASSSSSSSBBBBKK......................",
    "...KKBBSAAAAAAAAAAAAASSSSSSSBBBKKK......................",
    "...KKKBBSAAAAAAAAAAASSSSSSSBBBKKK.......................",
    "....KKBBBSSAAAAAAASSSSSSSSBBBBKK........................",
    "....KKKBBBSSSAAASSSSSSSSSBBBBKKK........................",
    ".....KKKBBBSSSSSSSSSSSSBBBBBKKK.........................",
    "......KKKKBBBBSSSSSBBBBBBBKKKK..........................",
    ".......KKKKBBBBBBBBBBBBBBKKKK...........................",
    ".........KKKKBBBBBBBBBBKKKK.............................",
    "..........KKKKKKKKKKKKKKKK..............................",
    "............KKKKKKKKKKKK................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const nod = Math.round(Math.sin(phase) * 2);
    bend(ladle, (j, y) => Math.min(1, y / 33) * nod);
    const x = 14 + nod + Math.round(Math.cos(phase) * 7);
    span(x, 30, 3, "W");
    span(x - 1, 31, 3, "C");
    if (t > 26 && t < 36) shine(8 + nod, 39, Math.round(2 * pulse(t, 26, 31, 31, 36)));
    return canvas;
  };
})();
return ladle_16bit;
},
function(){
const whisk_16bit = (() => {
  // 泡立て器　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", W: "#fffef9", a: "#183783", b: "#1957b7",
    c: "#128fea", d: "#48d4fc"
  };

  const loops0 = { x: 17, y: -2, rows: [
    "...............KKKKKKK..............",
    ".............KKKKKKKKKKKK...........",
    "...........KKKWWWWWWWWSKKKK.........",
    "..........KKWWWSSSSSKKKKKKKKK.......",
    ".........KKWWSSKKKKKKSWWWWWSKK......",
    ".........KWWSSKKK.KKWWSSSSWWSKK.....",
    "........KKWSSKK..KKWWSSKKKKSWSKK....",
    "........KWWSKK..KWWSSKKKBKKSSSKKK...",
    ".......KKWSSK..KKWSSKKKKKKKKKKKSK...",
    ".......KWWSKKKKKWSSKKKKK...KKKWSKK..",
    "......KKWSSKKKKWWSKKK......KKKWSKK..",
    "......KKWSKKKKWWSKK........KKKWSKKK.",
    "......KSWSKKKKWSSK........KKKKWSKKK.",
    "......KWSSKKKWSSKK........KKKWWSKSK.",
    ".....KKWSKKKWWSKK.........KKKWSSKSKK",
    ".....KKWSKKKWSSK.........KKKWSSKKSKK",
    ".....KSWSKKWWSKK.........KKWWSKKWSSK",
    ".....KWWSKKWSSK.........KKWWSKKKWSSK",
    ".....KWSSKWWSKK.......KKKWWSKK.KWSSK",
    "....KKWSKKWSKK.......KKWWSSKK.KKWSKK",
    "....KKWSKWWSKK.....KKKWWSSKK..KKWSKK",
    "....KSWKKWSKK....KKKWWSSSKK..KKWSSK.",
    "....KWKKWSSKK..KKKWWWSSKKK..KKWWSKK.",
    "....KWKKWSKK.KKKWWWSSKKKK.KKKWWSSK..",
    "...KKKKWSSK.KKKWWSSSKKKKKKKWWWSSKK..",
    "...KKKWWSKKKKWWSSSKKKKKKKWWWSSKKK...",
    "...KKKWSSKKWWSSSKKKKKKWWWWSSSKKK....",
    "...KKWWSKKWWSSKKKKWWWWWSSSSKKK......",
    "..KKKWSSKWSSKKKWWWWSSSSKKKKK........",
    "..KKWSSKKSSKKKSSSSSKKKKKK...........",
    ".KKWWSKKSKKKSSKKKKKKKK..............",
    ".KKWSSKKKKKKKKKKK...................",
    "KKWSSKKKKKKK........................",
    "KSWSKKKK............................",
    "KKSKKK..............................",
    ".KKK................................"
  ] };

  const loops1 = { x: 17, y: -2, rows: [
    "................KKKKK...............",
    ".............KKKKKKKKKKK............",
    "............KKAAAAAAKKKKKKK.........",
    "..........KKKAASSSKKKWWWWSKKK.......",
    "..........KAASSSKKKWWWSSWWWSKK......",
    ".........KKASSKKKKWWSSSKKSWKKKK.....",
    "........KKASSKKKKWSSKKKKKKKKWSKK....",
    "........KAASKKKKWSSKKKAABKKSSWSKK...",
    ".......KKASSKKKWSSKKAABBBKKKKWSSK...",
    ".......KAASKKKWWSKKABBKKKKKKKSWSKK..",
    "......KKASSKKWWSKKABBKKK...KKWWSKK..",
    "......KKASKKKWSSKKBKKK.....KKWSKKKK.",
    "......KAASKKWWSKKBKK.......KWWSKKSK.",
    "......KASSKKWSSKBKK.......KKWSSKWSKK",
    ".....KKASKKWWSKKKK.......KKWSSKKWSKK",
    ".....KKASKKWSKKKK.......KKWWSKKKWWSK",
    ".....KSASKWWSKKK......KKKWSSKKKKSWSK",
    ".....KASKKWSKKKK.....KKWWSSKKBKKSWSK",
    ".....KASKWWSKKK.....KKWWSSKKBBKKWSSK",
    "....KKAKKWSSKK....KKKWWSSKKBBKKKWSSK",
    "....KKAKWWSKKK...KKWWSSSKKABKKKKWSKK",
    "....KSKKWSSKK..KKKWWSSKKKABKKKKWSSK.",
    "....KAKWWSKKK.KKWWWSSKKAABKKKKWWSKK.",
    "....KKKWSSKKKKKWWSSKKKABBKKKKWWSKK..",
    "...KKKKWSKKKKWWWSSKKABBKKKKWWWSKKK..",
    "...KKKWSSKKKWWSSKKKKKKKKKWWWSSKKK...",
    "...KKKWKKKWWSSSKKKKKKSWWWSSSKKK.....",
    "..KKKWKKWWWSSKKKKWWWWWSSSSKKKK......",
    "..KKKKKWWSSKKKWWWWSSSSSKKKKK........",
    "..KKKWWWSSKKKSSSSSKKKKKKK...........",
    ".KKKWWSSKKKSSSKKKKKKK...............",
    ".KKWWSSKKSKKKKKK....................",
    "KKWWSSKKKKKK........................",
    "KSWSKKKK............................",
    "KKSKKK..............................",
    ".KKK................................"
  ] };

  const loops2 = { x: 17, y: -1, rows: [
    "..............KKKKKKKKKKK...........",
    "............KKKKAKKKKKKKKKK.........",
    "...........KKAAAKKWWWWWWWSKKK.......",
    "..........KKAASKKWWSSSSSSWSSKK......",
    ".........KKAASKKWSSSKKKKKSWKKKK.....",
    "........KKAASKKWSSKKK.KKKKKKWSKK....",
    "........KKASKKWWSKK..KKKKKKSSWSK....",
    ".......KKASSKWWSKK.KKKAABBKKKWSKK...",
    ".......KKASKKWSSK.KKKAABBKKKWWSKKK..",
    ".......KAAKKWSSKKKKAABBKKKKKWSSKSKK.",
    "......KKASKKWSKKKKAABBKK.KKWWSKKSKK.",
    "......KSAKKWSSKKKAABBKK.KKWWSSKSWSK.",
    "......KASKKWSKKKAABBKK.KKKWSSKKKWSKK",
    ".....KKASKWSSKKAABKKK.KKWWSSKKKKWSKK",
    ".....KKAKKWSKKAABBKK.KKWWSSKKABKSWSK",
    ".....KSAKWWSKKABBKK.KKWWSSKKKABKSWSK",
    ".....KAKKWSSKABBKK.KKWWSSKKKKABKWWSK",
    ".....KAKWWSKKBBKK.KKWWSSKKKKAABKWSSK",
    "....KKAKWSSKABKKKKKWWSSKK.KAABKKWSKK",
    "....KKKKWSKKBKKKKWWSSKKK.KKABKKWWSKK",
    "....KSKWWSKKBKKKWWSSKK.KKKABKKKWSSK.",
    "....KKKWSSKBKKKWWSSKK.KKAABKKWWSSKK.",
    "....KKKWSKKKKWWSSKKKKKKAAKKKWWSSKK..",
    "...KKKWSSKKKWWSSKKKKKAKKKKWWWSSKK...",
    "...KKKWSKKKWWSSKKKKKKKKKWWWSSKKK....",
    "...KKWWKKWWSSKKKKKKKWWWWSSSKKKK.....",
    "...KKKKKWWSSKKKKWWWWWSSSSKKKK.......",
    "..KKKKWWWSSKKWWWWSSSSKKKKKK.........",
    "..KKKWWSSKKKSSSSSKKKKKK.............",
    ".KKKWWSSKKSSSKKKKKK.................",
    ".KKWWSSKKKKKKKK.....................",
    "KKWWSKKKKKK.........................",
    "KSWSKKKK............................",
    "KKSKKK..............................",
    ".KKK................................"
  ] };

  const loops3 = { x: 17, y: -1, rows: [
    "................KKKKKKKKKK..........",
    ".............KKKKKKWWWWSKKK.........",
    "............KKKKSWWSSSWWWSKKK.......",
    "...........KKKKWWSSSKKKSSWWSK.......",
    "..........KKKKWWSSKKKKKKKSSKKKK.....",
    ".........KKAKWWSSKK...KKKKKKWSKK....",
    "........KKAKKWSSKK.....KKKKSWSSK....",
    "........KSKKWSSKK.....KKAAKKWSKKK...",
    ".......KKAKSWSKK.....KKAAKKWSSKKKK..",
    ".......KSKKWSSK....KKKABKKWWSKKWSKK.",
    ".......KAKSWSKK...KKAABKKWWSKKKWWKK.",
    "......KKKKWSSK...KKAABKKWWSSKKKSWSK.",
    "......KSKKWSKK..KKAABKKWWSSKKKKKWSKK",
    "......KAKWWSK..KKAABKKWWSSKKKKKKWSKK",
    ".....KKKKWSKK.KKAABKKWWSSKK.KKAKWSSK",
    ".....KKKKWSKK.KAABKKWWSSKK..KKAKWSSK",
    ".....KSKWSSK.KAABKKWWSKKK...KKAKWSSK",
    ".....KKKWSKKKKAKKKWWSKKK....KAKKWSKK",
    ".....KKSWSKKKAKKWWWSKK.....KKAKWWSKK",
    "....KKKWSSKKAKKWWSSKK.....KKAKKWSSK.",
    "....KKKWSKKAKKWWSSKK.....KKKKKWSSKK.",
    "....KKSWSKKKKWWSSKK.....KKKKWWSSKK..",
    "....KKWSSKKKWWSSKK....KKKKKWWSSKK...",
    "...KKKWSKKKWWSSKK..KKKKKKWWWSSKK....",
    "...KKWWKKKWSSKKKKKKKKKWWWSSSKKK.....",
    "...KKWKKWWSSKKKKKKKWWWWSSSKKK.......",
    "...KKKKWWSSKKKKWWWWSSSSKKKK.........",
    "..KKKKWWSSKKWWWSSSSSKKKKK...........",
    "..KKKWWSSKKWSSSSKKKKKK..............",
    ".KKKWWSSKKSSKKKKKK..................",
    ".KKWWSKKKKKKKK......................",
    "KKWWSKKKKKK.........................",
    "KSWSKKKK............................",
    "KKSKKK..............................",
    ".KKK................................"
  ] };

  const loops4 = { x: 17, y: -2, rows: [
    "..................KKKKK.............",
    "...............KKKKKKKKKKK..........",
    "..............KKKWWWWWWSKKK.........",
    ".............KKWWSSSSSSWWSKKK.......",
    "............KKWWSSKKKKKSSWWSK.......",
    "...........KKWWSKKKKKKKKKSSKKKK.....",
    "..........KKWWSKKKKKKKKKKKKKWSKK....",
    ".........KKKWSKKK.......KKKWWSKKK...",
    ".........KKWSSKK........KKWWSKKSK...",
    "........KKWWSKK........KKWSSKKWSKK..",
    ".......KKKWSSK........KKWWSKKKSWSKK.",
    ".......KKKWSKK.......KKWSSKKKKKWSKK.",
    ".......KKWWSK.......KKWWSKK..KKSWSK.",
    "......KKKWSKK......KKWWSKK...KKKWSKK",
    "......KKSWSKK.....KKWSSKK....KKKWSKK",
    "......KKWSSK.....KKWSSKK.....KKKWSKK",
    ".....KKKWSKK....KKWSSKK......KKKWSKK",
    ".....KKKWSKK...KKWWSKK.......KKKWSKK",
    ".....KKWSSK...KKWWSKK........KKWWSK.",
    ".....KKWSSK..KKWWSKK........KKWWSKK.",
    ".....KKWSKK.KKWSSKK........KKKWSSKK.",
    "....KKWWSK.KKWSSKK........KKKWSSKK..",
    "....KKWSSKKKWSSKK.......KKKWWSSKK...",
    "....KKWSKKKWWSKK.....KKKKWWWSSKK....",
    "....KSWSKKWWSKK...KKKKKWWWSSKKK.....",
    "...KKWSKKWSSKK.KKKKKWWWWSSKKKK......",
    "...KKWKKWSSKKKKKKWWWWSSSKKKKK.......",
    "...KWKKWSSKKKSWWWSSSSKKKKKK.........",
    "..KKKKWWSKKWWWSSSSKKKKKKK...........",
    "..KKKWWSKKWSSSSKKKKKKKK.............",
    ".KKKWWSKKSSKKKKKKKK.................",
    ".KKWWSKKSKKKKKK.....................",
    "KKWWSKKKKKK.........................",
    "KSWSKKKK............................",
    "KKSKKK..............................",
    ".KKK................................"
  ] };

  const loops5 = { x: 17, y: -2, rows: [
    "................KKKKKKK............",
    "..............KKKKKKKKKKKK.........",
    ".............KKWWWWWWWWSKKK........",
    "............KKWWSSSSSSSWWSKK.......",
    "...........KKWWSSKKKKKKSSWKKKK.....",
    "..........KKWSSKKKBBBBKKKKKKKKK....",
    "..........KWWSKKBBKKKKKKKKWWWSK....",
    ".........KKWSKKBKKKK..KKKWWSSSKKK..",
    ".........KWWSKKKK....KKWWSSKKKKSK..",
    "........KKWSKKKK....KKWWSSKKKKWSKK.",
    "........KWWSKKK....KKWWSSKKBKKSWSKK",
    ".......KKWSKKK....KKWWSSKKBBKKKWSKK",
    ".......KKWSKK....KKWWSSKKBBKKKKSWSK",
    ".......KWSSKK....KWWSSKKABKK.KKSWSK",
    "......KKWSKK....KKWSSKKABKK..KKKWSK",
    "......KKWSKK...KKWSSKKABBK....KKWSK",
    "......KWWSKK..KKWSSKKABBKK....KWWSK",
    "......KWSSK..KKWWSKKABBKK....KKWSSK",
    ".....KKWSKK.KKWWSKKABBKK....KKWWSKK",
    ".....KKWSKKKKWWSKKABBKK....KKWWSSKK",
    ".....KWWSKKKWWSSKKBBKK....KKWWSSKK.",
    ".....KWSSKKWWSSKKBKKK...KKKWWSSKKK.",
    "....KKWSKKKWSSKKBKK...KKKWWSSSKKKK.",
    "....KSWSKKWSSKKBKK.KKKKWWWSSKKKKK..",
    "....KWWKKWSSKKBKKKKKKWWWSSSKKSKK...",
    "...KKWKKWWSKKKKKKKWWWSSSKKKKSKK....",
    "...KKKKWWSKKKKKWWWSSSSKKKKSSKK.....",
    "...KKKWWSSKKWWWWSSSKKKKKSKKKK......",
    "..KKKWWSSKKWWSSSKKKKKSKKKKK........",
    "..KKWWSSKKSSSKKKKKKKKKKK...........",
    ".KKKWSSKKSSKKKKKKKKKK..............",
    ".KKWSSKKKKKKKKKK...................",
    "KKWSSKKKKKKK.......................",
    "KSWSKKKK...........................",
    "KKSKKK.............................",
    ".KKK..............................."
  ] };

  const loops6 = { x: 17, y: -2, rows: [
    "...............KKKKKKKK............",
    ".............KKKKSWSSKKKKK.........",
    "............KKWWWWWWWWWSKKK........",
    "...........KKWWSSSKKSSSWWSKK.......",
    "..........KKWWSSKKKKKKKSKKKKKK.....",
    ".........KKWWSKKKAAAAKKKKWWWSKK....",
    ".........KWWSSKKAABBBKKWWWSWWSK....",
    "........KKWSSKKABBKKKKWWSSKSSSKKK..",
    "........KSWSKKBBKKKKKWWSSKKKKKKSK..",
    ".......KKWSSKBBKKKKKWWSSKKKKKKWWKK.",
    ".......KKWSKKBKK.KKWWSKKKKKAKKSWSK.",
    ".......KWWSKBKK.KKWWSKKKKKABKKKWSKK",
    "......KKWSSKBKKKKWWSSKK.KKABKKKWSKK",
    "......KKWSKKKK.KWWSSKK.KKABBKKKWSSK",
    "......KWWSKBK.KKWSSKK.KKAABKK.KWSSK",
    "......KWSSKKKKKWWSKK.KKAABBK.KKWSKK",
    ".....KKWSKKKKKWWSKK.KKAABBKK.KWWSKK",
    ".....KKWSKKKKWWSKK.KKKABBKK.KKWSSKK",
    ".....KSWSKKKKWSSK.KKAABBKK.KKWSSKKK",
    ".....KWSSKKKWSSKKKKAABBKKKKKWWSKKSK",
    "....KKWSSKKWWSKKKKAABBKKKKWWWSKKSSK",
    "....KKWSKKWWSKKKKAABBKKKKWWSSKKASKK",
    "....KKWSKKWSSKKKAABKKKKWWSSSKKASSK.",
    "....KWWKKWSSKKAABKKKKWWWSSKKKASSKK.",
    "....KWKKWWSKKAAKKKKWWWSSKKKAASSKK..",
    "...KKWKWWSSKKKKKWWWSSSKKKKAASSKK...",
    "...KSKKWSSKKKWWWWSSSKKKKAASSKKK....",
    "...KKKWWSKKWWWSSSKKKKAASSSKKKK.....",
    "..KKKWWSKKWWSSSKKKKSSSSKKKKK.......",
    "..KKWWSKKSSSKKKKSSSKKKKKK..........",
    ".KKWWSSKKSKKKKKKKKKKK..............",
    ".KKWSSKKKKKKKKKKK..................",
    "KKWSSKKKKKKK.......................",
    "KSWSKKKK...........................",
    "KKSKKK.............................",
    ".KKK..............................."
  ] };

  const loops7 = { x: 17, y: -2, rows: [
    "...............KKKKKKKK.............",
    ".............KKKKSWSKKKKK...........",
    "...........KKKWWWWSWWWWSKKK.........",
    "..........KKKWWSSSKSSSSKKKKKK.......",
    "..........KKWSSKKKKKKKKKKSSKKK......",
    ".........KKWSSKKKKKKKKWWWWWWSKK.....",
    "........KKWWSKKKKBAKKWWSSSSSWSKK....",
    "........KKWSKKKKAAKKWWSSKKKSSSKKK...",
    ".......KKWSSKKKABKKWSSKKKKKKKKKSK...",
    ".......KKWSKKAABKKWSSKK...KKKKWSKK..",
    ".......KWWSKKABKKWSSKK....KKKKSWSK..",
    "......KKWSSKABKKWWSKK.....KAAKSWSKK.",
    "......KKWSKKABKWWSKK.....KKABKKWSKK.",
    "......KWWSKABKKWSSKK.....KAABKSWSKK.",
    "......KWSSKBKKWSSKK.....KKABKKWSSKKK",
    ".....KKWSKKBKWWSKK......KAABKKWSKKKK",
    ".....KKWSKKKKWSSK......KKABKKWSSKSKK",
    ".....KSWSKKKWSSKK.....KKABKKWWSKKSKK",
    ".....KWSSKKWWSKK.....KKABKKWWSKKASKK",
    "....KKWSSKKWSSK.....KKAKKKWWSKKKASKK",
    "....KKWSKKWWSKK...KKKKKKWWSSKKKAASK.",
    "....KKWSKWWSKK...KKKKKWWWSSKKKKASSK.",
    "....KWWKKWSSK..KKKKKKWWSSKKKKKAASKK.",
    "....KWKKWWSKKKKKKKKWWSSSKKKKKAASKK..",
    "...KKWKKWSKKKKKKSWWSSSKKKKKAAASSK...",
    "...KKKKWSSKKKKSWWSSSKKKKKAAASSKKK...",
    "...KKKWWSKKKWWWSSSKKKKSAAASSSKK.....",
    "...KKKWSSKWWWSSSKKKAAAASSSSKKK......",
    "..KKKWSSKKWSSKKKKAASSSSSKKKK........",
    "..KKWWSKKSSKKKKSSSSKKKKKKK..........",
    ".KKWWSKKSKKKKSKKKKKKKK..............",
    ".KKWSSKKKKKKKKKKK...................",
    "KKWSSKKKKKKK........................",
    "KSWSKKKK............................",
    "KKSKKK..............................",
    ".KKK................................"
  ] };

  const grip = { x: -2, y: 22, rows: [
    "...................KKK.........",
    "..................KKKKK........",
    ".................KKKDKKK.......",
    "................KKKDDDKKK......",
    "..............KKKKDDDDDKKK.....",
    ".............KKKKDWWDDDDKKK....",
    "............KKKaDDWWWDDDDKKK...",
    "...........KKKKKcDDWWWDDDDKKK..",
    "..........KKKaKKKdDDWWWDDDDKKK.",
    ".........KKKaadKKKcDDWWADDDDKKK",
    "........KKKaaWddKKKcDDAAADDDDKK",
    ".......KKKaaWddddKKKcDDAAADDKKK",
    ".......KKaaWddddccKKKbDDAAAKKK.",
    "......KKKaWddddccccKKKbDDAAKK..",
    ".....KKKbWddddccccbbKKKaDKKKK..",
    "....KKKbWddddccccbbbbKKKaKKK...",
    "...KKKbWddddccccbbbbaaKKKKK....",
    "..KKKbdddddccccbbbbaaaaKKKK....",
    ".KKKbdddddcccccbbbaaaaKKKKK....",
    "KKKbdddddcccccbbbaaaaKKKKK.....",
    "KKbdddddcccccbbbbaaaKKK........",
    "KKbddddcKcccbbbbaaaKKK.........",
    "KKbdddcKKKcbbbbaaaKKK..........",
    "KKbcccKKKKKbbbaaaKKK...........",
    "KKbbcccKKKbbbaaaKKK............",
    "KKabbbccKbbbaaaKKK.............",
    "KKKabbbbbbbaaaKKK..............",
    ".KKKabbbbbaaaKKK...............",
    "..KKKaaaaaaaKKK................",
    "...KKKaaaaaKKK.................",
    "....KKKKKKKKK..................",
    ".....KKKKKKK..................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const twist = Math.round(8 * (1 - Math.cos(t * Math.PI / 24)));
    paint([loops0, loops1, loops2, loops3, loops4, loops5, loops6, loops7][twist % 8]);
    paint(grip);
    return canvas;
  };
})();
return whisk_16bit;
},
function(){
const turner_16bit = (() => {
  // フライ返し　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffffb", M: "#9b1136",
    E: "#cd1737", R: "#fa3745", P: "#ff7371"
  };

  const blade0 = { x: 24, y: -5, rows: [
    ".........KKKKKKKK...............",
    "........KKKKKKKKKK..............",
    ".......KKKWWWWWWKKK.............",
    ".......KKWWWAACCCKKK............",
    "......KKKWWAAAACCCKKK...........",
    ".....KKKWWAAAAAACCCKKK..........",
    "....KKKWWAAAAAAAACCCKKK.........",
    "....KKWWWAAADDDASACCCKKK........",
    "...KKKWWAAADD.DDSSACCCKKK.......",
    "..KKKWWAAADD...DSSSACCCKKK......",
    ".KKKWWAAADD...DDSSSSACCCKKK.....",
    ".KKWWWAADD...DDSSSSSSACCCKKK....",
    ".KKWWAADD...DDSSDDDDSSACCCKKK...",
    ".KKWAADD...DDSSDD..DSSSACCCKKK..",
    ".KKWADD...DDSSDD...DSSSSACCCKKK.",
    ".KKWAD...DDSSDD...DDSSSSSACCCKKK",
    ".KKWADD.DDSSDD...DDSSDDDSSACCBKK",
    ".KKWAADDDSSDD...DDSSDD.DDSSACBKK",
    ".KKWASSSSSDD...DDSSDD...DSSSABKK",
    "KKKWSSSSSDD...DDSSDD...DDSSSSBKK",
    "KKWWSSSSSSD..DDSSDD...DDSSSSBBKK",
    "KKWWSSSSSSDDDDSSDD...DDSSSSBBBKK",
    "KKWWSSSSSSSSDSSDD...DDSSSSBBBKKK",
    "KKWWSSSSSSSSSSDD...DDSSSBBBKKKK.",
    "KKWSSSSSSSSSSSD...DDSSSBBBKKKK..",
    "KKWSSSSSSSSSSSDD.DDSSSBBBKKK....",
    "KKKSSSSSSSSSSSSDDDSSBBBKKKK.....",
    ".KKKSSSSSSSSSSSSSSSBBBKKKK......",
    "..KKKSSSBBBBBBBBBBBBBKKK........",
    "...KKKBBBBBBKKKKKKKKKKK.........",
    "....KKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKK..................."
  ] };

  const blade1 = { x: 25, y: -3, rows: [
    "............KKKKKK...........",
    "..........KKKKKKKKK..........",
    ".........KKKKWWWWKKK.........",
    "........KKKWWAACCCKKK........",
    "........KKWWAAAACCCKKK.......",
    ".......KKKWAAAAAACCCKKK......",
    "......KKKWAAAAAASACCCKKK.....",
    ".....KKKWWAADDDDSSACCCKKK....",
    "....KKKWWAAD...DSSSACCCKKK...",
    "...KKKWWAAD...DSSSSSACCCKKK..",
    "...KKWWAAD...DDSDDDSSACCCKKK.",
    "..KKKWAAD...DDSD..DSSSACCCKKK",
    "..KKWWAD...DDSD...DSSSSACCBKK",
    "..KKWAD...DDSD...DSSDDSSACBKK",
    "..KKWDD..DDSD...DSDD.DSSSABKK",
    ".KKKWDD.DDSD...DSDD..DSSSSBKK",
    ".KKWAADDSSD...DSDD...DSSSBKKK",
    ".KKWASSSSD...DSDD...DSSSBBKK.",
    ".KKWSSSSSD..DSDD...DSSSBBKKK.",
    "KKKWSSSSSDDDSDD...DSSBBKKKK..",
    "KKWWSSSSSSSSSD...DSSBBKKKK...",
    "KKWSSSSSSSSSD...DSSBBKKK.....",
    "KKWSSSSSSSSSDDDDSSBBKKK......",
    "KKWSSSSSSSSSSDDSBBBKKK.......",
    "KKWSSSSSSSSSSBBBBKKKK........",
    "KKKSSSSSBBBBBKKKKKKK.........",
    ".KKKBBBBBKKKKKKKKK...........",
    "..KKKKKKKKKKKK...............",
    "...KKKKKKK..................."
  ] };

  const blade2 = { x: 25, y: -1, rows: [
    "...............KKKKK.......",
    ".............KKKKKKKK......",
    "............KKKKWWCKKK.....",
    "...........KKKWAACCCKKK....",
    "..........KKKWAAAACCCKKK...",
    ".........KKKWAAAASACCCKKK..",
    "........KKKWAAAASSSACCCKKK.",
    "........KKWWAAASSSSSACCCKKK",
    ".......KKKWAAASSSSSSSACCCKK",
    "......KKKWAAASSSSSSSSSACBKK",
    ".....KKKWAAASSSSSSSSSSSABKK",
    "....KKKWAAASSSSSSSSSSSSSKKK",
    "....KKWAAASSSSSSSSSSSSSBKK.",
    "...KKKWAASSSSSSSSSSSSSBKKK.",
    "...KKWAASSSSSSSSSSSSSBKKK..",
    "...KKWASSSSSSSSSSSSBBKKK...",
    "..KKKWSSSSSSSSSSSSBBKKK....",
    "..KKWSSSSSSSSSSSSBKKKK.....",
    ".KKKWSSSSSSSSSSSBKKKK......",
    ".KKWSSSSSSSSSSSBKKK........",
    ".KKWSSSSSSSSSBBKKK.........",
    "KKKSSSSSSSBBBKKKK..........",
    "KKWSSSSSBBKKKKKK...........",
    "KKKSSSBBKKKKKK.............",
    ".KKKBKKKKKK................",
    "..KKKKKKK..................",
    "...KKK....................."
  ] };

  const blade3 = { x: 26, y: 1, rows: [
    "................KKKKK...",
    "...............KKKKKKK..",
    "..............KKKWCCKKK.",
    ".............KKKAACCCKKK",
    "............KKKAASACCCKK",
    "...........KKKAASSSACCKK",
    "..........KKKAASSSSSABKK",
    ".........KKKWASSSSSSSKKK",
    "........KKKWASSSSSSSKKK.",
    ".......KKKWASSSSSSSKKK..",
    "......KKKWASSSSSSSKKK...",
    ".....KKKWASSSSSSBKKK....",
    ".....KKWASSSSSSBKKK.....",
    "....KKKASSSSSSBKKK......",
    "...KKKWSSSSSSBKKK.......",
    "...KKWSSSSSSBKKK........",
    "..KKKSSSSSSBKKK.........",
    ".KKKWSSSSBKKKK..........",
    ".KKWSSSSBKKKK...........",
    "KKKSSSBKKKK.............",
    "KKWSSBKKKK..............",
    "KKSBKKKK................",
    "KKKKKKK.................",
    ".KKKK..................."
  ] };

  const blade4 = { x: 26, y: 2, rows: [
    "..................KKKK.",
    ".................KKKKKK",
    "................KKKBBKK",
    "...............KKKBBBKK",
    "..............KKKBBBKKK",
    ".............KKKBBBKKK.",
    "............KKKBBBKKK..",
    "...........KKKBBBKKK...",
    "..........KKKBBBKKK....",
    ".........KKKBBBKKK.....",
    "........KKKBBBKKK......",
    ".......KKKBBBKKK.......",
    "......KKKBBBKKK........",
    ".....KKKBBBKKK.........",
    "....KKKBBBKKK..........",
    "...KKKBBBKKK...........",
    "..KKKBBBKKK............",
    ".KKKBBBKKK.............",
    "KKKBBBKKK..............",
    "KKBBBKKK...............",
    "KKBBKKK................",
    "KKKKKK.................",
    ".KKKK.................."
  ] };

  const blade5 = { x: 26, y: 1, rows: [
    "................KKKKK...",
    "...............KKKKKKK..",
    "..............KKKWCCKKK.",
    ".............KKKCCCCCKKK",
    "............KKKCCACCCCKK",
    "...........KKKCCAAACCCKK",
    "..........KKKCCAAAAACBKK",
    ".........KKKWCAAAAAAAKKK",
    "........KKKWCAAAAAAAKKK.",
    ".......KKKWCAAAAAAAKKK..",
    "......KKKWCAAAAAAAKKK...",
    ".....KKKWCAAAAAABKKK....",
    ".....KKWCAAAAAABKKK.....",
    "....KKKCAAAAAABKKK......",
    "...KKKWAAAAAABKKK.......",
    "...KKWAAAAAABKKK........",
    "..KKKAAAAAABKKK.........",
    ".KKKWAAAABKKKK..........",
    ".KKWSAAABKKKK...........",
    "KKKSSSBKKKK.............",
    "KKWSSBKKKK..............",
    "KKSBKKKK................",
    "KKKKKKK.................",
    ".KKKK..................."
  ] };

  const blade6 = { x: 25, y: -1, rows: [
    "...............KKKKK.......",
    ".............KKKKKKKK......",
    "............KKKKWWCKKK.....",
    "...........KKKWCCCCCKKK....",
    "..........KKKWCCCCCCCKKK...",
    ".........KKKWCCCCACCCCKKK..",
    "........KKKWCCCCAAACCCCKKK.",
    "........KKWWCCCAAAAACCCCKKK",
    ".......KKKWCCCAAAAAAACCCCKK",
    "......KKKWCCCAAAAAAAAACCBKK",
    ".....KKKWCCCAAAAAAAAAAACBKK",
    "....KKKWCCCAAAAAAAAAAAAAKKK",
    "....KKWCCCAAAAAAAAAAAAABKK.",
    "...KKKWCCAAAAAAAAAAAAABKKK.",
    "...KKWCCAAAAAAAAAAAAABKKK..",
    "...KKWCAAAAAAAAAAAABBKKK...",
    "..KKKWAAAAAAAAAAAABBKKK....",
    "..KKWAAAAAAAAAAAABKKKK.....",
    ".KKKWAAAAAAAAAAABKKKK......",
    ".KKWSAAAAAAAAAABKKK........",
    ".KKWSSAAAAAAABBKKK.........",
    "KKKSSSSAAABBBKKKK..........",
    "KKWSSSSSBBKKKKKK...........",
    "KKKSSSBBKKKKKK.............",
    ".KKKBKKKKKK................",
    "..KKKKKKK..................",
    "...KKK....................."
  ] };

  const blade7 = { x: 25, y: -3, rows: [
    "............KKKKKK...........",
    "..........KKKKKKKKK..........",
    ".........KKKKWWWWKKK.........",
    "........KKKWWCCCCCKKK........",
    "........KKWWCCCCCCCKKK.......",
    ".......KKKWCCCCCCCCCKKK......",
    "......KKKWCCCCCCACCCCKKK.....",
    ".....KKKWWCCDDDDAACCCCKKK....",
    "....KKKWWCCD...DAAACCCCKKK...",
    "...KKKWWCCD...DAAAAACCCCKKK..",
    "...KKWWCCD...DDADDDAACCCCKKK.",
    "..KKKWCCD...DDAD..DAAACCCCKKK",
    "..KKWWCD...DDAD...DAAAACCCBKK",
    "..KKWCD...DDAD...DAADDAACCBKK",
    "..KKWDD..DDAD...DADD.DAAACBKK",
    ".KKKWDD.DDAD...DADD..DAAAABKK",
    ".KKWCCDDAAD...DADD...DAAABKKK",
    ".KKWCAAAAD...DADD...DAAABBKK.",
    ".KKWAAAAAD..DADD...DAAABBKKK.",
    "KKKWAAAAADDDADD...DAABBKKKK..",
    "KKWWAAAAAAAAAD...DAABBKKKK...",
    "KKWSSAAAAAAAD...DAABBKKK.....",
    "KKWSSSAAAAAADDDDAABBKKK......",
    "KKWSSSSAAAAAADDABBBKKK.......",
    "KKWSSSSSAAAAABBBBKKKK........",
    "KKKSSSSSBBBBBKKKKKKK.........",
    ".KKKBBBBBKKKKKKKKK...........",
    "..KKKKKKKKKKKK...............",
    "...KKKKKKK..................."
  ] };

  const blade8 = { x: 24, y: -5, rows: [
    ".........KKKKKKKK...............",
    "........KKKKKKKKKK..............",
    ".......KKKWWWWWWKKK.............",
    ".......KKWWWCCCCCKKK............",
    "......KKKWWCCCCCCCKKK...........",
    ".....KKKWWCCCCCCCCCKKK..........",
    "....KKKWWCCCCCCCCCCCKKK.........",
    "....KKWWWCCCDDDCACCCCKKK........",
    "...KKKWWCCCDD.DDAACCCCKKK.......",
    "..KKKWWCCCDD...DAAACCCCKKK......",
    ".KKKWWCCCDD...DDAAAACCCCKKK.....",
    ".KKWWWCCDD...DDAAAAAACCCCKKK....",
    ".KKWWCCDD...DDAADDDDAACCCCKKK...",
    ".KKWCCDD...DDAADD..DAAACCCCKKK..",
    ".KKWCDD...DDAADD...DAAAACCCCKKK.",
    ".KKWCD...DDAADD...DDAAAAACCCCKKK",
    ".KKWCDD.DDAADD...DDAADDDAACCCBKK",
    ".KKWCCDDDAADD...DDAADD.DDAACCBKK",
    ".KKWCAAAAADD...DDAADD...DAAACBKK",
    "KKKWAAAAADD...DDAADD...DDAAAABKK",
    "KKWWAAAAAAD..DDAADD...DDAAAABBKK",
    "KKWWAAAAAADDDDAADD...DDAAAABBBKK",
    "KKWWSAAAAAAADAADD...DDAAAABBBKKK",
    "KKWWSSAAAAAAAADD...DDAAABBBKKKK.",
    "KKWSSSSAAAAAAAD...DDAAABBBKKKK..",
    "KKWSSSSSAAAAAADD.DDAAABBBKKK....",
    "KKKSSSSSSAAAAAADDDAABBBKKKK.....",
    ".KKKSSSSSSAAAAAAAAABBBKKKK......",
    "..KKKSSSBBBBBBBBBBBBBKKK........",
    "...KKKBBBBBBKKKKKKKKKKK.........",
    "....KKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKK..................."
  ] };

  const stem = { x: -2, y: 17, rows: [
    "...........................KKKKKKK.",
    "..........................KKKKKKKKK",
    ".........................KKKSSSSSKK",
    "........................KKKSSSSSSKK",
    ".......................KKKSWWSSSSKK",
    "......................KKKSWWWSSSSKK",
    ".....................KKKSWWWSSSSSKK",
    "....................KKKSWWWSSSSSBKK",
    "...............KKKKKKKSWWWSSSSSBBKK",
    "..............KKKKKKKSWWWSSSSSBBKKK",
    ".............KKKEAKKSWWWSSSSSBBKKK.",
    "............KKKKKEASWWWSSSSSBBKKK..",
    "...........KKKEKKKPAWWSSSSSBBKKK...",
    "...........KKERPKKKEASSSSSBBKKK....",
    "..........KKKRPPPKKKEASSSBBKKK.....",
    ".........KKKEPPPPPKKKEASBBKKK......",
    "........KKKEPWPPPRRKKKEABKKK.......",
    ".......KKKEPWPPPRRRRKKKEAKK........",
    "......KKKEPWPPPRRRRREKKKMKKK.......",
    ".....KKKERWPPPRRRRREEEKKKMKK.......",
    "....KKKERWPPPRRRRREEEMMKKKKK.......",
    "....KKERWPPPPRRRREEEMMMMKKK........",
    "...KKKRPPPPPRRRREEEMMMMKKK.........",
    "..KKKEPPPPPRRRREEEMMMMKKK..........",
    ".KKKEPPPPPRRRREEEMMMMKKK...........",
    "KKKEPPPPPRRRREEEEMMMKKK............",
    "KKERPPPPKRRREEEEMMMKKK.............",
    "KKERPPPKKKREEEEMMMKKK..............",
    "KKEERRKKKKKEEEMMMKKK...............",
    "KKEERRRKKKEEEMMMKKK................",
    "KKEERRRRKEEEMMMKKK.................",
    "KKKEEEEEEEEMMMKKK..................",
    ".KKKMEEEEEMMMKKK...................",
    "..KKMMMMMMMMKKK....................",
    "..KKKMMMMMMKKK.....................",
    "...KKKKKKKKKK......................",
    "....KKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const flip = pulse(t, 7, 20, 28, 44);
    const plane = 4 + Math.round(4 * Math.cos(flip * Math.PI));
    paint([blade0, blade1, blade2, blade3, blade4, blade5, blade6, blade7, blade8][plane]);
    paint(stem);
    return canvas;
  };
})();
return turner_16bit;
},
function(){
const colander_16bit = (() => {
  // ざる　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const bowl = { x: -3, y: -2, rows: [
    ".......................KKKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK.................",
    ".........KKKKKKKKKKKKKKKWWWWWWWWWKKKKKKKKKKKKKK..........",
    "........KKKKKKKKKKWWWWWWWWWWWWWWWWWWWWWKKKKKKKKK.........",
    "........KKAAAACWWWWWWWWWBBBBBBBBBWWWWWWWWWASSBKKK........",
    "........KKAACWWWWWBBBBBBBBBBBBBBBBBBBBBWWWWWCSBKK........",
    ".......KKKACWWWBBBBBBBBBSSSSSSSSSBBBBBBBBBWWWCBKKK.......",
    "......KKKACWWBBBBBSSSSSSSSSSSSSSSSSSSSSBBBBBWWCBKKK......",
    "...KKKKKKCWWBBBSSSSSSSSSAAAAAAAAASSSSSSSSSBBBWWCKKKKKK...",
    "..KKKKKACWWBBSSBSSSABAAAABAAAABAAAABAASSBSSSBBWWCCKKKKK..",
    ".KKKAAAACWWBBSBBBAABBBAABBBCCBBBCABBBAABBBSSBBWWCCCCCKKK.",
    "KKKAAAABCWWBSSSBAAAABACCCBCCCCBCCCCBCAAABSSSSBWWCBCCCCKKK",
    "KKAAABBKSCWWBSSAAAAAACCCCCCCCCCCCCCCCCAAAASSBWWCSKBBCCCKK",
    "KKAABBKKBSCWWSSSAAAACCCCCCCCCCCCCCCCCCCAASSSWWCSBKKBBCCKK",
    "KKAAAKKKASSCWWWSSAAAACCCCCCCCCCCCCCCCCAASSWWWCSSBKKKCCCKK",
    "KKBAAAAKABSSCWWWWWSAAACCCCCCCCCCCCCCCASWWWWWCSSBBKCCCCBKK",
    "KKKBAAAAACBSSSSWWWWWWWWWAACCCCCCCWWWWWWWWWSSSSBSBCCCCBKKK",
    ".KKBBBBABCCBDDSSSSWWWWWWWWWWWWWWWWWWWWWSSSDDBBSSBCBBBBKK.",
    ".KKKKBBBBACCDKBSSSSSSSSSWWWWWWWWWSSSSSSSSSDKBSSBBBBBKKKK.",
    "..KKKKKBBAWWWWBBBDDSSSSSSSSSSSSSSSSSSDDBBBWWSSSBBBKKKKK..",
    "....KKKKKBWWWCCCBDKBBBBBSSSSSSSSSBBBBDKBBAASSSSBKKKKK....",
    "......KKKBCWWWCCCWWBBBDDBBBDDBBBDDBBBWWAAAASSSSBKKK......",
    ".......KKKACWWDDCCCCCCDKBBBDKBBBDKCCAAAAAAASSSBKKK.......",
    "........KKBCCWDKCCCCCCWWCCCWWCCCWWCCAAADDASSSSBKK........",
    "........KKKBCWWWCCCDDCCCCCCCCCCCCCDDAAADKSSSSBKKK........",
    ".........KKBACWWWCCDKCCCDDCCCDDCCCDKAAAWWSSSSBKK.........",
    ".........KKKBACWWWCWWCCCDKCCCDKCCAWWAAAASSSSBKKK.........",
    "..........KKKBACWDDCCCCCWWCCCWWCAAAAADDSSSSBKKK..........",
    "...........KKBBACDKCCCCCCCCCCCCAAAAAADKSSSBBKK...........",
    "...........KKKBBAWWCCCDDCCCDDAAADDAAAWWSSBBKKK...........",
    "............KKKBBSAAACDKCCADKAAADKASSSSSBBKKK............",
    ".............KKKBBSSAAWWAAAWWAAAWWSSSSSBBKKK.............",
    "..............KKKBBBSSSSAAAAASSSSSSSSBBBKKK..............",
    "...............KKBBBBBSSSSSSSSSSSSSBBBBBKK...............",
    "...............KKBBBSSBBBBSSSSSBBBBSSSBBKK...............",
    "...............KKKBBSSSSSSBBBBBSSSSSSSBKKK...............",
    "................KKKBBBBBBBBBBBBBBBBBBBKKK................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKKKKKKKKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 19, 1, 1);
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
    const shake = pulse(t, 3, 8, 27, 35);
    const dx = Math.round(2 * Math.sin(t * Math.PI / 5) * shake);
    paint(bowl, dx);
    if (t > 8 && t < 26) {
      const x = (t - 9) * 2 + 8;
      const y = 16 - Math.round((x - 25) ** 2 / 42);
      span(x + dx - 1, y, 4, "W");
      span(x + dx, y + 1, 2, "W");
    }
    return canvas;
  };
})();
return colander_16bit;
},
function(){
const cuttingboard_16bit = (() => {
  // まな板　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#dd8843", I: "#ffb960", F: "#ffda8e"
  };

  const board = { x: -2, y: -2, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKKK.......",
    "......KKKIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIKKKK......",
    ".....KKKITFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIITTTIIKKK.....",
    ".....KKITTFFFFKKKFFFFFFFFFFFFFFFFFFFIIIIIIIITTTTIKK.....",
    "....KKKIIIIJKKKKKKKJIIIIIIIIIIIITTTTTTTTTTTTTTTTIKKK....",
    "....KKITFFJKKKK.KKKKJIIIIIIIIIIIIIIIIIIIIIIIIITTIIKK....",
    "....KKITFFKKK.....KKKIIIIIIIIIIIIIIIIIIIIIIIIITTTIKK....",
    "....KKITFJKK.......KKTTTTTTTTTTTTTTTTIIIIIIIIIITTIKK....",
    "...KKKIFFJKKK.....KKKJIIIIIIIIIIIIIIIIIIIIIIIIITTIKKK...",
    "...KKITFFJJKKKK.KKKKJJIIIIIIIIIIIIIIIIIIIIIIIIITTIIKK...",
    "...KKITFFIJJKKKKKKKJJIIIIIIIIIIIIIIIIIIIIIIIIIITTTIKK...",
    "...KKITFFIJJJJKKKJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIITTIKK...",
    "..KKKITFFIIJJJJJJJJJIIIIIIITTTTTTTTTTTTTTTTTTIIITTIKKK..",
    "..KKITFFFIIIIIJJJIIIIIIITTTIIIIIIIIIIIIIIIIIIIIITTIIKK..",
    "..KKITFFITTTTTTTTTTTTTTTIIIIIIIIIITTTTTTTTIIIIIIITTIKK..",
    "..KKITFFIIIIIIIIIIIIIIIIIIIIIITTTTIIIIIIIIIIIIIIITTIKK..",
    ".KKKITFFIIFFFFFFFFFFFFFFFFFFTTIIIIIIIIIIIIIIIIIIITTIKKK.",
    ".KKITTFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITIIKK.",
    ".KKITFFFIITTTTTTTTIIIIIIIIIIIIIIIIIIIIITTTTTTTTIIITTIKK.",
    ".KKITFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIKK.",
    "KKKITFFIIIIIITTTTTTTTIIIFFFFFFFFFFFFIIIIIIIIIIIIIITTIKKK",
    "KKITTFFIIIIIIIIIIIIIITTTTIIIIIIIIIIIIIIIIIIIIIIIIIITIIKK",
    "KKITTIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTIIIIIIITTIKK",
    "KKITTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTIKK",
    "KKITTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTIKK",
    "KKIITTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTIIKK",
    "KKJIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIJKK",
    "KKJJIIFFFFFFFFFFFFFFFFFFFTTTTTTTTTTTTTTTTTTTTTTTTTIIJJKK",
    "KKJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK",
    "KKHJJJOOOOOOOOOOOOOOJJOOOOOOOOTTTTTTTTTTTTTTTOOOOJJJJJKK",
    "KKHHJJOOOOOOOJJJJOOOJJOOOOOOOOOOOOOOOOOOOJJJJJOOOJJJJHKK",
    "KKKHHJOOOOOOOJJJJOOOJJOOOOOOOOOOOOOOOOOOOJJJJJOOOJJHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const lift = pulse(t, 5, 16, 20, 31) + .25 * pulse(t, 32, 35, 36, 41);
    stretch(board, 26, 33, 1, 1 + .1 * lift);
    return canvas;
  };
})();
return cuttingboard_16bit;
},
function(){
const grater_16bit = (() => {
  // おろし金　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };

  const grater = { x: -2, y: -1, rows: [
    "...............................KKKKKKK..................",
    "..............................KKKKKKKKK.................",
    ".............................KKKACWWCKKK................",
    "............................KKKACWWWCCKKK...............",
    "...........................KKKACWWWCWCCKKK..............",
    "..........................KKKACWWWCCCWCCKKK.............",
    ".........................KKKACWWWCBBCCWCCKKK............",
    "........................KKKACWWWCBABCCCWCCKKK...........",
    ".......................KKKACWWWCBAAACCCCWCCKKK..........",
    "......................KKKACWWWCBAAAAACCCCWCCKKK.........",
    ".....................KKKACWWWCBAAAAAAACCCCWCCKKK........",
    "....................KKKACWWWCBABBBAAAAACCCCWCCKKK.......",
    "...................KKKACWWWCBAWWDDAAAAAACCCCWCCKKK......",
    "..................KKKACWWWCBAAWWDDAAAAAAACCCCWCCKKK.....",
    ".................KKKACWWWCBAAAWWCCAAAAAAAACCCCWCCKKK....",
    "................KKKACWWWCBABBBAACCABBBAAAAACCCCWCCKKK...",
    "...............KKKACWWWCBAWWDDAAAAWWDDAAAAAACCCCWCCKKK..",
    "..............KKKACWWWCBAAWWDDAAAAWWDDAAAAAAACCCCWCCKKK.",
    ".............KKKACWWWCBAAAWWCCAAAAWWCCAAAAAAAACCCCWCCKKK",
    "............KKKACWWWCBABBBAACCABBBAACCABBBAAAAACCCCWCBKK",
    "...........KKKACWWWCBAWWDDAAAAWWDDAAAAWWDDAAAAAACCCCABKK",
    "..........KKKACWWWCBAAWWDDAAAAWWDDAAAAWWDDAAAAAAACCCABKK",
    ".........KKKACWWWCBAAAWWCCAAAAWWCCAAAAWWCCAAAAAACCCAABKK",
    "........KKKACWWWCBABBBAACCABBBAACCABBBAACCABBBACCCAABBKK",
    ".......KKKACWWWCBAWWDDAAAAWWDDAAAAWWDDAAAAWWDDCCCAABBKKK",
    "......KKKACWWWCBAAWWDDAAAAWWDDAAAAWWDDAAAAWWDDCCAABBKKK.",
    ".....KKKACWWWCBAAAWWCCAAAAWWCCAAAAWWCCAAAAWWCCCAABBKKK..",
    "....KKKACWWWCBABBBAACCABBBAACCABBBAACCABBBACCCAABBKKK...",
    "....KKACWWWCBAWWDDAAAAWWDDAAAAWWDDAAAAWWDDCCCAABBKKK....",
    "....KKAWWWCBAAWWDDAAAAWWDDAAAAWWDDAAAAWWDDCCAABBKKK.....",
    "....KKAWWCCBBAWWCCAAAAWWCCAAAAWWCCAAAAWWCCCAABBKKK......",
    "....KKACCCCCCCAACCABBBAACCABBBAACCABBBACCCAABBKKK.......",
    "....KKBACCCCCCCAAAWWDDAAAAWWDDAAAAWWDDCCCAABBKKK........",
    "....KKBBACCCCCCCAAWWDDAAAAWWDDAAAAWWDDCCAABBKKK.........",
    "....KKKBBACCCCCCCAWWCCAAAAWWCCAAAAWWCCCAABBKKK..........",
    "...KKKKABBACCCCCCCAACCABBBAACCABBBACCCAABBKKK...........",
    "..KKKKBWWBBACCCCCCCAAAWWDDAAAAWWDDCCCAABBKKK............",
    ".KKKKBWWWABBACCCCCCCAAWWDDAAAAWWDDCCAABBKKK.............",
    "KKKKBWWWAKKBBACCCCCCCAWWCCAAAAWWCCCAABBKKK..............",
    "KKKBWWWAKKKKBBACCCCCCCAACCABBBACCCAABBKKK...............",
    "KKBWWWAKKKKKKBBACCCCCCCAAAWWDDCCCAABBKKK................",
    "KKBWWAKKKKKKKKBBACCCCCCCAAWWDDCCAABBKKK.................",
    "KKKBAAAKKKKKKKKBBACCCCCCCAWWCCCAABBKKK..................",
    "KKKBAAAAKKKKKKKKBBACCCCCCCACCCAABBKKK...................",
    "KKKBBAAAAKKKKKKKKBBACCCCCCCCCAABBKKK....................",
    "KKKKBBAAAAKKKKKKKABBACCCCCCCAABBKKK.....................",
    ".KKKKBBBAAAKKKKKAAABBACCCCCAABBKKK......................",
    "..KKKKBBBAAAKKKAABBBBBACCCAABBKKK.......................",
    "...KKKKBBBAAAKAABBKKKBBBBBBBBKKK........................",
    "....KKKKBBBBAAABBKKKKKBBBBBBKKK.........................",
    ".....KKKKBBBBABBKKKKKKKKKKKKKK..........................",
    "......KKKKBBBBBKKKKK.KKKKKKKK...........................",
    ".......KKKKKKKKKKKK.....................................",
    "........KKKKKKKKKK......................................",
    ".........KKKKKKKK......................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const phase = t * Math.PI / 24;
    const sway = Math.round(Math.sin(phase) * 2);
    bend(grater, (j, y) => sway * Math.max(0, (43 - y) / 43));
    for (let u = 0; u < 5; u++) {
      if (Math.abs(t - 7 - u * 4) > 3) continue;
      for (let v = 0; v < 4; v++) {
        const y = 28 - u * 4 + v * 4;
        const x = 14 + u * 4 + v * 4 + Math.round(sway * (43 - y) / 43);
        stroke(x - 1, y - 2, x + 2, y + 1, 2, "W");
      }
    }
    return canvas;
  };
})();
return grater_16bit;
},
function(){
const blender_16bit = (() => {
  // ミキサー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", L: "#adec55",
    x: "#91ddff84"
  };

  const motor = { x: 6, y: 27, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "..KKKMPDDDDDDDDDDDDDDDDDDDDDDDRMKKK..",
    ".KKKMKKKKKKKKKKKKKKKKKKKKKKKKKKKMKKK.",
    "KKKMEERRRRRRRRRRRRKKKRRRRRRRREEEMMKKK",
    "KKKEERRWWPRRRRRRKKAAAKKRRRRRRREEEMKKK",
    "KKKERRRWWPRRRRRKKCCCAAKKRRRRRRREEMKKK",
    "KKKERRRWWPRRRRRKCWWCCAAKRRRRRRREEMKKK",
    "KKKERRRPPPRRRRKBACCCAAABKRRRRRREEMKKK",
    "KKKEERRPPPRRRRKBAAAAAAABKRKKKKEEEMKKK",
    "KKKEEERPPPRRRRKBBAAAAABBKRKKKKEEEMKKK",
    "KKKEEEEPPPRRRRRKBBAAABBKRRRREEEEEMKKK",
    "KKKEEEEEEEEEEEEKKBBBBBKKEEEEEEEEEMKKK",
    "KKKMEEEEEEEEEEEEKKBBBKKEEEEEEEEEMMKKK",
    "KKKKMEEEEEEEEEEEEEKKKEEEEEEEEEEMMKKKK",
    ".KKKKMEEEEEEEEEEEEEEEEEEEEEEEEMMKKKK.",
    "..KKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const jar = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKKK..................",
    "...................KKKKKKKKKKKKKK.................",
    "..........KKKKKKKKKKKDDDDDDDDDDKKKKKKKKKKK........",
    ".........KKKKKKKKKKKDAAAAAAAAAADKKKKKKKKKKK.......",
    "........KKKDDDDDDDDKDBBBBBBBBBDDKDDDDDDDDKKK......",
    ".......KKKDSSSSSSSSSKDDDDDDDDDDKSSSSSSSSSDKKK.....",
    ".......KKKBBBBBBBBBBBKKKKKKKKKKBBBBBBBBBBDKKKKKKK.",
    ".......KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKKKKKK",
    ".....KKKKBKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKAAAAABKK",
    "....KKKKKBAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAABKKK",
    "...KKKBBBBAAxCCCCCCCCCxxxxxxxxxxxxxxxxxxAAAAABKKK.",
    "..KKKBCCCCBAxCCCCCCCCCxxxxxxxxxxxxxxxxxxAAAABKKK..",
    ".KKKBCCCCCBAAxCWWCCCCCxxxxxxxxxxxxxxCxxxAABBKKK...",
    "KKKBCCCCCCBAAxCWWCCCCCxxxxxxxxxxxxxxCxxAABBKKK....",
    "KKBCCCKKKKBAAxCWWCCCCCxxxxxxxxxxxxxxCxxAABBKK.....",
    "KKBCCCKKKKBBAxCWWWCCCCCxxxxxBBBBBBBxCxxAABBKK.....",
    "KKBCCCKKKKBBAAxCWWCCCCCxxxxxxxxxxxxCxxxAABKKK.....",
    "KKBCCCKKKKBBAAxCWWCCCCCxxxxxxxxxxxxCxxxABBKK......",
    "KKBCCCKKKKBBAAxCWWCCCCCxxxxxxxxxxxxCxxxABBKK......",
    "KKBCCCKKKKKBBAxCWWCCCCCxxxxxxxxBBBBCxxAABBKK......",
    "KKBCCCKK.KKBBAAxWWCCCCCxxxxxxxxxxxxCxxAABBKK......",
    "KKBCCCKK.KKBBAAxWWWCCCCxxxxxxxxxxxxCxxAABBKK......",
    "KKBCCCKKKKKBBAAxCWWCCCCxxxxxxxxxxxxCxxAABKKK......",
    "KKBCCCCKKKKBBBAACWWCCCCxxxxxBBBBBBxCxxAABKK.......",
    "KKBBCCCKKKKBBBAAxWWCCCCxxxxxxxxxxxCxxAABBKK.......",
    "KKKBBCCCCCCBBBAAxCCCCCCCxxxxxxxxxxCxxAABBKK.......",
    ".KKKBBBCCCCBBBAAxCWWCCCCxxxxxxxxxxCxxAABBKK.......",
    "..KKKBBBCCCCCBBAACWWCCCCxxxxxxxxxxCxxAABKKK.......",
    "...KKKKBBBBBBBBAAxWWCCCCxxxxxxxxxxxxxAABKK........",
    "....KKKKBBBBBBBAAxWWCCCCxxxxxxxxxxxxxAABKK........",
    "......KKKKKKKKBAAxCCCCCCxxxxxxxxxxxxAABBKK........",
    ".......KKKKKKKBBAAxxxxxxxxxxxxxxxxxxAABBKK........",
    "............KKBBAAxxxxxxxxxxxxxxxxxxAABBKK........",
    "............KKKBBBBBBBBBBBBBBBBBBBBBBBBKKK........",
    ".............KKBBBBBBBBBBBBBBBBBBBBBBBBKK.........",
    ".............KKBBBBBBBBBBBBBBBBBBBBBBBBKK.........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const axle = { x: 21, y: 27, rows: [
    "..DDD..",
    ".CCCDD.",
    "DDDDDDD",
    ".DDDDD.",
    "..DDD.."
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
    const t = frame % 64;
    const speed = pulse(t, 6, 18, 39, 51);
    const turn = pulse(t, 3, 9, 44, 50) * 2.6;
    const dx = speed > .6 ? (t % 3 === 0 ? 1 : 0) : 0;
    paint(motor);
    stroke(25, 42, 25 + Math.round(3 * Math.sin(turn)), 42 - Math.round(3 * Math.cos(turn)), 2, "D");
    if (speed > .25) span(32, 42, 3, "L");
    paint(jar, dx);
    const angle = Math.PI * 8 * (1 - Math.cos(pulse(t, 6, 51, 65, 66) * Math.PI));
    const w = Math.round(8 * Math.cos(angle));
    const h = Math.round(3 * Math.sin(angle));
    stroke(24 - w + dx, 28 - h, 24 + w + dx, 28 + h, 2, "B");
    stroke(24 - w + dx, 27 - h, 24 + w + dx, 27 + h, 1, "W");
    paint(axle, dx);
    return canvas;
  };
})();
return blender_16bit;
},
function(){
const kitchenscale_16bit = (() => {
  // キッチンスケール　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", M: "#7e1933",
    R: "#f43c49", Q: "#104362", Z: "#027c89", X: "#24cab9"
  };

  const tray = { x: -2, y: -2, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "KKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "KKBCCCCCCWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCBKK",
    "KKKBCCAAAWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAACCCKKK",
    ".KKBCCAAAWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAACCBKK.",
    ".KKKBSCCCWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCSBKKK.",
    "..KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK..",
    "..KKKBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKK..",
    "...KKKKBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKKK...",
    "....KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK....",
    "......KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK......",
    ".......KKKKKKKKKKKBAAAAAAAASBKKKKKKKKKKK.......",
    ".........KKKKKKKKKBAAAAAAAASBKKKKKKKKK.........",
    "................KKBAAAAAAAASBKK................",
    "................KKBAAAAAAAASBKK................",
    "................KKBAAAAAAAASBKK................",
    "................KKBAAAAAAAASBKK................",
    "................KKBSAAAAAASSBKK................",
    "................KKKBSSSSSSSBKKK................",
    ".................KKKBBBBBBBKKK.................",
    "..................KKKKKKKKKKK..................",
    "...................KKKKKKKKK..................."
  ] };

  const scale = { x: 0, y: 13, rows: [
    ".................KKKKKKKK..................",
    ".............KKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKKXXXXXZKKKKKKK............",
    "..........KKKKXXXXXXXXXXXXXZQKKKK..........",
    "........KKKKXXWWXXXXXXXXXXXXXZKKKK.........",
    ".......KKKKXXWWWXXXKKKKKXXXXXXZZKKK........",
    "......KKKXXWWWWXKKKSSSSSKKKXXXXXZKKK.......",
    ".....KKKXXWWWWKKSSSSSSSSSSSKKXXXXZKKK......",
    ".....KKXXWWWKKSSSSSCCDCCSSSSSKKXXXZKKK.....",
    "....KKKXXWWKKSSSCCSWWDWWSCCSSSKKXXZZKK.....",
    "....KKXXXXKKSSCDWWWWWDWWWWWDCSSKKXXZKKK....",
    "...KKKXXXXKSSCCDWWWWWDWWWWWDCCSSKXXZZKKK...",
    "...KKXXXXKSSCCWWDWWWWWWWWWDWWCCSSKXXZZKK...",
    "...KKXXXXKSCSSWWDWWWWWWWWWDWWSSCSKXXZZKK...",
    "..KKKXXXKSSCWWWWWWWWWWWWWWWWWWWCSSKXZZKK...",
    "..KKXXXXKSCWWWWWWWWWWWWWWWWWWWWWCSKXXZKKK..",
    "..KKXXXXKSCDWWWWWWWWWWWWWWWWWWWDCSKXXZZKK..",
    "..KKXXXKSSCWDDWWWWWWWWWWWWWWWDDWCSSKXZZKK..",
    "..KKXXXKSCWWWWWWWWWWWWWWWWWWWWWWWCSKXZZKK..",
    "..KKXXXKSCSSWWWWWWWWWWWWWWWWWWWSSCSKXZZKK..",
    "..KKZXXKSCWWWWWWWWWWWWWWWWWWWWWWWCSKZZZKK..",
    "..KKQXXKSCWWWDWWWWWWWWWWWWWWWDWWWCSKZZQKK..",
    "..KKKXXXKCWDDWWWWWWWWWWWWWWWWWDDWCKXZZKKK..",
    "...KKZXXKSCWWWWWWWWWWWWWWWWWWWWWCSKZZZKK...",
    "...KKZXXKSCWWWWWWWWWWWWWWWWWWWWWCSKZZZKK...",
    "...KKQZXXKCWSSWAAAAAAAAAAAAAWSSWCKZZZQKK...",
    "...KKKQXXKSCWWWAAAAAAAAAAAAAWWWCSKZZQKKK...",
    "....KKQZXXKCCWWWWWWWWWWWWWWWWWCCKZZZQKK....",
    "....KKKQZXKKCCWWWBBBBBBBBBWWWCCKKZZQQKK....",
    "...KKKQQQZZKKCCWWWWWWWWWWWWWCCKKZZQQQKKK...",
    "..KKKKQQQQZZKKCCWWWWWWWWWWWCCKKZZQQQQKKKK..",
    ".KKKQZXXXQQZZZKKCCCWWWWWCCCKKZZZQQXZZZQKKK.",
    "KKKQZXXXXXQQQZZZKKKCCCCCKKKZZZQQQXXXZZZQKKK",
    "KKQZXXXXXXXQQQQZZZZKKKKKZZZZQQQQXXXXXZZZQKK",
    "KKQZZXXXXXXXXQQQQQQZZZZZQQQQQQXXXXXXZZZZQKK",
    "KKQQZZZZZZZZZZZQQQQQQQQQQQQQZZZZZZZZZZZQQKK",
    "KKQQQZZZZZZZZZZZZZZQQQQQZZZZZZZZZZZZZZQQQKK",
    "KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK",
    ".KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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
    const t = frame % 60;
    const load = pulse(t, 5, 12, 29, 37);
    const angle = 2.15 * load - .45 * pulse(t, 12, 16, 16, 23)
      - .44 * pulse(t, 35, 38, 38, 42) + .2 * pulse(t, 41, 44, 45, 50);
    paint(tray, 0, Math.round(3 * load));
    paint(scale);
    stroke(21, 32, 21 + Math.round(10 * Math.sin(angle)), 32 - Math.round(10 * Math.cos(angle)), 2, "R");
    disk(21, 32, 3, "M");
    disk(21, 31, 2, "R");
    dot(20, 30, "W");
    return canvas;
  };
})();
return kitchenscale_16bit;
}
]);
