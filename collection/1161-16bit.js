window.pixelBatch("1161-16bit",[
function(){
const scissors_plain_16bit = (() => {
  // はさみ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#851832",
    E: "#cc1530", R: "#fa3038", P: "#ff8981"
  };

  const upper0 = { x: 1, y: -3, rows: [
    ".......KKKKKKKK........................................",
    ".....KKKKKKKKKKKKK.....................................",
    "....KKKKRRRRREKKKKK....................................",
    "...KKKRRRRRRRRREEKKK...................................",
    "..KKKRWWWRMMMRRREEKKK..................................",
    ".KKKRPPPMMKKKMMRREEKKK.................................",
    ".KKRPPPKKKKKKKKKRREEKK.................................",
    "KKKRPPKKKK...KKKKREEKKK................................",
    "KKRRRRKK.......KKRREEKK................................",
    "KKRRRKK.........KKREEKK................................",
    "KKRRRKK.........KKREEKK................................",
    "KKMRRKK.........KKEEMKK................................",
    "KKKRRRKK.......KKREEKKK................................",
    ".KKMRRKKKK...KKKKEEMKKK................................",
    ".KKMMRRKKKKKKKKKEEMMMKK................................",
    ".KKKMMRRRRKKKRREEMMMMKKK...............................",
    "..KKKMMMRRRRREMMMMRRMMKK...............................",
    "...KKKKMMMMMMMMMRRRRMMKKK..............................",
    "....KKKKKMMMMMMMRRRRRMBKKKK............................",
    "......KKKKKKKKMMMRRRRMMBKKKKKK.........................",
    "........KKKKKKKMMMRRRMMAABKKKKKKK......................",
    ".............KKKMMMRMMMAAAABBKKKKKKK...................",
    "..............KKKKMMMMSSAAAAABBBKKKKKK.................",
    "...............KKKKMMMSSSAAWWAABBBBKKKKK...............",
    ".................KKKMSSCCSAAWWWAABBBBKKKKK.............",
    "..................KKSSSCCCCCAAWWWWASBBBKKKKK...........",
    "..................KKKSSCCCCCCCCAWWWWASBBBKKKKK.........",
    "...................KKKKBSCCCCCCCCCWWWWASBBBKKKKK.......",
    "....................KKKKKBBBSCCCCCCCCWWWASBBBKKKK......",
    "......................KKKKKKKBBBBCCCCCCWWWASBBBKKK.....",
    "........................KKKKKKKKKBBBBCCCCCWWASBBKKK....",
    "............................KKKKKKKKBBBBBCCCWWCSBKKKK..",
    "................................KKKKKKKKBBBBBCCCCCKKKK.",
    "...................................KKKKKKKKBBBBBBCCCKK.",
    ".......................................KKKKKKKKBBBBBKKK",
    "..........................................KKKKKKKKKBBKK",
    "..............................................KKKKKKKKK",
    "..................................................KKKK."
  ] };

  const upper1 = { x: 0, y: -2, rows: [
    ".......KKKKKKKK..........................................",
    ".....KKKKKKKKKKKKK.......................................",
    "....KKKKRRRRREKKKKK......................................",
    "...KKKRRRRRRRRREEKKK.....................................",
    "..KKKRWWWRMMMRRREEKKK....................................",
    ".KKKRPPPMMKKKMMRREEKKK...................................",
    ".KKRPPPKKKKKKKKKRREEKK...................................",
    "KKKRPPKKKK...KKKKREEKKK..................................",
    "KKRRRRKK.......KKRREEKK..................................",
    "KKRRRKK.........KKREEKK..................................",
    "KKRRRKK.........KKREEKK..................................",
    "KKMRRKK.........KKEEMKK..................................",
    "KKKRRRKK.......KKREEKKK..................................",
    ".KKMRRKKKK...KKKKEEMMKKK.................................",
    ".KKMMRRKKKKKKKKKEEMMMMKK.................................",
    ".KKKMMRRRRKKKRREEMMRMMKKK................................",
    "..KKKMMMRRRRREMMMMRRRMMKKK...............................",
    "...KKKKMMMMMMMMMMRRRRMMBKKKK.............................",
    "....KKKKKMMMMMKMMMRRRRMMBKKKKKKK.........................",
    "......KKKKKKKKKKMMMRRRMMAABKKKKKKKKK.....................",
    "........KKKKKKKKKMMMRMMMAAAAABBKKKKKKKKK.................",
    "...............KKKKMMMMSSAAAAAAABBBKKKKKKK...............",
    "................KKKKMMMSSSAAWWWAAABBBBBKKKKK.............",
    "..................KKKMSSCCSAAAWWWWWAABBBBKKKKKK..........",
    "...................KKKSSCCCCCCAAWWWWWAABBBBKKKKKK........",
    "....................KKKSCCCCCCCCCCAWWWWAABBBBBKKKKK......",
    ".....................KKKBBSCCCCCCCCCCCWWWAAABBBBKKKK.....",
    "......................KKKKKBBBBBSCCCCCCCWWWAAABBBBKKK....",
    ".......................KKKKKKKKKBBBBBSCCCCCWWCAABBBKKK...",
    "..........................KKKKKKKKKKKBBBBBSSCWWCCCBBKKK..",
    "...............................KKKKKKKKKKKBBBBBBSSCCCKKK.",
    "....................................KKKKKKKKKKKBBBBBBBKKK",
    ".........................................KKKKKKKKKKKBBBKK",
    "..............................................KKKKKKKKKKK",
    "...................................................KKKKK."
  ] };

  const upper2 = { x: -1, y: -1, rows: [
    ".......KKKKKKKK...........................................",
    ".....KKKKKKKKKKKKK........................................",
    "....KKKKRRRRREKKKKK.......................................",
    "...KKKRRRRRRRRREEKKK......................................",
    "..KKKRWWWRMMMRRREEKKK.....................................",
    ".KKKRPPPMMKKKMMRREEKKK....................................",
    ".KKRPPPKKKKKKKKKRREEKK....................................",
    "KKKRPPKKKK...KKKKREEKKK...................................",
    "KKRRRRKK.......KKRREEKK...................................",
    "KKRRRKK.........KKREEKK...................................",
    "KKRRRKK.........KKREEKK...................................",
    "KKMRRKK.........KKEEMKKK..................................",
    "KKKRRRKK.......KKREEMMKKK.................................",
    ".KKMRRKKKK...KKKKEEMMMMKK.................................",
    ".KKMMRRKKKKKKKKKEEMMRMMKKK................................",
    ".KKKMMRRRRKKKRREEMMRRRMMKKK...............................",
    "..KKKMMMRRRRREMMMMRRRRMMKKKKKK............................",
    "...KKKKMMMMMMMMMMRRRRRRMMBKKKKKKKKKK......................",
    "....KKKKKMMMMMKKMMMRRRMMMABBBKKKKKKKKKKKK.................",
    "......KKKKKKKKKKKKMMRMMMMAAAAABBBBBKKKKKKKK...............",
    "........KKKKKKKKKKKMMMMMSAAAAAAAAABBBBBBKKKKK.............",
    ".................KKKMMMMSSAAAWWWAAAAAABBBBKKKKKK..........",
    "..................KKKKMSSCCCAAAWWWWWAAAABBBBKKKKKK........",
    "...................KKKKSSSCCCCCCCCAWWWWWAAABBBBKKKKK......",
    ".....................KKKSSCCCCCCCCCCCCCWWWWAASBBBKKKK.....",
    "......................KKKBBBBSSCCCCCCCCCCCCWWWWABBBKKKK...",
    ".......................KKKKKKBBBBBBBBBSSCCCCCCCWWCCBKKKK..",
    "........................KKKKKKKKKKKKKBBBBBBBBBBBSCCCCCKKK.",
    "............................KKKKKKKKKKKKKKKKBBBBBBBBBBBKKK",
    "....................................KKKKKKKKKKKKKKKKBBBBKK",
    "...........................................KKKKKKKKKKKKKKK",
    "...................................................KKKKKK."
  ] };

  const upper3 = { x: -2, y: 0, rows: [
    ".......KKKKKKKK.............................................",
    ".....KKKKKKKKKKKKK..........................................",
    "....KKKKRRRRREKKKKK.........................................",
    "...KKKRRRRRRRRREEKKK........................................",
    "..KKKRWWWRMMMRRREEKKK.......................................",
    ".KKKRPPPMMKKKMMRREEKKK......................................",
    ".KKRPPPKKKKKKKKKRREEKK......................................",
    "KKKRPPKKKK...KKKKREEKKK.....................................",
    "KKRRRRKK.......KKRREEKK.....................................",
    "KKRRRKK.........KKREEKK.....................................",
    "KKRRRKK.........KKREEKKK....................................",
    "KKMRRKK.........KKEEMMKKK...................................",
    "KKKRRRKK.......KKREEMMMKK...................................",
    ".KKMRRKKKK...KKKKEEMRMMKKK..................................",
    ".KKMMRRKKKKKKKKKEEMMRRMMKKKK................................",
    ".KKKMMRRRRKKKRREEMMRRRMMMKKKKKK.............................",
    "..KKKMMMRRRRREMMMMRRRRRMMBBKKKKKKKKKK.......................",
    "...KKKKMMMMMMMMMMMMRRRRRMMAABBKKKKKKKKKKKK..................",
    "....KKKKKMMMMMKKMMMMMRRMMMAAAAAAAABBKKKKKKKKKK..............",
    "......KKKKKKKKKKKKMMMMMMMSAAAAAAAAAAAAABBKKKKKKKKK..........",
    "........KKKKKKKKKKKMMMMMMSSAAAWWWWWWWAAAAABBBKKKKKKKK.......",
    ".................KKKKMMMSSCCCCAAWWWWWWWWWAAAABBBBKKKKKK.....",
    "..................KKKKKMSSSCCCCCCCCCWWWWWWWWAAAASBBBKKKK....",
    "....................KKKKKSSCCCCCCCCCCCCCCWWWWWWWAAASBBKKKK..",
    "......................KKKKKBBBBBBBCCCCCCCCCCCCCWWWCCASBKKKK.",
    "........................KKKKKKKKKKKBBBBBBBBBBBBBCCCCCCCCBKKK",
    "..........................KKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBKK",
    "..................................KKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".................................................KKKKKKKKKK."
  ] };

  const upper4 = { x: -2, y: 1, rows: [
    ".......KKKKKKKK.............................................",
    ".....KKKKKKKKKKKKK..........................................",
    "....KKKKRRRRREKKKKK.........................................",
    "...KKKRRRRRRRRREEKKK........................................",
    "..KKKRWWWRMMMRRREEKKK.......................................",
    ".KKKRPPPMMKKKMMRREEKKK......................................",
    ".KKRPPPKKKKKKKKKRREEKK......................................",
    "KKKRPPKKKK...KKKKREEKKK.....................................",
    "KKRRRRKK.......KKRREEKK.....................................",
    "KKRRRKK.........KKREEKK.....................................",
    "KKRRRKK.........KKREEKKK....................................",
    "KKMRRKK.........KKEEMMKKK...................................",
    "KKKRRRKK.......KKREEMMMKK...................................",
    ".KKMRRKKKK...KKKKEEMRMMKKKK.................................",
    ".KKMMRRKKKKKKKKKEEMMRRMMKKKKKKKKK...........................",
    ".KKKMMRRRRKKKRREEMMRRRMMBBKKKKKKKKKKKKKKKK..................",
    "..KKKMMMRRRRREMMMMRRRRRMMAABBBBBKKKKKKKKKKKKKK..............",
    "...KKKKMMMMMMMMMMMMRRRRMMAAAAAAAAABBBBBBBKKKKKKKKK..........",
    "....KKKKKMMMMMKKKKMMMRMMMSAAAAWWWAAAAAABBBBBBKKKKKKKK.......",
    "......KKKKKKKKKKKKKMMMMMSSSSAAAAWWWWWWWAAAABBBBBBKKKKKK.....",
    "........KKKKKKK..KKKKMMMSSCCCCCCCCAAWWWWWWWWWWABBBBBKKKKK...",
    "..................KKKKKMSSSCCCCCCCCCCCCCCCCCWWWWWWABBBKKKKK.",
    "....................KKKKKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKK",
    "......................KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "........................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..........................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const upper5 = { x: -3, y: 2, rows: [
    ".......KKKKKKKK..............................................",
    ".....KKKKKKKKKKKKK...........................................",
    "....KKKKRRRRREKKKKK..........................................",
    "...KKKRRRRRRRRREEKKK.........................................",
    "..KKKRWWWRMMMRRREEKKK........................................",
    ".KKKRPPPMMKKKMMRREEKKK.......................................",
    ".KKRPPPKKKKKKKKKRREEKK.......................................",
    "KKKRPPKKKK...KKKKREEKKK......................................",
    "KKRRRRKK.......KKRREEKK......................................",
    "KKRRRKK.........KKREEKKK.....................................",
    "KKRRRKK.........KKREEMKKK....................................",
    "KKMRRKK.........KKEEMMMKKK...................................",
    "KKKRRRKK.......KKREERMMMKKK..................................",
    ".KKMRRKKKK...KKKKEEMRRMMKKKKKKKKKKKKKKKKKKKK.................",
    ".KKMMRRKKKKKKKKKEEMMRRRMMBKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".KKKMMRRRRKKKRREEMMRRRRRMMAAAAABBBBBBBBBBBBKKKKKKKKKKK.......",
    "..KKKMMMRRRRREMMMMMRRRRRMMAAAAAAAAAAAAAAABBBBBBBBKKKKKKK.....",
    "...KKKKMMMMMMMMMKMMMMRRMMMSAAAAWWWWWWWWWAAAAAABBBBBBBKKKKK...",
    "....KKKKKMMMMMKKKKKMMMMMMSSSSAAAAAAWWWWWWWWWWWWAAAASBBBKKKKK.",
    "......KKKKKKKKKKKKKKKMMMMSSCCCCCCCCCCCCCCCCCCWWWWWWCCCCCCKKKK",
    "........KKKKKKK...KKKKKMMSSSCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBBKK",
    "....................KKKKKKSSCCCCCCCCBBBBBBBBBBBBBBBKKKKKKKKKK",
    "......................KKKKKKBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".........................KKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "...........................KKKKKKKKKK........................"
  ] };

  const lower0 = { x: 1, y: 8, rows: [
    "..................................................KKKK.",
    "..............................................KKKKKKKKK",
    "..........................................KKKKKKKKKBBKK",
    ".......................................KKKKKKKKBBBBBKKK",
    "...................................KKKKKKKKBBBBBBBCCKK.",
    "................................KKKKKKKKBBBBBBCCCCKKKK.",
    "............................KKKKKKKKBBBBBBCCWWCABKKKK..",
    "........................KKKKKKKKKBBBBBCCCCWWAABBKKK....",
    "......................KKKKKKKBBBBSCCCCCWWWAABBBKKK.....",
    "....................KKKKKBBBBSCCCCCCCWWWAABBBKKKK......",
    "...................KKKKBSSCCCCCCCCAWWWAABBBKKKKK.......",
    "..................KKKSSCCCCCCCCAAWWWAABBBKKKKK.........",
    "..................KKSSSCCCCCAAAWWWAABBBKKKKK...........",
    ".................KKKMSSCCSAAAWWAABBBBKKKKK.............",
    "...............KKKKMMMSSSAAWWAABBBBKKKKK...............",
    "..............KKKKMMMMSSAAAAABBBKKKKKK.................",
    ".............KKKMMMRMMMAAAABBKKKKKKK...................",
    ".......KKKKKKKKMMMRRRMMAABKKKKKKK......................",
    ".....KKKKKKKKKMMMRRRRMMBKKKKKK.........................",
    "....KKKKRRRRREMMRRRRRMBKKKK............................",
    "...KKKRRRRRRRRREERRRMMKKK..............................",
    "..KKKRWWWRMMMRRREERRMMKK...............................",
    ".KKKRPPPMMKKKMMRREEMMKKK...............................",
    ".KKRPPPKKKKKKKKKRREEMKK................................",
    "KKKRPPKKKK...KKKKREEKKK................................",
    "KKRRRRKK.......KKRREEKK................................",
    "KKRRRKK.........KKREEKK................................",
    "KKRRRKK.........KKREEKK................................",
    "KKMRRKK.........KKEEMKK................................",
    "KKKRRRKK.......KKREEKKK................................",
    ".KKMRRKKKK...KKKKEEMKK.................................",
    ".KKMMRRKKKKKKKKKEEMMKK.................................",
    ".KKKMMRRRRKKKRREEMMKKK.................................",
    "..KKKMMMRRRRREMMMMKKK..................................",
    "...KKKKMMMMMMMMMKKKK...................................",
    "....KKKKKMMMMMKKKKK....................................",
    "......KKKKKKKKKKK......................................",
    "........KKKKKKK........................................"
  ] };

  const lower1 = { x: 0, y: 10, rows: [
    "...................................................KKKKK.",
    "..............................................KKKKKKKKKKK",
    ".........................................KKKKKKKKKKKBBBKK",
    "....................................KKKKKKKKKKKBBBBBBBKKK",
    "...............................KKKKKKKKKKKBBBBBBSSCCCKKK.",
    "..........................KKKKKKKKKKKBBBBBSSCWWCCCCBKKK..",
    ".......................KKKKKKKKKBBBBBSSCCCCWWCCABBBKKK...",
    "......................KKKKKBBBBBSCCCCCCCWWWAAABBBBKKK....",
    ".....................KKKBBSCCCCCCCCCCCWWWAAABBBBKKKK.....",
    "....................KKKSCCCCCCCCCCCWWWWAABBBBBKKKKK......",
    "...................KKKSSCCCCCCCAAWWWWAABBBBBKKKKK........",
    "..................KKKMSSCCCAAAWWWWWAABBBBKKKKKK..........",
    "................KKKKMMMSSSAAWWWAAABBBBBKKKKKK............",
    "...............KKKKMMMMSSAAAAAAABBBBKKKKKK...............",
    ".......KKKKKKKKKKMMMRMMMAAAAABBBKKKKKKKK.................",
    ".....KKKKKKKKKKKMMMRRRMMAABBKKKKKKKKK....................",
    "....KKKKRRRRREKMMMRRRRMMBKKKKKKKK........................",
    "...KKKRRRRRRRRREERRRRMMBKKKKK............................",
    "..KKKRWWWRMMMRRREERRRMMKKK...............................",
    ".KKKRPPPMMKKKMMRREERMMKKK................................",
    ".KKRPPPKKKKKKKKKRREEMMKK.................................",
    "KKKRPPKKKK...KKKKREEMKKK.................................",
    "KKRRRRKK.......KKRREEKK..................................",
    "KKRRRKK.........KKREEKK..................................",
    "KKRRRKK.........KKREEKK..................................",
    "KKMRRKK.........KKEEMKK..................................",
    "KKKRRRKK.......KKREEKKK..................................",
    ".KKMRRKKKK...KKKKEEMKK...................................",
    ".KKMMRRKKKKKKKKKEEMMKK...................................",
    ".KKKMMRRRRKKKRREEMMKKK...................................",
    "..KKKMMMRRRRREMMMMKKK....................................",
    "...KKKKMMMMMMMMMKKKK.....................................",
    "....KKKKKMMMMMKKKKK......................................",
    "......KKKKKKKKKKK........................................",
    "........KKKKKKK.........................................."
  ] };

  const lower2 = { x: -1, y: 12, rows: [
    "...................................................KKKKKK.",
    "...........................................KKKKKKKKKKKKKKK",
    "....................................KKKKKKKKKKKKKKKKBBBBKK",
    "............................KKKKKKKKKKKKKKKKBBBBBBBBBBBKKK",
    "........................KKKKKKKKKKKKKBBBBBBBBBBBSCCCCCKKK.",
    ".......................KKKKKKBBBBBBBBBBSCCCCCCCWWCCBKKKK..",
    "......................KKKBBBBSSCCCCCCCCCCCCWWWWASBBKKKK...",
    ".....................KKKSSCCCCCCCCCCCCCWWWWAASBBBKKKK.....",
    "...................KKKKSSSCCCCCCCCAAWWWWAAABBBBKKKKK......",
    "..................KKKKMSSCCCAAAAWWWWAAAASBBBBKKKKK........",
    ".................KKKMMMMSSSAAWWWAAAAAABBBBKKKKKK..........",
    ".......KKKKKKKKKKKKMMMMMSAAAAAAAAABBBBBBKKKKKK............",
    ".....KKKKKKKKKKKKKMMRMMMMAAAAABBBBBBKKKKKKK...............",
    "....KKKKRRRRREKKMMMRRRMMMABBBBKKKKKKKKKKK.................",
    "...KKKRRRRRRRRREERRRRRRMMBKKKKKKKKKKK.....................",
    "..KKKRWWWRMMMRRREERRRRMMKKKKKKK...........................",
    ".KKKRPPPMMKKKMMRREERRRMMKKK...............................",
    ".KKRPPPKKKKKKKKKRREERMMKKK................................",
    "KKKRPPKKKK...KKKKREEMMMKK.................................",
    "KKRRRRKK.......KKRREEMKKK.................................",
    "KKRRRKK.........KKREEKKK..................................",
    "KKRRRKK.........KKREEKK...................................",
    "KKMRRKK.........KKEEMKK...................................",
    "KKKRRRKK.......KKREEKKK...................................",
    ".KKMRRKKKK...KKKKEEMKK....................................",
    ".KKMMRRKKKKKKKKKEEMMKK....................................",
    ".KKKMMRRRRKKKRREEMMKKK....................................",
    "..KKKMMMRRRRREMMMMKKK.....................................",
    "...KKKKMMMMMMMMMKKKK......................................",
    "....KKKKKMMMMMKKKKK.......................................",
    "......KKKKKKKKKKK.........................................",
    "........KKKKKKK..........................................."
  ] };

  const lower3 = { x: -2, y: 14, rows: [
    ".................................................KKKKKKKKKK.",
    "..................................KKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..........................KKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBKK",
    "........................KKKKKKKKKKKBBBBBBBBBBBBBBCCCCCCCBKKK",
    "......................KKKKKBBBBBBBBCCCCCCCCCCCCWWWCCASBKKKK.",
    "....................KKKKKSSCCCCCCCCCCCCCCWWWWWWWAAASBBKKKK..",
    "...................KKKKMSSSCCCCCCCCCCWWWWWWWAAAASBBBKKKK....",
    ".................KKKKMMMSSCCCCAAAWWWWWWWWAAAASBBBKKKKKK.....",
    ".......KKKKKKKKKKKKKMMMMMSSSAAWWWWWWWAAAAABBBKKKKKKKK.......",
    ".....KKKKKKKKKKKKKMMMMMMMSAAAAAAAAAAAAABBKKKKKKKKK..........",
    "....KKKKRRRRREKKMMMMMRMMMMAAAAAAAABBKKKKKKKKKK..............",
    "...KKKRRRRRRRRREEMMRRRRRMMAABBKKKKKKKKKKKK..................",
    "..KKKRWWWRMMMRRREERRRRRMMBBKKKKKKKKKK.......................",
    ".KKKRPPPMMKKKMMRREERRRMMMKKKKKK.............................",
    ".KKRPPPKKKKKKKKKRREERRMMKKKK................................",
    "KKKRPPKKKK...KKKKREERMMKKK..................................",
    "KKRRRRKK.......KKRREEMMKK...................................",
    "KKRRRKK.........KKREEMKKK...................................",
    "KKRRRKK.........KKREEKKK....................................",
    "KKMRRKK.........KKEEMKK.....................................",
    "KKKRRRKK.......KKREEKKK.....................................",
    ".KKMRRKKKK...KKKKEEMKK......................................",
    ".KKMMRRKKKKKKKKKEEMMKK......................................",
    ".KKKMMRRRRKKKRREEMMKKK......................................",
    "..KKKMMMRRRRREMMMMKKK.......................................",
    "...KKKKMMMMMMMMMKKKK........................................",
    "....KKKKKMMMMMKKKKK.........................................",
    "......KKKKKKKKKKK...........................................",
    "........KKKKKKK............................................."
  ] };

  const lower4 = { x: -2, y: 16, rows: [
    "..........................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "........................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "......................KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "....................KKKKKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK",
    "...................KKKKMSSSCCCCCCCCCCCCCCCCCWWWWWWASBBBKKKK.",
    ".......KKKKKKKK..KKKKMMMSSCCCCCCCCAAAWWWWWWWWWASBBBBBKKKKK..",
    ".....KKKKKKKKKKKKKKKMMMMSSSSAAAAAWWWWWWAAAASBBBBBKKKKKKK....",
    "....KKKKRRRRREKKKKMMMRMMMSAAAAWWWAAAAAASBBBBBKKKKKKKKK......",
    "...KKKRRRRRRRRREEMMRRRRMMAAAAAAAAABBBBBBBKKKKKKKKK..........",
    "..KKKRWWWRMMMRRREERRRRRMMAABBBBBBKKKKKKKKKKKKK..............",
    ".KKKRPPPMMKKKMMRREERRRMMSBKKKKKKKKKKKKKKKK..................",
    ".KKRPPPKKKKKKKKKRREERRMMKKKKKKKKKK..........................",
    "KKKRPPKKKK...KKKKREERMMKKKK.................................",
    "KKRRRRKK.......KKRREEMMKK...................................",
    "KKRRRKK.........KKREEMKKK...................................",
    "KKRRRKK.........KKREEKKK....................................",
    "KKMRRKK.........KKEEMKK.....................................",
    "KKKRRRKK.......KKREEKKK.....................................",
    ".KKMRRKKKK...KKKKEEMKK......................................",
    ".KKMMRRKKKKKKKKKEEMMKK......................................",
    ".KKKMMRRRRKKKRREEMMKKK......................................",
    "..KKKMMMRRRRREMMMMKKK.......................................",
    "...KKKKMMMMMMMMMKKKK........................................",
    "....KKKKKMMMMMKKKKK.........................................",
    "......KKKKKKKKKKK...........................................",
    "........KKKKKKK............................................."
  ] };

  const lower5 = { x: -3, y: 16, rows: [
    "...........................KKKKKKKKKK........................",
    ".........................KKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......................KKKKKBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....................KKKKKSSCCCCCCCBBBBBBBBBBBBBBBBKKKKKKKKKK",
    ".......KKKKKKKK....KKKKKMSSSCCCCCCCCCCCCCCCCCCCCCBBBBBBBBBBKK",
    ".....KKKKKKKKKKKKKKKKKMMMSSCCCCCCCCCCCCCCCCCCWWWWWWCCCCCCBKKK",
    "....KKKKRRRRREKKKKKKMMMMMSSSSAAAAAAAWWWWWWWWWWWAAAASBBBBKKKK.",
    "...KKKRRRRRRRRREEKMMMMRMMMSAAAAWWWWWWWWWAAAAAASBBBBBBBKKKKK..",
    "..KKKRWWWRMMMRRREEMMRRRRMMAAAAAAAAAAAAAAABBBBBBBBKKKKKKKK....",
    ".KKKRPPPMMKKKMMRREERRRRRMMAAAAAABBBBBBBBBBBKKKKKKKKKKKK......",
    ".KKRPPPKKKKKKKKKRREERRRMMBKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "KKKRPPKKKK...KKKKREERRMMKKKKKKKKKKKKKKKKKKKK.................",
    "KKRRRRKK.......KKRREEMMMKKK..................................",
    "KKRRRKK.........KKREEMMKKK...................................",
    "KKRRRKK.........KKREEMKKK....................................",
    "KKMRRKK.........KKEEMKKK.....................................",
    "KKKRRRKK.......KKREEKKK......................................",
    ".KKMRRKKKK...KKKKEEMKK.......................................",
    ".KKMMRRKKKKKKKKKEEMMKK.......................................",
    ".KKKMMRRRRKKKRREEMMKKK.......................................",
    "..KKKMMMRRRRREMMMMKKK........................................",
    "...KKKKMMMMMMMMMKKKK.........................................",
    "....KKKKKMMMMMKKKKK..........................................",
    "......KKKKKKKKKKK............................................",
    "........KKKKKKK.............................................."
  ] };

  const pivot = { x: 19, y: 16, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCCCCCDAK.",
    "KDACCCDAADK",
    "KDAAADAAADK",
    "KDDADAAADDK",
    ".KDDAAADDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const cut = pulse(t, 4, 10, 12, 18) + pulse(t, 19, 24, 26, 34);
    const n = Math.round(5 * cut);
    paint([lower0, lower1, lower2, lower3, lower4, lower5][n]);
    paint([upper0, upper1, upper2, upper3, upper4, upper5][n]);
    paint(pivot);
    return canvas;
  };
})();
return scissors_plain_16bit;
},
function(){
const handsaw_16bit = (() => {
  // のこぎり　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779"
  };

  const blade = { x: 7, y: -1, rows: [
    ".......................................K........",
    ".....................................KKDK.......",
    "...................................KKDCSDK......",
    ".................................KKDCCCCSK......",
    "................................KDCCCCCCCDK.....",
    "..............................KKDCCCCCCCCSDK....",
    "............................KKDCCCCCCCCCCCSDK...",
    "...........................KDCCCCCCCCCCCAASDK...",
    ".........................KKDCCCCCCCCCCAAAAASDK..",
    ".......................KKDCCCCCCCWCCAAAAAASSSSK.",
    ".....................KKDCCCWWCCWWWAAAAAAASSSSSK.",
    "....................KDDCCWWWCWWWWWAAAAAASSSSAADK",
    "..................KKDCCWWWWCWWWWWAAAAAASSSSAAASK",
    "................KKDCCCWWWCCCWWWWWAAAAAASSAAAASSK",
    "..............KKDSCCWWWWCCCCWWWWWAAAAASSAAAASSSK",
    ".............KDDCCWWWWWCCCCWWWWWWAAAASSAAASKKSSK",
    "...........KKDCCCWWWWWCCCCCWWWWWAAAASSAACSSK.KK.",
    ".........KKDSCCWWWWWCCCCCAAWWWWWAASSAAACSSSK....",
    "........KDSCCCWWWWWCCCCCAAAWWWWAASSAACCKSSSK....",
    "......KKDCCCWWWWWWCCCCCAAAWWWWAASSAACSSKKKSK....",
    "....KKDSCCWWWWWWCCCCCCCAAAWWAASSSAACSSSK..K.....",
    "..KKDSCCCWWWWWWCCCCCCCCAAAWAASSAACCKSSSK........",
    ".KDSCCCWWWWWWWCCCCCCCCCAAAAASSAACASKKKSK........",
    "KDSCCCWWWWWWBBBCCCCCCCAAAASSSAACSSSK..K.........",
    ".KDSACCWWWWCBBBCCCCCCCAAASSAACCKSSSK............",
    "..KSSAACCWCCBBBCACCCCCAASSAACASKKKSK............",
    "...KSSAAACCCCCAAACCCCASSSAACSSSK..K.............",
    "...KDSSAAAACCAAAACCCASSSACCKSSSK................",
    "....KDSSAAAAAAAACCCASSAACASKKKSK................",
    ".....KSSAAAAAAAACCSSSAACASSK..K.................",
    "......KSSAAAAAAACSSSACCSSSSK....................",
    ".......KSSAAAAAASSSACASKKKSK....................",
    "........KSSAAASSSAACASSK..K.....................",
    "........KSSSASSSAAAASSSK........................",
    ".........KSSSSSAAASKKSSK........................",
    "..........KSSSSAASSK.KSK........................",
    "...........KSSSSSSSK..K.........................",
    "...........KSSSSSSSK............................",
    "...........KSSSSSSSK............................",
    "............KKKKKKK............................."
  ] };

  const grip = { x: -1, y: 17, rows: [
    "...............KK.............",
    "............KKKHHK............",
    "..........KKHHHJJHK...........",
    ".........KHHJJTTJJK...........",
    ".......KKHJJTTTTHJHK..........",
    ".....KKHJJTTTTTHAHJHK.........",
    "....KHJJTTIITTHAAAHJHK........",
    "...KHJJTTIIITHTHAHTJHK........",
    "..KHHOTTIIITHHHTHTOJJHK.......",
    "..KHJTIIIIHHHHHHTOOOJJHK......",
    ".KHHTIIIIHHHKHHHOOOOOJHK......",
    ".KHTIIITHHHK.KHHHOOOOJJHK.....",
    "KHHTIIHHHKK...KHHHOOOOJHHK....",
    "KHJOTHHHK.....KHHHHOOOJJHHK...",
    "KHOOTHHK.......KHHHOOOOJJHK...",
    "KHHOOTHHK.......KHHHOOOJJHHK..",
    "KHHOOTHHK........KHHHOOOHJHK..",
    "KHHHOOTHHK.......KHHHHOHCHHHK.",
    "KHHHOOTHHK........KHHHHCCCHHK.",
    ".KHHJOOTHHK........KHHHHCHJHK.",
    ".KHHHOOTHHK.......KHHHOOHJJHHK",
    "..KHHJOOOHHK....KKHHHOOJJJJHHK",
    "...KHHOOOHHHKK.KHHHHOOJJJJHHK.",
    "....KHJOOOHHHHKHHHHOOJJJJHHK..",
    "....KHHJJOOHHHHHHOOOJJJJHHK...",
    ".....KHHJJOOOHHHOOOJJJJHHK....",
    "......KHHJJJOOHOOOJJJHHHK.....",
    ".......KHHHJJJOOOJJJHHKK......",
    "........KKHHJJJJJJJHHK........",
    "..........KHHHHHHHHHK.........",
    "...........KKKKHHHHK..........",
    "...............KKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 14, 1, 1);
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
    const cut = pulse(t, 4, 10, 11, 18) + pulse(t, 19, 25, 26, 34);
    const x = Math.round(4 * cut), y = -Math.round(3 * cut);
    paint(blade, x, y);
    paint(grip, x, y);
    return canvas;
  };
})();
return handsaw_16bit;
},
function(){
const pliers_16bit = (() => {
  // ペンチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", M: "#8a152c", E: "#cb1930",
    R: "#fa3440", P: "#ff8c7b", H: "#733828"
  };

  const inner0 = { x: 7, y: 1, rows: [
    ".............................KK..",
    "..........................KKKBBK.",
    ".........................KBBCSSBK",
    "........................KBCCSSDK.",
    ".......................KBCCSSDDK.",
    "......................KBCCCSSDK..",
    "....................KKCCCCDDDDK..",
    "...................KBCCCCSSDDK...",
    "..................KBCCCCSSDDK....",
    ".................KCCCCCSDDDDK....",
    "................KCCCCCSSDDDK.....",
    "...............KBCCCCSSSSDK......",
    "..............KBBCCCCSSSDDK......",
    "..............KBSCCCSDDDDK.......",
    ".............KBBSCCSSDDDDK.......",
    ".............KBBSCSSSSDDK........",
    "............KBBSSSSSSSDDK........",
    ".............KBAAAAASSDK.........",
    ".............KBAAAAASSBK.........",
    "..............KSAAAASSBK.........",
    "...............KAAAASSSBK........",
    "...........KKKKKAAAAASSBK........",
    "..........KBSSSSSAAAASSBK........",
    "..........KBSSSSSAAAASSBK........",
    "..........KBSSSSSAAAABBBK........",
    ".........KBBSSSSSAAAAKKK.........",
    ".........KBBSSSAAAABBK...........",
    ".........KBBAAAAAAABBK...........",
    ".........KBBAAAAAAABBBK..........",
    "..........KBBAAAAAAABBK..........",
    "..........KBBAAAAAAABBK..........",
    "..........KBBAAAHAABBK...........",
    "..........KBBBHHHHABBK...........",
    "..........KBBHHHHHHBBK...........",
    "..........KBBMHHHHHBK............",
    "...........KMEEHHHHHK............",
    "...........KMEEEHHHHHK...........",
    "..........KMEERREEHHHK...........",
    "..........KMERRRRREHK............",
    ".........KMEERRRRRMMK............",
    ".........KMERRRRREMK.............",
    "........KMERRRRRREMK.............",
    ".......KMERRRRRPPMMK.............",
    ".......KMERRPPPPEMK..............",
    "......KMERRPPPPEMK...............",
    ".....KMERRRPPPPMMK...............",
    ".....KMERRPPPPEMK................",
    "....KMERRRPPPEMK.................",
    "....KMERRPPPEMK..................",
    "...KMERRPPPEMMK..................",
    "..KMEERRPPPEMK...................",
    "..KMERRPPPEMK....................",
    ".KMEERRPPEMMK....................",
    ".KMERRRPPEMK.....................",
    ".KMERRRPEMMK.....................",
    "KMMRRRREEMK......................",
    "KMMEERREMMK......................",
    ".KMMMEEEMK.......................",
    "..KKMMMKK........................",
    "....KKK.........................."
  ] };

  const inner1 = { x: 6, y: 1, rows: [
    "................................K...",
    "..............................KKBKK.",
    "............................KKCBBBBK",
    "...........................KCCSSDBK.",
    "..........................KCCCSSDBK.",
    "........................KKCCCSSDBK..",
    ".......................KCCCCDDDDK...",
    "......................KCCCCSDDDK....",
    "....................KKCCCCCSSDBK....",
    "...................KCCCCCCDDDDK.....",
    "..................KCCCCCCSDDDK......",
    ".................KSCCCCCSSDDBK......",
    "................KBSCCCCSSDDBK.......",
    "................KBCCCSDDDDDK........",
    "...............KBBCCSSDDDDK.........",
    "...............KBSCSSSSDDBK.........",
    "..............KBBSSSSSSDDK..........",
    "...............KBAAAASSDBK..........",
    "...............KBAAAASSBBK..........",
    "................KAAAASSBBK..........",
    "............KK..KAAAASSSBK..........",
    "...........KBBKKKKAAAASSBK..........",
    "...........KBSSSSSAAAASSBK..........",
    "...........KBSSSSSAAAASSBK..........",
    "..........KBBSSSSSAAAABBBK..........",
    "..........KBBSSSSSAAAAKKK...........",
    "..........KBBSSSAAAABK..............",
    "..........KBBAAAAAAABBK.............",
    "..........KBBAAAAAAABBK.............",
    "..........KBBBAAAAAABBBK............",
    "..........KBBBAAAAAABBK.............",
    "...........KBBAAHAAABBK.............",
    "...........KBBBHHHASBK..............",
    "...........KBMHHHHHSBK..............",
    "...........KMMEHHHHHK...............",
    "...........KMMEEHHHHK...............",
    "..........KMMEEEEHHHHK..............",
    "..........KMMERREEEHHHK.............",
    ".........KMMERRRRRRMHK..............",
    ".........KMMERRRRRMMK...............",
    "........KMMERRRRRRMK................",
    ".......KMMERRRRRREMK................",
    ".......KMMRRRRRPPMMK................",
    "......KMMERRRPPPEMK.................",
    ".....KMMERRRPPPEMK..................",
    ".....KMERRRRPPEMK...................",
    "....KMMERRRPREMK....................",
    "....KMERRRPRREMK....................",
    "...KMEERRPRREMK.....................",
    "..KMEERRRPREMK......................",
    "..KMERRRPREMK.......................",
    ".KMEERRPREMK........................",
    ".KEERRRPREK.........................",
    ".KEERRPREMK.........................",
    "KMERRRRREK..........................",
    "KMEEERREMK..........................",
    ".KMEEEEEK...........................",
    "..KMMEEK............................",
    "...KMKK.............................",
    "....K..............................."
  ] };

  const inner2 = { x: 4, y: 2, rows: [
    "..................................KK...",
    "................................KKBBKK.",
    "..............................KKBCSSBBK",
    ".............................KBCCSSDBK.",
    "...........................KKBCCSSSDK..",
    "..........................KBSCCCSSDK...",
    "........................KKBCCCCDDDDK...",
    ".......................KBSCCCCSDDDK....",
    ".....................KKBSCCCCSSSDK.....",
    "....................KBSCCCCCSDDDDK.....",
    "...................KBSCCCCCSSDDKK......",
    "..................KBBSCCCCSSSDK........",
    "..................KBSSCCSDDDDDK........",
    ".................KBBSCCSSDDDDK.........",
    ".................KBBSCSSSDDDK..........",
    "................KBBSSSSSSDDK...........",
    ".................KBAASSSSDBK...........",
    ".................KBAAAAASSBK...........",
    "..................KAAAAASSBK...........",
    "..............KK..KAAAAASSBK...........",
    ".............KBBKKKSAAAASSBK...........",
    ".............KBSSSBSAAAASSBK...........",
    ".............KBSSSSSAAAASSBK...........",
    "............KBBSSSSSAAAASSBK...........",
    "............KBBSSSSSAAAAKKK............",
    "............KBBSSSAAAABK...............",
    "............KBBAAAAAAABBK..............",
    "............KBBAAAAAAABBK..............",
    "............KBBAAAAAAABBBK.............",
    "............KBBBAAAAAABBBK.............",
    ".............KBBAHHAABBBK..............",
    ".............KBHHHHHABBBK..............",
    ".............KBMHHHHSBBK...............",
    ".............KMMEHHHHBK................",
    ".............KMEEEHHHHK................",
    "............KMMEEEEHHHK................",
    "............KMEERREEHHHK...............",
    "...........KMEERRRRRMHK................",
    "...........KMERRRRRMMK.................",
    "..........KMERRRRRRMMK.................",
    ".........KMEERRRRREMK..................",
    "........KMEERRRRPPMMK..................",
    ".......KMMERRRPPPEMK...................",
    "......KMMERRRPPPEMK....................",
    "......KMERRRPPPEMK.....................",
    ".....KMEERRPPREMK......................",
    "....KMEERRPPREEMK......................",
    "...KMEERRPPREEMK.......................",
    "..KMMEERPPPEEMK........................",
    ".KMMEERPPPEEMK.........................",
    ".KMEERRPPEEMK..........................",
    ".KMERRRPPEMK...........................",
    "KMMERRRPEMMK...........................",
    "KMMRRRRREMK............................",
    ".KMMERREMMK............................",
    "..KMMMEMMK.............................",
    "...KMMMKK..............................",
    "....KKK................................"
  ] };

  const inner3 = { x: 3, y: 3, rows: [
    "....................................KK...",
    "..................................KKBBKK.",
    "................................KKBCSSBBK",
    "..............................KKBCCSSDBK.",
    ".............................KBSCCSSDDK..",
    "...........................KKBCCCDSBDK...",
    ".........................KKBCCCCCDDDK....",
    ".......................KKBSCCCCCSDDDK....",
    "......................KBSCCCCCCDDDDK.....",
    ".....................KBSCCCCCCSDDDK......",
    "....................KBBSCCCCSSSDDK.......",
    "....................KBSCCCDDDDDDK........",
    "...................KBBSCCSDDDDDK.........",
    "...................KBSCSSSDDDDDK.........",
    "..................KBBSSSSSSDDDK..........",
    "..................KBAASSSSSDDK...........",
    "...................KAAAAASSDK............",
    "...................KAAAAASSBK............",
    "................KK.KAAAAASSBK............",
    "...............KBBKKSAAAASSBK............",
    "...............KSSSBSAAAASSBK............",
    "..............KBSSSSSAAAASSBK............",
    "..............KBSSSSSAAAASSBK............",
    ".............KBBSSSSSAAAAKBBK............",
    ".............KBBSSSSSAAAAKKK.............",
    ".............KBBAAAAAABBK................",
    ".............KBBAAAAAAABBK...............",
    ".............KBBAAAAAAABBK...............",
    ".............KBBBAAAAAABBK...............",
    ".............KBBBAHHAAABBK...............",
    ".............KBBHHHHHABBK................",
    ".............KBMMHHHHSBBK................",
    ".............KMMEEHHHHBK.................",
    ".............KMEEEEHHHHK.................",
    "............KMMEEEEHHHHK.................",
    "............KMEERREEHHHHK................",
    "...........KMEERRRRREHHK.................",
    "...........KMERRRRREMKK..................",
    "..........KMERRRRRREMK...................",
    ".........KMERRRRPPEMK....................",
    "........KMERRRPPPREMK....................",
    ".......KMERRRPPPREMK.....................",
    "......KMERRRPPPREMK......................",
    ".....KMMERRPPPREMK.......................",
    "....KMMERRRPPREMK........................",
    "...KMMERRRPPREMK.........................",
    "..KMMEERRPPEMMK..........................",
    ".KMMEERRPPEMMK...........................",
    ".KMEERRPPEMMK............................",
    ".KMERRRPRMMK.............................",
    "KMEERRPREMK..............................",
    "KMERRRRRMMK..............................",
    "KMMEERREMK...............................",
    ".KMMMEEMK................................",
    "..KKMMKK.................................",
    "....KK..................................."
  ] };

  const inner4 = { x: 1, y: 4, rows: [
    ".....................................KKKK...",
    "...................................KKBCBBKK.",
    ".................................KKBCCSSSBBK",
    "................................KBCCCSSSDBK.",
    "..............................KKBCCCCSSDDK..",
    "............................KKBCCCCCDSBDK...",
    "..........................KKBCCCCCCSDDDK....",
    ".........................KBCCCCCCCSSDDK.....",
    "........................KBCCCCCCCDDDDK......",
    ".......................KBBCCCCCSSDDDK.......",
    "......................KBBSCCCCSSSDDK........",
    "......................KBBCCCSDDDDDK.........",
    ".....................KBBSCSSSDDDDK..........",
    "....................KBBBSSSSSDDDK...........",
    "....................KBBAASSSSDDK............",
    ".....................KBAAAASSDBK............",
    ".....................KBAAAASSBBK............",
    "..................KK..KAAAASSBBK............",
    ".................KSSKKKAAAASSBBK............",
    ".................KSSSSSAAAASSBK.............",
    "................KBSSSSSAAAASSBK.............",
    "................KBSSSSSAAAASSBK.............",
    "...............KBBSSSSSAAAAKBBK.............",
    "...............KBBAAAAAAAAAKKK..............",
    "...............KBBAAAAAABBK.................",
    "...............KBBAAAAAABBBK................",
    "...............KBBAAAAAABBBK................",
    "...............KBBAAAAAABBBK................",
    "...............KBBSAHHAABBK.................",
    "...............KBBHHHHHSBBK.................",
    "...............KBMEHHHHSBK..................",
    "...............KMEEEHHHHK...................",
    "..............KMMEEEEHHHK...................",
    "..............KMEEREEHHHHK..................",
    ".............KMEERRRREHHHK..................",
    "............KMMERRRRRRMHK...................",
    "...........KMMERRRRRRMMK....................",
    "..........KMMERRRRRREMMK....................",
    ".........KMMERRRRPPRMMK.....................",
    "........KMMERRRPPPREMMK.....................",
    ".......KMMERRRPPPREMMK......................",
    "......KMMERRRPPPREMMK.......................",
    ".....KMMERRRPPRREMKK........................",
    "....KMMEERRPPREEMK..........................",
    "...KMMEERRPPREEMK...........................",
    "..KMMEERRPPREMMK............................",
    "..KMEERRPPEEMKK.............................",
    ".KMMEERRPEEMK...............................",
    ".KMMERRPREMK................................",
    "KMMERRRREMMK................................",
    "KMMEERREEMK.................................",
    ".KMMEEEEMMK.................................",
    "..KKMMEMMK..................................",
    "....KKKKK..................................."
  ] };

  const outer0 = { x: -11, y: 10, rows: [
    ".........................................................K..",
    ".......................................................KKBK.",
    ".....................................................KKDDSBK",
    "....................................................KDDDSSBK",
    "..................................................KKDDSSSCBK",
    ".................................................KDDDDSSCBK.",
    "...............................................KKDDDDDSCCBK.",
    ".............................................KKDDDDSSCCCBK..",
    "...................................KKKK....KKDDDSDDSCCCBK...",
    "..................................KBBBBKKKKDDDDDSSSCCCBK....",
    "..............................KK..KBSSSSBBDDDDDSSSCCCCK.....",
    ".......................K..KKKKBBKKKBSSSSSSSSDDDSSCCCCBK.....",
    "....................KKKHKKBBBBBBBBAAAASSSSSSSSSCCCCCBK......",
    ".................KKKMHHHHBBBBAABBBAAAAAAAAASSSCCCCCBK.......",
    "................KMMMMEHHHHHAAAAAAAAAAAAAAAASSCCCCCCK........",
    "..............KKMMEERREHHHHHAAAAAAAAAAAAAAASCCCCCCK.........",
    ".............KMMEPRRRREEHHHHHAAAAASSSSAAAAASSSSBBK..........",
    "............KMMEPPRRRRREHHHHAAAAAASSSSKKSAASBBBBK...........",
    "..........KKMEEPPPRRRRREEHHHAAAAAASSSSK.KBBBBBKK............",
    ".........KMMEPPPPRRRRREEEMHAAAAAASSSSSK..KKBKK..............",
    "........KMMEPPPPPRRREEEMMBBBBBBAASSSSSK....K................",
    "......KKMEEPPPPPRRREEMMKKBBBBBBBBBBBBBK.....................",
    "....KKMMEPPPPPRRRREMMKK..KKKKKKBBBBBKK......................",
    "..KKMMEEPPPPPRRREEMKK..........KKKKK........................",
    ".KMMEEPPPPPRRRREMMK.........................................",
    ".KEEEPPPPRRRREEMKK..........................................",
    "KMERRRRRRRREEMMK............................................",
    "KMMRRRRRREEMMKK.............................................",
    ".KMERRREEEMKK...............................................",
    ".KMEREEEMMK.................................................",
    "..KMMMMMKK..................................................",
    "..KMMMKK....................................................",
    "...KKK......................................................"
  ] };

  const outer1 = { x: -11, y: 8, rows: [
    ".........................................................K..",
    ".......................................................KKBK.",
    "......................................................KBBBBK",
    ".....................................................KBDDBBK",
    "...................................................KKDDSSSK.",
    "..................................................KBDDSSSCK.",
    "................................................KKDDDDSCCK..",
    "...............................................KBDDSDDCCCK..",
    "..............................................KBDDDSSCCCK...",
    "............................................KKDDDDDCCCCK....",
    "...................................KKKKKKKKKBDDDSSCCCCK.....",
    "..................................KBBBBBBBBDDDDDSCCCCCK.....",
    "..............................K...KBSSSSBBDDDDDSCCCCCK......",
    "......................K.....KKBKK.KKSSSSSSSSDDDCCCCCK.......",
    ".....................KHK..KKBBBBBKAAAASSSSSSSSSCCCCK........",
    "....................KHHHKKBBBBBBBBAAAAAAAAASSSCCCCCK........",
    ".................KKKMMHHHBSSAAAAABAAAAAAAAASSCCCCCK.........",
    "................KMMMMREHHHHAAAAAAAAAAAAAAAASCCCSSK..........",
    "...............KMMERRREEHHHHAAAAAASSSSSAAAASSSBBK...........",
    "..............KMEPRRRRREHHHHHAAAAASSSSKKKBBBBBKK............",
    "............KKMEPPRRRRREEHHHAAAAAASSSSK..KKBKK..............",
    "...........KMMEPPRRRRRREEEHAAAAAASSSSSBK...K................",
    "..........KMMERPPRRRRREEEMMBBBBAASSSSSBK....................",
    ".........KMEERPPRRRREEEMMMBBBBBBBBBBBBBK....................",
    "........KMERRPPRRRREEMMMKKKKBBBBBBBBKKK.....................",
    "......KKMERRPRRRRREMMMKK....KKKKKKKK........................",
    "....KKMMERPPRRRREEMMKK......................................",
    "...KMMEERPPRRRREMMMK........................................",
    "..KMEERPPRRRREEMMKK.........................................",
    ".KEERRPPRRREEEMMK...........................................",
    ".KMERRRRRREEMMKK............................................",
    "KMMEERRREEEMKK..............................................",
    ".KMMEREEEEMK................................................",
    "..KMEEEEMKK.................................................",
    "...KMMMKK...................................................",
    "....KKK....................................................."
  ] };

  const outer2 = { x: -10, y: 7, rows: [
    ".......................................................K..",
    "......................................................KBK.",
    ".....................................................KBBBK",
    "...................................................KKDDSBK",
    "..................................................KDDSSSBK",
    "................................................KKBDSSSCK.",
    "...............................................KDDDDSSCBK.",
    "...............................................KDSDDSCCK..",
    ".............................................KKDDSSCCCBK..",
    "............................................KDDDDSCCCBK...",
    "...........................................KBDSSSCCCSK....",
    "..................................KKKKKKKKKDDDSSCCCCBK....",
    ".................................KBBBBBBBBDDDDSCCCCBK.....",
    ".............................K...KSSSSSSSDDDDDCCCCSK......",
    "...........................KKBKK.KSSSSSSSSSSSSCCCSBK......",
    ".....................K...KKBBBBBKAAAAAAAASSSSCCCCBK.......",
    "....................KHKKKBBBBBBBBAAAAAAAASSSCCCCSK........",
    "..................KKHHHHBBBBAAAABAAAAAAAAASCCCSSBK........",
    "................KKMMMHHHHSAAAAAAAAAAAAAAAASSSSBBK.........",
    "...............KMMMMREHHHHHAAAAAASSSSSAAAASBBBBK..........",
    "..............KMMERRREEHHHHHAAAAASSSBKKKBBBBBKK...........",
    ".............KMEPRRRRREEHHHHAAAAASSSSK..KKBKK.............",
    "...........KKMEPPRRRRREEEHHAAAAASSSSSBK...K...............",
    "..........KMMEPPRRRRREEEMMHBBAAASSSSSBK...................",
    ".........KMMERPPRRRREEMMMBBBBBBBBBBBBBK...................",
    "........KMEERPPRRRREEMMKKKKBBBBBBBBKKK....................",
    ".......KMEERPPRRREEMMKK....KKKKKKKK.......................",
    ".....KKMEERPPRRREEMKK.....................................",
    "...KKMMEEPPPRRREEMK.......................................",
    "..KMMMEEPPPRRREMMK........................................",
    ".KMMEEPPPPRREEMMK.........................................",
    ".KMERPPPPRREEMMK..........................................",
    ".KERRRRRRREEMMK...........................................",
    "KMMRRRRREEEMKK............................................",
    "KMMERRREEMMK..............................................",
    ".KMMREEEMMK...............................................",
    "..KMMMMMMK................................................",
    "...KMMMKK.................................................",
    "....KKK..................................................."
  ] };

  const outer3 = { x: -9, y: 6, rows: [
    ".....................................................K..",
    "....................................................KBK.",
    "...................................................KBBBK",
    "..................................................KDDSBK",
    ".................................................KDDSSBK",
    "...............................................KKDBSSCK.",
    "..............................................KDDDDSCBK.",
    ".............................................KDDDDDCCK..",
    "............................................KDDDSCCCBK..",
    "...........................................KDDDDCCCSK...",
    ".........................................KKDDSSCCCCBK...",
    "........................................KDDDDSCCCCSK....",
    "................................KKKKKKKKDDDDDSCCCCBK....",
    "...............................KBBBBBBBDDDDDDCCCCBK.....",
    "...............................KBSSSSSSSSSDDDCCCSK......",
    "...........................KKK.KKSSSSSSSSSSSCCCCBK......",
    "....................K...KKKBBBKAAAAAAAAASSSCCCCSK.......",
    "...................KHKKKBBBBBBBAAAAAAAAASSSCCCSBK.......",
    "...................KHHHBBBAAAABAAAAAAAAAASCCSSBK........",
    ".................KKHHHHHSAAAAAAAAAAAAAAAASSSBBK.........",
    "...............KKMMMHHHHHHAAAAAASSSSSAAAASBBKK..........",
    "..............KMMMEREHHHHHHAAAASSSSBKKKKBBKK............",
    ".............KMMERRREEHHHHHAAAASSSSSK...KK..............",
    "............KMERPRRRREEEHHAAAAASSSSSBK..................",
    "...........KMERPPRRRREEEMHBBAAASSSSSBK..................",
    "..........KMERPPRRRREEEMMBBBBBBBBBBBK...................",
    ".........KMERPPPRRREEMMMBBBBBBBBBBKK....................",
    "........KMMRPPPRRREEMMKKKKKKKKKKKK......................",
    ".......KMMEPPPRRREMMKK..................................",
    "......KMMEPPPRRREMKK....................................",
    "....KKMMEPPPRRREMK......................................",
    "...KMMMEPPRRRREMK.......................................",
    "..KMMEEPPRRREEMK........................................",
    ".KMEERPPRRREEMK.........................................",
    ".KERRPPRRREMMK..........................................",
    "KMMRRRRREEMMK...........................................",
    "KMMERRREEMMK............................................",
    ".KMMREEEMMK.............................................",
    ".KMMEEMMMK..............................................",
    "..KMMMKKK...............................................",
    "...KKK.................................................."
  ] };

  const outer4 = { x: -8, y: 5, rows: [
    "...................................................K..",
    "..................................................KBK.",
    ".................................................KBBBK",
    "................................................KDDSBK",
    "...............................................KDDSSSK",
    "..............................................KDBSSSCK",
    ".............................................KDDDSSCBK",
    "............................................KDDDDSCCK.",
    "...........................................KDDSSCCCBK.",
    "..........................................KDDDSCCCCK..",
    ".........................................KDDDDCCCCBK..",
    "........................................KDDSSCCCCCK...",
    "....................................KKKKDDDSSCCCCBK...",
    "...............................KKKKKBBBDDDDSCCCCBK....",
    "..............................KBBBBBBBDDDDDSCCCCK.....",
    "..............................KBSSSSSSSSSSSCCCCBK.....",
    "...........................KK.KKSSSSSSSSSSCCCCCK......",
    ".........................KKBBKAAAAAAAAASSSCCCCBK......",
    "...................K...KKBBBBBAAAAAAAAASSCCCBBK.......",
    "..................KHKKKBBBBBBBAAAAAAAAAASSBBBK........",
    "................KKHHHHBSSAAAAAAAAAAAAAAABBBBK.........",
    "..............KKMMMHHHHHAAAAAAASSSSKKBBBBBKK..........",
    ".............KMMMMREHHHHHHAAAAASSSSK.KKBBK............",
    "............KMMMMRRREHHHHHAAAAASSSSK...KK.............",
    "...........KMMMRRRRREEEHHAAAAAASSSSSK.................",
    "...........KMERPRRRRREEEHAAAAAASSSSSK.................",
    "..........KMERPPRRRREEEMBBBBBBBBBBBK..................",
    ".........KMERPPRRRREEMMBBBBBBBBBBKK...................",
    "........KMEERPPRRREEMMKKKKKKKKKKK.....................",
    ".......KMMERPPRRREMMMK................................",
    ".......KMERPPRRREMMKK.................................",
    "......KMERPPRRREMMK...................................",
    "....KKMEEPPRRREMMK....................................",
    "..KKMMEEPPRRREMMK.....................................",
    ".KMMMEEPPRRREMMK......................................",
    "KMMEEEPPRREEMMK.......................................",
    "KMEERPPRREEMMK........................................",
    "KEERRRRREEMMK.........................................",
    "KMEERREEEMMK..........................................",
    "KMEEREEEMMK...........................................",
    ".KMEEEMMMK............................................",
    ".KMMMMMKK.............................................",
    "..KMMKK...............................................",
    "...KK................................................."
  ] };

  const hinge = { x: 16, y: 19, rows: [
    ".....KKKKK.....",
    "...KKBBBBBK....",
    "..KSAAASSSBK...",
    ".KSAAAAASSSBK..",
    ".KAACCDDDSSBBK.",
    "KSSACDDBDDSSBK.",
    "KSSSDDSSSDDSBDK",
    "KSSSDBSSSBDSBDK",
    "KDSSDDBBBDDBBDK",
    ".KSSSDDBDDSBDK.",
    ".KDSSSDDDSBDDK.",
    "..KDDBBBBBDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 7, 1, 1);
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
    const press = pulse(t, 5, 16, 22, 34);
    const grip = Math.round(4 * press);
    paint([inner0, inner1, inner2, inner3, inner4][grip]);
    paint([outer0, outer1, outer2, outer3, outer4][grip]);
    paint(hinge);
    return canvas;
  };
})();
return pliers_16bit;
},
function(){
const bolt_16bit = (() => {
  // ボルト　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };

  const shaft = { x: 9, y: -1, rows: [
    "................................KKKKKKK.......",
    "...............................KKKKKKKKK......",
    "..............................KKKBBBBBKKK.....",
    ".............................KKKBAAAAABKKK....",
    "............................KKKBAACCCAABKKK...",
    "...........................KKKBAACCCCAAABKKK..",
    "..........................KKKBAACCCCCAAASBKKK.",
    ".........................KKKBAACCCCCAAAAASBKKK",
    "........................KKKBAACCCCCAAAAAASSBKK",
    ".......................KKKBAACCCCCAAAAAAAASBKK",
    "......................KKKBAACCCCCAAAAAAAAASBKK",
    ".....................KKKBAACCCCCAAAAAAAAAASBKK",
    "....................KKKBAACCCCCAAAAAAAAAASSBKK",
    "...................KKKBAACCCCCAAAAAAAAAASSSBKK",
    "..................KKKBAACCCCCAAAAAAAAAASSSBKKK",
    ".................KKKBAACCCCCAAAAAAAAAASSSBKKK.",
    "................KKKBAACCCCCAAAAAAAAAASSSBKKK..",
    "...............KKKBAACCCCCAAAAAAAAASSSSBKKK...",
    "..............KKKBAACCCCCAAAAAAAAASSSSBKKK....",
    ".............KKKBAACCCCCAAAAAAAAASSSSBKKK.....",
    "............KKKBAACCCCCAAAAAAAAASSSSBKKK......",
    "...........KKKBAACCCCCAAAAAAAAASSSSBKKK.......",
    "..........KKKBAACCCCCAAAAAAAAASSSSBKKK........",
    ".........KKKBAACCCCCAAAAAAAAASSSSBKKK.........",
    "........KKKBAACCCCCAAAAAAAAASSSSBKKK..........",
    ".......KKKBAACCCCCAAAAAAAAASSSSBKKK...........",
    "......KKKBAACCCCCAAAAAAAASSSSSBKKK............",
    ".....KKKBAACCCCCAAAAAAAASSSSSBKKK.............",
    "....KKKBAACCCCCAAAAAAAASSSSSBKKK..............",
    "...KKKBAACCCCCAAAAAAAASSSSSBKKK...............",
    "..KKKBAACCCCCAAAAAAAASSSSSBKKK................",
    ".KKKBAAACCCCAAAAAAAASSSSSBKKK.................",
    "KKKBSSAACCCAAAAAAAASSSSSBKKK..................",
    "KKBBBSAAAAAAAAAAAASSSSSBKKK...................",
    "KKKBBSSAAAAAAAAAASSSSSBKKK....................",
    ".KKKBBSSAAAAAAASSSSSSBKKK.....................",
    "..KKKBBSAAAAAASSSSSSBKKK......................",
    "...KKKBBSAAAASSSSSSBKKK.......................",
    "....KKKBSAAASSSSSSBKKK........................",
    ".....KKBBSASSSSSSBKKK.........................",
    ".....KKKBBSSSSSSBKKK..........................",
    "......KKKBBSSSSBKKK...........................",
    ".......KKKBSSSBKKK............................",
    "........KKKBSBKKK.............................",
    ".........KKKBKKK..............................",
    "..........KKKKK...............................",
    "...........KKK................................"
  ] };

  const thread0 = { x: 14, y: 4, rows: [
    ".........................AA.........",
    "........................BAAWW.......",
    "........................BBAWWWW.....",
    "........................KBBAWWWS....",
    ".....................AA..KKBBAAAS...",
    "....................BAAWW..KKBAAS...",
    "....................BBAWWWW..KBSSS..",
    "....................KBBAWWWS..BBSSS.",
    ".................AA..KKBBAAAS.KBBSS.",
    "................BAAWW..KKBAAS..KBSSS",
    "................BBAWWWW..KBSSS..BBSS",
    "................KBBAWWWS..BBSSS.KBBK",
    ".............AA..KKBBAAAS.KBBSS..KKK",
    "............BAAWW..KKBAAS..KBSSS....",
    "............BBAWWWW..KBSSS..BBSS....",
    "............KBBAWWWS..BBSSS.KBBK....",
    ".........AA..KKBBAAAS.KBBSS..KKK....",
    "........BAAWW..KKBAAS..KBSSS........",
    "........BBAWWWW..KBSSS..BBSS........",
    "........KBBAWWWS..BBSSS.KBBK........",
    ".....AA..KKBBAAAS.KBBSS..KKK........",
    "....BAAWW..KKBAAS..KBSSS............",
    "....BBAWWWW..KBSSS..BBSS............",
    "....KBBAWWWS..BBSSS.KBBK............",
    ".AA..KKBBAAAS.KBBSS..KKK............",
    "BAAWW..KKBAAS..KBSSS................",
    "BBAWWWW..KBSSS..BBSS................",
    ".BBAWWWS..BBSSS.KBBK................",
    "..KBBAAAS.KBBSS..KKK................",
    "...KKBAAS..KBSSS....................",
    ".....KBSSS..BBSS....................",
    "......BBSSS.KBBK....................",
    "......KBBSS..KKK....................",
    ".......KBSSS........................",
    "........BBSS........................",
    ".........BBK........................",
    "..........KK........................"
  ] };

  const thread1 = { x: 15, y: 3, rows: [
    ".........................AA.........",
    "........................BAAWW.......",
    "........................BBAWWWW.....",
    "........................KBBAWWWS....",
    ".....................AA..KKBBAAAS...",
    "....................BAAWW..KKBAAS...",
    "....................BBAWWWW..KBSSS..",
    "....................KBBAWWWS..BBSSS.",
    ".................AA..KKBBAAAS.KBBSS.",
    "................BAAWW..KKBAAS..KBSSS",
    "................BBAWWWW..KBSSS..BBSS",
    "................KBBAWWWS..BBSSS.KBBK",
    ".............AA..KKBBAAAS.KBBSS..KKK",
    "............BAAWW..KKBAAS..KBSSS....",
    "............BBAWWWW..KBSSS..BBSS....",
    "............KBBAWWWS..BBSSS.KBBK....",
    ".........AA..KKBBAAAS.KBBSS..KKK....",
    "........BAAWW..KKBAAS..KBSSS........",
    "........BBAWWWW..KBSSS..BBSS........",
    "........KBBAWWWS..BBSSS.KBBK........",
    ".....AA..KKBBAAAS.KBBSS..KKK........",
    "....BAAWW..KKBAAS..KBSSS............",
    "....BBAWWWW..KBSSS..BBSS............",
    "....KBBAWWWS..BBSSS.KBBK............",
    ".AA..KKBBAAAS.KBBSS..KKK............",
    "BAAWW..KKBAAS..KBSSS................",
    "BBAWWWW..KBSSS..BBSS................",
    "KBBAWWWS..BBSSS.KBBK................",
    ".KKBBAAAS.KBBSS..KKK................",
    "...KKBAAS..KBSSS....................",
    ".....KBSSS..BBSS....................",
    "......BBSSS.KBBK....................",
    "......KBBSS..KKK....................",
    ".......KBSSS........................",
    "........BBSS........................",
    "........KBBK........................",
    ".........KKK........................"
  ] };

  const thread2 = { x: 16, y: 2, rows: [
    ".........................AA.........",
    "........................BAAWW.......",
    "........................BBAWWWW.....",
    "........................KBBAWWWS....",
    ".....................AA..KKBBAAAS...",
    "....................BAAWW..KKBAAS...",
    "....................BBAWWWW..KBSSS..",
    "....................KBBAWWWS..BBSSS.",
    ".................AA..KKBBAAAS.KBBSS.",
    "................BAAWW..KKBAAS..KBSSS",
    "................BBAWWWW..KBSSS..BBSS",
    "................KBBAWWWS..BBSSS.KBBK",
    ".............AA..KKBBAAAS.KBBSS..KKK",
    "............BAAWW..KKBAAS..KBSSS....",
    "............BBAWWWW..KBSSS..BBSS....",
    "............KBBAWWWS..BBSSS.KBBK....",
    ".........AA..KKBBAAAS.KBBSS..KKK....",
    "........BAAWW..KKBAAS..KBSSS........",
    "........BBAWWWW..KBSSS..BBSS........",
    "........KBBAWWWS..BBSSS.KBBK........",
    ".....AA..KKBBAAAS.KBBSS..KKK........",
    "....BAAWW..KKBAAS..KBSSS............",
    "....BBAWWWW..KBSSS..BBSS............",
    "....KBBAWWWS..BBSSS.KBBK............",
    ".AA..KKBBAAAS.KBBSS..KKK............",
    "BAAWW..KKBAAS..KBSSS................",
    "BBAWWWW..KBSSS..BBSS................",
    "KBBAWWWS..BBSSS.KBBK................",
    ".KKBBAAAS.KBBSS..KKK................",
    "...KKBAAS..KBSSS....................",
    ".....KBSSS..BBSS....................",
    "......BBSSS.KBBK....................",
    "......KBBSS..KKK....................",
    ".......KBSSS........................",
    "........BBSS........................",
    "........KBBK........................",
    ".........KKK........................"
  ] };

  const thread3 = { x: 17, y: 1, rows: [
    ".........................AA.........",
    "........................BAAWW.......",
    "........................BBAWWWW.....",
    "........................KBBAWWWS....",
    ".....................AA..KKBBAAAS...",
    "....................BAAWW..KKBAAS...",
    "....................BBAWWWW..KBSSS..",
    "....................KBBAWWWS..BBSSS.",
    ".................AA..KKBBAAAS.KBBSS.",
    "................BAAWW..KKBAAS..KBSSS",
    "................BBAWWWW..KBSSS..BBSS",
    "................KBBAWWWS..BBSSS.KBBK",
    ".............AA..KKBBAAAS.KBBSS..KKK",
    "............BAAWW..KKBAAS..KBSSS....",
    "............BBAWWWW..KBSSS..BBSS....",
    "............KBBAWWWS..BBSSS.KBBK....",
    ".........AA..KKBBAAAS.KBBSS..KKK....",
    "........BAAWW..KKBAAS..KBSSS........",
    "........BBAWWWW..KBSSS..BBSS........",
    "........KBBAWWWS..BBSSS.KBBK........",
    ".....AA..KKBBAAAS.KBBSS..KKK........",
    "....BAAWW..KKBAAS..KBSSS............",
    "....BBAWWWW..KBSSS..BBSS............",
    "....KBBAWWWS..BBSSS.KBBK............",
    ".AA..KKBBAAAS.KBBSS..KKK............",
    "BAAWW..KKBAAS..KBSSS................",
    "BBAWWWW..KBSSS..BBSS................",
    "KBBAWWWS..BBSSS.KBBK................",
    ".KKBBAAAS.KBBSS..KKK................",
    "...KKBAAS..KBSSS....................",
    ".....KBSSS..BBSS....................",
    "......BBSSS.KBBK....................",
    "......KBBSS..KKK....................",
    ".......KBSSS........................",
    "........BBSS........................",
    "........KBBK........................",
    ".........KKK........................"
  ] };

  const head0 = { x: -1, y: 18, rows: [
    "...............KKKKKKKKKK.............",
    "........KKKKKKKKKKKKKKKKKK............",
    ".......KKKKKKKKKCCCCCCWWKK............",
    "......KKKWWCCCCCCCCCCWWWKKK...........",
    ".....KKKWWWCCCCCCCCCWWWSSKKK..........",
    "....KKKWWWCCCCCCCCCWWWSSSSKKK.........",
    "...KKKWWWCCCCCCCCCWWWSSSSSSKKK........",
    "..KKKWWWCCCCCCCCCWWWSSSSSSSSKKK.......",
    ".KKKWWWCCCWWWWWWWWWSSSSSSSSSSKKK......",
    ".KKWWWWWWWSSSSSSSBSSSSSSSSSSSSKKK.....",
    ".KKWSSSSSSSCCCCCCSBSSSSSSSSSSSSKKK....",
    ".KKWSCCCCCCCCCCCCCSBSSSSSSSSSSBBKKK...",
    ".KKWSCCCCCCCCCCCCCCSBSSSSSSSSBBBBKKKK.",
    ".KKWSCCCCCCCCCCCCCCCSBSSSSSSBBBBBBKKKK",
    ".KKWSCCCCCCCCCCCCCCAASBSSSSBBBBBBBAAKK",
    "KKKWSCCCCCCCCCCCCCAAAASBSSBBBBBBBAAAKK",
    "KKWSSCCCCCCCCCCCCAAAAAASBBBBBBBBAAAKKK",
    "KKWSCCCCCCCCCCCCAAAAAAAABBBBBBBAAABKK.",
    "KKWSCCCCCCCCCCCAAAAAAAAAABBBBBAAABBKK.",
    "KKWSCCCCCCCCCCAAAAAAAAAAAABBBAAABBBKK.",
    "KKWSCCCCCCCCCAAAAAAAAAAAAAABBAABBBBKK.",
    "KKWSCCCCCCCCAAAAAAAAAAAAAAABBABBBBKKK.",
    "KKWSCCCCCCCAAAAAAAAAAAAAAAABBBBBBBKK..",
    "KKWWSCCCCCAAAAAAAAAAAAAAAAABBBBBBBKK..",
    "KKKKWSCCCAAAAAAAAAAAAAAAAAABBBBBBBKK..",
    ".KKKKWSCAAAAAAAAAAAAAAAAAAABBBBBBBKK..",
    "...KKKWSAAAAAAAAAAAAAAAAAABBBBBBBBKKK.",
    "....KKKWSAAAAAAAAAAAAAAAAABBBBBBBBAKK.",
    ".....KKKWSAAAAAAAAAAAAAAAABBBBBBBAAKK.",
    "......KKKWSAAAAAAAAAAAAAAABBBBBBAAKKK.",
    ".......KKKWBAAAAAAAAAAAAAABBBBBAAKKK..",
    "........KKKWBAAAAAAAAAAAAABBBBAAKKK...",
    ".........KKKWBAAAAAABBBBBBBBBAAKKK....",
    "..........KKKWBBBBBBBBBBBBBBAAKKK.....",
    "...........KKKBBBBBBBKKKKKKAAKKK......",
    "............KKAAKKKKKKKKKKKKKKK.......",
    "............KKKKKKKKKK....KKKK........",
    ".............KKKK....................."
  ] };

  const head1 = { x: -1, y: 17, rows: [
    "..................KKKKK...............",
    "...............KKKKKKKKK..............",
    "............KKKKKKKCWWKKK.............",
    ".........KKKKKKKCCCWWWKKKK............",
    ".......KKKKKKCCCCCWWWSSSKKK...........",
    "......KKKKCCCCCCCWWWSSSSSKKKK.........",
    ".....KKKWWCCCCCCWWWSSSSSSSKKKK........",
    "....KKKWWWCCCCCWWWSSSSSSSSSSKKK.......",
    "...KKKWWWCCCCWWWWSSSSSSSSSSSSKKKK.....",
    "..KKKWWWCCWWWSSBSSSSSSSSSSSSSSKKKK....",
    ".KKKWWWWWWSSSCCSBBSSSSSSSSSSSSSSKKKK..",
    "KKKWWWWSSSSCCCCCSSBSSSSSSSSSSSSBBKKKK.",
    "KKWWSSSSCCCCCCCCCCSBSSSSSSSSSSBBBWWKK.",
    "KKWSSSCCCCCCCCCCCCCSBBSSSSSSSBBBWWWKK.",
    "KKWSCCCCCCCCCCCCCCCCSSBSSSSSBBBWWWKKK.",
    "KKWSCCCCCCCCCCCCCCCAASSBSSSBBBWWWBKK..",
    "KKWSCCCCCCCCCCCCCCAAAASSBBBBBWWWBBKK..",
    "KKWSCCCCCCCCCCCCCAAAAAAASBBBWWWBBBKK..",
    "KKWSCCCCCCCCCCCCAAAAAAAAABBBWWBBBBKKK.",
    "KKKWCCCCCCCCCCCAAAAAAAAAAABBWBBBBBBKK.",
    ".KKWSCCCCCCCCCAAAAAAAAAAAABBBBBBBBBKK.",
    ".KKWSCCCCCCCCAAAAAAAAAAAAABBBBBBBBBKK.",
    ".KKWSCCCCCCCAAAAAAAAAAAAAABBBBBBBBBKK.",
    ".KKWSCCCCCCAAAAAAAAAAAAAAABBBBBBBBBKK.",
    ".KKWSCCCCCAAAAAAAAAAAAAAAABBBBBBBBBKK.",
    ".KKWSCCCCAAAAAAAAAAAAAAAAAABBBBBBBBKKK",
    ".KKWSSCCAAAAAAAAAAAAAAAAAAABBBBBBBBAKK",
    ".KKCWSSAAAAAAAAAAAAAAAAAAAABBBBBBBAAKK",
    ".KKKKWWSSAAAAAAAAAAAAAAAAAABBBBBBAAKKK",
    "..KKKKKWSSAAAAAAAAAAAAAAAAABBBBBAAKKK.",
    "....KKKKWSSAAAAAAAAAAAAAAAABBBBAAKKK..",
    "......KKKWWBAAAAAAAAAAAAABBBBBAAKKK...",
    ".......KKKKWBAAAAAAAAAABBBBBBAAKKK....",
    "........KKKKWBBAAAAABBBBBBBKAAKKK.....",
    "..........KKKWWBAABBBBBBKKKKKKKK......",
    "...........KKKKWBBBBBKKKKKKKKKK.......",
    "............KKKKBBAKKKKKK.............",
    "..............KKAAKKKK................",
    "..............KKKKKK..................",
    "...............KKKK..................."
  ] };

  const head2 = { x: -2, y: 16, rows: [
    ".................KKKK...................",
    "...............KKKKKKK..................",
    "..............KKKKWWKKK.................",
    ".............KKKCWWWSKKKK...............",
    "...........KKKKCWWWSSSKKKK..............",
    "..........KKKKCWWWSSSSSSKKKK............",
    "........KKKKCCWWWSSSSSSSSKKKKK..........",
    ".......KKKKCCWWWSSSSSSSSSSSKKKK.........",
    "......KKKCCCWWWSSSSSSSSSSSSSSKKKK.......",
    ".....KKKWWWWSBBSSSSSSSSSSSSSSSKKKKK.....",
    "....KKKWWWSSSCSBSSSSSSSSSSSSSSSSKKKK....",
    "...KKKWWWSSCCCCCBBSSSSSSSSSSSSSSWWKK....",
    "..KKKWWWSSCCCCCCCSBSSSSSSSSSSSSWWWKK....",
    ".KKKWWSSCCCCCCCCCCSBBSSSSSSSSSWWWBKK....",
    "KKKWWSSCCCCCCCCCCCCCSBBSSSSSSWWWBBKK....",
    "KKWSSCCCCCCCCCCCCCCCCSSBSSSSWWWBBBKK....",
    "KKWSCCCCCCCCCCCCCCCCAASSBBSWWWBBBBKKK...",
    "KKKWCCCCCCCCCCCCCCCAAAAASSBWWBBBBBBKK...",
    ".KKWSCCCCCCCCCCCCCAAAAAAASBWBBBBBBBKK...",
    ".KKWSCCCCCCCCCCCCAAAAAAAABBBBBBBBBBKKK..",
    ".KKWSCCCCCCCCCCCAAAAAAAAAABBBBBBBBBBKK..",
    ".KKKWSCCCCCCCCCAAAAAAAAAAABBBBBBBBBBKK..",
    "..KKWSCCCCCCCCAAAAAAAAAAAABBBBBBBBBBKK..",
    "..KKWSCCCCCCCAAAAAAAAAAAAAABBBBBBBBBKKK.",
    "..KKKWSCCCCCAAAAAAAAAAAAAAABBBBBBBBBBKKK",
    "...KKWSCCCCAAAAAAAAAAAAAAAABBBBBBBBBBAKK",
    "...KKWSCCCAAAAAAAAAAAAAAAAAABBBBBBBBAAKK",
    "...KKWSSCAAAAAAAAAAAAAAAAAAABBBBBBBAAKKK",
    "...KKKWSAAAAAAAAAAAAAAAAAAAABBBBBBAAKKK.",
    "....KKWSSAAAAAAAAAAAAAAAAAAAABBBBAAKKK..",
    "....KKAWWSSAAAAAAAAAAAAAAAAAABBBAAKKK...",
    "....KKKKKWSSAAAAAAAAAAAAAAAABBBAAKKK....",
    ".....KKKKKWWBAAAAAAAAAAAAABBBBAAKKK.....",
    "........KKKKWBBAAAAAAAAAABBBKKKKKK......",
    ".........KKKKWWBAAAAAAABBBBKKKKKK.......",
    "...........KKKKWWAAAAABBBBKKK...........",
    "............KKKKKWBABBBBAKKK............",
    "..............KKKKWWBBBAKKK.............",
    "................KKKKBAAKKK..............",
    ".................KKKAAKKK...............",
    "..................KKKKKK................",
    "...................KKKK................."
  ] };

  const head3 = { x: -3, y: 16, rows: [
    "................KKKK......................",
    "...............KKKKKK.....................",
    "..............KKKWWKKKK...................",
    ".............KKKWWWCKKKKK.................",
    "............KKKWWWCCCCKKKKK...............",
    "...........KKKWWWCCCCCCCKKKKK.............",
    "..........KKKWWWCCCCCCCCCCKKKKK...........",
    ".........KKKWWWCCCCCCCCCCCCCKKKKKK........",
    "........KKKWWWCCCCCCCCCCCCCCCCKKKKK.......",
    ".......KKKWSBBCCCCCCCCCCCCCCCCCWWKK.......",
    "......KKKWSSCSBBCCCCCCCCCCCCCCWWWKK.......",
    ".....KKKWSSCCCCSBBCCCCCCCCCCCWWWBKKK......",
    "....KKKWSSCCCCCCCSBBCCCCCCCCWWWBBBKK......",
    "...KKKWSSCCCCCCCCCCSBBCCCCCWWWBBBBKKK.....",
    "..KKKWSSCCCCCCCCCCCCCSBBCCWWWBBBBBBKK.....",
    ".KKKWSSCCCCCCCCCCCCCCCASBBWWBBBBBBBKKK....",
    "KKKWSSCCCCCCCCCCCCCCCAAAASBBBBBBBBBBKK....",
    "KKWSSCCCCCCCCCCCCCCCAAAAAABBBBBBBBBBKKK...",
    "KKWWCCCCCCCCCCCCCCCAAAAAAASBBBBBBBBBBKK...",
    "KKKWSCCCCCCCCCCCCCAAAAAAAAABBBBBBBBBBKKK..",
    ".KKKWCCCCCCCCCCCCAAAAAAAAAABBBBBBBBBBBKK..",
    "..KKWSCCCCCCCCCCAAAAAAAAAAAABBBBBBBBBBKKK.",
    "..KKKWCCCCCCCCCAAAAAAAAAAAAABBBBBBBBBBBKKK",
    "...KKWSCCCCCCCAAAAAAAAAAAAAAABBBBBBBBBBAKK",
    "...KKKWCCCCCCAAAAAAAAAAAAAAAABBBBBBBBBAAKK",
    "....KKWSCCCCAAAAAAAAAAAAAAAAAABBBBBBBAAKKK",
    "....KKKWCCCAAAAAAAAAAAAAAAAAAABBBBBBAAKKK.",
    ".....KKWSCAAAAAAAAAAAAAAAAAAAAABBBBAAKKK..",
    ".....KKKWAAAAAAAAAAAAAAAAAAAAAABBBAAKKK...",
    "......KKWSAAAAAAAAAAAAAAAAAAAABBBAAKKK....",
    "......KKKWAAAAAAAAAAAAAAAAAAABBBAAKKK.....",
    ".......KKBSAAAAAAAAAAAAAAAAABBBKKKKK......",
    ".......KKABBSAAAAAAAAAAAAAABBBAKKKK.......",
    ".......KKKKKBBBAAAAAAAAAAABBBAAKK.........",
    "........KKKKKKBBBAAAAAAAABBBAAKKK.........",
    "...........KKKKKBBBAAAAABBBAAKKK..........",
    ".............KKKKKBBBAABBBAAKKK...........",
    "...............KKKKKBBBBBAAKKK............",
    ".................KKKKKBBAAKKK.............",
    "...................KKKKAAKKK..............",
    ".....................KKKKKK...............",
    "......................KKKK................"
  ] };

  const head4 = { x: -3, y: 17, rows: [
    "..............KKKK........................",
    ".............KKKKKKKKK....................",
    "............KKKWWKKKKKKKK.................",
    "...........KKKWWWCCCCKKKKKKKK.............",
    "..........KKKWWWCCCCCCCCKKKKKKKK..........",
    ".........KKKWWWCCCCCCCCCCCCCKKKKK.........",
    "........KKKWWWCCCCCCCCCCCCCCCWWKK.........",
    ".......KKKWWWCCCCCCCCCCCCCCCWWWKK.........",
    "......KKKWWWCCCCCCCCCCCCCCCWWWBKKK........",
    "......KKWSSWWWWCCCCCCCCCCCWWWBBBKKK.......",
    ".....KKKWSCCSSSWWWCCCCCCCWWWBBBBBKK.......",
    "....KKKWSCCCCCCSSSWWWWCCWWWBBBBBBKKK......",
    "....KKWSSCCCCCCCCCSSSSWWWWBBBBBBBBKKK.....",
    "...KKKWSCCCCCCCCCCCCCSSSBBBBBBBBBBBKK.....",
    "..KKKWSCCCCCCCCCCCCCCCASBBBBBBBBBBBKKK....",
    ".KKKWSSCCCCCCCCCCCCCCAAASBBBBBBBBBBBKK....",
    ".KKWSSCCCCCCCCCCCCCCAAAASSBBBBBBBBBBKKK...",
    "KKKWSCCCCCCCCCCCCCCAAAAAASBBBBBBBBBBBKKK..",
    "KKWSSCCCCCCCCCCCCCAAAAAAAABBBBBBBBBBBBKKK.",
    "KKWWCCCCCCCCCCCCCAAAAAAAAAABBBBBBBBBBBKKKK",
    "KKKWSCCCCCCCCCCCAAAAAAAAAAABBBBBBBBBBBBAKK",
    ".KKKWCCCCCCCCCCAAAAAAAAAAAAABBBBBBBBBBAAKK",
    "..KKKWCCCCCCCCAAAAAAAAAAAAAAABBBBBBBBBAKKK",
    "...KKWSCCCCCCAAAAAAAAAAAAAAAAABBBBBBBAKKK.",
    "...KKKWSCCCCAAAAAAAAAAAAAAAAAABBBBBBAKKK..",
    "....KKKWCCCAAAAAAAAAAAAAAAAAAAABBBBBKKK...",
    ".....KKWSCAAAAAAAAAAAAAAAAAAAABBBBBKKK....",
    ".....KKKWSAAAAAAAAAAAAAAAAAAAABBBBKKK.....",
    "......KKWSSAAAAAAAAAAAAAAAAAABBBBKKK......",
    "......KKKWSAAAAAAAAAAAAAAAAABBBBBKK.......",
    ".......KKKWSAAAAAAAAAAAAAAAABBBAAKK.......",
    "........KKWSSBAAAAAAAAAAAAABBBAAAKK.......",
    "........KKKBBBBBBAAAAAAAAABBBAAAKKK.......",
    ".........KKAABBBBBBBAAAAAABBAAAKKK........",
    ".........KKKKKKKKBBBBBBAABBAAAKKK.........",
    "..........KKKKKKKKKKBBBBBBBAAKKK..........",
    "................KKKKKKKKBBAAKKK...........",
    "...................KKKKKKAAKKK............",
    ".......................KKKKKK.............",
    "........................KKKK.............."
  ] };

  const head5 = { x: -2, y: 18, rows: [
    "...........KKKKKKKKK....................",
    "..........KKKKKKKKKKKKKKKKKKK...........",
    ".........KKKWWCCCCCKKKKKKKKKKK..........",
    "........KKKWWWCCCCCCCCCCCCWWKK..........",
    ".......KKKWWWCCCCCCCCCCCCWWWKKK.........",
    "......KKKWWWCCCCCCCCCCCCWWWSSKK.........",
    ".....KKKWWWCCCCCCCCCCCCWWWSSSKKK........",
    "....KKKWWWCCCCCCCCCCCCWWWSSSSSKKK.......",
    "....KKWWWWWWWCCCCCCCCWWWSSSSSSSKKK......",
    "...KKKWSSSSSSWWWWWWWWWWSSSSSSSSSKK......",
    "...KKWSSCCCCCCSSSSSSSBSSSSSSSSSSKKK.....",
    "...KKWSSCCCCCCCCCCCCSSBSSSSSSSSBBKKK....",
    "..KKKWSCCCCCCCCCCCCCCSBSSSSSSSBBBBKKK...",
    "..KKWSSCCCCCCCCCCCCCCASBSSSSSBBBBBBKK...",
    "..KKWSCCCCCCCCCCCCCCAASSBSSSBBBBBBBKKKK.",
    ".KKKWSCCCCCCCCCCCCCAAAASSBSBBBBBBBBBKKKK",
    ".KKWSSCCCCCCCCCCCCAAAAAASBBBBBBBBBBBBAKK",
    ".KKWSCCCCCCCCCCCCAAAAAAAABBBBBBBBBBBBAKK",
    "KKKWSCCCCCCCCCCCAAAAAAAAAABBBBBBBBBBAKKK",
    "KKWSCCCCCCCCCCCAAAAAAAAAAAABBBBBBBBBKKK.",
    "KKWSCCCCCCCCCCAAAAAAAAAAAAABBBBBBBBBKK..",
    "KKWWSCCCCCCCCAAAAAAAAAAAAAAABBBBBBBKKK..",
    "KKKKWSCCCCCCAAAAAAAAAAAAAAAAABBBBBBKK...",
    ".KKKWSCCCCCAAAAAAAAAAAAAAAAAABBBBBBKK...",
    "..KKKWSCCCAAAAAAAAAAAAAAAAAABBBBBBKKK...",
    "...KKKWSCAAAAAAAAAAAAAAAAAAABBBBBBKK....",
    "....KKKWSAAAAAAAAAAAAAAAAAABBBBBBBKK....",
    ".....KKWSSAAAAAAAAAAAAAAAAABBBBBBKKK....",
    ".....KKKWSSAAAAAAAAAAAAAAAABBBBBAAKK....",
    "......KKKWSAAAAAAAAAAAAAAABBBBBAAAKK....",
    ".......KKKWSAAAAAAAAAAAAAABBBBAAAKKK....",
    "........KKWBBAAAAAAAAAAAABBBBAAAKKK.....",
    "........KKKWBBBBBBBAAAAAABBBAAAKKK......",
    ".........KKKBBBBBBBBBBBBBBBAAAKKK.......",
    "..........KKAAKKKKKBBBBBBBBAAKKK........",
    "..........KKKKKKKKKKKKKKKKAAKKK.........",
    "...........KKKK...KKKKKKKKKKKK..........",
    ".........................KKKK..........."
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
    const t = frame % 72;
    const turn = Math.floor(t / 2);
    paint(shaft);
    paint([thread0, thread1, thread2, thread3][Math.floor(turn / 9)]);
    paint([head0, head1, head2, head3, head4, head5][turn % 6]);
    return canvas;
  };
})();
return bolt_16bit;
},
function(){
const paintroller_16bit = (() => {
  // ペイントローラー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#83add9", C: "#c5edff", W: "#fffef9", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const rod = { x: 18, y: 4, rows: [
    "..................KKKKKKKKKK....",
    ".................KBBBBBBBBBBK...",
    ".................KBSSSSSSSSSBK..",
    ".................KBSSSSSSSSSSBK.",
    ".................KBSSSSSSSSWWSBK",
    ".................KBSSSSSSSSWWSBK",
    ".................KBBBBBBBBSWWSBK",
    "..................KKKKKKKBSWWSBK",
    "........................KBSWWSBK",
    "........................KBSWWSBK",
    "........................KBSWWSBK",
    "......................KKKBSWWSBK",
    ".....................KKKKKSWWSBK",
    ".....................KKKKKSWWSBK",
    "....................KKKKKKSWWSBK",
    ".................KKKBBBBBSSWWSBK",
    ".............KKKKBBBBSSSSAAASBBK",
    "..........KKKBBBBSSSSSAAAAAABBK.",
    "......KKKKBBBSSSWWAAAAAAAABBBK..",
    "....KKBBBSSSSWWWAAAAAAABBBBKK...",
    "...KBBBSSWWWWAAAAAASBBBBKKK.....",
    "..KBBSSWWAAAAAAASBBBBKKK........",
    ".KBSSAAAAAAAABBBBBKKK...........",
    "KBSAAAAAASBBBBKKKK..............",
    "KBCCAASBBBBKKK..................",
    "KBCCSSBBKKK.....................",
    "KBCCSSBK........................",
    "KBCCSSBK........................",
    "KBCCSSBK........................",
    "KBCCSSBK........................",
    "KBSSSSBK........................",
    "KBSSSSBK........................",
    "KBBBBBBK........................",
    ".KKKKKK........................."
  ] };

  const roller = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABBBKKK...",
    "..KKKCCCCCCCCCCCCCCWWWWWWWWWWWWWWWCCCBAAABKKK..",
    ".KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBAAWWABKKK.",
    "KKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBAAAWWAABKK.",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBAAADDCABKK.",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAADDCCCAKKK",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBAAADCCCCCBKK",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBAADDCCCSCBKK",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBAADDCCSSSBKK",
    "KKACCCCCCCCCCCCCCCCCCnnnnnnnnnnnnnBAADDDSSSSSKK",
    "KKAnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBSAADDDSSSBKK",
    "KKAnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBAADDDDSBKKK",
    "KKACnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBSAADDDSBKK.",
    "KKSAnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBSSAAASSBKK.",
    "KKKSAnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnBSSSSSBKKK.",
    ".KKKSnAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSSSBKKK..",
    "..KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKKK...",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const grip = { x: 13, y: 30, rows: [
    "...KKKKKKKKKKKK...",
    "..KaaaaaaaaaaaaK..",
    ".KabWWWWcccccbbaK.",
    "KabbWWWWcccccbbbaK",
    "KabbcccccccccbbbaK",
    ".KabbbbbbbbbbbbaK.",
    "..KaaaaaaaaaaaaK..",
    "...KaaaaaaaaaaK...",
    "...KdnnddcccbaK...",
    "..KcdnnddccccbaK..",
    ".KbcdnnddccccbbaK.",
    ".KbcdnnddccccbbaK.",
    ".KbcdnnddccccbbaK.",
    ".KbcdnnddccccbbaK.",
    ".KbcdddddccccbbaK.",
    ".KbcdddddBcccbbaK.",
    ".KbcddddKKKccbbaK.",
    ".KbcdddB..KBcbbaK.",
    ".KabcccD..KDbbaaK.",
    "..KabcccDDDbbaaK..",
    "...KabcccDbbaaK...",
    "....KabbbbbaaK....",
    ".....KaaaaaaK.....",
    "......KKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const dy = Math.round(2.3 * Math.sin(phase));
    paint(rod, 0, dy);
    paint(roller, 0, dy);
    for (let i = 0; i < 2; i++) {
      const y = 1 + ((i * 7 + 14 + Math.round(5 * Math.sin(phase))) % 14);
      const c = y <= 7 ? "C" : "A";
      span(4 + i, y + dy, 29, c);
      span(10 + i, y + 1 + dy, 4, c);
    }
    const x = 37 + Math.round(3 * Math.cos(phase));
    const y = 8 + dy + Math.round(6 * Math.sin(phase));
    dot(x, y, "W");
    paint(grip, 0, dy);
    return canvas;
  };
})();
return paintroller_16bit;
},
function(){
const soccerball_16bit = (() => {
  // サッカーボール　12fps・96コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d162b", D: "#3b354a", B: "#565572", S: "#8386a4",
    A: "#a7b2cc", C: "#dde5f5", W: "#fffefb", a: "#261f36"
  };

  const leather = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKK...................",
    "..............KKKKKKKKCCCCCCCASKKKKKKKK................",
    "............KKKKKKCCWWWWWWWCCCCCCASKKKKKK..............",
    "...........KKKKCWWWWWWWWWWWWWWWCCCCCASKKKKK............",
    ".........KKKKCWWWWWWWWWWWWWWWWWWWCCCCCASKKKK...........",
    "........KKKKWWWWWWWWWWWWWWWWWWWWWWWCCCCASSKKK..........",
    ".......KKKCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASKKK.........",
    "......KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASKKK........",
    ".....KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASKKK.......",
    "....KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASKKK......",
    "....KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASKKK.....",
    "...KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASKKK....",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSKK....",
    "..KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASKKK...",
    "..KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSKK...",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASKKK..",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSKK..",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASKKK.",
    "KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASSKK.",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSKK.",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSKK.",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASKKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSKK",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASSKK",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASSKK",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASSKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASSKK",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASSKK",
    "KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASSSKK",
    "KKBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASSBKK",
    "KKKACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASSKKK",
    ".KKACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASSKK.",
    ".KKSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASSSKK.",
    ".KKBAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAASSBKK.",
    ".KKKSACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASSSKKK.",
    "..KKBAACCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAASSBKK..",
    "..KKBSAACCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASSSBKK..",
    "..KKKBAAACCCCCCCWWWWWWWWWWWWWWWCCCCCCCCCCCAAAAASSBKKK..",
    "...KKBSAAACCCCCCCCCCWWWWWWWCCCCCCCCCCCCCCAAAAASSSBKK...",
    "...KKKBSAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSBKKK...",
    "....KKKBSAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSBKKK....",
    ".....KKBBSAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAASSSBBKK.....",
    ".....KKKBBSAAAAAAACCCCCCCCCCCCCCCAAAAAAAAASSSBBKKK.....",
    "......KKKBBSSAAAAAAAAACCCCCCCAAAAAAAAAAASSSSBBKKK......",
    ".......KKKBBSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBKKK.......",
    "........KKKBBSSSAAAAAAAAAAAAAAAAAAAAASSSSSBBKKK........",
    ".........KKKBBBSSSSAAAAAAAAAAAAAAASSSSSSBBBKKK.........",
    "..........KKKKBBBSSSSSSAAAAAAASSSSSSSSBBBKKKK..........",
    "...........KKKKBBBBBSSSSSSSSSSSSSSSBBBBBKKKK...........",
    ".............KKKKBBBBBBBSSSSSSSBBBBBBBKKKK.............",
    "..............KKKKKKBBBBBBBBBBBBBBBKKKKKK..............",
    "................KKKKKKKKBBBBBBBKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  // 切頂二十面体の各面を、中心からの距離で割った法線で表す。
  const panels = [];
  const z = 1 / Math.sqrt(5);
  const north = [0, 0, 1], south = [0, 0, -1];
  const belt = Array.from({ length: 10 }, (_, k) => {
    const a = Math.PI * (k / 5 + .5);
    return [Math.cos(a) * 2 * z, Math.sin(a) * 2 * z, k % 2 ? -z : z];
  });
  for (const p of [north, south, ...belt]) {
    panels.push([...p.map(v => 3 * v / (2 + z)), true]);
  }
  function hexagon(p, q, r) {
    panels.push([...p.map((v, i) => (v + q[i] + r[i]) / (1 + 2*z)), false]);
  }
  for (let i = 0; i < 10; i++) {
    const a = belt[i], b = belt[(i + 2) % 10];
    hexagon(a, b, i % 2 ? south : north);
    hexagon(a, b, belt[(i + 1) % 10]);
  }

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 96;
    const angle = t * Math.PI / 48;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const lift = Math.round(3 * Math.max(0, 1 - ((t % 48 - 14) / 9) ** 2));
    leather.rows.forEach((row, j) => {
      const y = leather.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = leather.x + i;
        const tone = row[i];
        if (tone === "." || tone === "K") {
          dot(x, y - lift, tone);
          continue;
        }
        const u = (x - 25) / 25.4, v = (y - 25) / 25.4;
        const w = Math.sqrt(Math.max(0, 1 - u*u - v*v));
        const a = u*cos - w*sin, b = u*sin + w*cos;
        let best = -1, second = -1, black = false;
        for (const [nx, ny, nz, pentagon] of panels) {
          const score = nx*a + ny*v + nz*b;
          if (score > best) {
            second = best;
            best = score;
            black = pentagon;
          } else if (score > second) second = score;
        }
        const dark = tone === "W" ? "D" : tone === "C" ? "a" : "K";
        const seam = best - second < .025 + .027 * (1 - w);
        dot(x, y - lift, black ? dark : seam ? "B" : tone);
      }
    });
    return canvas;
  };
})();
return soccerball_16bit;
},
function(){
const baseball_16bit = (() => {
  // 野球ボール　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#22192c", B: "#6b5a73", S: "#9c909e", A: "#cdc5c6",
    C: "#f1e8dc", W: "#fffcf0", M: "#94273a", E: "#d12434",
    R: "#fc444b"
  };

  const leather = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKKK.......................",
    "................KKKKKKKKKKKKKKKKKKKK...................",
    "..............KKKKKKKWWWWWWWCASKKKKKKKK................",
    "............KKKKKWWWWWWWWWWWWWWWCASKKKKKK..............",
    "...........KKKKWWWWWWWWWWWWWWWWWWWCCASKKKKK............",
    ".........KKKKWWWWWWWWWWWWWWWWWWWWWWWCCASKKKK...........",
    "........KKKKWWWWWWWWWWWWWWWWWWWWWWWWWCCASSKKK..........",
    ".......KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKKK.........",
    "......KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKKK........",
    ".....KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKKK.......",
    "....KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKKK......",
    "....KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKKK.....",
    "...KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAASKKK....",
    "..KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASSKK....",
    "..KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASKKK...",
    "..KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASSKK...",
    ".KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAASKKK..",
    ".KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSKK..",
    ".KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASKKK.",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAASSKK.",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSKK.",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSKK.",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASKKK",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASSKK",
    "KKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSKK",
    "KKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSKK",
    "KKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSKK",
    "KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAASSKK",
    "KKACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASSKK",
    "KKSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSSKK",
    "KKBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASSBKK",
    "KKKACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASSKKK",
    ".KKACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASSKK.",
    ".KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASSSKK.",
    ".KKBAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAASSBKK.",
    ".KKKSACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASSSKKK.",
    "..KKBAACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAASSBKK..",
    "..KKBSAACCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAASSSBKK..",
    "..KKKBAAACCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAAASSBKKK..",
    "...KKBSAAACCCCCCCWWWWWWWWWWWWWWWCCCCCCCCCAAAAASSSBKK...",
    "...KKKBSAAAACCCCCCCCCWWWWWWWCCCCCCCCCCCAAAAAASSSBKKK...",
    "....KKKBSAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSBKKK....",
    ".....KKBBSAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAASSSBBKK.....",
    ".....KKKBBSAAAAAAACCCCCCCCCCCCCCCAAAAAAAAASSSBBKKK.....",
    "......KKKBBSSAAAAAAAAACCCCCCCAAAAAAAAAAASSSSBBKKK......",
    ".......KKKBBSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBKKK.......",
    "........KKKBBSSSAAAAAAAAAAAAAAAAAAAAASSSSSBBKKK........",
    ".........KKKBBBSSSSAAAAAAAAAAAAAAASSSSSSBBBKKK.........",
    "..........KKKKBBBSSSSSSAAAAAAASSSSSSSSBBBKKKK..........",
    "...........KKKKBBBBBSSSSSSSSSSSSSSSBBBBBKKKK...........",
    ".............KKKKBBBBBBBSSSSSSSBBBBBBBKKKK.............",
    "..............KKKKKKBBBBBBBBBBBBBBBKKKKKK..............",
    "................KKKKKKKKBBBBBBBKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  const stitches = { x: 7, y: 7, rows: [
    "ME............................MR..ME.",
    ".MRR..........................MMRME..",
    "MEEERRMM.......................MMRE..",
    ".EEEEMMM........................MERE.",
    "...ME.......................MR.ME.EEM",
    "....RR......................MMRM...EE",
    "..MEEERRMM...................MMRE....",
    "...EEEEMMM...................MEERE...",
    ".....ME...................MR.ME.EEM..",
    "......RR..................MMRM...EE..",
    "....MEEERRMM...............MMRE......",
    ".....EEEEMMM................MERE.....",
    ".......ME..................ME.EEM....",
    ".......MERRMM............MRRE..EE....",
    ".......RREMMM............MMMRR.......",
    ".....MEEEEM................MEEEM.....",
    "......EEE..................MEEEE.....",
    ".......MERRMM............MRRE........",
    ".......RREMMM............MMMRR.......",
    ".....MEEEEM................MEEEM.....",
    "......EEE..................MEEEE.....",
    ".......MERRMM............MRRE........",
    ".......RREMMM............MMMRR.......",
    ".....MEEEEM................MEEEM.....",
    "......EEERMM...............MEEEE.....",
    "......MERMMM................MRR......",
    "......MREMM...............MRREEEM....",
    "......REE.................MMMEEEE....",
    "....MEERMM...................ME......",
    ".....ERMMM...................MERR....",
    "....MREMM...................MRREEEM..",
    "....REE.....................MMMEEEE..",
    "..MEERMM.......................ME....",
    "..MERMMM........................MRR..",
    "..MREMM.......................MRREEEM",
    ".MREE.........................MMMEEEE",
    "MEEE..............................ME.",
    ".EE.................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const turn = Math.max(0, Math.min(1, (t - 4) / 42));
    const angle = Math.PI * (1 - Math.cos(turn * Math.PI));
    paint(leather);
    tilt(stitches, 25, 25, angle);
    return canvas;
  };
})();
return baseball_16bit;
},
function(){
const baseballbat_16bit = (() => {
  // 野球バット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#efa85a", I: "#ffd790", F: "#ffe6a9"
  };

  const bat = { x: -2, y: -2, rows: [
    "...........................................KKKKKKKK.......",
    "..........................................KKKKKKKKKK......",
    "........................................KKKKHHHHHHKKK.....",
    ".......................................KKKKHHOOOOJHKKK....",
    "......................................KKKHHOTTIOTOJHKKK...",
    "....................................KKKKHHOTFFIIOTTJHKKK..",
    "...................................KKKKHOTIFFFIITOTOJHKKK.",
    "..................................KKKHHTIIFFFIIITTOOJJHKKK",
    ".................................KKKHHTIIFFFIIITTTTOOJJHKK",
    ".................................KKHHTIIFFFIIITTTTTTOOJHKK",
    "................................KKKHTIIFFFIIITTTTOTTOOOHKK",
    "...............................KKKHHTIFFFIITTTTTOTTTOOJHKK",
    "...............................KKHHTIFFFIITTTTOOTTTOOOJHKK",
    "..............................KKKHTIFFFITTTTTOTTTJOOOJHKKK",
    ".............................KKKHTIIFFITTTTTOTTJJOOOJHKKK.",
    "............................KKKHTIIIIITTTTOOTTJOOOOJHHKK..",
    "............................KKHHIIIIOTTTTOTTTJOOOJJHHKKK..",
    "...........................KKKHTIIIOTTTTOTTJJOOOJJHHKKK...",
    "..........................KKKHTIIIOTTTOOTTJTOOOJJHHKKK....",
    "..........................KKHTIIIIOTTOTTTTOOOJJHHHKKK.....",
    ".........................KKKTIIIIOTTOTTTTOOOJJHHKKKK......",
    "........................KKKHIIIIOTOOTTTIOOOJJHHKKKK.......",
    ".......................KKKHTIIIOTOTTTTIOOJJHHHKKK.........",
    ".......................KKHTIIIITTTTTIIOOJJHHKKKK..........",
    "......................KKKTIIIITTTTTIOOOJHHHKKKK...........",
    ".....................KKKTIIIITTTTTIOOJJHHHKKK.............",
    "..................KKKKKHIIIITTTTTIOOJHHHKKKK..............",
    ".................KKKKKHIIIITTTTIIOOJHHHKKKK...............",
    "................KKKHKKTIIITTTTIOOJJHHKKKK.................",
    "...............KKKHHHTIIITTTTIOOJHHHKKKK..................",
    "..............KKKHHJHHIITTTTOOOJHHHKKK....................",
    "..............KKHHHOOHHTTTTOOJJHHKKKK.....................",
    ".............KKKHJOHOJHTTTOOJJHHKKKK......................",
    "............KKKHJOOOHJJHTOOJJHHKKK........................",
    "...........KKKHHOOOJJHJJHOJJHHKKK.........................",
    "..........KKKHJOHOJJJJHHHHJHHKKK..........................",
    ".........KKKHHOOOHJJJJHHHJHKKKK...........................",
    "........KKKHHOOOJJHJJHHHJHKKKK............................",
    "........KKHHOOOJJJJHHHHJHKKK..............................",
    ".......KKKHOHOJJJJJHHHHHKKK...............................",
    "......KKKHJOOHJJJJJHHHHKKK................................",
    ".....KKKHJJJJJHJJJHHHHKKK.................................",
    "...KKKKOJJJJJJJHJHHHHKKK..................................",
    "..KKKKOOOJJJJJJJHHHKKKK...................................",
    ".KKKHOOOOOJJJJJHHHKKKK....................................",
    "KKKHOIIOOOOJJJHHHKKK......................................",
    "KKHOOIIIOOOOJHHHKKK.......................................",
    "KKKHOOIIIOOOOHHHKK........................................",
    ".KKHOOOIITOOOOHHKK........................................",
    ".KKKHOOOTTTOOOOHKK........................................",
    "..KKKHOOOTTTOOJHKK........................................",
    "...KKHHOOOTTTOHKKK........................................",
    "...KKKHOOOOTTHKKK.........................................",
    "....KKKKOOOOHKKK..........................................",
    ".....KKKKKHHKKK...........................................",
    ".......KKKKKKK............................................",
    ".........KKKK............................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const swing = pulse(t, 7, 19, 21, 35);
    bat.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = bat.x + i;
        const rotate = Math.round(Math.max(x - 7, 0) * .135 * swing);
        dot(x, bat.y + j + rotate, row[i]);
      }
    });
    return canvas;
  };
})();
return baseballbat_16bit;
},
function(){
const fieldglove_16bit = (() => {
  // 野球グローブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#391725", H: "#642627", J: "#914020",
    O: "#ca6328", T: "#f59641", I: "#ffe19c"
  };

  const palm = { x: 1, y: 3, rows: [
    "...........................KKKKK..................",
    ".....................KKKKKKKKKKKK.................",
    ".................KKKKKKKKKKKHHHKKKK...............",
    "...............KKKKKKKHHHHHHHHJJKKKK..............",
    ".............KKKKKHHHHHHHHJJJJJJJHKKK.............",
    "............KKKKHHHHHHJJJJJJJJJJJJHKKK............",
    "..........KKKKHHHHJJJJJJJJJJJJJJJJHHKKKK..........",
    ".......KKKKKKHHJJJJJJJJJJJJJJJJJJJJHHKKKK.........",
    "......KKKKKJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKK........",
    ".....KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKK.......",
    "....KKKHJJJJJJJJJJJJOOOOOOOOOOOOJJJJJJHHHKKK......",
    "....KKHHJJJJJJJJJJOOOOOOOOOOOOOOOJJJJJHHHHKK......",
    "...KKKHJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJHHHKKK.....",
    "...KKHHJJJJJJOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHKK.....",
    "...KKHHJJJJJOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHKKK....",
    "...KKHHJJJJJOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHKKK...",
    "..KKKHJJJJJOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHHKK...",
    "..KKHHJJJJJOOOOOOOOOOHHHOOOOOOOOOOOOJJJJJJHHHKKK..",
    "..KKHHJJJJOOOOOOOOOHJHHHHHHHHOOOOOOOJJJJJJHHHHKK..",
    "..KKHHJJJJOOOOOOOHJJJJJHHHHHHHHHOOOOOJJJJJHHHHKKK.",
    ".KKKHJJJJOOOOOOOHJJJJJJHHHHHHHHOOOOOOJJJJJJHHHHKK.",
    ".KKHHJJJJOOOOOHHJJJJJJHHHHHHHOOOOOOOOOJJJJJHHHHKKK",
    ".KKHHJJJOOOOHHJJJJJJJJHHHHHHOOOOOOOOOOJJJJJHHHHHKK",
    ".KKHHJJJOOOHHJJJJJJJJHHHHHOOOOOOOOOOOOOJJJJJHHHHKK",
    "KKKHJJJOOOOJJJJJJJJJJHHHHHOOOOOOOOOOOOOJJJJJHHHKKK",
    "KKHHJJJOOOJJJJJJJJJJHHHHHOOOOOOOOOOOOOJJJJJJJHHKK.",
    "KKHHHJOOOOOJJJJJJJJJJHHHHOOOOOOOOOOOOOJJJJJJJHHKK.",
    "KKKHHJJOOOOOJJJJJJJJJHHHOOOOOOOOOOOOOJJJJJJJJHHKK.",
    ".KKHHHJOOOOOOJJJJJJJJJHHOOOOOOOOOOOOJJJJJJJJHHKKK.",
    ".KKKHHJJOOOOOJJJJJJJJJHOOOOOOOOOOOOOJJJJJJJJHHKK..",
    "..KKHHHJOOOOOOJJJJJJJJJHOOOOOOOOOOOJJJJJJJJHHHKK..",
    "..KKKHHHJOOOOOOJJJJJJJJHHOOOOOHHHOOJJJJJJJJHHKKK..",
    "...KKHHHJOOOHHOOOOOJJJJJHHOHHHHHHHHJJJJJJJHHHKK...",
    "...KKKHHHJOOHHOHOOOOOOHHHHHHHHHOOHHHHJJJJJHHHKK...",
    "....KKHHHHOOHHOOOHHOOOHHHHHOOOOOOOOHHHHJJJHHKKK...",
    "....KKKHHHJOHHOOOOOHHHHOOOOOOTTTTTOOOHHJJHHHKK....",
    ".....KKHHHHOHHOOOOOOOOTTTTTTTTTTTTOOOHJJJHHHKK....",
    ".....KKKHHHJOHHOOOTTTTTTTTTTTTOOHHOOHHJJHHHHKK....",
    "......KKHHHHJHHOOHHTTTTOOOOOOOOOHHOOHHJJHHHKKK....",
    "......KKKHHHHHHOOHHOOOOOOOOOOOOOHHOHHJJHHHHKK.....",
    ".......KKHHHHHHOOHHOOOOOOOOOOOOOOOOHHJJHHHKKK.....",
    ".......KKKHHHHHOOOOOOOOOOOOOOHHHOOHHJHHHHKKK......",
    "........KKKHHHHHOOOOOOOHHHHHHOOOOOHHHHHKKKK.......",
    ".........KKKHHHHHOOHHHHOOOOOOOOHHHHHHHKKKK........",
    "..........KKKHHHHHHOOOOOOOOHHHHHHHHHHKKK..........",
    "...........KKKHHHHHHOOOHHHHHHHHHHHHKKKK...........",
    "............KKKKHHHHHHHHHHHHHHHHHHKKKK............",
    ".............KKKKHHHHHHHHHHHHHKKKKKK..............",
    "...............KKKHHHHKKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKK...................",
    ".................KKKKKK..........................."
  ] };

  const web = { x: 27, y: 4, rows: [
    ".......K..............",
    "......KHKK............",
    ".....KHHHHKK..........",
    "....KHHHOHHHK.........",
    "...KHHHHHOOHHKK.......",
    "..KHHHHJJJHOHHHKK.....",
    ".KHHHOOTJTTHHOHHHKK...",
    ".KHHOOOTJTTHHHOHHHHK..",
    ".KHOOOOTJTTOHJJJOHHHK.",
    ".KHOHHDDJTTOOTOOHHHHK.",
    ".KHOHHDDDTTOOTOOHHHHK.",
    ".KHOHHJDDTTOOTOOOHHHHK",
    ".KHOOHJTJTTDDOOOOOHHHK",
    ".KHOOOTJJTTDDOOJOOHHK.",
    ".KHOTOTJTTTHDOODOOHHK.",
    ".KHHHTTJTTHHJOODDOHK..",
    "KHHHHDDTTTOHTOODDHHK..",
    "KHHOHDDDTTOOOOOHHHHK..",
    "KHHOOJDDTTTTOOJHHHHK..",
    "KHHOOJJJTTDHTTJOHHHK..",
    "KHHOOJJJTTDDOOTOOHHK..",
    "KHHOOJJJTTDDDDJOOHHK..",
    "KHHHOJJJTTOODDJHHHK...",
    "KHHHHJJJOOOOJJJHKK....",
    "KHHHHHHHOOOHHHKK......",
    ".KKHHHHHHHHHHK........",
    "...KKHHHHHHKK.........",
    ".....KKHHKK...........",
    ".......KK............."
  ] };

  const fingers = { x: -1, y: -1, rows: [
    "...........................KKKKKK....",
    "....................K.....KHHHHHHK...",
    "..................KKHK...KHHJJJOOHK..",
    "................KKHHOHKK.KHJOTTTTOHK.",
    "...............KHHJOOTTHKHHJOTTTTOHK.",
    "...............KHJJTTTTOHHJOTTTTTOOHK",
    "...........KK..KHJOTTTTOJHJOTTTTTOOHK",
    "..........KHHKKHHJTTTTTOHJJOTTTTTOOHK",
    "........KKHJOHHHJOTTTTTTHHOTTITTTOOHK",
    ".......KHHJTTOJHJTTTTTTTHHOTTITTTOJK.",
    "......KHHOOTTTTJJOTTITTTHHOOTTIHHHJK.",
    "......KHOOTTTTTHJJTTTIHHHHOHHHIHHHHK.",
    "......KHOOTTTTTHHHOTHIHHHHOHHHHOOOHK.",
    "....KKKHOTTTTTTTHHHHHHIOHHHOOOOOOJHK.",
    "...KHHKHJTTTITTTHHHHHTOOHHHOOOOOOJHK.",
    "..KHHJHHHOTTTIHHHHHOTOOOHHHOOOOOOJHK.",
    ".KHJJTJHHOOOHIHHHHHOOOOOOHHOOOOOOJHK.",
    "KHJJTTTOHOHHHHIOOHHOOOOOOHHOOOOOJHK..",
    "KHJOTTTTHHHHHOOOOHHOOOOOOHHOOOOOJHK..",
    "KHJTTITTOHHOOOOOOHHHOOOOOHHHOOOOJHK..",
    "KHJOTITTOHHHOOOOOOHHOOOOOHHHOOOJHHK..",
    "KHJJTTIHHHHHHOOOOOHHHOOOOHHHOOJHHK...",
    "KHJJOHIHHHHHHHOOOOHHHOOOOHHHOJHHK....",
    "KHJHHHHHOOHHHHOOOOHHHHOOOHHJJHHK.....",
    "KHJHHHOOOOHHHHJOOOOHHHOOJHJJHHHK.....",
    "KHHJJOOOOOHHHHHOOOOHHHHJJJHHHHK......",
    ".KHJJJOOOOOHHHHJOOOJJJJJHHHHHK.......",
    ".KHHJJJOOOOHHHHHOJJJJHHHHHHHK........",
    "..KHJJJOOOOHHHHHJJJHHHHHHHHK.........",
    "..KHHJJJOOOOHHHHHJJHHHHHHKK..........",
    "...KHJJJJOOOHHHHHJHHHKKKK............",
    "...KHHJJJOOOOOJJJHHKK................",
    "....KHJJJJOOOOJJHHHK.................",
    "....KHHJJJJOOJJJHHK..................",
    ".....KHJJJJOOJJHHK...................",
    ".....KHHJJJJOJHHHK...................",
    "......KHJJJJJJJHK....................",
    "......KHHJJJJJJHHK...................",
    ".......KHHJJJJJJHHK..................",
    ".......KHHHHJJJJJHK..................",
    "........KHHHHHJJJHHK.................",
    ".........KKHHHHHJJHHK................",
    "...........KKHHHHHHK.................",
    ".............KKHHKK..................",
    "...............KK...................."
  ] };

  const thumb = { x: 26, y: 11, rows: [
    ".....................KK.......",
    "....................KHHKKK....",
    "..................KKHJHHHHK...",
    ".................KHHJJOJHHK...",
    "................KHHJJOTOJJHK..",
    "...............KHHJOOTTTJJHK..",
    "...............KHJOOTTTTTJJHK.",
    "..............KHHJOTTTTTTOJHK.",
    "..............KHHJOITTTTOOJHHK",
    "..............KHHHHITTITOOOJHK",
    "..............KHHHHIHHIOOOOJHK",
    ".............KHHJOIHHHIHHOJJK.",
    ".............KHHJOITTIHHHHHHK.",
    ".............KHJOOTTTIOOHHHHK.",
    "............KHHJOTTTTOOOOJHHK.",
    "...........KKHHJOTTTTOOOJJHK..",
    ".........KKHHJJOTTTTOOOOJJHK..",
    ".......KKHHJJJOTTTTTOOOJJHHK..",
    "......KHHHJJJOTTTTTOODDJHHHK..",
    ".....KHHHJJJOTTTTTTOODDDHHK...",
    "....KHHHJJJOTTTTTTOOJJDDDHK...",
    "....KHHJJOOTTTTTTTOOHHHDDDK...",
    "...KHHHJOOTTTTTTTOOHHHHHDDK...",
    "..KHHHJOOTTTTTTODDHHHJHHKK....",
    ".KHHHJOOTTTTOOOODDDHJHHK......",
    ".KHHJOOTTOOOOOOOJDDDHHHK......",
    "KHHJOOOOOOOOOOOJJJDDDHK.......",
    "KHHJJOOOOOOOOOJJJJJDDK........",
    ".KHHJOOOOOOOJJJJJJHHK.........",
    ".KHHJJOOOOOJJJJJJHHHK.........",
    "..KHJJOOOOJJJJJHHHHK..........",
    "..KHJJJOJJJJJJHHHHK...........",
    "..KHHJJJJJJJHHHHKK............",
    "...KHJJJJJJHHHKK..............",
    "...KHHHJJHHHHK................",
    "....KHHHHHHKK.................",
    ".....KKHHKK...................",
    ".......KK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const squeeze = pulse(t, 6, 16, 21, 34);
    paint(palm);
    bend(web, (j, y) => squeeze * (y - 30) * .17);
    bend(fingers, (j, y) => squeeze * (39 - y) * .14);
    bend(thumb, (j, y) => squeeze * (y - 44) * .32);
    return canvas;
  };
})();
return fieldglove_16bit;
},
function(){
const tennisracket_16bit = (() => {
  // テニスラケット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc"
  };

  const handle = { x: -1, y: 12, rows: [
    "......................KKK..................",
    "..................KKKKBBBK.................",
    ".................KBBBBBBBK.................",
    ".................KBBBBBBK..................",
    ".................KBBBBBBK..................",
    "................KBBBBBBBK..................",
    "................KBBBBBBBK..................",
    "................KBBBBBBK...................",
    "................KBBBBBBK...................",
    "................KBBBBBBK...................",
    "...............KBBcccBK....................",
    "...............KBBcccBK....................",
    "...............KBccccBK....................",
    "...............KBcccBK.....................",
    "..............KBccccBK.....................",
    "..............KBccdcBK..................KK.",
    "..............KBccdcBK...............KKKBBK",
    ".............KBccddBK.............KKKBBBBK.",
    ".............KBccddBK..........KKKBBBBBBK..",
    ".............KBccddBK......KKKKBBBBBBBBBK..",
    "............KBKcddcK.KKKKKKBBBBcccBBBBBK...",
    "............KCCKddBKKBBBBBccccccBBBBBBK....",
    "...........KKCCCSdBBccccdddcccBBBBBBBK.....",
    "..........KKKBCCCKccdddddcccBBBBBBBKK......",
    ".........KKKBSSCCCKdddccccBBBBBKKKK........",
    "........KKKBSSSBCCCKcBBBBBBKKKK............",
    ".......KKKBDSSBBBCCCKBBKKKK................",
    ".......KKSSSDBBBDDCCCKK....................",
    "......KKSSSSBDBDDDDCCK.....................",
    ".....KKDSSBBBBDDDDKKK......................",
    "....KKSSDBBBBDDDDKKK.......................",
    "...KKSSSBDBBDDDDKKK........................",
    "..KKSSSBBDBDDDDKKK.........................",
    ".KKBSSBBBBDDDDKKK..........................",
    "KAADBBBBBDDDKKKK...........................",
    "KAAADBBBDDDKKKK............................",
    ".KAAADBDDDKKK..............................",
    "..KAAADDDKKK...............................",
    "...KAAADKKK................................",
    "....KAAAKK.................................",
    ".....KAAAK.................................",
    "......KAAK.................................",
    ".......KK.................................."
  ] };

  const head = { x: 16, y: -1, rows: [
    "..................KKKKKK.............",
    "...............KKKKKKKKKKKK..........",
    ".............KKKbbbbbbbbbbKKK........",
    "...........KKKbbddddddddddbbKKK......",
    ".........KKKbbdddddaaaadddddbbKK.....",
    "........KKbbdWWaaaaaaaaaaadddbbKK....",
    ".......KKbddWWWaKKKKKKKKKaaacccbKK...",
    "......KKbddWWWKKK.......KKKaaccbbK...",
    ".....KKbddWWWK............KKaaccbKK..",
    "....KKbdWWWWK...............KaaccbK..",
    "....KbdWWWW.................KKaccbKK.",
    "...KKbWWWK...................KaaccbK.",
    "...KbWWWKK...................KKaccbK.",
    "..KKbWWaK.....................KaccbKK",
    "..KbCCCK......................KaacbKK",
    ".KKbCCaK......................KaacbKK",
    ".KbdCCKK......................KaacbKK",
    ".KbCCCK.......................KaacbKK",
    "KKbCCaK.......................KaccbKK",
    "KKCCCaK.......................KaccbK.",
    "KKCCaaK......................KKaccbK.",
    "KKCCaaK......................KaacbKK.",
    "KKbdaaK......................KaccbK..",
    "KKbddaK.....................KadcbKK..",
    ".KbddaKK...................KKdccbK...",
    ".KbddaaK...................KdccbKK...",
    ".KKbddaKK.................KdaccbK....",
    "..KbddaaK...............KKdaccbKK....",
    "..KKbdcaaKK............KKdaccbKK.....",
    "...KbbccaaKKK.......KKKadcccbKK......",
    "...KKbcccaaaKKKKKKKKKaadcccbKK.......",
    "....KKbbcccaaaaaaaaaaadccbbKK........",
    ".....KKbbcccccaaaacccdcbbKKK.........",
    "......KKKbbcccccccccdbbKKK...........",
    "........KKKbbbbbbbbbbKKK.............",
    "..........KKKKKKKKKKKK...............",
    ".............KKKKKK.................."
  ] };

  const strings = { x: 21, y: 4, rows: [
    "..............WA..........",
    "............WWA...........",
    "............WWA......WW...",
    "...........WA.WA....WA.W..",
    "......WA..WA...WA..WA...W.",
    ".......WAWA.....WAWA......",
    "........WA.......WA.......",
    ".......WAWA.....WAWA.....W",
    "..A...WA..WA...WA..WA...WA",
    "..WA.WA....WA.WA....WA.WA.",
    "...WWA......WWA......WWA..",
    "...WWA......WWA......WWA..",
    "..WA.WA....WA.WA....WA.WA.",
    ".WA...WA..WA...WA..WA...WA",
    "WA.....WAWA.....WAWA.....W",
    "A.......WA.......WA.......",
    "WA.....WAWA.....WAWA.....W",
    ".WA...WA..WA...WA..WA...W.",
    "..WA.WA....WA.WA....WA.WA.",
    "...WWA......WWA......WWA..",
    "...WWA......WWA......WW...",
    "..WA.WA....WA.WA....WA....",
    "..A...WA..WA...WA..WA.....",
    ".......WAWA.....WAWA......",
    "........WA.......WA.......",
    ".......WAWA.....W.........",
    "..........WA.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const turn = Math.sin(t * Math.PI / 24);
    const vibration = Math.round(1.8 * Math.sin(t * Math.PI / 3) * pulse(t, 4, 8, 12, 22));
    const skew = (j, y) => Math.max(0, 33 - y) * turn * .086;
    paint(handle);
    bend(strings, (j, y) => skew(j, y) + vibration * Math.max(0, 1 - ((y - 17) / 8) ** 2));
    bend(head, skew);
    return canvas;
  };
})();
return tennisracket_16bit;
}
]);
