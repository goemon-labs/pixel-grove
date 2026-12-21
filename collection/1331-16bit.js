window.pixelBatch("1331-16bit",[
function(){
const hoe_16bit = (() => {
  // 鍬　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
  };

  const tool0 = { x: -2, y: -3, rows: [
    "..................................KKKK...............",
    "................................KKKKKKKK.............",
    "...............................KKKKHHKKKK............",
    "..............................KKKHTOHHHKKK...........",
    "............................KKKKDTTTOOHHKK...........",
    "...........................KKKKDBDTTOOHHKK...........",
    "..........................KKKDDBBBDDOOHKKK...........",
    ".........................KKKDBBBBBBDDOHKK............",
    ".........................KKDBCABBBBBDDKKKK...........",
    ".........................KKDDACCBBBBBDDKKKK..........",
    "........................KKKDDBAAAABBBBDDDKKK.........",
    "........................KKDDDDBAAAABBBDDDDKKK........",
    ".......................KKKDDDDBBBAAADDDBDDDKKK.......",
    ".......................KKHTDDDDBBBDDDBBBSDDDKKK......",
    "......................KKKHTTTDDDDBDDBBBSSSDDDKKK.....",
    ".....................KKKHTTTTOODDDDDBSASSSSBDDKKK....",
    "....................KKKHTTTTOOOHHDDDAAASSSSBBDDKKK...",
    "...................KKKHTTTTTOOOHKDDBAAASSSSSBBDDKKK..",
    "...................KKHTTTTTOOOHHKDDSAAASSSSSSBBDDKK..",
    "..................KKKHTTTTOOOHHKKDDSAAAASSSSSBBDDKK..",
    ".................KKKHTTTTTOOOHKKKDDSAAAASSSSSBBBDKKK.",
    "................KKKHTTTTTOOOHHKKKDBAAAAASSSSSBBBDDKK.",
    "................KKHTTTTTJOOHHKKKKDSAAAAASSSSSSBBDDKK.",
    "...............KKKHTTTTJOOHHKKKKDDSAAAAASSSSSSBBCDKK.",
    "..............KKKHTTTTTJOOHHKKKKDDSAAAASSSSSSSBCCDKK.",
    ".............KKKHTTTTTJOOHHKKKKKDBSAAAASSSSSSSCCCDKKK",
    ".............KKHTIITTJOOHHKKK.KKDBSAAASSSSSSCCCCCCDKK",
    "............KKKHIIITTJOOHKKK..KKDBSAAASSSSSCCCCCCSDKK",
    "...........KKKHTIITTJOOHHKK...KKDBSAASSSSSWWCCCCSSDKK",
    "..........KKKHTIIITJOOHHKKK...KKDBAAASSSSWWWCCCSSSKKK",
    ".........KKKHTIIITJOOHHKKK....KKDBAASSSSWWWCCCSSSKKK.",
    ".........KKHTFIITTJOOHHKK.....KKDSAASSSWWWCCCSSSKKK..",
    "........KKKHFIITTJOOHHKKK.....KKDSASSSWWWCCCSSSKKK...",
    ".......KKKHTFIITJOOHHKKK......KKDSSSCWWWCCCSSSKKK....",
    "......KKKHTFIITTJOHHHKK.......KKDSSCWWWCCCSSSKKK.....",
    "......KKHTIFITTJOOHHKKK.......KKDSCWWWCCCSSSSKK......",
    ".....KKKHTFITTTOOHHKKK........KKDCCWWCCCSSSSKKK......",
    "....KKKHTIIITTOOHHKKK.........KKDSCCCCCSSSSKKK.......",
    "...KKKHTIIITTOOOHHKK..........KKDDDCCCSSSSKKK........",
    "...KKHTIIITTOOOHHKKK..........KKKDDDDSSSSKKK.........",
    "..KKKHTIITTTOOHHKKK............KKKKDDDSSKKK..........",
    ".KKKHTIIITTOOHHHKK..............KKKKKDSKKK...........",
    ".KKHTIIITTOOOHHKKK................KKKKKKK............",
    "KKKHTIITTTOOHHKKK...................KKKK.............",
    "KKHTTTTTTOOHHHKK.....................................",
    "KKHOTTTTOOHHHKKK.....................................",
    "KKKHOTOOOOHHKKK......................................",
    ".KKHOOOOOHHKKK.......................................",
    ".KKKHOOHHHHKK........................................",
    "..KKHHHHHHKKK........................................",
    "..KKKHHHKKKK.........................................",
    "...KKKKKKKK..........................................",
    "....KKKKK............................................"
  ] };

  const tool1 = { x: -2, y: -3, rows: [
    "...................................KKKK...............",
    ".................................KKKKKKK..............",
    "................................KKKKHHKKK.............",
    "...............................KKKHTOHHKKK............",
    "..............................KKKDTTTOOHKKK...........",
    ".............................KKKDBDTTOOHHKK...........",
    "............................KKKDBBBDDOOHHKK...........",
    "...........................KKKBBBBBBDDOHKKK...........",
    "..........................KKKBCABBBBBDDHKK............",
    "..........................KKDDACCBBBBBDDKKK...........",
    "..........................KKDDBAAAABBBBDKKKK..........",
    ".........................KKKDDDBAAAABBBBDDKKK.........",
    "........................KKKDDDDBBBAAADDDDDDKKK........",
    ".......................KKKHDDDDDBBBDDDDBBDDDKKK.......",
    "......................KKKHTTTDDDDDBDBBBBSBDDDKKK......",
    "......................KKHTTTTTODDDDDBBASSSBDDDKK......",
    ".....................KKKHTTTTOOOHDDDAAASSSSBDDKKK.....",
    "....................KKKHTTTTOOOOHKDDAAASSSSBBDDKKK....",
    "...................KKKHTTTTTOOOHKKDSAAASSSSSBBDDKKK...",
    "..................KKKHTTTTTOOOHHKKDSAAAASSSSSBBDDKK...",
    "..................KKHTTTTTOOOHHKKKDSAAAASSSSSBBDDKKK..",
    ".................KKKHTTTTTOOOHKKKKDSAAAASSSSSSBBDDKK..",
    "................KKKHTTTTTOOOHHKKKKSSAAAASSSSSSBBDDKK..",
    "...............KKKHTTTTTJOOHHKKKKDSSAAAASSSSSSBBBDKKK.",
    "...............KKHTTTTTJOOHHKKKKKDSSAAAASSSSSSBBBCDKK.",
    "..............KKKHTTTTTJOOHKKK.KKDSAAAASSSSSSSSBCCDKK.",
    ".............KKKHTIITTJOOHHKK..KKDSAAAASSSSSSSCCCCDKK.",
    "............KKKHTIIITJOOHHKKK..KKDSAAASSSSSSSCCCCCCKKK",
    "...........KKKHTIIITJOOHHKKK...KKDSAAASSSSSSCCCCCCSDKK",
    "...........KKHTTIITTJOOHHKK....KKDSAASSSSSCWWCCCCSSDKK",
    "..........KKKHTIIITJOOHHKKK....KKDSAASSSSCWWWCCCSSSKKK",
    ".........KKKHTFIITJOOHHKKK....KKKSSASSSSWWWWCCSSSSKKK.",
    "........KKKHTFIITJOOHHKKK.....KKDSSASSCWWWWCCSSSSKKK..",
    ".......KKKHTFIITTJOOHHKK......KKDSSSSCWWWCCCSSSSKKK...",
    ".......KKHTTFITTJOOHHKKK......KKDSSSWWWWCCCSSSSKKK....",
    "......KKKHTFIITJOOHHKKK.......KKDSCWWWWCCCSSSSKKK.....",
    ".....KKKHTFIITTOOHHKKK........KKDCCWWCCCSSSSSKKK......",
    "....KKKHTIIITTOOOHHKK.........KKDSCCCCCSSSSKKKK.......",
    "...KKKHTIIITTOOOHHKKK.........KKDDDCCCSSSSKKKK........",
    "...KKHTIIITTTOOHHKKK..........KKKDDDDSSSSKKK..........",
    "..KKKHTIITTTOOHHHKK............KKKKDDDSSKKK...........",
    ".KKKHTIIITTOOOHHKKK.............KKKKKDSKKK............",
    ".KKHTIIITTOOOHHKKK................KKKKKKK.............",
    "KKKHTIITTTOOHHKKK...................KKKK..............",
    "KKHTTTTTTOOHHHKK......................................",
    "KKHOTTTTOOOHHKKK......................................",
    "KKKHOTOOOOHHKKK.......................................",
    ".KKHOOOOOHHKKK........................................",
    ".KKKHOOHHHHKK.........................................",
    "..KKHHHHHHKKK.........................................",
    "..KKKHHHKKKK..........................................",
    "...KKKKKKKK...........................................",
    "....KKKKK............................................."
  ] };

  const tool2 = { x: -2, y: -2, rows: [
    "....................................KKKK..............",
    "..................................KKKKKKK.............",
    ".................................KKKKHHKKK............",
    "................................KKKHTOHHKKK...........",
    "..............................KKKKDTTTOOHKKK..........",
    ".............................KKKKDBDTTOOHHKK..........",
    "............................KKKDDBBBDDOOHHKK..........",
    "...........................KKKDBBBBBBDDOHKKK..........",
    "...........................KKDBCABBBBBDDHKK...........",
    "...........................KKDDACCBBBBBDDKKK..........",
    "..........................KKKDDBAAAABBBBDKKKK.........",
    ".........................KKKDDDDBAAAABBBBDDKKK........",
    ".........................KKHDDDDBBBAAADDDDDDKKK.......",
    "........................KKKHTDDDDBBBDDDDBBDDDKKK......",
    ".......................KKKHTTTTDDDDBDBBBBSBDDDKKK.....",
    "......................KKKHTTTTOOODDDDBBASSSBDDDKK.....",
    ".....................KKKHTTTTTOOOHDDDAAASSSSBDDKKK....",
    "....................KKKHTTTTTOOOHHKDBAAASSSSBBDDKKK...",
    "....................KKHTTTTTOOOHHKKDSAAASSSSSBBDDKKK..",
    "...................KKKHTTTTOOOHHKKKDSAAAASSSSSBBDDKK..",
    "..................KKKHTTTTTOOOHHKKDDSAAAASSSSSBBDDKK..",
    ".................KKKHTTTTTOOOHHKKKDBAAAAASSSSSBBBDKKK.",
    "................KKKHTTTTTJOOHHKKKKDSAAAAASSSSSBBBDDKK.",
    "...............KKKHTTTTTJOOHHKKKKKDSAAAAASSSSSSBBDDKK.",
    "..............KKKHTTTTTJOOHHKKKKKDDSAAAASSSSSSSBBCDKK.",
    "..............KKHTIITTTJOOHHKK.KKDBSAAAASSSSSSSBCCDKK.",
    ".............KKKHIIITTJOOHHKKK.KKDBSAAASSSSSSSCCCCDKKK",
    "............KKKHIIITTJOOHHKKK..KKDSSAAASSSSSSCCCCCCDKK",
    "...........KKKHTIITTJOOHHKKK...KKDSSAASSSSSSCCCCCCSDKK",
    "..........KKKHTIIITJOOOHHKK....KKDSAAASSSSCWWCCCCSSDKK",
    ".........KKKHTFIITJOOOHHKKK....KKDSAASSSSCWWWCCCSSSKKK",
    ".........KKHTFIITTJOOHHKKK....KKKDSAASSSWWWWCCSSSSKKK.",
    "........KKKHFIITTJOOHHKKK.....KKDBSASSCWWWWCCSSSSKKK..",
    ".......KKKHTFITTJOOHHHKK......KKDBSSSCWWWCCCSSSSKKK...",
    "......KKKHTFIITJOOOHHKKK......KKDSSSWWWWCCCSSSSKKK....",
    ".....KKKHTFIITTOOOHHKKK.......KKDSCWWWWCCCSSSSKKK.....",
    "....KKKHTIIITTOOOHHKKK........KKDCCWWCCCSSSSSKKK......",
    "....KKHTIIITTTOOHHKKK.........KKDSCCCCCSSSSKKKK.......",
    "...KKKHIIITTTOOHHHKK..........KKDDDCCCSSSSKKKK........",
    "..KKKHTIITTTOOOHHKKK..........KKKDDDDSSSSKKK..........",
    ".KKKHTIIITTOOOHHKKK............KKKKDDDSSKKK...........",
    ".KKHTIIITTTOOHHKKK..............KKKKKDSKKK............",
    "KKKHTIITTTOOHHHKK.................KKKKKKK.............",
    "KKHTTTTTTOOHHHKKK...................KKKK..............",
    "KKHOTTTTOOOHHKKK......................................",
    "KKKHOTOOOOHHKKK.......................................",
    ".KKHOOOOOHHHKK........................................",
    ".KKKHOOHHHHKKK........................................",
    "..KKHHHHHHKKK.........................................",
    "..KKKHHHKKKK..........................................",
    "...KKKKKKKK...........................................",
    "....KKKKK............................................."
  ] };

  const tool3 = { x: -2, y: -1, rows: [
    ".....................................KKKK.............",
    "...................................KKKKKKK............",
    "..................................KKKKHHKKK...........",
    ".................................KKKHTOHHKKK..........",
    "...............................KKKKDTTTOOHKKK.........",
    "..............................KKKKDBDTTOOHHKK.........",
    ".............................KKKDDBBBDDOOHHKK.........",
    "............................KKKDBBBBBBDDOHKKK.........",
    "............................KKDBCABBBBBDDHKK..........",
    "...........................KKKDDACCBBBBBDDKKK.........",
    "...........................KKDDDBAAAABBBBDKKKK........",
    "..........................KKKDDDDBAAAABBBBDDKKK.......",
    ".........................KKKHTDDDBBBAAADDDDDDKKK......",
    "........................KKKHTTTDDDBBBDDDDBBDDDKKK.....",
    ".......................KKKHTTTTTODDDBDBBBBSBDDDKKK....",
    "......................KKKHTTTTTOOODDDDBBASSSBDDDKK....",
    "......................KKHTTTTTOOOHHDDBAAASSSSBDDKKK...",
    ".....................KKKHTTTTOOOOHKKDBAAASSSSBBDDKKK..",
    "....................KKKHTTTTOOOOHHKDDSAAASSSSSBBDDKKK.",
    "...................KKKHTTTTTOOOHHKKDBAAAASSSSSSBBDDKK.",
    "..................KKKHTTTTTOOOHHKKKDSAAAASSSSSSBBDDKK.",
    ".................KKKHTTTTTJOOHHKKKDDSAAAASSSSSSBBDDKK.",
    "................KKKHTTTTTJOOHHKKKKDSSAAAASSSSSSBBBDKK.",
    "...............KKKHTTTTTJOOOHHKKKKDSSAAAASSSSSSBBBDKKK",
    "..............KKKHIITTTJOOOHHKKKKDDSSAAASSSSSSSBBCDDKK",
    ".............KKKHIIITTJOOOHHKKKKKDBSAAAASSSSSSSBCCDDKK",
    ".............KKHIIITTJOOOHHKKK.KKDBSAAASSSSSSSCCCCBDKK",
    "............KKKHIITTTJOOHHKKK..KKDSSAAASSSSSSCCCCCCDKK",
    "...........KKKHIIITTJOOHHHKK...KKDSSAASSSSSSCCCCCCSDKK",
    "..........KKKHFIITTJOOHHHKKK...KKDSSAASSSSCWWCCCCSSDKK",
    ".........KKKHFIITTJOOOHHKKK....KKDSAASSSSCWWWCCCSSSKKK",
    "........KKKHFIITTJOOOHHKKK....KKKDSAASSSWWWWCCSSSSKKK.",
    ".......KKKHTFITTJOOOHHKKK.....KKDBSASSCWWWWCCSSSSKKK..",
    "......KKKHTFIITJOOOHHKKK......KKDBSSSCWWWCCCSSSSKKK...",
    ".....KKKHTFIITTOOOHHHKK.......KKDSSSWWWWCCCSSSSKKK....",
    ".....KKHTIIITTTOOHHHKKK.......KKDSCWWWWCCCSSSSKKK.....",
    "....KKKHIIITTTOOOHHKKK........KKDCCWWCCCSSSSSKKK......",
    "...KKKHIIITTTOOOHHKKK.........KKDSCCCCCSSSSKKKK.......",
    "..KKKHTIITTTOOOHHKKK..........KKDDDCCCSSSSKKKK........",
    ".KKKHTIIITTOOOHHHKK...........KKKDDDDSSSSKKK..........",
    ".KKHTIIITTTOOHHHKKK............KKKKDDDSSKKK...........",
    "KKKHTIITTTOOHHHKKK..............KKKKKDSKKK............",
    "KKHTTTTTTOOOHHKKK.................KKKKKKK.............",
    "KKHOTTTTOOOHHKKK....................KKKK..............",
    "KKKHOTOOOOHHKKK.......................................",
    ".KKHOOOOOHHHKK........................................",
    ".KKKHOOHHHHKKK........................................",
    "..KKHHHHHHKKK.........................................",
    "..KKKHHHKKKK..........................................",
    "...KKKKKKKK...........................................",
    "....KKKKK............................................."
  ] };

  const tool4 = { x: -2, y: -1, rows: [
    "......................................KKKK.............",
    "....................................KKKKKKK............",
    "...................................KKKKHHKKK...........",
    "..................................KKKHTHHHKKK..........",
    "................................KKKKDTTTOHHKK..........",
    "...............................KKKKDBDTTOOHKKK.........",
    "..............................KKKDDBBBDOOOHHKK.........",
    ".............................KKKDBBBBBBDOOHHKK.........",
    ".............................KKDBCABBBBBDOHKKK.........",
    ".............................KKDBACCBBBBDDHKK..........",
    "............................KKKDDBAAAABBBDKKKK.........",
    "...........................KKKDDDBBAAAABBBDKKKK........",
    "..........................KKKHDDDDBBBAAABDDDDKKK.......",
    ".........................KKKHTTDDDBBBDDDDDDDDDKKK......",
    "........................KKKHTTTTDDDDBDBBBBBDDDDKK......",
    ".......................KKKHTTTTTOODDDDBBBSSBDDDKKK.....",
    "......................KKKHTTTTTOOOODDDAAASSSBDDDKKK....",
    ".....................KKKHTTTTTOOOOHHDBAAASSSSBDDDKKK...",
    "....................KKKHTTTTTOOOOHHKDSAAASSSSBBDDDKK...",
    "...................KKKHTTTTTOOOOHHKKDSAAASSSSSBBDDKKK..",
    "..................KKKHTTTTTOOOOHHKKDDSAAAASSSSSBBDDKK..",
    "..................KKHTTTTTTOOOHHKKKDBAAAAASSSSSBBDDKK..",
    ".................KKKHTTTTTJOOOHHKKKDSAAAAASSSSSBBBDKKK.",
    "................KKKHTTTTTJOOOHHKKKKDSAAAAASSSSSBBBDDKK.",
    "...............KKKHTTTTTJOOOHHKKKKDDSAAAAASSSSSSBBDDKK.",
    "..............KKKHTIITTJOOOHHKKKKKDBSAAAASSSSSSSBBCDKK.",
    ".............KKKHTIIITJOOOHHKKK.KKDSSAAAASSSSSSSCCCDKK.",
    "............KKKHTIIITJOOOHHKKK..KKDSSAAASSSSSSSCCCCDKKK",
    "...........KKKHTIIITJOOOHHKKK..KKKDSSAAASSSSSCCCCCCCDKK",
    "..........KKKHTFIITJOOOHHHKK...KKDBSAAASSSSSCCCCCCCSDKK",
    ".........KKKHTFIITJOOOHHHKKK...KKDBSAASSSSCCWWCCCSSSDKK",
    "........KKKHTFIITJOOOHHHKKK....KKDSSAASSCCWWWWCCSSSSKKK",
    ".......KKKHTFIITJOOOOHHKKK.....KKDSSASSCWWWWWCCSSSSKKK.",
    ".......KKHTFIITJTOOOHHKKK......KKDSSSCWWWWWCCSSSSSKKK..",
    "......KKKHFIIITTOOOHHKKK......KKKDSSWWWWWCCCSSSSKKKK...",
    ".....KKKHTIIITTOOOHHKKK.......KKDSCWWWWCCCSSSSSKKKK....",
    "....KKKHTIIITTOOOHHHKK........KKDCCWWCCCCSSSSSKKK......",
    "...KKKHTIIITTOOOHHHKKK........KKDSCCCCCCSSSSKKKK.......",
    "..KKKHTIIITTOOOHHHKKK.........KKDDDCCCSSSSSKKKK........",
    ".KKKHTIIITTTOOHHHKKK..........KKKDDDDSSSSSKKK..........",
    ".KKHTIIITTTOOHHHKKK............KKKKDDDSSKKKK...........",
    "KKKHTIITTTOOOHHKKK..............KKKKKDSKKKK............",
    "KKHTTTTTTOOOHHKKK.................KKKKKKK..............",
    "KKHOTTTTOOOHHKKK....................KKKK...............",
    "KKKHOTOOOOHHHKK........................................",
    ".KKHOOOOOHHHKKK........................................",
    ".KKKHOOHHHHKKK.........................................",
    "..KKHHHHHHKKK..........................................",
    "..KKKHHHKKKK...........................................",
    "...KKKKKKKK............................................",
    "....KKKKK.............................................."
  ] };

  const tool5 = { x: -2, y: 0, rows: [
    ".......................................KKKK............",
    ".....................................KKKKKKK...........",
    "....................................KKKKHHKKK..........",
    "...................................KKKHTOHHKKK.........",
    ".................................KKKKDTTTOOHKKK........",
    "................................KKKKDBDTTOOHHKK........",
    "...............................KKKDDBBBDDOOHKKK........",
    "..............................KKKDBBBBBBDDOHKK.........",
    "..............................KKDBCABBBBBDDKKK.........",
    ".............................KKKDBACABBBBDDKKK.........",
    "............................KKKDDDBAAABBBBDDKK.........",
    "...........................KKKHDDDBBAAABBBBDKKK........",
    "..........................KKKHDDDDDBBAAABBDDDKKK.......",
    ".........................KKKHTTDDDDBBBDDDDBBDDKKK......",
    "........................KKKHTTTTTDDDDBDBBBBSBDDKKK.....",
    ".......................KKKHTTTTTOOODDDDBBASSSBDDKKK....",
    "......................KKKHTTTTTOOOOHDDBAAASSSBBDDKK....",
    ".....................KKKHTTTTTOOOOHKKDBAAASSSSBDDKKK...",
    "....................KKKHTTTTTOOOOHKKDDSAAASSSSSBDDKKK..",
    "...................KKKHTTTTTTOOOHKKKDBAAAASSSSSBBDDKKK.",
    "...................KKHTTTTTTOOOHKKKKDSAAAASSSSSSBBDDKK.",
    "..................KKKHTTTTTJOOHHKKKDDSAAAASSSSSSBBDDKK.",
    ".................KKKHTTTTTJOOHHKKKKDSSAAAASSSSSSBBDDKK.",
    "................KKKHTTTTTJOOHHKKKKKDSSAAAASSSSSSBBBDKK.",
    "...............KKKHIITTTJOOHHKKKKKDDSSAAASSSSSSSBBBDKKK",
    "..............KKKHIIITTJOOHHKKK.KKDBSAAAASSSSSSSBBCDDKK",
    ".............KKKHIIITTJOOOHKKK..KKDSSAAASSSSSSSSCCCDDKK",
    "............KKKHIIITTOJOOHKKK...KKDSSAAASSSSSSSCCCCBDKK",
    "...........KKKHFIITTTJOOHHKK...KKKDSSAASSSSSSCCCCCCCDKK",
    "..........KKKHFIITTTJOOHHKKK...KKDBSSAASSSSSCCCCCCCSDKK",
    ".........KKKHFIITTTJOOHHKKK....KKDBSAASSSSSCWWCCCSSSDKK",
    "........KKKHIFITTTJOOHHKKK.....KKDSSAASSSCWWWWCCSSSSKKK",
    ".......KKKHTFITTTJOOHHKKK......KKDSSASSSCWWWWCCSSSSKKK.",
    "......KKKHTFIITTJOOHHKKK.......KKDSSSSCWWWWCCSSSSSKKK..",
    ".....KKKHTIIITTOOOHHKKK.......KKKDSSSWWWWWCCSSSSKKKK...",
    "....KKKHTIIITTOOOHHHKK........KKDSSCWWWWCCSSSSSKKKK....",
    "...KKKHTIIITTOOOHHHKKK........KKDSCCWWCCCSSSSSKKK......",
    "..KKKHTIIITTTOOHHHKKK.........KKDSBCCCCCSSSSKKKK.......",
    ".KKKHTIIITTTOOOHHKKK..........KKDDDBCCSSSSSKKKK........",
    ".KKHTIIITTTOOOHHKKK...........KKKDDDDSSSSSKKK..........",
    "KKKHTIITTTOOOHHKKK.............KKKKDDDSSKKKK...........",
    "KKHTTTTTTOOOHHKKK...............KKKKKDSKKKK............",
    "KKHOTTTTOOOHHKKK..................KKKKKKK..............",
    "KKKHOTOOOOHHHKK.....................KKKK...............",
    ".KKHOOOOOHHHKKK........................................",
    ".KKKHOOHHHHKKK.........................................",
    "..KKHHHHHHKKK..........................................",
    "..KKKHHHKKKK...........................................",
    "...KKKKKKKK............................................",
    "....KKKKK.............................................."
  ] };

  const tool6 = { x: -2, y: 1, rows: [
    "........................................KKKK...........",
    "......................................KKKKKKK..........",
    ".....................................KKKKHHKKK.........",
    "...................................KKKKHTOHHKKK........",
    ".................................KKKKKDTTTOOHKKK.......",
    "...............................KKKKKDBBDTTOOHHKK.......",
    "..............................KKKKDBBBBBDOOHHKKK.......",
    "..............................KKDBCABBBBBDOHHKK........",
    "..............................KKDDACABBBBBDHKKK........",
    ".............................KKKDDBACABBBBDDKKK........",
    ".............................KKDDDDBAAABBBBDKKKK.......",
    "............................KKKDDDDBBAAABBBBDDKKK......",
    "...........................KKKHTDDDDBBAAADDDDDDKK......",
    "..........................KKKHTTTDDDBBBDDDDBBDDKKK.....",
    ".........................KKKHTTTTTODDDBDBBBBSBDDKKK....",
    "........................KKKHTTTTTOOHDDDDBBASSSDDDKK....",
    ".......................KKKHTTTTTOOOHHDDBAAASSSBDDKKK...",
    "......................KKKHTTTTTOOOHHKKDBAAASSSSBDDKKK..",
    ".....................KKKHTTTTTOOOHHKKDDSAAASSSSBBDDKK..",
    "...................KKKKHTTTTTOOOHHKKKDBAAAASSSSSBDDKKK.",
    "..................KKKKHTTTTTOOOHHKKKDDSAAAASSSSSBBDDKK.",
    ".................KKKHTTTTTTJOOHHKKKKDDSAAAASSSSSBBDDKK.",
    "................KKKHTTTTTTJOOHHKKKKKDSSAAAASSSSSBBDDKK.",
    "...............KKKHTIITTTJOOHHKKKKKDDSAAAAASSSSSBBBDKK.",
    "..............KKKHTIIITTJOOHHKKK.KKDDSAAAASSSSSSSBBDKKK",
    ".............KKKHTIIITTJOOHHKKK..KKDBSAAAASSSSSSSBBCDKK",
    "............KKKHTIIITTJOOHHKKK..KKKDSSAAASSSSSSSSCCCDKK",
    "...........KKKHTIIITTJOOHHHKK...KKDDSAAASSSSSSSCCCCCDKK",
    "..........KKKHTFIITTJOOHHHKKK...KKDDSAAASSSSSSCCCCCCDKK",
    ".........KKKHTFIITTJOOHHHKKK....KKDBSAASSSSSWWCCCCCSDKK",
    "........KKKHTFIITTJOOHHHKKK....KKKDSSASSSSCWWWCCCSSSDKK",
    ".......KKKHTFIITTJOOHHHKKK.....KKDDSAASSCWWWWCCCSSSSKKK",
    "......KKKHTFIITTJOOHHHKKK......KKDDSASSCWWWWCCCSSSSKKK.",
    ".....KKKHTIIITTTOOHHHKKK.......KKDDSSCCWWWCCCSSSSSKKK..",
    "....KKKHTIIITTTOOOHHKKK.......KKKDSCCWWWWCCCSSSSKKKK...",
    "...KKKHTIIITTTOOOHHKKK........KKDDCCWWWWCCSSSSSKKKK....",
    "..KKKHTIIITTTOOOHHKKK.........KKDDSCWWCCCSSSSSKKK......",
    ".KKKHTIIITTTOOOHHKKK..........KKDDDBCCCCSSSSKKKK.......",
    ".KKHTIIITTTOOOHHKKK...........KKKDDDCCSSSSSKKKK........",
    "KKKHTIITTTOOOHHHKK.............KKKKDDSSSSSKKK..........",
    "KKHTTTTTTOOOHHHKKK..............KKKKDDSSKKKK...........",
    "KKKOTTTTOOOHHHKKK.................KKKKSKKKK............",
    ".KKHOTOOOOHHHKKK...................KKKKKK..............",
    ".KKKOOOOOHHHKKK......................KKK...............",
    "..KKHOOHHHHKKK.........................................",
    "..KKKHHHHHKKK..........................................",
    "...KKHHHKKKK...........................................",
    "...KKKKKKKK............................................",
    "....KKKKK.............................................."
  ] };

  const tool7 = { x: -2, y: 2, rows: [
    ".........................................KKKK..........",
    "......................................KKKKKKKK.........",
    "....................................KKKKKKHHKKK........",
    "...................................KKKKDHTOHHKK........",
    ".................................KKKKDBDDTOOOKKK.......",
    "................................KKKKDBBBDDOOOHKK.......",
    "...............................KKKDBBBBBBDOOHHKK.......",
    "...............................KKDBCABBBBBDOHKKK.......",
    "...............................KKDDACCBBBBDDHKK........",
    "..............................KKKDDBAAABBBBDKKKK.......",
    ".............................KKKDDDDBAAABBBBDKKKK......",
    "............................KKKHDDDDBBAAABBBBDDKKK.....",
    "...........................KKKHTTDDDDBBAAADDDDDDKK.....",
    ".........................KKKKHTTTTDDDDBBDDDBBDDDKKK....",
    "........................KKKKHTTTTOOODDDBBBBBSBDDDKKK...",
    ".......................KKKHHTTTTOOOOHDDDBBASSSBDDDKK...",
    "......................KKKHHTTTTOOOOHHKDBAAASSSBBDDKKK..",
    ".....................KKKHHTTTTOOOOHHKKDBAAASSSSBDDDKKK.",
    "....................KKKHHTTTTOOOOHHKKKDAAAASSSSSBDDDKK.",
    "...................KKKHHTTTTOOOOHHKKKDBAAAASSSSSBBDDKKK",
    "..................KKKHTTTTTOJOOHHKKKKDSAAAASSSSSSBBDDKK",
    ".................KKKHTTTTTOJOOHHKKKKDBSAAAASSSSSSBBDDKK",
    "...............KKKKHIITTTTJOOHHKKKKKDSAAAAASSSSSSBBDDKK",
    "..............KKKKHIIITTTJOOHHKKKKKDDSAAAAASSSSSSBBBDKK",
    ".............KKKHHIIITTTJOOHHKKK.KKDBSAAAASSSSSSSBBBDKK",
    "............KKKHHIIITTTJOOHHKKK..KKDSSAAAASSSSSSSBBCDKK",
    "...........KKKHHIIITTJJOOHHKKK...KKDSAAAASSSSSSSSCCCDKK",
    "..........KKKHHIFITTJOOOHHHKK...KKKDSAAASSSSSSSCCCCCBKK",
    ".........KKKHHIFITTJOOOHHHKKK...KKDBSAASSSSSSSCCCCCCBKK",
    "........KKKHHFFITTJOOOHHHKKK....KKDBSAASSSSSCWWCCCCCSKK",
    "......KKKKHHFIITTJOOOHHHKKK.....KKDSAASSSSCWWWWCCCSSSKK",
    ".....KKKKHTFIITTJOOOHHHKKK......KKDSASSSCWWWWWCCCSSSKKK",
    "....KKKHHTIIITTTOOOHHHKKK.......KKDSSSSWWWWWCCCSSSSKKK.",
    "...KKKHHTIIITTTOOOHHHKKK.......KKKDSSWWWWWCCCCSSSSKKK..",
    "..KKKHHTIIITTTOOOHHHKKK........KKDSCWWWWCCCCSSSSKKKK...",
    ".KKKHHTIIITTTOOOHHHKKK.........KKDCCWWCCCCCSSSSKKKK....",
    ".KKHHTIIITTTOOOHHHKKK..........KKDSCCCCCCSSSSSKKK......",
    "KKKHTIIITTTOOOHHHKKK...........KKDDBCCCCSSSSKKKK.......",
    "KKHTTIITTTOOOHHHKKK............KKKDDCCSSSSSKKKK........",
    "KKHOTTTTTOOOHHHKKK..............KKKDDSSSSSKKK..........",
    "KKHHTTTTOOOHHHKKK................KKKKDSSKKKK...........",
    "KKKHOTOOOOHHHKKK..................KKKKSKKKK............",
    ".KKHHOOOOHHHKKK.....................KKKKK..............",
    ".KKHHOOHHHHKKK.......................KKK...............",
    ".KKKHHHHHHKKK..........................................",
    "..KKHHHKKKKK...........................................",
    "..KKKKKKKKK............................................",
    "...KKKKK..............................................."
  ] };

  const tool8 = { x: -2, y: 3, rows: [
    "........................................KKKKKK..........",
    "......................................KKKKKKKKK.........",
    "....................................KKKKKHTHHKKK........",
    "..................................KKKKKDHTTOHHKK........",
    ".................................KKKKDDBDTTOOHKKK.......",
    "................................KKKDDDBBBDTOOHHKK.......",
    "................................KKDDBBBBBDDOOHHKK.......",
    "...............................KKKDBCABBBBDDOHKKK.......",
    "...............................KKDDBACCBBBBDDHKK........",
    "..............................KKKDDDBAAABBBBDKKK........",
    "............................KKKKDDDDBBAAABBBDDKKK.......",
    "...........................KKKKHTDDDDBBAAABBDDDKKK......",
    "..........................KKKHTTTTDDDBBBDDDDDDDDKK......",
    ".........................KKKHTTTTTTODDBBDBBBBBDDKKK.....",
    "........................KKKHTTTTTTOOODDDDBBBSSBDDKKK....",
    ".......................KKKHTTTTTTOOOOHDDBAAASSSDDDKK....",
    "......................KKKHTTTTTTOOOOHHDDBAAASSSBDDKKK...",
    "....................KKKKHTTTTTTOOOHHHKDBAAAASSSSBDDKKK..",
    "...................KKKKHTTTTTTOOOHHHKKDBAAAASSSSBBDDKK..",
    "..................KKKHTTTTTTTOOOHHKKKDDSAAAASSSSSBDDKKK.",
    ".................KKKHTTTTTTTJOOHHKKKKDBAAAAASSSSSBBDDKK.",
    "................KKKHTTTTTTTJOOHHKKKKDDSAAAAASSSSSBBDDKK.",
    "...............KKKHTTIITTTJOOHHKKKKKDBSAAAAASSSSSBBDDKK.",
    ".............KKKKHTTIIITJJOOHHKKKKKDDBSAAAAASSSSSBBBDKK.",
    "............KKKKHTTIIITJOOOHHKKK.KKDBSAAAAASSSSSSBBBDKKK",
    "...........KKKHTTTIIITJOOOHHKKK..KKDBSAAAASSSSSSSBBCDDKK",
    "..........KKKHTTFIIITJOOOHHKKK...KKDBSAAASSSSSSSSCCCDDKK",
    ".........KKKHTTFIIITJOOOHHKKK...KKKDBAAAASSSSSSCCCCCBDKK",
    "........KKKHTFFIITJJOOOHHKKK....KKDBSAAASSSSSSCCCCCCCDKK",
    ".......KKKHTFIIITJOOOOHHKKK.....KKDBSAASSSSSCWWCCCCCSDKK",
    ".....KKKKHTFIIITJOOOOHHKKK......KKDBAASSSSCWWWWCCCSSSDKK",
    "....KKKKHTTIIITTOOOOHHKKK.......KKDSASSSCWWWWWCCSSSSSKKK",
    "...KKKHTTTIIITTOOOOHHKKK........KKDSSSSWWWWWCCCSSSSSKKK.",
    "..KKKHTTIIIITTOOOOHHKKK........KKKDSSWWWWWCCCSSSSSKKKK..",
    ".KKKHTTIIIITTOOOHHHKKK.........KKDBCWWWWCCCSSSSSSKKKK...",
    ".KKHTTIIITTTOOOHHHKKK..........KKDCCWWCCCCSSSSSKKKK.....",
    "KKKHTIIITTTOOOHHKKKK...........KKDSCCCCCSSSSSSKKKK......",
    "KKHTTIITTTOOOHHKKKK............KKDDBCCSSSSSSKKKK........",
    "KKHOTTTTTOOOHHKKK..............KKKDDDSSSSSKKKKK.........",
    "KKHHTTTTOOOHHKKK................KKKKDDSSSKKKK...........",
    "KKKHOTOOOOHHKKK..................KKKKKSKKKK.............",
    ".KKHHOOOOHHKKK.....................KKKKKKK..............",
    ".KKHHOOHHHKKK........................KKK................",
    ".KKKHHHHHKKK............................................",
    "..KKHHHKKKK.............................................",
    "..KKKKKKKK..............................................",
    "...KKKKK................................................"
  ] };

  const tool9 = { x: -2, y: 4, rows: [
    "........................................KKKKKKK.........",
    ".......................................KKKKKKKKK........",
    ".....................................KKKKHTHHHKKK.......",
    "...................................KKKKKDTTTOHHKK.......",
    "..................................KKKKDDBDTTOOHKKK......",
    ".................................KKKDDBBBBDOOOHHKK......",
    ".................................KKDBCABBBDDOOHKKK......",
    "................................KKKDBACABBBDDOHKK.......",
    "...............................KKKDDDBACABBBDDKKK.......",
    "..............................KKKHDDDBBAABBBBDKKK.......",
    "............................KKKKHDDDDBBAAABBBDDKKK......",
    "...........................KKKKHTTDDDDBBAAABBDDDKKK.....",
    "..........................KKKHTTTTTDDDBBBDDDDDDDDKK.....",
    ".........................KKKHTTTTTOODDDBBDBBBBBDDKKK....",
    "........................KKKHTTTTTOOOODDDDDBBSSSBDDKKK...",
    ".......................KKKHTTTTTOOOOOHDDDAAASSSSDDDKK...",
    ".....................KKKKHTTTTTOOOOOHKKDDAAASSSSBDDKKK..",
    "....................KKKKHTTTTTOOOOOHKKKDSAAASSSSSBDDKKK.",
    "...................KKKHTTTTTTOOOOOHKKKDDAAAASSSSSBBDDKK.",
    "..................KKKHTTTTTTJOOOOHKKKKDSAAAASSSSSSBDDKKK",
    ".................KKKHTTTTTTJOOOHHKKKKDDSAAAASSSSSSBBDDKK",
    "................KKKHTIITTTJOOOHHKKKKKDSSAAAASSSSSSBBDDKK",
    "..............KKKKHTIIITTJOOOHHKKKKKDDSAAAAASSSSSSBBDDKK",
    ".............KKKKHTIIITTJOOOHHKKK.KKDDSAAAAASSSSSSBBDDKK",
    "............KKKHTTIIITJJOOOHHKKK..KKDSSAAAASSSSSSBBBDDKK",
    "...........KKKHTFIIITJOOOOHHKKK..KKKDSSAAAASSSSSSBBBCDKK",
    "..........KKKHTFIIITJOOOOHHKKK...KKDDSAAAASSSSSSSBCCCDKK",
    ".........KKKHFFIIITJOOOOHKKKK....KKDSSAAASSSSSSSCCCCCDKK",
    "........KKKHFIIIITJOOOOHKKKK.....KKDSSAASSSSSSCCCCCCCDKK",
    "......KKKKHFIIIITJOOOHHKKK......KKKDSSAASSSSCWWCCCCCSDKK",
    ".....KKKKHTIIITTOOOOHHKKK.......KKDDSAASSSCWWWWCCCSSSDKK",
    "....KKKHTTIIITTOOOOHHKKK........KKDSSASSCWWWWWCCSSSSSKKK",
    "...KKKHTTIIITTOOOOHHKKK.........KKDSSSCWWWWWCCCSSSSSKKK.",
    "..KKKHTTIIITTOOOOHHKKK.........KKKDSCWWWWWCCCSSSSSKKKK..",
    ".KKKHTTIIITTOOOOHHKKK..........KKDCCWWWWCCCSSSSSSKKKK...",
    ".KKHTTIIITTOOOOHHKKK...........KKDSCWWCCCCSSSSSKKKK.....",
    "KKKTTTIITTOOOOHHKKK............KKDDBCCCCSSSSSSKKKK......",
    "KKHOTTTTTOOOHHHKKK.............KKKDDCCSSSSSSKKKK........",
    "KKHHOTTOOOOHHKKKK...............KKKDDSSSSSKKKKK.........",
    "KKKHOOOOOOHHKKKK.................KKKKDSSSKKKK...........",
    ".KKHHOOOOHHKKK....................KKKKSKKKK.............",
    ".KKKHHHHHHKKK.......................KKKKKK..............",
    "..KKHHHHHKKK.........................KKK................",
    "..KKKKKKKKK.............................................",
    "...KKKKKKK.............................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 54;
    const arc = pulse(t, 9, 17, 18, 38) - .23 * pulse(t, 1, 5, 6, 10) - .32 * pulse(t, 18, 20, 21, 25);
    const pose = Math.round(arc * 7) + 2;
    paint([tool0, tool1, tool2, tool3, tool4, tool5, tool6, tool7, tool8, tool9][pose]);
    return canvas;
  };
})();
return hoe_16bit;
},
function(){
const rake_16bit = (() => {
  // 熊手　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", M: "#7e1933", R: "#f43c49", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", G: "#ffbc44",
    I: "#ffc779", F: "#ffe6a9"
  };

  const shaft = { x: -2, y: 22, rows: [
    "....................KKK.......",
    "...................KKKKKK.....",
    "..................KKKHKKKK....",
    ".................KKKHOHHKKKK..",
    "................KKKHOTTTHKKKK.",
    "...............KKKHOTTTTOHHKKK",
    "..............KKKHOTTTTTOOHHKK",
    ".............KKKHOTTTTTOOHHKKK",
    "............KKKHOTTTTTOOHHKKK.",
    "...........KKKHOTTTTTOOHHKKK..",
    "..........KKKHOTTTTTOOHHKKK...",
    "..........KKHOITTTTOOHHKKK....",
    ".........KKKOITTTTOOHHKKK.....",
    "........KKKHITTTTOOHHKKK......",
    ".......KKKHITTTTOOHHKKK.......",
    "......KKKHITTTTTOHHKKK........",
    ".....KKKHOITTTTOOHKKK.........",
    "....KKKHOITTTTOOHHKK..........",
    "...KKKHOITTTTOOHHKKK..........",
    "..KKKHOITTTTOOHHKKK...........",
    ".KKKHOITTTTOOHHKKK............",
    "KKKHOITTTTOOHHKKK.............",
    "KKHOTTTTTOOHHKKK..............",
    "KKHOTTTTOOHHKKK...............",
    "KKHOTTTOOHHKKK................",
    "KKHOOOOOHHKKK.................",
    "KKKHHOOHHKKK..................",
    ".KKKHHHHKKK...................",
    "..KKKKKKKK....................",
    "...KKKKKK....................."
  ] };

  const cord = { x: 14, y: 19, rows: [
    ".KKKKKKK..........",
    "KHHHHJHHK.........",
    "KHHJJJJHHK........",
    "KHJIFJJJHHK.......",
    "KHJIIFJJJHHK......",
    "KTTJIIFJJJHHK.....",
    "KRMMJIIFJJJHHK....",
    ".KRMMJIIIJJJHHK...",
    "..KRMMJIIIJJJHHK..",
    "...KRMMJIIIJJJHHK.",
    "....KRMMJIIIJJJHHK",
    ".....KRMMJIIIJJJHK",
    "......KRMMJIIIJJHK",
    ".......KRMMJIIJHHK",
    "........KMMHJJJHHK",
    ".........KKHHHHHHK",
    "...........KKKKHHK",
    "...............KK."
  ] };

  const fan0 = { x: 17, y: -2, rows: [
    ".KK...............................",
    "KTJK.....KK.......................",
    "KJTJK...KTJK......................",
    "KIJTJK..KJTJK.....................",
    "KOIJJK..KIJTJK.KK.................",
    ".KIOK..KIOOJJKKTJK................",
    ".KIOK..KIOKKK.KJTJK...............",
    ".KIOK..KIOK..KIOJTJK..............",
    ".KIOK..KIOK..KIOKJJK.KK...........",
    ".KIOK..KIOK.KIOOKKK.KTJK..........",
    ".KOIOK.KIOK.KIOK...KIJTJK.........",
    "..KIOKKIOOK.KIOK..KIOOJTJK........",
    "..KIOKKIOK.KIOOK..KIOKKJJK........",
    "..KIOKKIOK.KIOK..KIOOK.KK.........",
    "..KOOKKOOKKIOOK.KIOOK....KK.......",
    "..KTJKKTJKKIOK.KIOOK....KTJK......",
    "..KTJKTJJKTOOK.KIOK...KKIJTJK.....",
    "..KTJKTJKKTJK.KIOOK..KIIOOJTJK....",
    "..KTJKTJKTJJKKIOOK..KIOOOKKJJK....",
    "..KTJKTJKTJKKTOOK.KKIOOKK..KK.....",
    "..KTJTJJTJJKTJJK.KIIOOK....KKK....",
    "..KTJTJKTJKTJJKKKIOOOK...KKITJK...",
    "..KTJTJTJJTJJKKTTOOKK..KKIIOJTJK..",
    "..KTJTTJJTJJKTTJJJK..KKIIOOOKJTJK.",
    "..KTTJTJTJJTTJJJKKKKKIIOOOKK.KJJK.",
    "..KTTTJTJJTJJJKKKKTIIOOOKK....KK..",
    "..KTTTTJTTJJKKTTTTJOOOKK..........",
    "..KTTTTTJJTTTTJJJJJKKK............",
    "..KTTTTTTTJJJJJKKKKKKKKKKKKKKKK...",
    "..KTTTTTTTTTTTTTTTTIIIIIIIIIITJK..",
    "..KJJJJJJJJJJJJJJJJOOOOOOOOOOJTJK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKJTJK",
    "..............................KJJK",
    "...............................KK."
  ] };

  const fan1 = { x: 18, y: -1, rows: [
    ".KK...............................",
    "KTJK.....KK.......................",
    "KJTJK...KTJK......................",
    "KIJTJK..KJTJK.....................",
    "KIOJJK.KIOJTJK.KK.................",
    "KIOKK..KIOKJJKKTJK................",
    "KIOK...KIOKKKKIJTJK...............",
    "KOIOK..KIOK..KIOJTJK..............",
    ".KIOK.KIOOK.KIOOKJJK.KK...........",
    ".KIOK.KIOK..KIOK.KK.KTJK..........",
    ".KIOK.KIOK.KIOOK...KIJTJK.........",
    ".KIOKKIOOK.KIOK...KIOOJTJK........",
    ".KIOKKIOK.KIOOK..KIOOKKJJK........",
    ".KOOKKOOK.KIOK..KIOOK..KK.........",
    ".KTJKKTJKKIOOK.KIOOK.....KK.......",
    ".KTJKTJJKTOOK.KIOOK....KKTJK......",
    ".KTJKTJKKTJK.KIOOK...KKIIJTJK.....",
    ".KTJKTJKTJJKKIOOK..KKIIOOOJTJK....",
    ".KTJKTJKTJKKTOOK.KKIIOOOKKKJJK....",
    ".KTJTJJTJJKTJJK.KIIOOOKK...KK.....",
    ".KTJTJKTJKTJJKKKIOOOKK.....KKK....",
    ".KTJTJTJJTJJKKTTOOKK....KKKITJK...",
    ".KTJTTJJTJJKTTJJJK..KKKKIIIOJTJK..",
    ".KTTJTJTJJTTJJJKKKKKIIIIOOOOKJTJK.",
    ".KTTTJTJJTJJJKKKKTIIOOOOOKKK.KJJK.",
    ".KTTTTJTTJJKKTTTTJOOOKKKK.....KK..",
    ".KTTTTTJJTTTTJJJJJKKK.............",
    ".KTTTTTTTJJJJJKKKKKKKKKKK.........",
    ".KTTTTTTTTTTTTTTTTIIIIIIOKKKKKK...",
    ".KJJJJJJJJJJJJJJJJOOOOOOIIIIITJK..",
    "..KKKKKKKKKKKKKKKKKKKKKKOOOOOJTJK.",
    "........................KKKKKKJTJK",
    "..............................KJJK",
    "...............................KK."
  ] };

  const fan2 = { x: 19, y: 0, rows: [
    ".KK...............................",
    "KTJK.....KK.......................",
    "KJTJK...KTJK......................",
    "KIJTJK..KJTJK.....................",
    "KIOJJK.KIOJTJK.KK.................",
    "KIOKK..KIOKJJKKTJK................",
    "KIOK..KIOOKKKKIJTJK...............",
    "KIOK..KIOK...KIOJTJK..............",
    "KIOK.KIOOK..KIOOKJJK.KK...........",
    "KIOK.KIOK..KIOOK.KK.KTJK..........",
    "KIOKKIOOK.KIOOK...KKIJTJK.........",
    "KIOKKIOK..KIOK...KIIOOJTJK........",
    "KOOKKOOK.KIOOK..KIOOOKKJJK........",
    "KTJKKTJKKIOOK.KKIOOKK..KK.........",
    "KTJKTJJKTOOK.KIIOOK.....KKK.......",
    "KTJKTJKKTJK.KIOOOK....KKITJK......",
    "KTJKTJKTJJKKIOOKK..KKKIIOJTJK.....",
    "KTJKTJKTJKKTOOK..KKIIIOOOKJTJK....",
    "KTJTJJTJJKTJJK.KKIIOOOOKK.KJJK....",
    "KTJTJKTJKTJJKKKIIOOOKKK....KK.....",
    "KTJTJTJJTJJKKTTOOOKK......KKKK....",
    "KTJTTJJTJJKTTJJJKK..KKKKKKIITJK...",
    "KTTJTJTJJTTJJJKKKKKKIIIIIIOOJTJK..",
    "KTTTJTJJTJJJKKKKTIIIOOOOOOOKKJTJK.",
    "KTTTTJTTJJKKTTTTJOOOOKKKKKK..KJJK.",
    "KTTTTTJJTTTTJJJJJKKKK.........KK..",
    "KTTTTTTTJJJJJKKKKKKKK.............",
    "KTTTTTTTTTTTTTTTTIIIOKKKKKK.......",
    "KJJJJJJJJJJJJJJJJOOOIIIIIIOKKKK...",
    ".KKKKKKKKKKKKKKKKKKKOOOOOOIIITJK..",
    "....................KKKKKKOOOJTJK.",
    "..........................KKKKJTJK",
    "..............................KJJK",
    "...............................KK."
  ] };

  const fan3 = { x: 19, y: 1, rows: [
    "..KK...............................",
    ".KTJK.....KK.......................",
    ".KJTJK...KTJK......................",
    ".KIJTJK.KIJTJK.....................",
    ".KIOJJK.KIOJTJK.KK.................",
    ".KIOKK.KIOOKJJKKTJK................",
    "KIOOK..KIOK.KKKIJTJK...............",
    "KIOK..KIOOK..KIOOJTJK..............",
    "KIOK.KIOOK..KIOOKKJJK.KK...........",
    "KIOK.KIOK..KIOOK..KKKKTJK..........",
    "KIOKKIOOK.KIOOK...KKIIJTJK.........",
    "KOOKKOOK.KIOOK...KIIOOOJTJK........",
    "KTJKKTJKKIOOK..KKIOOOKKKJJK........",
    "KTJKTJJKTOOK.KKIIOOKK...KK.........",
    "KTJKTJKKTJK.KIIOOOK......KKK.......",
    "KTJKTJKTJJKKIOOOKK...KKKKITJK......",
    "KTJKTJKTJKKTOOKKKKKKKIIIIOJTJK.....",
    "KTJTJJTJJKTJJKKKKIIIIOOOOOKJTJK....",
    "KTJTJKTJKTJJKKKIIOOOOOKKKK.KJJK....",
    "KTJTJTJJTJJKKTTOOOKKKK......KK.....",
    "KTJTTJJTJJKTTJJJKK......KKKKKKK....",
    "KTTJTJTJJTTJJJKKKKKKKKKKIIIIITJK...",
    "KTTTJTJJTJJJKKKKTIIIIIIIOOOOOJTJK..",
    "KTTTTJTTJJKKTTTTJOOOOOOOOKKKKKJTJK.",
    "KTTTTTJJTTTTJJJJJKKKKKKKK.....KJJK.",
    "KTTTTTTTJJJJJKKKKKKKK..........KK..",
    "KTTTTTTTTTTTTTTTTIIIOKKKK..........",
    "KJJJJJJJJJJJJJJJJOOOIIIIOKKKK......",
    ".KKKKKKKKKKKKKKKKKKKOOOOIIIIOKKK...",
    "....................KKKKOOOOIITJK..",
    "........................KKKKOOJTJK.",
    "............................KKKJTJK",
    "...............................KJJK",
    "................................KK."
  ] };

  const fan4 = { x: 19, y: 2, rows: [
    "...KK...............................",
    "..KTJK.....KK.......................",
    "..KJTJK...KTJK......................",
    "..KIJTJK.KIJTJK.....................",
    ".KIOOJJKKIOOJTJK.KK.................",
    ".KIOKKKKIOOKKJJKKTJK................",
    ".KIOK..KIOK..KKKIJTJK...............",
    ".KIOK.KIOOK..KIIOOJTJK..............",
    "KIOOKKIOOK..KIOOOKKJJKKKK...........",
    "KIOKKIOOK.KKIOOKK..KKKITJK..........",
    "KOOKKOOK.KIIOOK...KKIIOJTJK.........",
    "KTJKKTJKKIOOOK..KKIIOOOKJTJK........",
    "KTJKTJJKTOOKK.KKIIOOOKK.KJJK........",
    "KTJKTJKKTJKKKKIIOOOKK....KK.........",
    "KTJKTJKTJJKKIIOOOKK......KKKK.......",
    "KTJKTJKTJKKTOOOKK..KKKKKKIITJK......",
    "KTJTJJTJJKTJJKKKKKKIIIIIIOOJTJK.....",
    "KTJTJKTJKTJJKKKIIIIOOOOOOOKKJTJK....",
    "KTJTJTJJTJJKKTTOOOOOKKKKKK..KJJK....",
    "KTJTTJJTJJKTTJJJKKKK.........KK.....",
    "KTTJTJTJJTTJJJKKKKKKKKKKKKKKKKKK....",
    "KTTTJTJJTJJJKKKKTIIIIIIIIIIIIITJK...",
    "KTTTTJTTJJKKTTTTJOOOOOOOOOOOOOJTJK..",
    "KTTTTTJJTTTTJJJJJKKKKKKKKKKKKKKJTJK.",
    "KTTTTTTTJJJJJKKKKKKK...........KJJK.",
    "KTTTTTTTTTTTTTTTTIIOKKKK........KK..",
    "KJJJJJJJJJJJJJJJJOOIIIIOKKK.........",
    ".KKKKKKKKKKKKKKKKKKOOOOIIIOKKKK.....",
    "...................KKKKOOOIIIIOKK...",
    ".......................KKKOOOOITJK..",
    "..........................KKKKOJTJK.",
    "..............................KKJTJK",
    "................................KJJK",
    ".................................KK."
  ] };

  const fan5 = { x: 19, y: 2, rows: [
    "...KK...............................",
    "..KTJK.....KK.......................",
    "..KJTJK...KTJK......................",
    "..KIJTJK.KIJTJK.....................",
    ".KIOOJJKKIOOJTJK.KK.................",
    ".KIOKKKKIOOKKJJKKTJK................",
    ".KIOK..KIOK..KKKIJTJK...............",
    ".KIOK.KIOOK..KIIOOJTJK..............",
    "KIOOKKIOOK..KIOOOKKJJKKKK...........",
    "KIOKKIOOK.KKIOOKK..KKKITJK..........",
    "KOOKKOOK.KIIOOK...KKIIOJTJK.........",
    "KTJKKTJKKIOOOK..KKIIOOOKJTJK........",
    "KTJKTJJKTOOKK.KKIIOOOKK.KJJK........",
    "KTJKTJKKTJKKKKIIOOOKK....KK.........",
    "KTJKTJKTJJKKIIOOOKK......KKKK.......",
    "KTJKTJKTJKKTOOOKK..KKKKKKIITJK......",
    "KTJTJJTJJKTJJKKKKKKIIIIIIOOJTJK.....",
    "KTJTJKTJKTJJKKKIIIIOOOOOOOKKJTJK....",
    "KTJTJTJJTJJKKTTOOOOOKKKKKK..KJJK....",
    "KTJTTJJTJJKTTJJJKKKK.........KK.....",
    "KTTJTJTJJTTJJJKKKKKKKKKKKKKKKKKK....",
    "KTTTJTJJTJJJKKKKTIIIIIIIIIIIIITJK...",
    "KTTTTJTTJJKKTTTTJOOOOOOOOOOOOOJTJK..",
    "KTTTTTJJTTTTJJJJJKKKKKKKKKKKKKKJTJK.",
    "KTTTTTTTJJJJJKKKKKKK...........KJJK.",
    "KTTTTTTTTTTTTTTTTIIOKKKK........KK..",
    "KJJJJJJJJJJJJJJJJOOIIIIOKKK.........",
    ".KKKKKKKKKKKKKKKKKKOOOOIIIOKKKK.....",
    "...................KKKKOOOIIIIOKK...",
    ".......................KKKOOOOITJK..",
    "..........................KKKKOJTJK.",
    "..............................KKJTJK",
    "................................KJJK",
    ".................................KK."
  ] };

  const fan6 = { x: 18, y: -1, rows: [
    ".KK...............................",
    "KTJK..............................",
    "KJTJK.....KK......................",
    "KIJTJK...KTJK.....................",
    "KIOJJK...KJTJK....................",
    "KIOKK...KIOJTJK.KK................",
    "KIOK....KIOKJJKKTJK...............",
    "KOIOK..KIOOKKKKIJTJK..............",
    ".KIOK..KIOK...KIOJTJK.............",
    ".KIOK.KIOOK..KIOOKJJK.............",
    ".KIOK.KIOK..KIOOK.KK...KK.........",
    ".KIOKKIOOK.KIOOK.....KKTJK........",
    ".KIOKKIOK..KIOK....KKIIJTJK.......",
    ".KOOKKOOK.KIOOK...KIIOOOJTJK......",
    ".KTJKKTJKKIOOK..KKIOOOKKKJJK......",
    ".KTJKTJJKTOOK.KKIIOOKK...KKK......",
    ".KTJKTJKKTJK.KIIOOOK...KKITJK.....",
    ".KTJKTJKTJJKKIOOOKK.KKKIIOJTJK....",
    ".KTJKTJKTJKKTOOKKKKKIIIOOOKJTJK...",
    ".KTJTJJTJJKTJJKKKKIIOOOOKK.KJJK...",
    ".KTJTJKTJKTJJKKKIIOOOKKK....KK....",
    ".KTJTJTJJTJJKKTTOOOKK......KKKK...",
    ".KTJTTJJTJJKTTJJJKK..KKKKKKIITJK..",
    ".KTTJTJTJJTTJJJKKKKKKIIIIIIOOJTJK.",
    ".KTTTJTJJTJJJKKKKTIIIOOOOOOOKKJTJK",
    ".KTTTTJTTJJKKTTTTJOOOOKKKKKK..KJJK",
    ".KTTTTTJJTTTTJJJJJKKKK.........KK.",
    ".KTTTTTTTJJJJJKKKKKKKKKKK.........",
    ".KTTTTTTTTTTTTTTTTIIIIIIOKKKKKK...",
    ".KJJJJJJJJJJJJJJJJOOOOOOIIIIITJK..",
    "..KKKKKKKKKKKKKKKKKKKKKKOOOOOJTJK.",
    "........................KKKKKKJTJK",
    "..............................KJJK",
    "...............................KK."
  ] };

  const fan7 = { x: 18, y: -1, rows: [
    ".KK...............................",
    "KTJK.....KK.......................",
    "KJTJK...KTJK......................",
    "KIJTJK..KJTJK.....................",
    "KIOJJK.KIOJTJK....................",
    "KIOKK..KIOKJJK..KK................",
    "KIOK...KIOKKK..KTJK...............",
    "KOIOK..KIOK...KIJTJK..............",
    ".KIOK.KIOOK...KIOJTJK.............",
    ".KIOK.KIOK...KIOOKJJK.KK..........",
    ".KIOK.KIOK..KIOOK.KK.KTJK.........",
    ".KIOKKIOOK.KIOOK...KKIJTJK........",
    ".KIOKKIOK..KIOK...KIIOOJTJK.......",
    ".KOOKKOOK.KIOOK..KIOOOKKJJK.......",
    ".KTJKKTJKKIOOK.KKIOOKK..KK........",
    ".KTJKTJJKTOOK.KIIOOK.....KKK......",
    ".KTJKTJKKTJK.KIOOOK....KKITJK.....",
    ".KTJKTJKTJJKKIOOKK..KKKIIOJTJK....",
    ".KTJKTJKTJKKTOOK..KKIIIOOOKJTJK...",
    ".KTJTJJTJJKTJJK.KKIIOOOOKK.KJJK...",
    ".KTJTJKTJKTJJKKKIIOOOKKK...KKK....",
    ".KTJTJTJJTJJKKTTOOOKK...KKKITJK...",
    ".KTJTTJJTJJKTTJJJKKKKKKKIIIOJTJK..",
    ".KTTJTJTJJTTJJJKKKKKIIIIOOOOKJTJK.",
    ".KTTTJTJJTJJJKKKKTIIOOOOOKKK.KJJK.",
    ".KTTTTJTTJJKKTTTTJOOOKKKK.....KK..",
    ".KTTTTTJJTTTTJJJJJKKK.............",
    ".KTTTTTTTJJJJJKKKKKKKKKKK.........",
    ".KTTTTTTTTTTTTTTTTIIIIIIOKKKKKK...",
    ".KJJJJJJJJJJJJJJJJOOOOOOIIIIITJK..",
    "..KKKKKKKKKKKKKKKKKKKKKKOOOOOJTJK.",
    "........................KKKKKKJTJK",
    "..............................KJJK",
    "...............................KK."
  ] };

  const brace = { x: 18, y: 10, rows: [
    ".KKK....................",
    "KHHHKKKK................",
    "KHGIIHHHKKK.............",
    "KHGGGIIIGHHK............",
    "KHHHGGGGGGGHK...........",
    ".KKHHHHHGGGGHK..........",
    "...KKKKHHHGGGHK.........",
    ".......KKHHGGGHK........",
    ".........KHHGGGHK.......",
    "..........KHHGGGHK......",
    "...........KHHGGGHK.....",
    "............KHHGGGHK....",
    ".............KHHGGGHK...",
    "..............KHHGGHK...",
    "...............KHGGGHK..",
    "...............KHHGGHK..",
    "................KHGGGK..",
    "................KHHGGHK.",
    ".................KHGGHK.",
    ".................KHGGGK.",
    "..................KHGGHK",
    "..................KHGGHK",
    "...................KKKK."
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
    paint(shaft);
    const draw = pulse(t, 7, 16, 20, 34);
    const spring = pulse(t, 29, 35, 36, 44);
    const fan = [fan0, fan1, fan2, fan3, fan4, fan5, fan6, fan7];
    let pose = 1 + Math.round(4 * draw - spring);
    if (t >= 25 && t < 33) pose = t < 29 ? 6 : 7;
    paint(fan[pose]);
    paint(brace);
    paint(cord);
    return canvas;
  };
})();
return rake_16bit;
},
function(){
const sickle_16bit = (() => {
  // 草刈り鎌　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
  };

  const sickle0 = { x: -2, y: -3, rows: [
    "...............................KKKKK................",
    "...........................KKKKKKKKKKKKK............",
    ".........................KKKKKKKBBBKKKKKKK..........",
    ".......................KKKKKBBAAABBBBBBKKKK.........",
    ".....................KKKKKBBAAAAAAAAABBBBKKK........",
    "....................KKKKBBAAWWCCCCCAAAABBBKKKK......",
    "...................KKKBBAAAWWWAAAAAAAAAAABBKKKK.....",
    "..................KKKBBAAWWWWAAASSSSAAAAAAABBKKK....",
    ".................KKKBBAAWWWWSSSSSSSSSSAAAAAABBKKK...",
    ".................KKBBAAWWWSSSSSSSSSSSSSSAAAAABBKKK..",
    "................KKKBBAAWWSSSSSSSSSSSSSSSSSAAABBBKK..",
    "...............KKKBBAAAAASSSSSSSSSSSSSSSSSSAAABBKKK.",
    "...............KKBBAAAAASSCCCCCCCSSSSSSSSSSSAAABBKK.",
    "...............KKBBAAAASSCCCCCCCCCCASSSSSSSSAAABBKKK",
    "...............KKBBAAAAACCCCCCCCCCCCCASSSSSSSAAABBKK",
    "...............KKKBAAAAACCCCBBACCCCCCCCSSSSSSAAABBKK",
    "................KKBAAAACCCBBKKKBBCCCCCCCSSSSSSAABBKK",
    "...............KKKBBBACCBBBKKKKKKKBCCCWWCSSSSSAABBKK",
    "...............KKDSWBBBBBSSDKKKKKKKBBCWWWSSSSSAAABKK",
    "..............KKKSWWWSBBSSSDKK...KKKKCCWWCSSSSAAABKK",
    ".............KKKDSWWSSSSSSDKKK....KKKBCWWWSSSSAAABKK",
    ".............KKDSWWWSSSSSSDKK......KKKCCWWCSSSAAABKK",
    "............KKKDWWWSSSSSSDKKK.......KKBCWWCSSSAAABKK",
    "............KKDBWWSSSSSSSDKK........KKKCCCCSSSAAABKK",
    "............KKKDBBSSSSSSDDKK.........KKCCCCSSAAABBKK",
    "............KKHOTDBBSSSSDKKK.........KKCCCCCSAAABKKK",
    "...........KKKHTTTTDBBSDDKK..........KKBCCCCSAAABKK.",
    "...........KKHOTTTTTODDDKKK..........KKBCCCCAAABBKK.",
    "..........KKKOTIITTOOHHDKK...........KKBCCCCAAABKKK.",
    "..........KKHOIIITTOJHHKKK...........KKBCCCAAABBKK..",
    ".........KKKOTIITTOJHHHKK............KKBCCCAAABKKK..",
    "........KKKHOIIITTOJHHKKK...........KKKCCCAAABBKK...",
    "........KKHOTIITTOJHHHKK............KKBCCCAABBKKK...",
    ".......KKKHOFIITOOJHHKKK...........KKKCCCAABBKKK....",
    ".......KKHOFIITTOJHHHKK...........KKKBCCABBBKKK.....",
    "......KKKOTFITTOJHHHKKK..........KKKBCCABBKKKK......",
    ".....KKKHOFIITTOJHHKKK...........KKBBCABBKKKK.......",
    ".....KKHOTFITTOJHHHKK...........KKKBCBBKKKK.........",
    "....KKKHOFIITTOJHHKKK...........KKBBKKKKKK..........",
    "....KKHOIIITTOJHHHKK............KKKKKKKK............",
    "...KKKHOIITTOOOHHKKK.............KKKK...............",
    "...KKHOIIITTOOHHHKK.................................",
    "..KKKHOIITTOOHHHKKK.................................",
    "..KKHOIIITTOOHHKKK..................................",
    ".KKKHOIITTOOHHHKK...................................",
    ".KKHOTTTTTOOHHKKK...................................",
    "KKKHOTTTTOOHHHKK....................................",
    "KKHOTTTTTOOHHKKK....................................",
    "KKHOOOTTOOHHHKK.....................................",
    "KKKHOOOOOOHHKKK.....................................",
    ".KKKHOOOOHHHKK......................................",
    "..KKKHHHHHHKKK......................................",
    "...KKKHHHKKKK.......................................",
    "....KKKKKKKK........................................",
    ".....KKKKK.........................................."
  ] };

  const sickle1 = { x: -2, y: -2, rows: [
    "..............................KKKKKKK................",
    "..........................KKKKKKKKKKKKKKK............",
    "........................KKKKKKKBBBBBKKKKKKK..........",
    "......................KKKKKBBBAAAABBBBBBKKKK.........",
    ".....................KKKKBBBAAAAAAAAAABBBBKKK........",
    "....................KKKBBBAAAWWCCCCCAAAABBBKKKK......",
    "...................KKKBBAAAWWWWAAAAAAAAAAABBKKKK.....",
    "..................KKKBBAAWWWWWAAASSSSAAAAAAABBKKK....",
    "..................KKBBAAWWWWSSSSSSSSSSSAAAAAABBKKK...",
    ".................KKKBBAAWWASSSSSSSSSSSSSSAAAAABBKKK..",
    "................KKKBBAAAAASSSSSSSSSSSSSSSSSAAABBBKK..",
    "................KKBBAAAAASSSSSSSSSSSSSSSSSSSAAABBKKK.",
    "................KKBBAAAASSSCCCCCCCSSSSSSSSSSSAAABBKK.",
    "................KKBBAAAAAACCCCCCCCCCASSSSSSSSAAABBKKK",
    "................KKKBAAAAACCCCCCCCCCCCCASSSSSSSAAABBKK",
    ".................KKBAAAACCCCCBBACCCCCCCCSSSSSSAAABBKK",
    "................KKKBBBACCABBBKKKBBCCCCCCCSSSSSSAABBKK",
    "................KKDSWBBBBBBKKKKKKKKBCCCWWCSSSSSAABBKK",
    "...............KKKSWWWSBBSSSDKKKKKKKBBCWWWSSSSSAAABKK",
    "..............KKKDSWWSSSSSSDKKK...KKKKCCWWCSSSSAAABKK",
    "..............KKDSWWWSSSSSSDKK.....KKKBCWWWSSSSAAABKK",
    ".............KKKDWWWSSSSSSDKKK......KKKCCWWCSSSAAABKK",
    ".............KKDBWWSSSSSSSDKK........KKBCWWCSSSAAABKK",
    ".............KKKDBBSSSSSSDKKK........KKKCCCCSSSAAABKK",
    "............KKKHOTDBBSSSSDKK..........KKCCCCSSAAABBKK",
    "............KKHOTTTDDBBSDHKK..........KKCCCCSSAAABKKK",
    "...........KKKHOTTTTTDDDDKKK..........KKCCCCSAAABBKK.",
    "...........KKHOIITTTOOHDHKK..........KKKCCCCSAAABKKK.",
    "..........KKKOIIITTOJHHHKKK..........KKBCCCCAAABBKK..",
    ".........KKKHOIITTTJOHHHKK...........KKBCCCAAAABKKK..",
    ".........KKHOIIITTOJHHHKKK...........KKBCCCAAABBKK...",
    "........KKKHOIITTTJOHHKKK...........KKKCCCAAABBKKK...",
    "........KKHOFIITTOJHHHKK............KKBCCCAABBKKK....",
    ".......KKKOFIITTOJHHHKKK...........KKKCCCAABBKKK.....",
    "......KKKHOFITTTJOHHHKK...........KKKBCCABBBKKK......",
    "......KKHOFIITTOJHHHKKK..........KKKBCCABBKKKK.......",
    ".....KKKHOFITTTJOHHKKK...........KKBBCABBKKKK........",
    "....KKKHOFIITTOJHHHKK...........KKKBCBBKKKK..........",
    "....KKHOIIITTOJHHHKKK...........KKBBKKKKKK...........",
    "...KKKHOIITTTOOHHHKK............KKKKKKKK.............",
    "...KKHOIIITTOOHHHKKK.............KKKK................",
    "..KKKHOIITTTOOHHKKK..................................",
    "..KKHOIIITTOOHHHKK...................................",
    ".KKKHOIITTOOOHHKKK...................................",
    ".KKHOTTTTTOOHHHKK....................................",
    "KKKHOTTTTOOHHHKKK....................................",
    "KKHOTTTTTOOHHKKK.....................................",
    "KKHOOOTTOOHHHKK......................................",
    "KKKHOOOOOOHHKKK......................................",
    ".KKKHOOOOHHHKK.......................................",
    "..KKKHHHHHHKKK.......................................",
    "...KKKHHHKKKK........................................",
    "....KKKKKKKK.........................................",
    ".....KKKKK..........................................."
  ] };

  const sickle2 = { x: -2, y: -1, rows: [
    "...............................KKKKKKK................",
    "..........................KKKKKKKKKKKKKKKK............",
    "........................KKKKKKKKBBBBBKKKKKKK..........",
    "......................KKKKKBBBBAAAABBBBBBKKKK.........",
    ".....................KKKKBBAAAAAAAAAAAABBBBKKK........",
    "....................KKKBBAAAAWWWCCCCCAAAABBBKKKK......",
    "...................KKKBBAAAWWWWWAAAAAAAAAAABBKKKK.....",
    "...................KKBBAAWWWWWAAAASSSSAAAAAAABBKKK....",
    "..................KKKBBAAWWWASSSSSSSSSSSAAAAAABBKKK...",
    ".................KKKBBAAAAAASSSSSSSSSSSSSSAAAAABBKKK..",
    ".................KKBBAAAAASSSSSSSSSSSSSSSSSSAAABBBKK..",
    ".................KKBBAAAASSSSSSSSSSSSSSSSSSSSAAABBKKK.",
    ".................KKBBAAAAAAACCCCCCCSSSSSSSSSSSAAABBKK.",
    ".................KKKBAAAAAACCCCCCCCCCASSSSSSSSAAABBKKK",
    "..................KKBAAAACCCCCCCCCCCCCCASSSSSSSAAABBKK",
    ".................KKKBBBACCCCBBBBACCCCCCCCSSSSSSAAABBKK",
    ".................KKDSWBBBBBBBKKKKBBCCCCCCCSSSSSSAABBKK",
    "................KKKSWWWSBBBSDKKKKKKKBCCCWWCSSSSSAABBKK",
    "...............KKKDSWWSSSSSSSDKKKKKKKBBCWWWSSSSSAAABKK",
    "...............KKDSWWWSSSSSSDKKK...KKKKCCWWCSSSSAAABKK",
    "..............KKKDWWWSSSSSSSDKK.....KKKBCWWWSSSSAAABKK",
    "..............KKDBWWSSSSSSSDKKK......KKKCCWWCSSSAAABKK",
    "..............KKHDBBSSSSSSDKKK........KKBCWWCSSSAAABKK",
    ".............KKKHOTDBBSSSSHKK.........KKKCCCCSSAAABBKK",
    "............KKKHOTTTDDBBSDHKK..........KKCCCCSSAAABKKK",
    "............KKHOTTTTTDDDDHKKK.........KKKCCCSSAAABBKK.",
    "...........KKKHIITTTTOODHHKK..........KKCCCCSAAAABKKK.",
    "...........KKHIIITTTJOHHHKKK..........KKCCCCSAAABBKK..",
    "..........KKKOIITTTJOHHHKKK...........KKCCCCAAABBKKK..",
    ".........KKKHIIITTTJOHHHKK...........KKKCCCAAAABKKK...",
    ".........KKHOIITTTJOHHHKKK...........KKBCCCAAABBKK....",
    "........KKKOFIITTTJOHHHKK...........KKKCCCAAABBKKK....",
    ".......KKKHFIITTTJOHHHKKK...........KKBCCCAABBKKK.....",
    ".......KKHOFITTTJOHHHKKK...........KKKCCCAABBKKK......",
    "......KKKOFIITTTJOHHHKK...........KKKBCCABBBKKK.......",
    ".....KKKHOFITTTJOHHHKKK..........KKKBCCABBKKKK........",
    ".....KKHOFIITTOJHHHKKK...........KKBBCABBKKKK.........",
    "....KKKHIIITTTJOHHHKK...........KKKBCBBKKKK...........",
    "...KKKHOIITTTOOHHHKKK...........KKBBKKKKKK............",
    "...KKHOIIITTOOOHHKKK............KKKKKKKK..............",
    "..KKKHOIITTTOOHHHKK..............KKKK.................",
    "..KKHOIIITTOOHHHKKK...................................",
    ".KKKHOIITTTOOHHKKK....................................",
    ".KKHOTTTTTOOHHHKK.....................................",
    "KKKHOTTTTOOHHHKKK.....................................",
    "KKHOTTTTTOOHHHKK......................................",
    "KKHOOOTTOOHHHKKK......................................",
    "KKKHOOOOOOHHKKK.......................................",
    ".KKKHOOOOHHHKK........................................",
    "..KKKHHHHHHKKK........................................",
    "...KKKHHHKKKK.........................................",
    "....KKKKKKKK..........................................",
    ".....KKKKK............................................"
  ] };

  const sickle3 = { x: -2, y: -1, rows: [
    "................................KKKKKKK................",
    "............................KKKKKKKKKKKKK..............",
    "..........................KKKKKKKBBBBBKKKKK............",
    "........................KKKKKBBBAAABBBBBKKKKK..........",
    ".......................KKKKBBBAAAAAAAABBBBKKKK.........",
    "......................KKKBBBAAAWWCCAAAAABBBBKKK........",
    ".....................KKKBBAAAWWWWAACCCAAAABBBKKKK......",
    "....................KKKBBAAWWWWWAAAAAAAAAAAABBKKKK.....",
    "....................KKBBAAWWWWSSSSSSSSSAAAAAAABBKKK....",
    "...................KKKBBAAWWASSSSSSSSSSSSAAAAAABBKKK...",
    "..................KKKBBAAAAASSSSSSSSSSSSSSSAAAAABBKKK..",
    "..................KKBBAAAAASSSSSSSSSSSSSSSSSSAAABBBKK..",
    "..................KKBBAAAASSSCCCCCCCSSSSSSSSSSAAABBKKK.",
    "..................KKBBAAAAAACCCCCCCCCCSSSSSSSSAAAABBKK.",
    "..................KKKBAAAAACCCCCCCCCCCCSSSSSSSSAAABBKKK",
    "..................KKKBAAAACCCCCBBCCCCCCCASSSSSSAAAABBKK",
    ".................KKKDBBBACCABBBKKKBCCCCCCCSSSSSAAAABBKK",
    ".................KKDSWBBBBBBBKKKKKKKCCCCCCCSSSSSAAABBKK",
    "................KKKDWWWSBBBSSDKK.KKKKKCCWWCSSSSSAAABBKK",
    "...............KKKDSWWSSSSSSDKKK...KKKBCWWWCSSSSAAABBKK",
    "..............KKKDSWWWSSSSSSDKK.....KKKCCWWCSSSSAAABBKK",
    "..............KKDBWWWSSSSSSDKKK......KKBCWWWSSSSAAABKKK",
    "..............KKKDBBSSSSSSSDKK.......KKKCCWWCSSSAAABKK.",
    "..............KKKODDBSSSSSDKKK........KKBCWWCSSSAAABKK.",
    "..............KKOTTTDBBSSSDKK.........KKKCCCCSSSAAABKK.",
    ".............KKKOTTTTDDBSDHKK..........KKCCCCSSAAABBKK.",
    "............KKKOIITTTODDDDKKK..........KKCCCCSSAAABKKK.",
    "...........KKKOIIITTTOOHDHKK...........KKCCCCSAAABBKK..",
    "...........KKHOIITTTOJHHHKKK..........KKKCCCCSAAABKKK..",
    "..........KKKOIIITTOJHHHKKK...........KKBCCCCAAABBKK...",
    ".........KKKOIIITTTJOHHHKK............KKBCCCAAAABKKK...",
    "........KKKHOFITTTOJHHHKKK............KKCCCCAAABBKK....",
    "........KKHOFIITTOJHHHKKK............KKKCCCAAABBKKK....",
    ".......KKKOFIITTTJOHHHKK............KKKCCCCAABBKKK.....",
    "......KKKHOFITTTJOHHHKKK...........KKKBCCCABBKKKK......",
    "......KKHOFIITTOJHHHKKK...........KKKBCCCABBKKKK.......",
    ".....KKKOFIITTTJOHHHKK...........KKKBCCCABBKKK.........",
    "....KKKHOIITTTJOHHHKKK..........KKKBBCABBKKKK..........",
    "...KKKHOIIITTOOHHHKKK...........KKBBCBKKKKKK...........",
    "...KKHOIIITTTOOHHHKK............KKKKKKKKKK.............",
    "..KKKHOIITTTOOHHHKKK.............KKKKKK................",
    "..KKHOIIITTOOOHHKKK....................................",
    ".KKKHOIITTTOOHHHKK.....................................",
    ".KKHOTTTTTOOHHHKKK.....................................",
    "KKKHOTTTTOOOHHKKK......................................",
    "KKHOTTTTTOOHHHKK.......................................",
    "KKHOOOTTOOHHHKKK.......................................",
    "KKKHOOOOOOHHKKK........................................",
    ".KKKHOOOOHHHKK.........................................",
    "..KKKHHHHHHKKK.........................................",
    "...KKKHHHKKKK..........................................",
    "....KKKKKKKK...........................................",
    ".....KKKKK............................................."
  ] };

  const sickle4 = { x: -2, y: 0, rows: [
    ".................................KKKKKKK...............",
    "............................KKKKKKKKKKKKKK.............",
    "..........................KKKKKKKKBBBBBKKKKK...........",
    "........................KKKKKBBBBAAAABBBBKKKKK.........",
    ".......................KKKKBBAAAAAAAAAAAABBKKKK........",
    "......................KKKBBAAAAWWWCCCCCAAAABBKKK.......",
    ".....................KKKBBAAAWWWWWAAAAAAAAAABBKKKK.....",
    ".....................KKBBAAWWWWWAAAASSSSAAAAABBKKKK....",
    "....................KKKBBAAWWWASSSSSSSSSSSAAAAABBKKK...",
    "...................KKKBBAAAAAASSSSSSSSSSSSSAAAAABBKKK..",
    "...................KKBBAAAAASSSSSSSSSSSSSSSSAAAAABBKK..",
    "...................KKBBAAAASSSSSSSSSSSSSSSSSSSAAABBKKK.",
    "...................KKBBAAAAAAACCCCCCCSSSSSSSSSSAAABBKK.",
    "...................KKBAAAAAACCCCCCCCCCSSSSSSSSSAAABBKK.",
    "...................KKBAAAACCCCCCCCCCCCCSSSSSSSSSAAABKKK",
    "..................KKKBBBACCCCBBBBACCCCCCCSSSSSSSAAABBKK",
    "..................KKDSWBBBBBBBKKKKBBCCCCCCSSSSSSAAABBKK",
    ".................KKKSWWWSBBBSDKKKKKKKBCCCCCSSSSSSAABBKK",
    "................KKKDSWWSSSSSSSDKKKKKKKBBCWWCSSSSSAABBKK",
    "................KKDSWWWSSSSSSDKKK...KKKBCWWWSSSSSAAABKK",
    "...............KKKDWWWSSSSSSSDKK.....KKKBCWWCSSSSAAABKK",
    "...............KKDBWWSSSSSSSDKKK......KKBCWWWSSSSAAABKK",
    "..............KKKHDBBSSSSSSDHKK.......KKKBCWWCSSSAAABKK",
    "..............KKHOTTDBBSSSSHKKK........KKBCWWCSSSAAABKK",
    ".............KKKOOTTTDDBBSDHKK.........KKKCCCCSSAAABBKK",
    "............KKKHOTTTTTDDDDHKKK..........KKCCCCSSAAABKKK",
    "...........KKKHOIITTTOOHDHHKK..........KKKCCCSSAAABBKK.",
    "...........KKHOIIITTTJOHHHKKK..........KKCCCCSAAAABKKK.",
    "..........KKKHOIITTTJOHHHKKK...........KKCCCCSAAABBKK..",
    ".........KKKHOIIITTOJHHHKKK............KKCCCCAAABBKKK..",
    "........KKKHOFIITTTJOHHHKK............KKKCCCAAAABKKK...",
    "........KKHOFIITTTOJHHHKKK............KKCCCCAAABBKK....",
    ".......KKKHOFITTTOJHHHKKK............KKKCCCAAABBKKK....",
    "......KKKHOFIITTTJOHHHKK............KKKCCCCABBBKKK.....",
    "......KKHOIFITTTOJHHHKKK...........KKKBCCCABBBKKK......",
    ".....KKKHOFITTTOJHHHKKK...........KKKBCCCABBBKKK.......",
    "....KKKHOIIITTOOJHHHKK...........KKKBBCCBBBKKKK........",
    "...KKKHOIIITTTOJHHHKKK..........KKKBBCBBBBKKKK.........",
    "...KKHOIIITTTOOHHHKKK...........KKBBBBKKKKKK...........",
    "..KKKHOIITTTOOHHHKKK............KKKKKKKKKKK............",
    "..KKHOIIITTTOOHHHKK..............KKKKKK................",
    ".KKKHOIITTTOOHHHKKK....................................",
    ".KKHOTTTTTOOHHHKKK.....................................",
    "KKKHOTTTTOOOHHHKK......................................",
    "KKHOTTTTTOOHHHKKK......................................",
    "KKHOOOTTOOHHHKKK.......................................",
    "KKKHOOOOOOHHKKK........................................",
    ".KKKHOOOOHHHKK.........................................",
    "..KKKHHHHHHKKK.........................................",
    "...KKKHHHKKKK..........................................",
    "....KKKKKKKK...........................................",
    ".....KKKKK............................................."
  ] };

  const sickle5 = { x: -2, y: 1, rows: [
    "..............................KKKKKKKKKKK...............",
    "............................KKKKKKKKKKKKKKK.............",
    "..........................KKKKKBBBBBBBBBKKKKK...........",
    ".........................KKKKBBBBBAAAABBBBKKKKK.........",
    "........................KKKBBBAAAWWAAAAAAABBKKKK........",
    ".......................KKKBBAAAWWWWCCCCCAAAABBKKK.......",
    "......................KKKBBAAWWWWWAAAAAAAAAAABBKKKK.....",
    ".....................KKKBBAAWWWWSSSSSSSSSAAAAABBKKKK....",
    "....................KKKBBAAAWWASSSSSSSSSSSAAAAAABBKKK...",
    "....................KKBBAAAAASSSSSSSSSSSSSSAAAAAABBKKK..",
    "....................KKBBAAAASSSSSSSSSSSSSSSSSAAAAABBKK..",
    "....................KKBBAAASSSCCCSSSSSSSSSSSSSAAAABBKKK.",
    "....................KKBAAAAAACCCCCCCCSSSSSSSSSSAAAABBKK.",
    "....................KKBAAAAACCCCCCCCCCCASSSSSSSSAAABBKK.",
    "...................KKKBBAAACCCCCCCCCCCCCAASSSSSSAAAABKK.",
    "..................KKKDSBBBCCCCBBKKBCCCCCCASSSSSSSAAABKKK",
    ".................KKKDSWWWBBBBBDKKKKKBCCCCCCSSSSSSAAABBKK",
    ".................KKDSSWWSSSBSSSDKKKKKKBCCCCCSSSSSSAABBKK",
    "................KKKSSWWWSSSSSSDKKK.KKKKBCCWWSSSSSSAABBKK",
    "...............KKKDSWWWSSSSSSSDKK....KKKKCWWCSSSSSAABBKK",
    "...............KKDBSWWSSSSSSSDKKK.....KKKCWWWSSSSSAABBKK",
    "...............KKKDBBSSSSSSSDKKK.......KKCCWWSSSSAAABBKK",
    "..............KKKHODDBSSSSSDDKK........KKKCWWCSSSAAABKKK",
    ".............KKKHOTTTDBBSSSDKKK.........KKCWWCSSSAAABKK.",
    ".............KKHOOTTTTDDBSDHKK..........KKCCCCSSSAAABKK.",
    "............KKKHOIITTTODDDDKKK..........KKCCCCSSAAABBKK.",
    "...........KKKHOIIITTOJOHDKKK..........KKKCCCCSSAAABKKK.",
    "..........KKKHOIIITTTJOHHHKK...........KKBCCCCSAAABBKK..",
    "..........KKHOOIITTTOJHHHKKK...........KKBCCCCSAABBKKK..",
    ".........KKKHOIIITTOJOHHKKK...........KKKBCCCSAABBKKK...",
    "........KKKHOFIITTOJOHHKKK............KKBBCCCAAABKKK....",
    ".......KKKHOFIITTTOJHHHKK............KKKBCCCAAABBKK.....",
    ".......KKHOOFITTTOJHHHKKK............KKBBCCAAABBKKK.....",
    "......KKKHOFIITTOJOHHKKK............KKKBCCCABBBKKK......",
    ".....KKKHOFIITTOJOHHKKK............KKKBCCCABBBKKK.......",
    "....KKKHOIIITTTOJHHKKK............KKKBCCCABBBKKK........",
    "....KKHOIIITTTOJHHHKK.............KKBBCCBBBKKKK.........",
    "...KKKHOIITTTOOOHHKKK............KKKBCBBBBKKKK..........",
    "..KKKHOIIITTOOOHHKKK.............KKBBBBKKKKK............",
    "..KKHOIIITTTOOHHKKK..............KKKKKKKKKK.............",
    ".KKKHOIITTTOOHHKKK................KKKKKK................",
    ".KKHOTTTTTOOOHHKK.......................................",
    "KKKHOTTTTOOOHHKKK.......................................",
    "KKHOTTTTTOOHHKKK........................................",
    "KKKHOOTTOOHHKKK.........................................",
    ".KKHOOOOOOHHKK..........................................",
    ".KKKHOOOOHHKKK..........................................",
    "..KKHHHHHHKKK...........................................",
    "..KKKHHHKKKK............................................",
    "...KKKKKKKK.............................................",
    "....KKKKK..............................................."
  ] };

  const sickle6 = { x: -2, y: 2, rows: [
    "..............................KKKKKKKKKKKK...............",
    "............................KKKKKKKKKKKKKKKK.............",
    "..........................KKKKKBBBBAAABBBKKKKK...........",
    ".........................KKKKBBBBAAAAAAAABBKKKKK.........",
    "........................KKKBBBBAAWWWCCAAAAABBKKKK........",
    ".......................KKKBBBAAWWWWWAACCCAAAABBKKK.......",
    "......................KKKBBBAWWWWWAAAAAAAAAAAABBKKK......",
    ".....................KKKBBAAAWWWASSSSSSSSSAAAAABBKKK.....",
    "....................KKKBBAAAAAASSSSSSSSSSSSAAAAAABKK.....",
    "....................KKBBAAAAASSSSSSSSSSSSSSSAAAAAAKKK....",
    "....................KKBBAAAASSSSSSSSSSSSSSSSSSAAAABKKK...",
    "....................KKBBAAAAAAACCCAAASSSSSSSSSSAAAABKKK..",
    "....................KKKBAAAAAACCCCCCCCASSSSSSSSSAAABBKK..",
    "....................KKKBAAAACCCCCCCCCCCCASSSSSSSAAAABKKK.",
    "...................KKKDBBBACCCCBBBBCCCCCCAASSSSSSAAABBKK.",
    "...................KKDSSBBBBBBBBKKKBBCCCCCASSSSSSAAAABKKK",
    "..................KKKDSWWWBBBSDKKKKKKBBCCCCCSSSSSAAAABBKK",
    ".................KKKDWWWWSSSSSSDKKKKKKKBBCWWCSSSSSAAABBKK",
    "................KKKDWWWWSSSSSSDKKK..KKKKBCWWCSSSSSAAABBKK",
    "................KKDBWWSSSSSSSSDKK.....KKKBWWWCSSSSAAABBKK",
    "................KKKDBBSSSSSSSDKKK......KKBCWWCSSSSAAABBKK",
    "...............KKKHODDBSSSSSDHKK.......KKKCWWWSSSSAAABBKK",
    "..............KKKHOTTDDBBSSSHKKK........KKBCWWCSSSAAABKKK",
    ".............KKKHOTTTTTDDBSDHKK.........KKKCWWCSSSAAABKK.",
    "............KKKHHIITTTTODDDHKKK..........KKCCCCSSAAAABKK.",
    "............KKHHIIITTTOOHDHKKK..........KKKCCCCSSAAABBKK.",
    "...........KKKHIIITTTOJHHHHKK...........KKBCCCSSAAAABKKK.",
    "..........KKKHOIITTTTJOHHHKKK...........KKCCCCSAAAABBKK..",
    ".........KKKHOIIITTTJOHHHKKK............KKCCCCSAAABBKKK..",
    "........KKKHOIFITTTOJHHHKKK............KKKCCCSAAABBKKK...",
    ".......KKKHHIFITTTOJHHHKKK.............KKCCCAAAAABKKK....",
    "......KKKHHOFITTTOJHHHKKK.............KKKCCCAAAABBKK.....",
    ".....KKKHHOFIITTTJOHHHKK.............KKKCCCAAAABBKKK.....",
    ".....KKHHOFIITTTOJHHHKKK............KKKBCCAAABBBKKK......",
    "....KKKHOIIITTTOJHHHKKK.............KKBCCAAABBKKKK.......",
    "...KKKHOIIITTTOJHHHKKK.............KKKCCAABBKKKKK........",
    "..KKKHHOIITTTOOHHHKKK.............KKKBCABBKKKKK..........",
    "..KKHHOIIITTTOHHHKKK.............KKKBCBBKKKKK............",
    ".KKKHOIIITTTOOHHHKK..............KKBBKKKKKK..............",
    ".KKHHOIITTTOOHHHKKK..............KKKKKKKK................",
    "KKKHOTTTTTOOHHHKKK................KKKK...................",
    "KKHHTTTTTTOHHHKKK........................................",
    "KKHOOTTTTOHHHKKK.........................................",
    "KKKOOOOTOOHHKKK..........................................",
    ".KKHOOOOOHHHKK...........................................",
    ".KKKOOOOHHHKKK...........................................",
    "..KKHHHHHHKKK............................................",
    "..KKKHHHKKKK.............................................",
    "...KKKKKKKK..............................................",
    "....KKKKK................................................"
  ] };

  const sickle7 = { x: -2, y: 3, rows: [
    "................................KKKKKKKKKKK..............",
    ".............................KKKKKKKKKKKKKKKK............",
    "...........................KKKKKKBBBAAABBBKKKKK..........",
    "..........................KKKKBBAAAAAAAAAABBKKKKK........",
    "........................KKKKBBAAAAWWWCCAAAAABBKKKK.......",
    ".......................KKKKBBAAAWWWWWAACCCAAABBBKKK......",
    "......................KKKBBAAAWWWWWAAAAAAAAAAABBBKKK.....",
    ".....................KKKBBAAAAWWWASSSSSSSSSAAAAABBKKK....",
    ".....................KKBBAAAAAAASSSSSSSSSSSSAAAAABBKK....",
    ".....................KKBBAAAAASSSSSSSSSSSSSSSAAAAABKKK...",
    ".....................KKBBAAAASSSCCCSSSSSSSSSSSSAAABBKKK..",
    ".....................KKKBAAAAAACCCCCCCCSSSSSSSSSAAABBKK..",
    ".....................KKKBAAAACCCCCCCCCCCSSSSSSSSSAABBKKK.",
    "....................KKKDBBAACCCCCCCCCCCCCASSSSSSSAAABBKK.",
    "....................KKDDWBBCCCCCBBBBCCCCCCAASSSSSSAABBKK.",
    "...................KKKDWWWBBBBBBBKKBBBCCCCCASSSSSSAAABKKK",
    "..................KKKDSWWSSSBBSSKKKKKBBCCCCCASSSSSAAABBKK",
    ".................KKKDSWWWSSSSSSDDKKKKKKBBCCWWSSSSSSAABBKK",
    ".................KKDDWWWSSSSSSSDKKK.KKKKBCCWWASSSSSAABBKK",
    ".................KKKBWWSSSSSSSDDKK....KKKKCWWCSSSSSAABBKK",
    "................KKKOOBSSSSSSSDDKKK.....KKKCWWWSSSSSAABBKK",
    "...............KKKHOTTBBSSSSDDKKK.......KKBCWWSSSSAAABBKK",
    "..............KKKHOTTTTDBSSSDKKK........KKKCWWCSSSAAABKKK",
    ".............KKKHOIITTTTDBSDDKK..........KKCWWCSSSAAABKK.",
    ".............KKHOIIITTTTODDDKKK..........KKCCCCSSAAAABKK.",
    "............KKKOIIITTTTJHHDKKK..........KKKCCCCSSAAABBKK.",
    "...........KKKHOIITTTTJHHHKKK...........KKCCCCSSAAAABKKK.",
    "..........KKKHOIIITTTJHHHHKK............KKCCCCSAAAABBKK..",
    ".........KKKHOFIITTTJOHHHKKK............KKCCCCSAAABBKKK..",
    "........KKKHOFIITTTJOHHHKKK............KKKCCCSAAABBKKK...",
    ".......KKKHOFIITTTOJHHHKKK.............KKCCCCAAAABKKK....",
    "......KKKHHFIIITTTJHHHKKK.............KKKCCCAAAABBKK.....",
    "......KKHHFIIITTTJHHHKKK.............KKKCCCCAAABBKKK.....",
    ".....KKKHOIIITTTJHHHKKK.............KKKBCCCAABBBKKK......",
    "....KKKHOIIITTTJHHHHKK.............KKKBCCCAABBKKKK.......",
    "...KKKHHTIITTTOOHHHKKK............KKKBCCCABBKKKKK........",
    "..KKKHHTIIITTOOHHHKKK............KKKBBCABBKKKKK..........",
    "..KKHHTIIITTOOHHHKKK.............KKBBCBKKKKKK............",
    ".KKKHOTIITTOOHHHKKK..............KKKKKKKKKK..............",
    ".KKHHTTTTTTOHHHKKK................KKKKKK.................",
    "KKKHTTTTTTOHHHKKK........................................",
    "KKHOOTTTTOOHHKKK.........................................",
    "KKKHOOOTOOHHHKK..........................................",
    ".KKHOOOOOHHHKKK..........................................",
    ".KKKHHOOHHHKKK...........................................",
    "..KKHHHHHHKKK............................................",
    "..KKKHHHKKKK.............................................",
    "...KKKKKKKK..............................................",
    "....KKKKK................................................"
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
    const sweep = pulse(t, 6, 13, 15, 34) - .22 * pulse(t, 31, 37, 39, 45);
    const pose = 1 + Math.round(6 * sweep);
    const blade = [sickle0, sickle1, sickle2, sickle3, sickle4, sickle5, sickle6, sickle7][pose];
    paint(blade);
    if (t >= 6 && t < 25) reflect(blade, t * 2 + 16);
    return canvas;
  };
})();
return sickle_16bit;
},
function(){
const pruners_16bit = (() => {
  // 剪定ばさみ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", I: "#ffdf9e"
  };

  const anvil0 = { x: -1, y: 11, rows: [
    "...............................................K.",
    "..............................................KDK",
    ".............................................KDDK",
    "............................................KDDDK",
    "...........................................KDDDDK",
    "...........................................KDSDDK",
    "..........................................KDSSDDK",
    ".........................................KWWSSDDK",
    ".....KKKKKKKKKKKKK.....................KKWWWSSDK.",
    "....KMMMMMMMMMMMMMKKKK................KDWWWSSDDK.",
    "..KKMRRRRRRRRRRRRDDMMMKKK...........KKDWWWSSSDDK.",
    ".KMRRRRRWWWPPPPPPDDRMMDDDKKKKKKKKKKKDCCWWSSSSDK..",
    "KMRRPWWWPPPPPPPPPDDDRMMDDDDDDDDDDDCCCCCCSSSSDDK..",
    "KMRRPPPPPPPPRRRRRRDDRMMSSSSSSSDDCCCCCCSSSSSDDK...",
    "KMRRRRRRRRRRRRRRRRDDRRMSSSSSSSSSCCCSSSSSSDDDK....",
    "KMRRRRRRRRRRRRRRRRDDRRMSSSSSSSSSSSSSSSSSDDDK.....",
    "KMMRRRRRRRRRMMMMMMDDDMMMSSSSSSSSSSSSSSSDDKK......",
    ".KMMMRRRMMMMMMMMMMMDDMMMDDSSSSSSSSSSSDDDK........",
    ".KMMMMMMMMMMMMMDDSSDDDDDKKKDDDDDDDDDDDDK.........",
    "..KMMMMMMMMMMDDDDSSDDKKK...KKDDDDDDKKKK..........",
    "...KKKMMMMKKDDDDDKKKK........KKKKKK..............",
    "......KKKK.KDDKKK................................",
    "............KK..................................."
  ] };

  const anvil1 = { x: -1, y: 10, rows: [
    "..............................................K..",
    ".............................................KDK.",
    "............................................KDDK.",
    "............................................KDDK.",
    "...........................................KDDDDK",
    "..........................................KDDSDDK",
    ".........................................KDDSSDDK",
    ".........................................KWWSSDDK",
    "........................................KWWWSSDK.",
    "...........KKKKKKK.....................KWWWSSDDK.",
    ".....KKKKKKMMMMMMMKKKK...............KKWWWSSSDDK.",
    "....KMMMMMMRRRRRRDDMMMKKK...........KDCWWSSSSDK..",
    "..KKMRRRRRRRRRPPPDDRMMDDDKKKKKKKKKKKCCCCSSSSDDK..",
    ".KMRRRRRWWWPPPPPPDDDRMMDDDDDDDDDDDCCCCCSSSSDDK...",
    "KMRRPWWWPPPPPPPRRRDDRMMSSSSSSSDDCCCCCSSSSDDDK....",
    "KMRRPPPPPRRRRRRRRRDDRRMSSSSSSSSSCCCSSSSSDDDK.....",
    "KMRRRRRRRRRRRRRRRRDDRRMSSSSSSSSSSSSSSSSDDKK......",
    "KMRRRRRRRRRRRRRRRRDDDMMMSSSSSSSSSSSSSDDDK........",
    "KMMRRRRRRRRRMMMMMMMDDMMMDDSSSSSSSDDDDDDK.........",
    ".KMMMRRRMMMMMMMMDSSDDDDDKKKDDDDDDDDDDKK..........",
    ".KMMMMMMMMMMMMDDDSSDDKKK...KKDDDDKKKK............",
    "..KMMMMMMMMMDDDDDKKKK........KKKK................",
    "...KKKMMMMKKDDKKK................................",
    "......KKKK..KK..................................."
  ] };

  const anvil2 = { x: -1, y: 9, rows: [
    "..............................................K.",
    ".............................................KDK",
    "............................................KDDK",
    "............................................KDDK",
    "...........................................KDDDK",
    "..........................................KDSDDK",
    ".........................................KDDSDDK",
    "........................................KWWSSDDK",
    "........................................KWWSSDDK",
    ".......................................KWWWSSDDK",
    ".............KKKKK...................KKDWWSSSDK.",
    "........KKKKKMMMMMKKKK..............KDDWWWSSSDK.",
    ".....KKKMMMMMRRRRMMMMMKKK.......KKKKDCCWWSSSDDK.",
    "....KMMMRRRRRRRRRDDRMMDDDKKKKKKKDDCCCCCCSSSDDK..",
    "..KKMRRRRRRRRRPPPDDRRMMDDDDDDDDDCCCCCCSSSSDDK...",
    ".KMRRRRRWWWPPPPPPDDDRMMSSSSSSSSSCCCSSSSSSDDK....",
    "KMRRPWWWPPPPPPPRRRDDRRMSSSSSSSSSSSSSSSSDDDK.....",
    "KMRRPPPPPRRRRRRRRRDDRRMSSSSSSSSSSSSSSSDDDK......",
    "KMRRRRRRRRRRRRRRRRDDDMMMSSSSSSSSSSSSSDDDK.......",
    "KMRRRRRRRRRRMMMMMMMDDMMMDDSSSSSSSDDDDDDK........",
    "KMMRRRRRRRMMMMMMMMMDDDDDKKKDDDDDDDDDDKK.........",
    ".KMMMRRMMMMMMMMDDSSSDDKK...KKDDDDKKKK...........",
    "..KMMMMMMMMMMDDDDSDDKK.......KKKK...............",
    "...KMMMMMMMKDDDDDKKK............................",
    "....KKKKKKK.KDDKK...............................",
    ".............KK................................."
  ] };

  const anvil3 = { x: -1, y: 8, rows: [
    ".............................................K..",
    "............................................KDK.",
    "...........................................KDDK.",
    "...........................................KDDK.",
    "..........................................KDDDDK",
    "..........................................KDSDDK",
    ".........................................KDSSDDK",
    "........................................KDDSSDDK",
    "........................................KWWSSDDK",
    ".......................................KWWWSDDDK",
    "......................................KWWWSSDDK.",
    ".....................................KWWWSSSDDK.",
    "............KKKKK..................KKCWWSSSDDDK.",
    "........KKKKMMMMMKKKKKKKK.......KKKCCCCSSSDDDK..",
    ".....KKKMMMMRRRRRDDRMDDDDKKKKKKKDCCCCCSSSDDDK...",
    "....KMMMRRRRRRRPPDDRMMDDDDDDDDDDCCCCSSSSDDDK....",
    "..KKMRRRRWWPPPPPPDDDRMDSSSSSSSSSCCSSSSSDDDK.....",
    ".KMRRRRWWPPPPPPPRRDDRMMSSSSSSSSSSSSSSSDDDK......",
    "KMRRPWWPPPPPRRRRRRDDRRMSSSSSSSSSSSSSSDDDK.......",
    "KMRRPPPPRRRRRRRRRRDDDRMMSSSSSSSSSSSDDDDK........",
    ".KRRRRRRRRRRRRRRRRMDDMMMDDSSSSSDDDDDDKK.........",
    ".KRRRRRRRRRRMMMMMMMDDSDDKKKKDDDDDKKKK...........",
    ".KMRRRRRRRMMMMMMDDSSDDKK....KKKKK...............",
    "..KMMRRRMMMMMMDDDDSDKK..........................",
    "...KMMMMMMMMDDDDDKKK............................",
    "....KKKMMMKKKDDKK...............................",
    ".......KKK...KK................................."
  ] };

  const anvil4 = { x: -1, y: 7, rows: [
    "............................................K..",
    "...........................................KDK.",
    "...........................................KDK.",
    "..........................................KDDK.",
    "..........................................KDDDK",
    ".........................................KDSDDK",
    ".........................................KDSDDK",
    "........................................KDSSDDK",
    ".......................................KWWSSDDK",
    ".......................................KWWSSDDK",
    "......................................KWWWSSDK.",
    "....................................KKDWWSSSDK.",
    "...................................KDDWWWSSSDK.",
    ".............KKKK................KKDDCWWSSSDK..",
    "..........KKKMMMMKKKK........KKKKDDCCCCSSSDDK..",
    "......KKKKMMMRRRMMMMMKKKKKKKKDDDDCCCCCSSSDDK...",
    "....KKMMMMRRRRRPDDRMMMDDDDDDDDSSCCCCSSSSDDDK...",
    "...KMMMRRRRRPPPPDDDRMMDSSSSSSSSSCCSSSSSDDDK....",
    "..KMMRRRRWWPPPPPRDDRRMMSSSSSSSSSSSSSSSDDDK.....",
    ".KMRRRPWWPPPPRRRRDDDRMMMSSSSSSSSSSSSSDDDDK.....",
    "KMRRPWWPPPRRRRRRRRDDDRMMSSSSSSSSSDDDDDDDK......",
    "KMRRPPPRRRRRRRRRRRMDDMMMMDDDDDDDDDDDDDKK.......",
    ".KMRRRRRRRRRRMMMMMMDDDDDDKKKKDDDDDKKKK.........",
    ".KMRRRRRRRRMMMMMMDSSDDDKK....KKKKK.............",
    ".KMMRRRRRMMMMMMDDDSDDKK........................",
    "..KMMMRMMMMMMMDDDDDKK..........................",
    "...KMMMMMMMMDDDDDKK............................",
    "....KKKMMMKKKDDKK..............................",
    ".......KKK...KK................................"
  ] };

  const anvil5 = { x: -1, y: 6, rows: [
    "...........................................K...",
    "..........................................KDK..",
    "..........................................KDK..",
    ".........................................KDDDK.",
    ".........................................KDDDK.",
    "........................................KDDDDDK",
    "........................................KDSDDDK",
    ".......................................KDDSDDDK",
    ".......................................KWWSDDDK",
    "......................................KDWWSSDDK",
    "......................................KWWWSSDK.",
    ".....................................KDWWSSSDK.",
    "....................................KDWWWSSSDK.",
    "...................................KDCWWSSSDK..",
    ".................................KKCCCCSSSDDK..",
    ".............KKKKKKKK........KKKKCCCCCSSSDDK...",
    "..........KKKMMMMMMMMKKKKKKKKDDDCCCCSSSSDDDK...",
    "......KKKKMMMRRRDDRMMMDDDDDDDDSSCCSSSSSDDDK....",
    "....KKMMMMRRRRPPDDDRMMDDSSSSSSSSSSSSSSDDDK.....",
    "...KMMMRRRRPPPPPPDDRRMMSSSSSSSSSSSSSSDDDDK.....",
    "..KMMRRRRWWPPPPRRDDDRMMMSSSSSSSSSSSDDDDDK......",
    "..KMRRPWWPPPRRRRRRDDDRMMSSSSSSSDDDDDDDKK.......",
    ".KMRPWWPPPRRRRRRRRRDDMMMMDDDDDDDDDDDKK.........",
    "KMRRPPPRRRRRRRRRMMMDDDMDDDKKKDDDDKKK...........",
    "KMMRRRRRRRRRRMMMMMMSDDDDKK...KKKK..............",
    ".KMRRRRRRRRMMMMMMDSSDDKK.......................",
    ".KMMMRRRMMMMMMMDDDSDDK.........................",
    "..KMMMMMMMMMMDDDDDDKK..........................",
    "...KKMMMMMMKKDDDDKK............................",
    ".....KKKKKK..KDKK..............................",
    "..............K................................"
  ] };

  const anvil6 = { x: -1, y: 5, rows: [
    "...........................................K..",
    "..........................................KDK.",
    "..........................................KDK.",
    ".........................................KDDK.",
    ".........................................KDDDK",
    "........................................KDDDDK",
    "........................................KDSDDK",
    ".......................................KDDSDDK",
    ".......................................KDSSDDK",
    "......................................KWWSSDDK",
    ".....................................KWWWSSDDK",
    ".....................................KWWSSSDDK",
    "....................................KWWWSSSDDK",
    "...................................KDWWSSSDDDK",
    ".................................KKDDCCSSSDDK.",
    "...............................KKDDCCCCSSDDDK.",
    ".............KKKKKKKK.......KKKDDCCCCCSSDDDK..",
    "...........KKMMMMMMMMKKKKKKKDDDCCCCCSSSDDDK...",
    "........KKKMMRRRDDRMMMDDDDDSSSSCCCSSSSSDDK....",
    "......KKMMMRRRPPDDDRMMDDSSSSSSSSSSSSSSDDDK....",
    "....KKMMMRRRPPPPPDDRRMMSSSSSSSSSSSSSSDDDK.....",
    "...KMMMRRRWPPPPRRDDDRMMMSSSSSSSSSSSDDDKK......",
    "..KMMRRRWWPPPRRRRRDDDRMMSSSSSSSDDDDDKK........",
    "..KMRRWWPPPRRRRRRRRDDMMMMDDDDDDDDKKK..........",
    ".KMRPWPPPRRRRRRRMMMDDDMDDDKKKKKKK.............",
    "KMRRPPPRRRRRRRMMMMMSDDDDKK....................",
    "KMMRRRRRRRRRMMMMMDDSSDKK......................",
    ".KMRRRRRRRMMMMMDDDDSDK........................",
    ".KMMMRRRMMMMMMDDDDDKK.........................",
    "..KMMMMMMMMMMDDDDKK...........................",
    "...KKMMMMMMKKKDKK.............................",
    ".....KKKKKK...K..............................."
  ] };

  const cutting0 = { x: 11, y: -1, rows: [
    ".............................KKKKK.....",
    ".........................KKKKBBBBBKKKK.",
    "......................KKKBBBBBBAAABBBBK",
    "....................KKBBBAAAAAAAABBBKK.",
    "..................KKBBAAAAAAAAACBBKK...",
    "................KKBBAAAAASSAACCBKK.....",
    "...............KBBBAAAASSSACCCKK.......",
    "..............KBBBCAASSSSCCCCK.........",
    ".............KBBACASSSSSCCCKK..........",
    ".............KBACASSSSSCWWK............",
    "............KBAACSSSSSSWWWK............",
    "...........KBBACSSSSSSCWWK.............",
    "..........KBBACSSSSSSCWWWK.............",
    "..........KBACSSSSSSCCWWK..............",
    ".........KBBASSSSSSSCWWWK..............",
    ".........KBASSSSSSSSCWWK...............",
    ".........KBASSSSSSSCCCCK...............",
    "........KBBSSSSSSSSCCCCK...............",
    "........KBASSSSSSSSCCCCK...............",
    "........KBSSSSSSSSSCCCK................",
    "........KBSSSSSSSSCCCCK................",
    "........KBAASSSSSSCCCCK................",
    "........KBAAAAAASSCCCCK................",
    "........KAAAAAAAAAAABK.................",
    "........KAAAAAAAAAABBK.................",
    "........KAAAAAAAABBBK..................",
    "........KBBBAAAABBBK...................",
    "........KBBBBBBBBBBK...................",
    "......KKKBBBBBBBBBK....................",
    ".....KDDDBBBBBBBBK.....................",
    ".....KDDDDDBBBBKK......................",
    ".....KREDDDDDBK........................",
    "....KMRRREDDDDDK.......................",
    "....KRRRRRREDDDK.......................",
    "....KRRPPRREEMK........................",
    "...KERRPPRREEMK........................",
    "...KERPPPRREEMK........................",
    "...KRIPPRREEMMK........................",
    "..KERIPPRREEMK.........................",
    "..KEIPPRRREEMK.........................",
    ".KEEIPPRRREEMK.........................",
    ".KERPPRRRREEMK.........................",
    "KMEPPPRRREEMMK.........................",
    "KMEPPRRRREEMK..........................",
    "KMEPPRRREEMMK..........................",
    "KMERRRRREEMK...........................",
    "KMERRRREEMMK...........................",
    "KMEEEEEEEMK............................",
    ".KMEEEEEMMK............................",
    "..KMEEMMMK.............................",
    "...KKMMKK..............................",
    ".....KK................................"
  ] };

  const cutting1 = { x: 10, y: 0, rows: [
    ".............................KKKKKKK.....",
    "........................KKKKKBBBBBBBKKKK.",
    "......................KKBBBBBBAAAAAABBBBK",
    "....................KKBBAAAAAAAAAAABBBKK.",
    "..................KKBBAAAAAAAAAAACBBKK...",
    ".................KBBBAAAAAASSAACCBKK.....",
    "................KBBBCAASSSSSACCCKK.......",
    "...............KBBACASSSSSSCCCCK.........",
    "...............KBACASSSSSSWWCKK..........",
    "..............KBAACSSSSSSWWWK............",
    ".............KBAACSSSSSSWWWK.............",
    "............KBBACSSSSSSCWWK..............",
    "............KBACSSSSSSCWWWK..............",
    "...........KBASSSSSSSSWWWK...............",
    "...........KAASSSSSSSCWWK................",
    "..........KBASSSSSSSSCCCK................",
    "..........KBASSSSSSSSCCCK................",
    ".........KBASSSSSSSSCCCCK................",
    ".........KBASSSSSSSSCCCK.................",
    ".........KBSSSSSSSSSCCCK.................",
    ".........KBAASSSSSSCCCCK.................",
    ".........KBAAAAAASSCCCCK.................",
    ".........KAAAAAAAAAAABK..................",
    ".........KAAAAAAAAAABBK..................",
    ".........KAAAAAAAABBBK...................",
    ".........KBBBAAAABBBK....................",
    ".........KBBBBBBBBBBK....................",
    ".......KKKBBBBBBBBBK.....................",
    "......KDDDBBBBBBBBK......................",
    "......KDDDDDBBBBKK.......................",
    "......KREDDDDDBK.........................",
    ".....KMRRREDDDDDK........................",
    ".....KRRRRRREDDDK........................",
    ".....KRPPRRREEMK.........................",
    "....KERPPRRREEMK.........................",
    "....KRPPPRRREEMK.........................",
    "....KRIPRRREEMMK.........................",
    "...KRPIPRRREEMK..........................",
    "..KMRIPRRRREEMK..........................",
    ".KMEPIPRRRREEMK..........................",
    "KMMRPPRRRREEMMK..........................",
    "KMMPPPRRRREEMK...........................",
    "KMMPPRRRREEMMK...........................",
    "KMMPPRRREEEMK............................",
    "KMERRRRREEMMK............................",
    "KMERRRREEEMK.............................",
    ".KEEEEEEEMMK.............................",
    "..KEEEEEMMK..............................",
    "...KEEMMMK...............................",
    "....KMMKK................................",
    ".....KK.................................."
  ] };

  const cutting2 = { x: 9, y: 1, rows: [
    "...............................KKKKKKK.....",
    ".........................KKKKKKBBBBBBBKKKK.",
    ".......................KKBBBBBBBAAAAAABBBBK",
    ".....................KKBBBAAAAAAAAAAABBBKK.",
    "...................KKBBBAAAAASSAAACCBBKK...",
    "..................KBBBCAAAASSSACCCCBKK.....",
    ".................KBBACAASSSSSCCCCBKK.......",
    "................KBAACASSSSSSCCCBKK.........",
    "...............KBAACSSSSSSSWWBKK...........",
    "...............KBACSSSSSSSWWWK.............",
    "..............KBACSSSSSSSCWWK..............",
    ".............KBACSSSSSSSCWWWK..............",
    "............KBBASSSSSSSCCWWK...............",
    "............KBASSSSSSSSCWWWK...............",
    "............KBASSSSSSSCCWWK................",
    "...........KBASSSSSSSSCCCCK................",
    "...........KBASSSSSSSSCCCK.................",
    "...........KBSSSSSSSSCCCCK.................",
    "...........KBSSSSSSSSCCCCK.................",
    "...........KAAASSSSSCCCCCK.................",
    "...........KAAAAAASSCCCCK..................",
    "...........KAAAAAAAAAACCK..................",
    "..........KAAAAAAAAAAABK...................",
    "..........KAAAAAAAAABBK....................",
    "..........KBBBAAAABBBBK....................",
    "........KKKBBBBBBBBBBK.....................",
    ".......KDDBBBBBBBBBBK......................",
    ".......KDDDDBBBBBBBK.......................",
    ".......KRDDDDDBBBKK........................",
    "......KMRREDDDDDK..........................",
    "......KRRRRREDDDDK.........................",
    "......KRPPRRREEDDK.........................",
    ".....KRPPPRRREEMK..........................",
    ".....KRPPRRREEMMK..........................",
    "....KRPIPRRREEMK...........................",
    "....KRIPRRRREEMK...........................",
    "...KRPIPRRRREEMK...........................",
    "..KMRIPRRRREEMMK...........................",
    ".KMRPPPRRRREEMK............................",
    "KMMRPPRRRREEMMK............................",
    "KMMPPPRRREEEMK.............................",
    "KMMPPRRRREEMMK.............................",
    "KMERRRRREEMMK..............................",
    "KMERRRREEEMMK..............................",
    "KMEEEEEEEMMK...............................",
    ".KMEEEEEMMMK...............................",
    "..KMEEMMMMK................................",
    "...KKMMMKK.................................",
    ".....KKK..................................."
  ] };

  const cutting3 = { x: 8, y: 1, rows: [
    ".................................KKKKK.......",
    "...........................KKKKKKBBBBBKKKK...",
    ".........................KKBBBBBBBBBBBBBBBKK.",
    "......................KKKBBBAAAAAAAAAAAABBBBK",
    "....................KKBBBBAAAAAAAAAACCBBBBKK.",
    "...................KBBBBAAAAAAASSACCCBKKKK...",
    "..................KBBBACAAASSSSSCCCBKK.......",
    "..................KBAACASSSSSSCCCCKK.........",
    ".................KBAACSSSSSSSCCCCK...........",
    "................KBAACSSSSSSSCWWKK............",
    "...............KBBACSSSSSSSCWWWK.............",
    "...............KBACSSSSSSSCWWWK..............",
    "..............KBASSSSSSSSCWWWK...............",
    "..............KAASSSSSSSSWWWK................",
    ".............KBASSSSSSSSCWWK.................",
    ".............KAASSSSSSSSCCCK.................",
    "............KBASSSSSSSSCCCK..................",
    "............KBASSSSSSSSCCCK..................",
    "............KBSSSSSSSSCCCCK..................",
    "............KAASSSSSSSCCCCK..................",
    "............KAAAASSSSCCCCK...................",
    "...........KBAAAAAASSCCCCK...................",
    "...........KAAAAAAAAAAABK....................",
    "...........KAAAAAAAAABBK.....................",
    "...........KBBBAAAABBBBK.....................",
    ".........KKKBBBBBBBBBBK......................",
    "........KDDBBBBBBBBBBK.......................",
    "........KDDDDBBBBBBBK........................",
    ".......KREDDDDBBBBKK.........................",
    ".......KRRREDDDDBK...........................",
    "......KRRRRRRDDDDK...........................",
    "......KRRPPRRREDDK...........................",
    ".....KERPPPRRREEMK...........................",
    ".....KRRPPRRREEMMK...........................",
    ".....KRIPPRRREEMK............................",
    "....KRIPPRRREEMMK............................",
    "...KMRIPPRRREEMMK............................",
    "..KMEIPPRRREEMMMK............................",
    ".KMMRPPPRREEEMMK.............................",
    ".KMMRPPRRREEMMMK.............................",
    ".KMEPPPRREEEMMK..............................",
    "KMMEPPRREEEMMK...............................",
    "KMERRRRREEMMMK...............................",
    "KMERRRREEEMMK................................",
    ".KMEEEEEEMMK.................................",
    "..KEEEEEMMK..................................",
    "...KEEMMMK...................................",
    "....KMMKK....................................",
    ".....KK......................................"
  ] };

  const cutting4 = { x: 7, y: 2, rows: [
    "...................................KKKKK.......",
    ".............................KKKKKKBBBBBKKKK...",
    "...........................KKBBBBBBBBBBBBBBBKK.",
    "........................KKKBBBAAAAAAAAAAAABBBBK",
    "......................KKBBBBAAAASSAAACCABBBBKK.",
    ".....................KBBBCAASSSSSACCCCBBKKKK...",
    "....................KBBBCASSSSSSCCCCBKKK.......",
    "...................KBBACSSSSSSSCCCCKK..........",
    "..................KBBCCSSSSSSSCWWKK............",
    ".................KBBCSSSSSSSCCWWWK.............",
    "................KBBCSSSSSSSCCWWWK..............",
    "...............KBBSSSSSSSSCCCWWK...............",
    "...............KBASSSSSSSSCCWWWK...............",
    "..............KBBSSSSSSSSCCWWWK................",
    "..............KBASSSSSSSSCCWWK.................",
    ".............KBBSSSSSSSSSCCCCK.................",
    ".............KBASSSSSSSSCCCCK..................",
    ".............KBSSSSSSSSSCCCCK..................",
    ".............KAAASSSSSSSCCCCK..................",
    ".............KAAAAASSSSCCCCK...................",
    "............KAAAAAAAASSCCCCK...................",
    "............KAAAAAAAAAAAABK....................",
    "............KBBAAAAAAAABBK.....................",
    "............KBBBBBAAABBBBK.....................",
    "..........KKBBBBBBBBBBBBK......................",
    ".........KDDBBBBBBBBBBBK.......................",
    "........KMDDDDBBBBBBBBK........................",
    "........KRMDDDDBBBBBKK.........................",
    ".......KERRRMDDDDBKK...........................",
    ".......KRRRRRRDDDDK............................",
    "......KERPPRRREEDDK............................",
    "......KRPPPRREEEMK.............................",
    ".....KERPPRRREEMMK.............................",
    ".....KRPIPRRREEMK..............................",
    "....KERIPRRRREEMK..............................",
    "...KMRIPPRRREEMMK..............................",
    "..KMEPPPRRRREEMMK..............................",
    ".KMMRPPRRRREEMMK...............................",
    ".KMEPPPRRREEEMMK...............................",
    ".KMEPPRRREEEMMK................................",
    "KMMRRRRREEEMMK.................................",
    "KMERRRREEEMMMK.................................",
    "KMEEEEEEEEMMK..................................",
    ".KMEEEEEEMMK...................................",
    "..KMMEEMMMK....................................",
    "...KKMMMKK.....................................",
    ".....KKK......................................."
  ] };

  const cutting5 = { x: 7, y: 3, rows: [
    "..............................KKKKKKKKKK.......",
    "............................KKBBBBBBBBBBKK.....",
    ".........................KKKBBAAAAAABBBBBBKK...",
    ".......................KKBBBAAAAAAAAAAAAAAABKK.",
    "......................KBBBCAAAAAASSAAACCABBBBBK",
    ".....................KBBACAAASSSSSACCCCBBBKKKK.",
    "....................KBAACASSSSSSSCCCCBKKKK.....",
    "...................KBACCSSSSSSSSCCCBKK.........",
    "..................KBACSSSSSSSSAWWBKK...........",
    ".................KBACSSSSSSSSCWWWK.............",
    "................KBASSSSSSSSSCWWWK..............",
    "................KAASSSSSSSSCWWWK...............",
    "...............KBASSSSSSSSSWWWK................",
    "...............KASSSSSSSSSCWWK.................",
    "..............KBSSSSSSSSSSCCCK.................",
    "..............KASSSSSSSSSCCCK..................",
    "..............KSSSSSSSSSSCCCK..................",
    ".............KAAASSSSSSSCCCCK..................",
    ".............KAAAAASSSSSCCCCK..................",
    "............KAAAAAAAASSCCCCK...................",
    "............KAAAAAAAAAAAACCK...................",
    "............KBBAAAAAAAAABBK....................",
    "..........KKKBBBBBAAABBBBK.....................",
    ".........KDDBBBBBBBBBBBBK......................",
    "........KMDDDBBBBBBBBBKK.......................",
    "........KRMDDDBBBBBBBK.........................",
    ".......KERREDDDDBBBKK..........................",
    ".......KRRRRRDDDDKK............................",
    "......KERRRRRREDDDK............................",
    "......KRRPPRRREEDDK............................",
    ".....KERPPPRREEEMK.............................",
    ".....KRIPPRRREEMK..............................",
    "....KEIPPPRREEEMK..............................",
    "...KMRIPPRRREEMMK..............................",
    "..KMEIPPPRREEEMK...............................",
    ".KMMRPPPRRREEMMK...............................",
    ".KMERPPRRREEMMK................................",
    ".KMEPPPRREEEMMK................................",
    "KMMRPPRRREEMMK.................................",
    "KMERRRRREEMMMK.................................",
    "KMEEERREEEMMK..................................",
    ".KMEEEEEEMMK...................................",
    "..KEEEEEMMMK...................................",
    "..KMEEMMMMK....................................",
    "...KMMMKKK.....................................",
    "....KKK........................................"
  ] };

  const cutting6 = { x: 6, y: 4, rows: [
    "...............................KKKKKKKKKKK.......",
    "...........................KKKKBBBBBBBBBBBKK.....",
    ".........................KKBBBBAAAAAAABBBBBBKK...",
    "........................KBBBBAAAAAAAAAAAAAAABBKK.",
    ".......................KBBAACAAAASSSSAAACCBBBBBBK",
    ".....................KKBAACCSSSSSSSSCCCCCBBBKKKK.",
    "....................KBBACCSSSSSSSSCCCCCBKKKK.....",
    "...................KBBCCSSSSSSSSCWWCCBKK.........",
    "..................KBBCSSSSSSSSACWWWBKK...........",
    ".................KBBSSSSSSSSSCCWWWKK.............",
    ".................KBASSSSSSSSCCWWWK...............",
    "................KBASSSSSSSSSCWWWK................",
    "................KBSSSSSSSSSCCWWK.................",
    "...............KBASSSSSSSSSCCCK..................",
    "...............KBSSSSSSSSSCCCCK..................",
    "...............KAASSSSSSSSCCCK...................",
    "..............KBAAAASSSSSCCCCK...................",
    "..............KAAAAAASSSSCCCCK...................",
    "..............KAAAAAAAASCCCCK....................",
    ".............KAAAAAAAAAAAACCK....................",
    ".............KBBAAAAAAAAABBK.....................",
    "..........KK.KBBBBBAAABBBBK......................",
    ".........KDDKBBBBBBBBBBBBK.......................",
    ".........KDDDDBBBBBBBBBKK........................",
    ".........KRDDDDBBBBBBBK..........................",
    "........KRRREDDDBBBBKK...........................",
    "........KRRRRRDDDDKK.............................",
    ".......KRRPPRRRDDDDK.............................",
    "......KERPPPRRREEDDK.............................",
    "......KRRPPRRREEEMK..............................",
    ".....KRRIPPRRREEMK...............................",
    "...KKERIPPRRREEEMK...............................",
    "..KMMRIPPRRRREEMK................................",
    ".KMMERPPRRRREEEMK................................",
    ".KMMRPPPRRRREEMK.................................",
    ".KMEPPPRRRREEMMK.................................",
    "KMMEPPRRRREEMMK..................................",
    "KMMRRRRRREEEMK...................................",
    "KMERRRRREEEMMK...................................",
    ".KEEERREEEMMK....................................",
    "..KEEEEEEMMK.....................................",
    "..KMEEEMMMK......................................",
    "...KMMMKKK.......................................",
    "....KKK.........................................."
  ] };

  const screw = { x: 17, y: 18, rows: [
    ".....KKKKK.....",
    "...KKBBBBBK....",
    "..KACCCAAABK...",
    ".KACCCCCAAABK..",
    ".KCCWWDDDAABBK.",
    "KAACWDDSDDAABK.",
    "KAAADDSSKDDABDK",
    "KAAADSSKSSDABDK",
    "KDAADDKSSDDBBDK",
    ".KAAADDSDDABDK.",
    ".KDAAADDDABDDK.",
    "..KDDBBBBBDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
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
    const t = frame % 52;
    const close = pulse(t, 9, 16, 19, 29) + .6 * pulse(t, 31, 35, 36, 42);
    const step = Math.round(close * 6);
    const pinch = Math.round(close * 3);
    for (let j = 0; j < 5; j++) {
      const n = Math.round((4 - pinch) * j / 4);
      stroke(10 + n, 31 + n, 15 + n, 26 + n, 3, "D");
      stroke(10 + n, 31 + n, 15 + n, 26 + n, 1, j % 2 ? "S" : "C");
    }
    paint([anvil0, anvil1, anvil2, anvil3, anvil4, anvil5, anvil6][step]);
    if (close < .6) {
      for (let i = 0; i < 3; i++) {
        const x = 9 + i + pinch, y = 30 + i + pinch;
        stroke(x, y, x + 3, y - 2, 1, "A");
      }
    }
    paint([cutting0, cutting1, cutting2, cutting3, cutting4, cutting5, cutting6][step]);
    paint(screw);
    return canvas;
  };
})();
return pruners_16bit;
},
function(){
const wheelbarrow_16bit = (() => {
  // 手押し一輪車　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#733828",
    J: "#aa5128", G: "#ffbf2f", Y: "#f1fb80", V: "#12482e",
    N: "#18733a", U: "#39ad32", L: "#91df38", Q: "#0b5263"
  };

  const cart0 = { x: -1, y: -1, rows: [
    "........................................KKKKKKKKKK..",
    "....................KKKKKKKKKKKKKKKKKKKKVVVVVVVVVUK.",
    "..........KKKKKKKKKKVVVVVVVVVVVVVVVVVVNNNNNNNNNUUUK.",
    ".........KVVVVVVVVVVVNQQNNNNNNNNNNNNNNNNNNNNNNUUUUUK",
    "..........KNNNQQNNNNNNNNNNNNNNNNNNNNNNNNQQQQUUUUUUUK",
    "..KK......KVNNNQQNNNNNNNNNQQQQQQQQQQQQQQQQUUUUUUUUVK",
    ".KDDKKKKKKKKVNNQQQQQQQQQQLLLLLLLLLLLLLLLLLUUUUUUVVK.",
    ".KSSDDDDULLYYYYYYYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUNVVK.",
    ".KDDSSSSULLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUNNVVK..",
    ".KDDDDDDSUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVK..",
    ".KDDDDDDDUUUUUUUUUUUUUUUUULLLLLUUUUUUUUUUNNNNNVVK...",
    ".KKKDDDDDDDVNULLLLLLLLLLLLLLLLUUUUUUUUUUNNNNNNVVK...",
    "KDDKKKKKDDDDVUULLLLLLLLUUUUUUUUUUUUUUUUUNNNNNVVK....",
    "KBSSDDBBKKKKVNUULLUUUULNUUUULNUUUUUUUUUNNNNNNVVK....",
    "KBBBSSDDBBKKKVNULLLUUUULNUUULNUUUUUUUUUNNNNNNVK.....",
    "KDDBBBSSBDDBBKVNULLLUUULNUUULNUUUUUUUUNNNNNNVVK.....",
    "KDDDDBBBSSBDDBBVNULLUUUULNUUULNUUUUUUUNNNNNNVVK.....",
    "KDDDDDDDBBBBBAAVNNLLLUUULNUUULNUUUUUUNNNNNNVVK......",
    ".KBDDDDDDDBBBAAAVNULLLUUULNUULNUUUUUUNNNNNNVVK......",
    "..KKBBDDDDDDDAAWWANULLUUULNUUUUUUUUUNNNNNNVVK.......",
    "....KKBBDDDDDBAAAWWAUUUUUUUUUUUUUUNNNNNNNNVVK.......",
    "......KKKBBDDBBBBAAWWWANNUUUUUUUNNNNNNNNVVVK........",
    ".........KKKBBBBBBBAAAWWAANNNNNNNNNNNNVVVVK.........",
    "............KBBBBBBBBBAAWWAAVVVVVVVVVVVVKK..........",
    "............KBBABBBBBBBBBAAAAAAVVVVVVVVK............",
    "............KBBABBBBBBBBBBBAAAAAAAVAABBBKK..........",
    "............KBBABBBKKKBBBBBBBBAAAAAAAAAABBKK........",
    ".............KBABBK...KKKBBBBBBBBAAAAAAAAABBK.......",
    ".............KBBABK....KBSBBBBBBBBBAAAAAAABBK.......",
    ".............KBBABK....KBSBBKKBBBBBBBBAAABBBK.......",
    ".............KBBABK...KBSBBK..KKBBBBBBBBBBBBK.......",
    ".............KBBABK...KBSBBK....KKKBBBBBBBBBK.......",
    ".............KBBABKKKKBSBBK........KKKBBBBBBK.......",
    ".............KBBABBBBBBSBBK...........KKBBKK........",
    ".............KBBBBBBBBSBBK..............KK..........",
    ".............KBBBBBBBBBBBK..........................",
    ".............KBBBBBBBBBBK...........................",
    "..............KKKKKKKKKK............................"
  ] };

  const cart1 = { x: -1, y: -1, rows: [
    "...............................KKKKKKKKKKKKKKKKKKKK..",
    "...........KKKKKKKKKKKKKKKKKKKKVVVVVVVVVVVVVVVVVVVUK.",
    "..........KVVVVVVVVVVVVVVVVVVVVQNNNNNNNNNNNNNNNNUUUK.",
    "...........KNNNQQNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUK",
    "...KK......KVNNNQQNNNNNNNNNNNNNNNNQQQQQQQQQQQUUUUUUUK",
    "..KDDKKKKKKKKVNNQQQQQQQQQQQQQQQQQQQQQQQQQQQUUUUUUUUVK",
    "..KSSDDDDULLYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUVVK.",
    "..KDDSSSSULLLLLLLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUNVVK.",
    "..KDDDDDDSUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVK..",
    "..KDDDDDDDUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVK..",
    ".KKKKDDDDDDDVUULLLLLLLLLLLLLLLLLUUUUUUUUUNNNNNNVVK...",
    "KDDKKKKKKDDDDNULLLLLLLLLLLLLLLLUUUUUUUUUUNNNNNNVK....",
    "KBSSDDBBKKKKKVNULLUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVK....",
    "KBBBSSDDBBKKKKVNLLLUUULNUUUULNUUUUUUUUUUNNNNNNVK.....",
    "KDDBBBSSBDDBBKVNULLUUUULNUUULNUUUUUUUUUNNNNNNVVK.....",
    "KDDDDBBBSSBDDBBVNLLLUUULNUUULNUUUUUUUUNNNNNNNVK......",
    "KDDDDDDDBBBBBAABVNLLLUUULNUUULNUUUUUUUNNNNNNVVK......",
    ".KBDDDDDDDBBBAAAVNNLLUUULNUUULNUUUUUUNNNNNNNVK.......",
    "..KKBBDDDDDDDAAWAVNLLLUUULNUULNUUUUUUNNNNNNVVK.......",
    "....KKBBDDDDDAAAWWANLLUUULNUUUUUUUUUNNNNNNNVK........",
    "......KKKBBDDBBBAAWWAANUUUUUUUUUUUNNNNNNNNVVK........",
    ".........KKBBBBBBBAAWWAANNNNUUUUNNNNNNNNVVVK.........",
    "...........KKBBBBBBBBAWWAAAVNNNNNNNNNNVVVVK..........",
    "............KBBABBBBBBBAWWAAAVVVVVVVVVVVKK...........",
    "............KBBABBBBBBBBBBAAAAAAVVVVVVVK.............",
    "............KBBABBBKKBBBBBBBAAAAAAVAAABBKK...........",
    ".............KBABBK..KKBBBBBBBBAAAAAAAAABBKK.........",
    ".............KBBABK....KKBBBBBBBBAAAAAAAAABBK........",
    ".............KBBABK....KBSBBBBBBBBBBAAAAAABBK........",
    ".............KBBABK....KBSBBKKKBBBBBBBAAABBBK........",
    ".............KBBABK...KBSBBK...KKBBBBBBBBBBBK........",
    ".............KBBABKK..KBSBBK.....KKBBBBBBBBBK........",
    ".............KBBABBBKKBSBBK........KKKBBBBBBK........",
    ".............KBBBBBBBBBSBBK...........KKBBKK.........",
    ".............KBBBBBBBBSBBK..............KK...........",
    ".............KBBBBBBBBBBBK...........................",
    "..............KKKKKBBBBBK............................",
    "...................KKKKK............................."
  ] };

  const cart2 = { x: 0, y: -1, rows: [
    "..............................KKKKKKKKKKKKKKKKKKKK..",
    "..........KKKKKKKKKKKKKKKKKKKKVVVVVVVVVVVVVVVVVVVUK.",
    ".........KVVVVVVVVVVVVVVVVVVVVQNNNNNNNNNNNNNNNNUUUK.",
    "..KK......KNNNQQNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUK",
    ".KDDKKK.KKKVNNNQQNNNNNNNNNNNNNNNNQQQQQQQQQQQUUUUUUUK",
    ".KSSDDDKULLLLLLLLLLLLLLLLLQQQQQQQQQQQQQQQQUUUUUUUUVK",
    ".KDDSSDDULLYYYYYYYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUVVK.",
    ".KDDDDSSSUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLUUUUUNVVK.",
    ".KDDDDDDDUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVK..",
    ".KKKDDDDDDDNUULLLLLLLLLLLLUUUUUUUUUUUUUUUUUNNNNVVK..",
    "KDDKKKKDDDDVNULLLLLLLLLLLLLLLLLUUUUUUUUUUNNNNNVVK...",
    "KBSSDKBBKKDDVUULLLLLLLLUUUUUUUUUUUUUUUUUNNNNNNVVK...",
    "KBBBSSDABBKKKNUULLUUUULNUUUULNUUUUUUUUUUNNNNNVVK....",
    "KDBBBBSSDABBKVNULLLUUUULNUUULNUUUUUUUUUNNNNNNVVK....",
    "KDDDBBBBSSDABBVNULLLUUULNUUULNUUUUUUUUUNNNNNNVK.....",
    "KDDDDDBBBBBDDAVVNULLUUUULNUUULNUUUUUUUNNNNNNVVK.....",
    ".KBDDDDDBBBBBAAVNNLLLUUULNUUULNUUUUUUUNNNNNNVVK.....",
    "..KKBDDDDDBBBAAAVNULLLUUULNUULNUUUUUUNNNNNNVVK......",
    "....KKBDDDDDDAAWWANULLUUULNUUUUUUUUUUNNNNNNVVK......",
    "......KKBDDDDBBAAWWAUUUUUUUUUUUUUUUUNNNNNNVVK.......",
    "........KKBDDBBBBAAWWANNNUUUUUUUUNNNNNNNNNVVK.......",
    "..........KKKBBBBBBAAWWAANNNNNNNNNNNNNNNVVVK........",
    "............KBABBBBBBAAWWAAVNNNNNNNNNVVVVKK.........",
    "............KBABBBBBBBBBAAAAAVVVVVVVVVVVK...........",
    "............KBABBBKBBBBBBBAAAAAAVVVVVVKK............",
    "............KBABBBKKKBBBBBBBAAAAAAAAABBKK...........",
    "............KBABBBK..KKKBBBBBBBAAAAAAAABBKK.........",
    "............KBBABBK...KBSBBBBBBBBAAAAAAAABBK........",
    "............KBBABBK...KBSBBKBBBBBBBAAAAAABBK........",
    "............KBBABK...KBSBBK.KKBBBBBBBAAABBBK........",
    "............KBBABK...KBSBBK...KKKBBBBBBBBBBK........",
    "............KBBABKKKKBSBBK.......KKBBBBBBBBK........",
    "............KBBABBBBBBSBBK.........KKBBBBBBK........",
    "............KBBBBBBBBSBBK............KKBBKK.........",
    "............KBBBBBBBBBBBK..............KK...........",
    "............KBBBBBBBBBBK............................",
    ".............KKKKKKKKKK............................."
  ] };

  const cart3 = { x: 0, y: -1, rows: [
    "...........KKKKKKKKKKKKKKKKKKKK......................",
    "..........KVVVVVVVVVVVVVVVVVVVVKKKKKKKKKKKKKKKKKKKK..",
    "...KK......KNNNQQNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVUK.",
    "..KDDKKK...KVNNNQQNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUK.",
    "..KSSDDDKKKKKVNNQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQUUUUUUK",
    "..KDDSSDDULLYYYYYYLLLLLLLLLQQQQQQQQQQQQQQQQQUUUUUUUUK",
    "..KDDDDSSULLLLLLLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUVK",
    "..KDDDDDDDUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLUUUUUUVVK.",
    "..KKKDDDDDUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVVVK.",
    ".KDKKKKKDDDDVUULLLLLLLLLLLLUUUUUUUUUUUUUUUUUUNNNVVK..",
    "KBSDDKKKKKDDVNUULLLLLLLLLLLLLLLUUUUUUUUUUNNNNNNVVVK..",
    "KBBSSDDAKKKKKVNULLUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVK...",
    "KDBBBSSDDAKK.KNULLLUUULNUUUULNUUUUUUUUUUNNNNNNVVK....",
    "KDDDBBBSSDDAKKVNULLUUUULNUUULNUUUUUUUUUUNNNNNNVVK....",
    "KDDDDDBBBSBDDAKVNLLLUUULNUUULNUUUUUUUUUNNNNNNVVK.....",
    ".KBDDDDDBBBBBAAVNULLLUUULNUUULNUUUUUUUNNNNNNNVVK.....",
    "..KKBDDDDDBBBAAAVNULLUUULNUUULNUUUUUUUNNNNNNVVK......",
    "....KKBDDDDDDAAWAVNLLLUUULNUULNUUUUUUNNNNNNNVVK......",
    "......KKBDDDDBAAWWAULLUUULNUUUUUUUUUUNNNNNNVVK.......",
    "........KKBDDBBBAAWWAUUUUUUUUUUUUUUUNNNNNNNVVK.......",
    "..........KKBBBBBBAAWWAANUUUUUUUUNNNNNNNNNVVK........",
    "............KBBBBBBBAAWWAANNNNNNNNNNNNNNVVVK.........",
    "............KBBABBBBBBBAWWAANNNNNNNNNNVVVVK..........",
    "............KBBABBBBBBBBBAAAAAVVVVVVVVVVKK...........",
    "............KBBABBKKBBBBBBBAAAAAVVVVVVVK.............",
    "............KBBABBK.KKKBBBBBBAAAAAAAABBKK............",
    "............KBBABBK....KBBBBBBBAAAAAAAABBKK..........",
    "............KBBABBK....KSBBBBBBBBAAAAAAAABBK.........",
    "............KBBABK....KBSBBKKBBBBBBAAAAAABBK.........",
    "............KBBABK....KSBBBK.KKBBBBBBAAABBBK.........",
    "............KBBABKK..KBSBBK....KKBBBBBBBBBBK.........",
    "............KBBABBBKKKSBBBK......KKBBBBBBBBK.........",
    "............KBBBBBBBBBSBBK.........KKBBBBBBK.........",
    "............KBBBBBBBBSBBK............KKBBKK..........",
    "............KBBBBBBBBBBBK..............KK............",
    ".............KKKKKBBBBBK.............................",
    "..................KKKKK.............................."
  ] };

  const cart4 = { x: 1, y: -2, rows: [
    "...........KKKKKKKKKK................................",
    "..........KVVVVVVVVVVKKKKKKKKKKKKKKKKKKKK............",
    "...KK.....KVNNNNNNNNNNVVVVVVVVVVVVVVVVVVVKKKKKKKKKK..",
    "..KDDKK....KVNNQQNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVUUK.",
    "..KSSDDKKKKKVNNNQQNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUK.",
    "..KDDSSDDULLYYYYYLLQQQQQQQQQQQQQQNNNNNNNNNNNNUUUUUUUK",
    ".KDDDDDSSULLLLLLLYYYYYYLLLLLLLLLLLQQQQQQQQQUUUUUUUUUK",
    ".KDDDDDDDUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUVVK",
    ".KKKDDDDDUUUUUUUUUUUUUUUUUUUUUUUULLLLLLLLLUUUUUUVVVK.",
    "KDDKKKKDDDDVUULLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVVVVK.",
    "KBSDDKKKKKDVNUULLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNNVVVK..",
    "KBBSSDDBKKKKVNULLLLLLLLLLLLLLLUUUUUUUUUUNNNNNNVVVK...",
    "KDBBBSSDDBKKKNUULLUUUULNUUUUUUUUUUUUUUUNNNNNNNVVVK...",
    "KDDDBBBSSDDBKVNULLLUUULNUUUULNUUUUUUUUUNNNNNNVVVK....",
    "KDDDDDBBBSBDDBVNULLUUUULNUUULNUUUUUUUUNNNNNNNVVK.....",
    ".KDDDDDDBBBBBAVNULLLUUULNUUULNUUUUUUUUNNNNNNVVVK.....",
    "..KBDDDDDDBBBAAVNULLUUULNUUULNUUUUUUUNNNNNNNVVK......",
    "...KKBDDDDDDAAAVVNLLLUULNUUULNUUUUUUNNNNNNNVVK.......",
    ".....KKBDDDDAAWAANULLUUULNUULNUUUUUUNNNNNNNVVK.......",
    ".......KKBDDBBAWWAAUUUUULNUUUUUUUUUNNNNNNNVVK........",
    ".........KKBBBBBAWWAANUUUUUUUUUUUNNNNNNNNNVVK........",
    "...........KBBBBBBAWWAANNNNUUUUNNNNNNNNNNVVK.........",
    "...........KBBABBBBBAWWAANNNNNNNNNNNNNNVVVK..........",
    "...........KBBABBBBBBBAWWAAVVVVNNNNNNVVVVK...........",
    "...........KBBABBKKBBBBBAAAAAVVVVVVVVVVKK............",
    "...........KBBABBK.KKBBBBBAAAAAVVVVVVVK..............",
    "...........KBBABBK...KKBBBBBAAAAAAAABBKK.............",
    "...........KBBABBK....KSBBBBBBAAAAAAAABBKK...........",
    "...........KBBABBK....KSBBBBBBBBAAAAAAAABBK..........",
    "...........KBBABK....KSBBBKKKBBBBBAAAAAABBK..........",
    "...........KBBABK...KBSBBBK..KKBBBBBAAABBBK..........",
    "...........KBBABKKKKKSBBBK.....KKBBBBBBBBBK..........",
    "...........KBBABBBBBBSBBK........KKBBBBBBBK..........",
    "...........KBBBBBBBBSBBK...........KKBBBBBK..........",
    "...........KBBBBBBBBBBBK.............KKBKK...........",
    "............KKKKKBBBBBK................K.............",
    ".................KKKKK..............................."
  ] };

  const cart5 = { x: 1, y: -3, rows: [
    "............KKKKKKK..................................",
    "...........KVVVVVVVKKKKKKKKKKKKK.....................",
    "...........KVVVVVVVVVVVVVVVVVVVVKKKKKKKKKKKKK........",
    "...KK.......KNNNQQNNNNNNNNVVVVVVVVVVVVVVVVVVVKKKKKKK.",
    "..KDDKKK.KKKKVNNNQQNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVUUK",
    "..KSSDDDKULLLLLLLQQQQQQQQQNNNNNNNNNNNNNNNNNNNNNNUUUUK",
    "..KDDSSSSULLYYYYYYLLLLLLLLLQQQQQQQQQQQQQNNNNNNUUUUUUK",
    "..KDDDDDDSUUUUUULLYYYYYYLLLLLLLLLLLLLQQQQQQQUUUUUUUUK",
    "..KKKDDDDDUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLUUUUUUUUVK",
    ".KDKKKKDDDDDNUULUUUUUUUUUUUUUUUUUUUULLLLLLLUUUUUUVVK.",
    ".KBSDKKKKDDDVUULLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUNVVVK.",
    ".KBBSSDBKKKDDNUULLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNNVVK..",
    "KDDBBBSDBBKKKVNULLUUUUULLLLLLLLUUUUUUUUUUNNNNNNVVK...",
    "KDDDDBBSSDBBKKNULLLUUULNUUUUUUUUUUUUUUUUNNNNNNNVVK...",
    "KDDDDDBBBSDDBBVNULLUUUULNUUULNUUUUUUUUUUNNNNNNVVK....",
    ".KDDDDDDBBBBDBBNNLLLUUULNUUULNUUUUUUUUUNNNNNNVVK.....",
    "..KBDDDDDBBBBAAVNULLLUUULNUULNUUUUUUUUUNNNNNNVVK.....",
    "...KKBDDDDDBBABANNULLUUULNUUULNUUUUUUUNNNNNNVVK......",
    ".....KKBDDDDDAAWBNNLLLUUULNUULNUUUUUUNNNNNNVVK.......",
    ".......KKBDDDAAAWWBULLUUULNUULNUUUUUUNNNNNNVVK.......",
    ".........KKBDBBAAAWWBUUUUUUUUUUUUUUUNNNNNNVVK........",
    "...........KKBBBBAAAWWNUUUUUUUUUUUNNNNNNNNVVK........",
    "............KBABBBBAAAWWNNNUUUUNNNNNNNNNNVVK.........",
    "............KBABBBBBBAAAWAVNNNNNNNNNNNVVVVK..........",
    "............KBABBBBBBBBAAAAAVVVVVVVVVVVVVK...........",
    "............KBABBBKKBBBBBAAAAAVVVVVVVVVKK............",
    "............KBABBK..KKBBBBBAAAAAVVVVVVKK.............",
    "...........KBBABBK....KBBBBBBAAAAAAAABBBKK...........",
    "...........KBBABBK....KBSBBBBBBAAAAAAAABBBK..........",
    "...........KBBABBK...KBSBBBBBBBBBAAAAAAAABBK.........",
    "...........KBBABK....KBSBBKKKBBBBBBAAAABABBK.........",
    "...........KBBABKK..KBSBBBK..KKBBBBBBAABBBBK.........",
    "...........KBBABBBKKKSBBBK.....KKBBBBBBBBBK..........",
    "...........KBBBBBBBBBSBBK........KKBBBBBBBK..........",
    "...........KBBBBBBBBSBBK...........KKBBBKBK..........",
    "...........KBBBBBBBBBBBK.............KKBKK...........",
    "............KKKKKBBBBBK................K.............",
    ".................KKKKK..............................."
  ] };

  const cart6 = { x: 2, y: -3, rows: [
    "...........KKKKKKK...................................",
    "..........KVVVVVVVKKKKKKKKKKKKK......................",
    "...KK.....KVNNNQQQQQQVVVVVVVVVVKKKKKKKKKKKKK.........",
    "..KDDKKK...KVNNNQNNNNNNNNQQQQQQVVVVVVVVVVVVVKKKKKKK..",
    "..KSSDDDKKKKVNNNQQNNNNNNNNNNNNNNNNNNNNNQQNNVVVVVVVUK.",
    "..KDDSSDDULLYYYLLQQQQQQQQQNNNNNNNNNNNNNNNNNNNNNNUUUK.",
    "..KDDDDSSULLLLLYYYYYYLLLLLLQQQQQQQQQQQQQNNNNNNUUUUUUK",
    ".KKDDDDDDUUUUUUULLLLLYYYLLLLLLLLLLLLLQQQQQQQUUUUUUUUK",
    "KDKKKDDDDUUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLUUUUUUUUUK",
    "KBBDKKKKDDDVNUUUUUUUUUUUUUUUUUUUUUUULLLLLLLUUUUUUUVVK",
    "KBSBBDBKKKDDNNULLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUNVVVK.",
    "KDBSSBDDBKKKVNUUUUUUUULLLLLLLLLUUUUUUUUUUUUUNNNNVVK..",
    "KDDDBSSBDDBKKNNULLUUUULUUUUUUUUUUUUUUUUUUNNNNNNVVVK..",
    "KDDDDBBSSDDDBVNNLLLUUULNUUUULNUUUUUUUUUUNNNNNNNVVK...",
    "KBDDDDDBBSBDDBVNULLUUUULUUUULNUUUUUUUUUNNNNNNNVVK....",
    "KBBBDDDDBBBBDAVNNLLLUUULNUUULNUUUUUUUUUNNNNNNVVK.....",
    ".KBBBBDDDDBBDAAVNULLUUULNUUULNUUUUUUUUNNNNNNNVVK.....",
    "..KKBBBDDDDDAAWAVNLLLUULNUUULNUUUUUUUNNNNNNNVVK......",
    "....KKBBBDDDBAAWWNULLUUULNUULNUUUUUUNNNNNNNVVK.......",
    "......KKBBBDBBBAAWAUUUUULNUUUNUUUUUUNNNNNNNVVK.......",
    "........KKBBBBBBAAWWAUUUUUUUUUUUUUUNNNNNNNVVK........",
    "..........KKBBBBBBAAWAANUUUUUUUUUNNNNNNNNNVVK........",
    "...........KBBBBBBBBAWWAANNNUUUNNNNNNNNNNVVK.........",
    "...........KBBABBBBBBBAWAAAVVVVNNNNNNNVVVVK..........",
    "...........KBBABBBBBBBBBAAAAVVVVVVVVVVVVKK...........",
    "...........KBBABBKKBBBBBBBAAAAVVVVVVVVVK.............",
    "..........KBBBABK..KKBBBBBBAAAAAVVVVVKK..............",
    "..........KBBABBK....KBBBBBBBAAAAAAAABBKK............",
    "..........KBBABBK....KBSBBBBBBBAAAAAAAABBK...........",
    "..........KBBABBK...KBSBBKBBBBBBBAAAAAAABBK..........",
    "..........KBBABK...KBSBBBKKKBBBBBBBAAAAABBK..........",
    "..........KBBABKKKKKBSBBK...KKBBBBBBBAABBBK..........",
    "..........KBBBBBBBBBSBBK......KKBBBBBBBBBK...........",
    "..........KBBBBBBBBSBBK.........KKBBBBBBBK...........",
    "..........KBBBBBBBBBBBK...........KKBBBKBK...........",
    "...........KKKKKBBBBBK..............KKBKK............",
    "................KKKKK.................K.............."
  ] };

  const tire = { x: 31, y: 22, rows: [
    "........KKK........",
    ".....KKKBBBKKK.....",
    "....KBBBBBBBBBK....",
    "...KBBBBDDDBBBBK...",
    "..KBBDDDSSSDDDBBK..",
    ".KDBDAAAAAAASDDBDK.",
    ".KDDDACWBBBASSDDDK.",
    ".KBDAACBBBBBASDDBK.",
    "KDBDAABBBBBBBSBDBDK",
    "KDDDAABBBBBBBSBDDDK",
    "KDDDBABBBBBBBSBDDDK",
    ".KDDDAABBBBBSBDDDK.",
    ".KDDDBBBBBBBBBDDDK.",
    ".KDDDDBBBBBBBDDDDK.",
    "..KDDDDDBBBDDDDDK..",
    "...KDDDDDDDDDDDK...",
    "....KDDDDDDDDDK....",
    ".....KKKDDDKKK.....",
    "........KKK........"
  ] };

  const hub = { x: 37, y: 28, rows: [
    "..KKK..",
    ".KJJJK.",
    "KYYYGK.",
    "KHGGGHK",
    ".KGGGK.",
    "..KHK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 15, 1, 1);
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
    const t = frame % 56;
    const lift = pulse(t, 5, 17, 29, 47);
    const angle = 2.5 * pulse(t, 12, 28, 38, 50);
    paint([cart0, cart1, cart2, cart3, cart4, cart5, cart6][Math.round(6 * lift)]);
    paint(tire);
    for (let i = 0; i < 6; i++) {
      const x = Math.cos(angle + i * Math.PI / 3), y = Math.sin(angle + i * Math.PI / 3);
      stroke(40 + Math.round(6 * x), 31 + Math.round(6 * y),
             40 + Math.round(7 * x), 31 + Math.round(7 * y), 1, "B");
    }
    paint(hub);
    return canvas;
  };
})();
return wheelbarrow_16bit;
},
function(){
const crowbar_16bit = (() => {
  // バール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", I: "#ffdf9e"
  };

  const bar0 = { x: -3, y: -2, rows: [
    ".........................................KKKKK.........",
    "......................................KKKKKKKKKK.......",
    ".....................................KKKKKMMMKKKKK.....",
    "...................................KKKKMMEEEMMMKKKK....",
    "..................................KKKKMEERPPPEEMMKKK...",
    ".................................KKKMMERWWWPPRREMMKKK..",
    "................................KKKMERWWWWWRRRRREMMKK..",
    "...............................KKKMEPPWWWRRRRRRRREMKKK.",
    "..............................KKKMEPPPRRRRRRRRRRRREMKK.",
    ".............................KKKMEPPPRRREEEEERRRRREMKK.",
    ".............................KKMEPPPRRREMMMMERRRRREMKKK",
    "............................KKKEPPPRRREMMMKMEERRRREEMKK",
    "...........................KKKMRPPRRREMMKKKKMERRRREEMKK",
    "..........................KKKMRPPPRREEMKKKKKMERRRREEMKK",
    ".........................KKKMRPPPRRREMMKKKKKMRRRRREEMKK",
    "........................KKKMEPPPRRREMMKKKKKMMRRRREEMMKK",
    ".......................KKKMEPIPRRREMMKKKKKBMRRRRREEMKKK",
    "......................KKKMEPIPRRREMMKKKKKBWWBRRREEMMKK.",
    ".....................KKKMEPIPRRREMMKKKKKBWWWABRREEMMKK.",
    "....................KKKMEPIPRRREEMMKKKKKWWWAAAAEEMMKKK.",
    "....................KKMEPIPRRREEMMKKKKKBWWAAAAAABMMKK..",
    "...................KKKEPIPRRREEMMKKKKKBWWWAAAAACABKKK..",
    "..................KKKMRIPRRREEMMKKKKKBWWWBBAAACAABKK...",
    ".................KKKMRIPPRREEMMKKKKKBWWWBBBBACAABKKK...",
    "................KKKMRPPPRRREMMMKKKKKBWWBBBBACAAABKK....",
    "...............KKKMRPPPRRREEMMKKKKKBABBBBBBAAAABKKK....",
    "..............KKKMRPPPRRREEMMKKKKKBBBBKKBBAAAABBKK.....",
    ".............KKKMRPPPRRREEMMKKK.KKKKKKKKBBAAABBKKK.....",
    "............KKKMRPPPRRREEMMKKK...KKKKKKBBAABBKKKK......",
    "...........KKKMEPPPRRREEMMKKK........KKBBABBKKKK.......",
    "...........KKMEPPPRRREEMMMKK........KKKBBBKKKK.........",
    "..........KKKEPPPRRREEEMMKKK........KKBBBKKKK..........",
    ".........KKKMRPPRRREEEMMKKK.........KKBKKKK............",
    "........KKKMRPPPRREEEMMKKK..........KKKKKK.............",
    ".......KKKMRPPPRRREEMMKKK............KKK...............",
    "......KKKMRPPPRRREEMMMKK...............................",
    ".....KKKMRPPPRRREEMMMKKK...............................",
    "....KKKDDMPPRRREEEMMKKK................................",
    "...KKKDDSSMRRREEEMMKKK.................................",
    "...KKDDSSSCMREEEMMKKK..................................",
    "..KKKDSSSCCCSMEMMMKK...................................",
    "..KKDDSSCCCSSSMMMKKK...................................",
    "..KKDSSCCCSSSDDMKKK....................................",
    ".KKKDSCWCSSSDDKKKK.....................................",
    ".KKDDSWCSSSDDKKKK......................................",
    ".KKDSCWCSSDDKKK........................................",
    "KKKDCWCSDDDKKK.........................................",
    "KKDSWCDDDKKKK..........................................",
    "KKDSDDDDKKKK...........................................",
    "KKKDDDDKKK.............................................",
    ".KKKDKKKK..............................................",
    "..KKKKKK...............................................",
    "...KKK................................................."
  ] };

  const bar1 = { x: -2, y: -2, rows: [
    "........................................KKKKK.........",
    ".....................................KKKKKKKKKK.......",
    "....................................KKKKKMMMKKKKK.....",
    "..................................KKKKMMEEEMMMKKKK....",
    ".................................KKKKMEERPPPEEMMKKK...",
    "................................KKKMMERWWWPPRREMMKKK..",
    "...............................KKKMERWWWWWRRRRREMMKK..",
    "..............................KKKMEPPWWWRRRRRRRREMKKK.",
    ".............................KKKMEPPPRRRRRRRRRRRREMKK.",
    ".............................KKMEPPPRRREEEEERRRRREMKK.",
    "............................KKKMRPPRRREMMMMERRRRREMKKK",
    "...........................KKKMEPPPRREMMMKMEERRRREEMKK",
    "..........................KKKMEPPPRRREMKKKKMERRRREEMKK",
    ".........................KKKMEPPPRRREMMKKKKMERRRREEMKK",
    "........................KKKMEPPPRRREMMKKKKKMRRRRREEMKK",
    "........................KKMEPPPRRREMMKKKKKMMRRRREEMMKK",
    ".......................KKKMRIPRRREEMKKKKKBMRRRRREEMKKK",
    "......................KKKMRIPPRREEMMKKKKBWWBRRREEMMKK.",
    ".....................KKKMRIPPRRREMMKKKKBWWWABRREEMMKK.",
    "....................KKKMEIPPRRREMMKKKKKWWWAAAAEEMMKKK.",
    "...................KKKMEPIPRRREMMKKKKKBWWAAAAAABMMKK..",
    "...................KKMEPIPRRREEMMKKKKBWWWAAAAACABKKK..",
    "..................KKKMRIPRRREEMMKKKKBWWWBBAAACAABKK...",
    ".................KKKMRIPPRREEMMKKKKBWWWBBBBACAABKKK...",
    "................KKKMRIPPRRREMMKKKKKBWWBBBBACAAABKK....",
    "...............KKKMRPPPRRREEMMKKKKBABBBBBBAAAABKKK....",
    "..............KKKMEPPPRRREEMMKKKKBBBBKKBBAAAABBKK.....",
    "..............KKMEPPPRRREEMMKKKKKKKKKKKBBAAABBKKK.....",
    ".............KKKMRPPRRREEMMKKK..KKKKKKKBAABBBKKK......",
    "............KKKMRPPPRREEMMMKK.......KKKBABBKKKK.......",
    "...........KKKMRPPPRREEEMMKKK.......KKBBBBKKKK........",
    "..........KKKMRPPPRRREEMMKKK........KKBBBKKK..........",
    ".........KKKMRPPPRRREEMMKKK.........KKBKKKK...........",
    ".........KKMRPPPRRREEMMMKK..........KKKKKK............",
    "........KKKMRPPRRREEMMMKKK...........KKK..............",
    ".......KKKMRPPPRREEEMMKKK.............................",
    "......KKKMRPPPRREEEMMKKK..............................",
    ".....KKKMRPPPRRREEMMMKK...............................",
    "....KKKDDMPPRRREEMMMKKK...............................",
    "...KKKDDSSMRRREEEMMKKK................................",
    "...KKDDSSSCMREEEMMKKK.................................",
    "..KKKDSSSCCCSMEMMMKK..................................",
    "..KKDDSSCCCSSSMMMKKK..................................",
    "..KKDSSCCCSSSDDMKKK...................................",
    ".KKKDSCWCSSSDDKKKK....................................",
    ".KKDDSWCSSSDDKKKK.....................................",
    ".KKDSCWCSSDDKKK.......................................",
    "KKKDCWCSDDDKKK........................................",
    "KKDSWCDDDKKKK.........................................",
    "KKDSDDDDKKKK..........................................",
    "KKKDDDDKKK............................................",
    ".KKKDKKKK.............................................",
    "..KKKKKK..............................................",
    "...KKK................................................"
  ] };

  const bar2 = { x: -1, y: -2, rows: [
    ".......................................KKKKK.........",
    "....................................KKKKKKKKKK.......",
    "...................................KKKKKMMMKKKKK.....",
    ".................................KKKKMMEEEMMMKKKK....",
    "................................KKKKMEERPPPEEMMKKK...",
    "...............................KKKMMERWWWPPRREMMKKK..",
    "..............................KKKMERWWWWWRRRRREMMKK..",
    ".............................KKKMEPPWWWRRRRRRRREMKKK.",
    ".............................KKMEPPPRRRRRRRRRRRREMKK.",
    "............................KKKEPPPRRREEEEERRRRREMKK.",
    "...........................KKKMEPPRRREMMMMERRRRREMKKK",
    "..........................KKKMEPPPRRREMMKMEERRRREEMKK",
    "..........................KKMEPPPRRREMKKKKMERRRREEMKK",
    ".........................KKKEPPPRRREMMKKKKMERRRREEMKK",
    "........................KKKMRPPRRREMMKKKKKMRRRRREEMKK",
    ".......................KKKMEPPPRREEMKKKKKMMRRRREEMMKK",
    "......................KKKMEIPPRRREMMKKKKBMRRRRREEMKKK",
    "......................KKMEIPPRRREMMKKKKBWWBRRREEMMKK.",
    ".....................KKKEIPPRRREMMKKKKBWWWABRREEMMKK.",
    "....................KKKMRIPRRREEMKKKKKWWWAAAAEEMMKKK.",
    "...................KKKMEIPPRRREMMKKKKBWWAAAAAABMMKK..",
    "...................KKMEIPPRRREMMKKKKBWWWAAAAACABKKK..",
    "..................KKKEIPPRRREEMKKKKBWWWBBAAACAABKK...",
    ".................KKKMRIPRRREEMMKKKBWWWBBBBACAABKKK...",
    "................KKKMRIPPRREEMMKKKKBWWBBBBACAAABKK....",
    "...............KKKMRIPPRRREMMKKKKBABBBBBBAAAABKKK....",
    "...............KKMEPPPRRREEMMKKKBBBBKKBBAAAABBKK.....",
    "..............KKKMRPPRRREEMMKKKKKKKKKKBBAAABBKKK.....",
    ".............KKKMRPPPRREEMMKKK.KKKKKKKBAABBBKKK......",
    "............KKKMRPPPRREEMMKKK.......KKBABBBKKK.......",
    "...........KKKMRPPPRRREEMMKK........KKBBBKKKK........",
    "...........KKMEPPPRRREEMMKKK........KKBBKKKK.........",
    "..........KKKMRPPRRREEMMKKK.........KKBKKK...........",
    ".........KKKMRPPPRREEEMMKK..........KKKKK............",
    "........KKKMRPPPRRREEMMKKK...........KKK.............",
    "........KKMRPPPRRREEMMKKK............................",
    ".......KKKMRPPRRREEMMMKK.............................",
    "......KKKMRPPPRREEEMMKKK.............................",
    ".....KKKMRPPPRREEEMMKKK..............................",
    "....KKKDDMPPRRREEMMDKK...............................",
    "...KKKDDSSMRRREEMMMKKK...............................",
    "...KKDDSSSCMREEEMMKKK................................",
    "..KKKDSSSCCCSMEMMKKK.................................",
    "..KKDDSSCCCSSSMMMKK..................................",
    "..KKDSSCCCSSSDDMKKK..................................",
    ".KKKDSCWCSSSDDKKKK...................................",
    ".KKDDSWCSSSDDKKKK....................................",
    ".KKDSCWCSSDDKKK......................................",
    "KKKDCWCSDDDKKK.......................................",
    "KKDSWCDDDKKKK........................................",
    "KKDSDDDDKKKK.........................................",
    "KKKDDDDKKK...........................................",
    ".KKKDKKKK............................................",
    "..KKKKKK.............................................",
    "...KKK..............................................."
  ] };

  const bar3 = { x: 0, y: -2, rows: [
    "......................................KKKKK.........",
    "...................................KKKKKKKKKK.......",
    "..................................KKKKKMMMKKKKK.....",
    "................................KKKKMMEEEMMMKKKK....",
    "...............................KKKKMEERPPPEEMMKKK...",
    "..............................KKKMMERWWWPPRREMMKKK..",
    ".............................KKKMERWWWWWRRRRREMMKK..",
    "............................KKKMEPPWWWRRRRRRRREMKKK.",
    "............................KKMEPPPRRRRRRRRRRRREMKK.",
    "...........................KKKMRPPRRREEEEERRRRREMKK.",
    "..........................KKKMEPPPRREMMMMERRRRREMKKK",
    ".........................KKKMEPPPRRREMMKMEERRRREEMKK",
    ".........................KKMEPPPRRREMKKKKMERRRREEMKK",
    "........................KKKMRPPRRREMMKKKKMERRRREEMKK",
    ".......................KKKMEPPPRREMMKKKKKMRRRRREEMKK",
    "......................KKKMEPPPRREEMKKKKKMMRRRREEMMKK",
    "......................KKMEPPPRRREMMKKKKBMRRRRREEMKKK",
    ".....................KKKMRIPRRREMMKKKKBWWBRRREEMMKK.",
    "....................KKKMRIPPRREMMKKKKKWWWABRREEMMKK.",
    "...................KKKMEPIPRREEMMKKKKBWWAAAAEEMMKKK.",
    "...................KKMEPIPRRREMMKKKKBWWWAAAAABMMKK..",
    "..................KKKMRIPRRREMMKKKKKWWWAAAAACABKKK..",
    ".................KKKMRIPPRREEMMKKKKBWWBBAAACAABKK...",
    "................KKKMEPIPRREEMMKKKKBWWWBBBBACAABKK...",
    "................KKMEPIPRREEMMKKKKBBWWBBBBACAABKKK...",
    "...............KKKMRIPRRREMMMKKKKBABBBBBBAAAABKK....",
    "..............KKKMRPPPRREEMMKKKKBBBBKKBBAAAABBKK....",
    ".............KKKMRPPPRREEMMKKKKKKKKKKKBBAAABBKKK....",
    ".............KKMEPPPRREEMMMKK..KKKKKKKBAABBBKKK.....",
    "............KKKMRPPRREEMMMKKK......KKKBABBKKKK......",
    "...........KKKMRPPPRREEMMKKK.......KKBBBBKKKK.......",
    "..........KKKMRPPPRREEMMMKK........KKBBBKKK.........",
    "..........KKMRPPPRREEMMMKKK........KKBKKKK..........",
    ".........KKKMRPPRREEEMMKKK.........KKKKKK...........",
    "........KKKMRPPPRREEMMMKK...........KKK.............",
    ".......KKKMRPPPRREEMMMKKK...........................",
    ".......KKMRPPPRREEMMMKKK............................",
    "......KKKMRPPRREEEMMMKK.............................",
    ".....KKKMRPPPREEEMMMKKK.............................",
    "....KKKMRPPPRREEMMMKKK..............................",
    "...KKKDDMPPRREEMMMMKK...............................",
    "..KKKDDSSCMREEEMMMKKK...............................",
    "..KKDDSSCCCMMEMMMKKK................................",
    "..KKDSSSCCSSSMMMMKK.................................",
    ".KKKDSSCCCSSSDDMKKK.................................",
    ".KKDDSSCCSSSDDKKKK..................................",
    ".KKDSSCWCSSSDKKKK...................................",
    ".KKDSCWCSSSDKKK.....................................",
    "KKKDSCWSSSDKKK......................................",
    "KKDDCWCSDDKKK.......................................",
    "KKDSWCDDDKKK........................................",
    "KKDSDDDKKKK.........................................",
    "KKKDDDKKKK..........................................",
    ".KKKDKKK............................................",
    "..KKKKK.............................................",
    "...KKK.............................................."
  ] };

  const bar4 = { x: 1, y: -2, rows: [
    "....................................KKKKK..........",
    ".................................KKKKKKKKKK........",
    "................................KKKKKMMMKKKKK......",
    "...............................KKKMMEEEMMMKKKK.....",
    "...............................KKMMEERPPEEMMKKK....",
    "..............................KKKMEEWWWPRRRMMKKK...",
    ".............................KKKMEWWWWWRRRRREMKKK..",
    "............................KKKMERWWWRRRRRRRREMKKK.",
    "............................KKMEPPRRRRRRRRRRRREMKK.",
    "...........................KKKEPPPRREEEEERRRRREMKKK",
    "..........................KKKMRPPRRRMMMMERRRRREEMKK",
    ".........................KKKMEPPPRREMMKMEERRRREEMKK",
    ".........................KKMEPPPRREMKKKKMERRRREEMKK",
    "........................KKKEPPPRREMMKKKKMERRRREEMKK",
    ".......................KKKMRPPRRREMKKKKKMRRRRREMMKK",
    "......................KKKMEPPPRREMKKKKKKMRRRREEMKKK",
    "......................KKMEPPPRREMMKKKKBMERRRREEMKK.",
    ".....................KKKEIPPRREEMKKKKBWWBRRRREMMKK.",
    "....................KKKMIPPRRREMKKKKKWWWAARREEMMKK.",
    "...................KKKMRIPPRREMMKKKKBWWAAAABEMMKKK.",
    "...................KKMEIPPRREEMKKKKBWWWAAAAAABMKK..",
    "..................KKKEIPPRREEMMKKKKWWWAAAAAACABKK..",
    ".................KKKMRIPRRREMMKKKKBWWABBAAACAABKK..",
    "................KKKMRIPPRREEMKKKKKWWWBBBBACAABKKK..",
    "................KKMEIPPRREEMMKKKKBWWBBBBACAAABKK...",
    "...............KKKEPIPRRREMMKKKKBBABBBBBAAAABKKK...",
    "..............KKKMRIPRRREEMKKKKKBABKKBBAAAABBKK....",
    ".............KKKMRPPPRREEMMKKKKBBKKKKBBAAABBKKK....",
    ".............KKMEPPPRREEMMKKKKKKKKKKKBAABBBKKK.....",
    "............KKKEPPPRRREMMKKK..KKKK.KKBABBBKKK......",
    "...........KKKMRPPRRREEMMKK........KKBBBKKKK.......",
    "..........KKKMRPPPRREEMMKKK........KKBBKKKK........",
    "..........KKMRPPPRREEMMKKK.........KKBKKK..........",
    ".........KKKEPPPRRREEMMKK..........KKKKK...........",
    "........KKKMRPPRRREEMMKKK...........KKK............",
    ".......KKKMRPPPRREEMMKKK...........................",
    ".......KKMRPPPRREEEMMKK............................",
    "......KKKEPPPRRREEMMKKK............................",
    ".....KKKMRPPRRREEMMMKK.............................",
    ".....KKMRPPPRREEEMMKKK.............................",
    "....KKKDMPPRREEEMMDKK..............................",
    "...KKKDDSMRRREEMMMKKK..............................",
    "..KKKDDSSCMREEEMMKKK...............................",
    "..KKDDSSCCCSMEMMKKK................................",
    "..KKDSSSCCSSSMMMKK.................................",
    ".KKKDSSCCCSSDDMKKK.................................",
    ".KKDDSSCCSSSDDKKK..................................",
    ".KKDSSWCCSSDDKKK...................................",
    ".KKDSCWCSSDDKKK....................................",
    "KKKDSWCSDDDKKK.....................................",
    "KKDDCWCDDDKKK......................................",
    "KKDSWCDDDKKK.......................................",
    "KKDSDDDKKKK........................................",
    "KKKDDDKKKK.........................................",
    ".KKKDKKK...........................................",
    "..KKKKK............................................",
    "...KKK............................................."
  ] };

  const bar5 = { x: 2, y: -2, rows: [
    "....................................KKKK..........",
    "..................................KKKKKKKK........",
    "................................KKKKKMMKKKKK......",
    "...............................KKKKEEEMMMKKKK.....",
    "..............................KKKMERRPPEEMMKKKK...",
    ".............................KKKMERWWPPRREEMKKKK..",
    "............................KKKMERWWWPRRRREEEMKKK.",
    "...........................KKKMERWWWPRRRRRRREEMKK.",
    "...........................KKMEPPWWRRRRRRRRRREMKK.",
    "..........................KKKEPPPRREEEEERRRRREMKKK",
    ".........................KKKMEPPRRRMMMMERRRRREEMKK",
    ".........................KKMEPPPRREMMKMEERRRREEMKK",
    "........................KKKEPPPRREMKKKKMERRRREEMKK",
    ".......................KKKMRPPRRRMMKKKKMERRRREEMKK",
    "......................KKKMEPPPRREMKKKKKMRRRRREEMKK",
    "......................KKMEPPPRREMMKKKKKMRRRREEMMKK",
    ".....................KKKMRPPRRREMKKKKBMERRRREEMMKK",
    "....................KKKMEIPPRREMKKKKBBWWRRRREEMMKK",
    "....................KKMEIPPRREMMKKKKBWWWABREEMMKKK",
    "...................KKKEIPPRREEMKKKKBBWWAAAABEMMKK.",
    "..................KKKMRIPRRREMMKKKBBWWWAAAAABBKKK.",
    "..................KKMEIPPRREMMKKKKBWWWAAAAACABKK..",
    ".................KKKEIPPRREEMKKKKBWWWBBAAACAAKKK..",
    "................KKKMIPPRRREMMKKKKBWWBBBBACAABKK...",
    "...............KKKMEIPPRREEMKKKKBWWWBBBACAAABKK...",
    "...............KKMEIPPRREEMMKKKBBWWBBBBAAAABKKK...",
    "..............KKKMIPPRRREMMKKKKBABBKBBBAAABBKK....",
    ".............KKKMRPPPRREEMKKKKBBBBKKBBBAABBKKK....",
    ".............KKMEPPPRREEMMKKKKKKKKKKBBAABBKKK.....",
    "............KKKMRPPRRREMMKKK.KKKKKKKBBABBKKK......",
    "...........KKKMRPPPRREEMMKK.......KKBBBKKKK.......",
    "...........KKMRPPPRREEMMKKK.......KKBBKKKK........",
    "..........KKKMRPPRRREEMKKK........KKBKKK..........",
    ".........KKKMRPPPRREEMMKK.........KKKKK...........",
    "........KKKMRPPPRREEMMKKK..........KKK............",
    "........KKMEPPPRREEEMMKK..........................",
    ".......KKKMRPPRRREEMMKKK..........................",
    "......KKKMRPPPRREEMMKKK...........................",
    "......KKMRPPPRREEEMMKK............................",
    ".....KKKMRPPRRREEMMKKK............................",
    ".....KKMRPPPRREEEMMKK.............................",
    "....KKKDMPPRREEEMMKKK.............................",
    "...KKKDSSMRRREEMMKKK..............................",
    "..KKKDSSSCMREEEMMKK...............................",
    "..KKDSSSCCCSMEMMKKK...............................",
    "..KKDSSSCCSSDMMMKK................................",
    ".KKKDSSCCCSSDDMKKK................................",
    ".KKDSSWCCSSDDDKKK.................................",
    ".KKDSSWCCSDDDKKK..................................",
    ".KKDSWCCSDDDKKK...................................",
    "KKKDSWCSDDDKKK....................................",
    "KKDSWCCDDDKKK.....................................",
    "KKDSWCDDDKKK......................................",
    "KKDSDDDKKKK.......................................",
    "KKKDDDKKKK........................................",
    ".KKKDKKK..........................................",
    "..KKKKK...........................................",
    "...KKK............................................"
  ] };

  const bar6 = { x: 3, y: -2, rows: [
    "...................................KKKK..........",
    ".................................KKKKKKKK........",
    "...............................KKKKKMMKKKKK......",
    "..............................KKKKEEEMMMKKKK.....",
    "............................KKKKMERRPPEEMMKKKK...",
    "...........................KKKKMERWWPPRREEMKKKK..",
    "..........................KKKMMEWWWWPRRRRREEMKKK.",
    ".........................KKKMMEWWWWRRRRRRRRREMKK.",
    ".........................KKMMEPWWRRRRRRRRRRREMKK.",
    "........................KKKMEPPPRRRRREERRRRREMKKK",
    ".......................KKKMMEPPRRRMMMMERRRRREEMKK",
    ".......................KKMMEPPPRRRMMKMEERRRREEMKK",
    "......................KKKMEPPPRRRMKKKKMERRRREEMKK",
    ".....................KKKMMEPPRRREMKKKKMERRRREEMKK",
    ".....................KKMMEPPPRRRMKKKKKMRRRREEEMKK",
    "....................KKKMEPPPRRRMMKKKKKMRRRREEMMKK",
    "....................KKMMRPPRRREMKKKKKBERRRREEMMKK",
    "...................KKKMEPPPRRRMMKKKKBWWBRRREEMMKK",
    "..................KKKMEPIPRRREMKKKKKWWWAABEEMMMKK",
    "..................KKMMRIPRRREMKKKKKBWWAAAAABMMKKK",
    ".................KKKMEPIPRRRMMKKKKBWWWAAAAAABMKK.",
    "................KKKMEPIPRRREMKKKKKWWWAAAAACABKKK.",
    "................KKMMRIPRRREMMKKKKWWWBBAAACAABKK..",
    "...............KKKMEPIPRRREMKKKKKWWBBBBAACABBKK..",
    "..............KKKMEPIPRRREMMKKKKWWWBBBAACAABKKK..",
    "..............KKMMRIPRRREMMKKKKBWWBBBBAAAAABKK...",
    ".............KKKMRPIPRRREMKKKKKBABBKBBAAAABBKK...",
    "............KKKMEPIPRRREMMKKKKBBBBKKBBAAABBKKK...",
    "............KKMMRPPRRRREMKKKKKKKKKKKBAABBBKKK....",
    "...........KKKMRPPPRRREMMKK..KKKKKKKBABBBKKK.....",
    "..........KKKMEPPPRRREMMKKK.......KKBBBKKKK......",
    "..........KKMMRPPRRRREMMKK........KKBBKKKK.......",
    ".........KKKMRPPPRRREMMKKK........KKBKKK.........",
    ".........KKMEPPPRRREEMKKK.........KKKKK..........",
    "........KKKMRPPRRRREMMKK...........KKK...........",
    ".......KKKMRPPPRRREMMKKK.........................",
    ".......KKMRPPPRRREEMMKK..........................",
    "......KKKMRPPRRRREMMKKK..........................",
    ".....KKKMRPPPRRREEMMKK...........................",
    ".....KKMRPPPRRREEMMKKK...........................",
    "....KKKMRPPRRRREMMKKK............................",
    "....KKMRPPPRRREEMMKK.............................",
    "...KKKDMPPRRREEMMKKK.............................",
    "..KKKDDSSRRRREEMMKK..............................",
    "..KKDDSSCCMREEMMKKK..............................",
    "..KKDSSSCCSSMMMMKK...............................",
    ".KKKDSSCCCSSDDMKKK...............................",
    ".KKDDSCCCSSDDKKKK................................",
    ".KKDSSWCSSSDDKKK.................................",
    ".KKDSCWCSSDDKKK..................................",
    ".KKDSWCSSDDKKK...................................",
    "KKKDCWCSDDKKK....................................",
    "KKDSWCSDDKKK.....................................",
    "KKDSSDDDKKK......................................",
    "KKDSDDKKKK.......................................",
    "KKKDDKKKK........................................",
    ".KKKKKK..........................................",
    "..KKKK..........................................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const load = pulse(t, 5, 19, 24, 31) - .27 * pulse(t, 30, 33, 34, 42);
    const angle = Math.round(5 * load) + 1;
    paint([bar0, bar1, bar2, bar3, bar4, bar5, bar6][angle]);
    return canvas;
  };
})();
return crowbar_16bit;
},
function(){
const powerdrill_16bit = (() => {
  // 電動ドリル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#78311a",
    J: "#b44b15", G: "#ffbd19", Y: "#ffeb67", L: "#adec55"
  };

  const drill = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKK............................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK..........................",
    "....KKKDDDDDDDDDDDDDDDDDDDDKKKK.........................",
    "...KKKDDDDDGGGGGGGGGGGGGGGGGJKKKK.......................",
    "..KKKDDDDJGGWWWWWWWWWWYYYYYYGJKKKKKKKKKKK...............",
    ".KKKDDDJGGGYWWWWWWWWWWYYYYYYYJJDKKKKKKKKKK..............",
    "KKKDDDJGGYYYYYYYYYYYYYYYYYYDDDDDDDDDDDDDKKK.............",
    "KKDDDDDGYYYYYYYYYYYYYYYYYYDSDSSDDDDBBDDDDKKK............",
    "KKDSSSSDGGGGGGGGGYYYYYYYYDDADAADDDSSSSDDDDKKKKKKKKKKK...",
    "KKDSSSSDDGGGGGGGGGGGGGGGGDDADAADDDSSSSDAAAKKKKKKKKKKKK..",
    "KKDBBBBDDGGHHHHHHHGGGGGGGDDADAADDDSSSSDAAAAAAAAAAAAAKKK.",
    "KKDBBBBDDGGHHHHHHHGGGGGGGDDSDSSDDDBBBBDAAAAAAAAAAAAABKKK",
    "KKDBBBBDDGGYYYYYYYGGGGGGGDDSDSSDDDBBBBDAABBBBBBBBBBBBBKK",
    "KKDBBBBDDGGGGGGGGGGGGGGGGDDSDSSDDDBBBBDAABBBBBBBBBBBKKKK",
    "KKDBBBBDDGGHHHHHHHGGGGGGGDDSDSSDDDBBBBDAAAKKKKKKKKKKKKK.",
    "KKDBBBBDDGGHHHHHHHGGGGGGGDDSDSSDDDBBBBDDDDKKKKKKKKKKK...",
    "KKKDDDDDGGGGGGGGGGGGGGGGGGDSDSSDDDDBBDDDDKKK............",
    ".KKDDDDJGGGGGGGGGGGGGGGGGGGDDDDDDDDDDDDDKKK.............",
    ".KKKDDJJJJGGGGGGGGGGGGGGGGGGJJJDDKKKKKKKKK..............",
    "..KKKKDJJJJJGGGGGGGGGGGGGGGJJJDDKKKKKKKKK...............",
    "...KKKKDDJJJJJJJJJJJJJJJJJJJDDDKKK......................",
    ".....KKKDDDJJJJJJJJJJJJJJJJDDDKKK.......................",
    "......KKKKDDDDDDDDDDDDDDDDDDDKKK........................",
    ".......KKKGGGGGJBBBBBDDDDKKKKKK.........................",
    "........KKGGGGJJBBBBDDDDDKKKKK..........................",
    "........KKGGGGJJBBBBDDDDDKK.............................",
    ".......KKKGGGGJJBBBBDDDDDKK.............................",
    ".......KKJGGGGJJBBBBDDDDKKK.............................",
    ".......KKJGGGGSSBBBDDDDKKK..............................",
    ".......KKGGGGJJBSSSDDDDKK...............................",
    ".......KKGGGGJJBBBBDDDKKK...............................",
    "......KKKGGGGSSBBBDDDKKK................................",
    "......KKJGGGJJBSSSDDDKK.................................",
    "......KKJGGGJBBBBBDDDKK.................................",
    "......KKJGGGSSBBBBDDDKKKKK..............................",
    ".....KKKGGGJJBSSSDDDDKKKKKK.............................",
    "....KKKJJJJJJJJJJJJJJJJJJKKK............................",
    "...KKKJYYYYYYYYYYYYYYYYYYJKKK...........................",
    "..KKKHGGGGGGGGGGGGKKKKKKGJHKK...........................",
    ".KKKDHJGGGGGGGGGGGKLLLLKJJHKKK..........................",
    ".KKKBBHJJJJJJJJJJJKKKKKKJHDKKK..........................",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDKKK..........................",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDKKK..........................",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBDKKK..........................",
    ".KKKDBBSSSSSSSBBBBBBBBBBBDDKKK..........................",
    ".KKKKDBBBBBBBBBBBBBBBBBBDDKKKK..........................",
    "..KKKKDDDDDDDDDDDDDDDDDDDKKKK...........................",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK............................",
    "....KKKKKKKKKKKKKKKKKKKKKKK.............................",
    ".....KKKKKKKKKKKKKKKKKKKKK.............................."
  ] };

  const trigger = { x: 19, y: 19, rows: [
    "..KKKK..",
    ".KMEEMK.",
    "KMPPPPMK",
    "KMRRREMK",
    "KMEREEMK",
    "KMMEEMMK",
    ".KMMMMK.",
    "..KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 48;
    const throttle = pulse(t, 3, 9, 32, 38);
    const phase = Math.floor(t * 1.25) % 4;
    paint(drill);
    paint(trigger, -Math.round(3 * throttle));
    for (let x = 39; x < 49; x++) {
      const step = (x + (throttle > .5 ? phase : 0)) % 4;
      dot(x, 8 + step, "D");
      dot(x, 8 + (step + 2) % 4, "C");
    }
    if (throttle > .5) span(32, 6 + phase * 2, 4, "A");
    return canvas;
  };
})();
return powerdrill_16bit;
},
function(){
const tapemeasure_16bit = (() => {
  // 巻き尺　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#78311a",
    J: "#b44b15", O: "#db7510", G: "#ffbd19", Y: "#ffeb67"
  };

  const caseBox = { x: -2, y: 1, rows: [
    ".................KKKKKK.............",
    "...........KKKKKKKKKKKKKKKK.........",
    ".......KKKKKKKKKKKJJJJKKKKKKK.......",
    "......KKKKKKJJJJJJJGGGGJJJKKKK......",
    ".....KKKJJJJJGGGGYYYYYYGGGJJKKK.....",
    "....KKKJJGYYWWYYYYYYYYYYYGGGJKKK....",
    "....KKJJGYYWWWYYYYYYYYYYYYGGGJKKK...",
    "...KKKJGYWWWWYYYYYYYYYYGYJJGGJJKK...",
    "..KKKJGGWWWWYYSSSSSBGGGGGYJJGGJKKK..",
    ".KKKJGGYWWYYSSSSSSSSSBGGGGYJJGJJKKK.",
    ".KKJGGYYYYYSSAAADDDSSSBBGGYJJGGJJKK.",
    "KKKJGYYYYYSSADDDBBBDDDSBDGGYJJGJJKK.",
    "KKDJGYYYYSSADDBBGGGBBDDSBGGGJJGJJKK.",
    "KKDJGYYYYSSDDBBYYYGGBBDDBBGGGGGJJKK.",
    "KKDJGYYYYSSDBBYWWYYGGBBDBBGGGGGJJKK.",
    "KKDJGYYYDSSDBHGYYYGGGHBDBBDGGGGJJKK.",
    "KKDJGYYYDSDBBHGGGGGGGHBBDBDGGGGJJKK.",
    "KKDJGYYGDSDBBHHGGGGGHHBBDBDGGGGJJKK.",
    "KKDJGYYGDSDBBBHHGGGHHBBBDBDGGGGJJKK.",
    "KKDJGYGGDBSDBBBHHHHHBBBDBBDGGGGJJKK.",
    "KKDJGYGGGDBDBBBBHHHBBBBDBDGGGGGJJKK.",
    "KKDJGGGGGDDDDBBBBBBBBBDDDDGGGGGJJKK.",
    "KKDDDDDDGGDBDDBBBBBBBDDBDGGGGGGJJKK.",
    "KKDDDDDDDGDDDDDDBBBDDDDDDGGGGGGJJKKK",
    "KKDDDDDDDDGDDDDBDDDBDDDDGGGGGGDDDDKK",
    "KKDDDDDDDDDGGDDDDDDDDDGGGGGGGDDDDDKK",
    "KKDDDDDDDDDGGGGDDDDDGGGGGGGGGDDDDDKK",
    "KKDDDDDDDDDDGGGGGGGGGGGGGGGJDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDBBBBBBBBBBBBBBBBDDDDDDDDDDDDKK",
    "KKDDDDBBBBBBBBBBBBBBBBDDDDDDDDDDDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const lockBar = { x: 8, y: -1, rows: [
    "...KKKKKKKKK...",
    "..KBBBBBBBBBK..",
    ".KBADAADAADABK.",
    "KDSSDSSDSSDSBDK",
    "KDBSDSSDSSDBBDK",
    ".KDBBBBBBBBBDK.",
    "..KDDDDDDDDDK..",
    "...KKKKKKKKK..."
  ] };

  const endHook = { x: 45, y: 27, rows: [
    "..KKKKK.",
    ".KBBBBBK",
    ".KBWWABK",
    ".KBWWABK",
    ".KBWWABK",
    "KBBWWABK",
    "KBBAAABK",
    "KBBAAABK",
    "KBBAAABK",
    ".KKBCCBK",
    "..KBBBBK",
    "..KBBBBK",
    "...KKKK."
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
    const cycle = (t + 23) % 60;
    const first = pulse(cycle, 1, 8, 40, 47);
    const second = pulse(cycle, 14, 23, 37, 44);
    const length = Math.round(6 * first + 8 * second);
    const end = 34 + length;
    const press = pulse(cycle, 25, 28, 34, 39);
    for (let y = 28; y <= 35; y++) {
      span(25, y, end - 23, ["K", "Y", "Y", "G", "G", "G", "O", "K"][y - 28]);
    }
    for (let x = end - 2; x > 27; x -= 3) {
      stroke(x, 29, x, (end - x) % 6 === 2 ? 32 : 30, 1, "D");
    }
    paint(endHook, end - 48);
    paint(caseBox);
    paint(lockBar, 0, Math.round(2 * press));
    return canvas;
  };
})();
return tapemeasure_16bit;
},
function(){
const airpump_16bit = (() => {
  // 空気入れ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", G: "#ffb91d",
    I: "#ffdf9e"
  };

  const pipe = { x: 18, y: 7, rows: [
    "..............KKK.......",
    "...........KKKDDDKK.....",
    "..........KDDDDDDDDKK...",
    ".........KDDDDDDDDBDDK..",
    "........KDBDDDDDDDDBDK..",
    ".......KDDBDDKKDDDDBDDK.",
    ".......KDDBDK..KKDDDBDK.",
    ".......KDBDDK...KDDDBDK.",
    ".......KDBDDK....KDDDBDK",
    "......KDDDDDK....KDDDBDK",
    "......KDDDDK.....KDDDBDK",
    "......KDBBBDK....KDDDBDK",
    ".....KDAAAAADK...KDDDBDK",
    ".....KDSSSSBDK...KDDDBDK",
    ".....KDSSSSBDK...KDDDBDK",
    ".....KDGGGGGDK...KDDDBDK",
    ".....KDGGGGGDK....KDDBDK",
    "......KSSSSDK.....KDDBDK",
    "......KSSSSK......KDDBDK",
    ".......KKKK.......KDDBDK",
    "..................KDDBDK",
    "..................KDDBDK",
    "..................KDDBDK",
    "..................KDDBDK",
    "..................KDDDDK",
    "..................KDDDDK",
    ".................KDDDDDK",
    ".................KDDDDK.",
    "................KDDSDDK.",
    "................KDDSDDK.",
    "...............KDDSDDK..",
    "..............KKDDSDDK..",
    ".............KDDDSDDK...",
    "...........KKDDDDDDDK...",
    "......KKKKKDDDDDDDDK....",
    ".KKKKKDDDDDDDDDDDKK.....",
    "KDDDDDDDDDDDDDDDK.......",
    ".KDDDDDDDDDDDDKK........",
    "..KDDDDDDDDKKK..........",
    "...KDDDKKKK.............",
    "....KKK................."
  ] };

  const shaft = { x: -1, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBASSSSSSSAAAAAASSSSSSSABKKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBBBBBBBBSSSSSSSSSBBBBBBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKBAAASBKKKKKKKKKK..",
    "...KKKKKKKKKBAAASBKKKKKKKKK...",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBAAASBKK..........",
    "..........KKBSASSBKK..........",
    "..........KKKBSSBKKK..........",
    "...........KKKBBKKK...........",
    "............KKKKKK............",
    ".............KKKK............."
  ] };

  const base = { x: -4, y: 14, rows: [
    "...........KKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKK..........",
    ".........KKKBBBBBBBBBBBBKKK.........",
    "........KKKBWWWWWWCCCCCCBKKK........",
    "........KKDAAAAAAAAAAAAABDKK........",
    "........KKDBAAAAAAAAAAABBDKK........",
    "........KKKDDDDDDDDDDDDDDKKK........",
    ".........KKDDDDDDDDDDDDDDKK.........",
    ".........KKMRRRRRRRRRRREMKK.........",
    ".........KKMRPPPRRRRRRREMKK.........",
    ".........KKMRPPPRRRRRRMMMKK.........",
    ".........KKMRWWPRRRRRRMMMKK.........",
    ".........KKMRWWPRRRRRRMMMKK.........",
    ".........KKMRWWPRRRRRRMMMKK.........",
    ".........KKMRWWPRRRRRRMMMKK.........",
    ".........KKMRWWPRRRRRRMMMKK.........",
    ".........KKMRWWPRRRRRRMMMKK.........",
    ".........KKMRWWPRRRRRRMMMKK.........",
    ".........KKMRPPPRRRRRRMMMKK.........",
    ".........KKMRPPPRRRRRRMMMKK.........",
    ".........KKMRIIPRRRRRRMMMKK.........",
    ".........KKMRIIPRRRRRRMMMKK.........",
    ".........KKMRIIPRRRRRRMMMKK.........",
    ".........KKMRPPPRRRRRRMMMKK.........",
    ".........KKMRPPPRRRRRRMMMKK.........",
    ".........KKMRPPPRRRRRRMMMKK.........",
    ".........KKMMMMMMMMMMMMMMKK.........",
    ".........KKMMMMMMMMMMMMMMKK.........",
    "....KKKKKKKMRPPPRRRRRRMMMKKKKKK.....",
    "...KKKKKKKKDDDDDDDDDDDDDDKKKKKKK....",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "..KKDBBBBBBBBBBBBBBBBBBBBBBBBBDKKK..",
    ".KKKBSSDSSDSSSSSSSSSSSSSDSSDSBBDKKK.",
    "KKKDBBBDBBDBBBBBBBBBBBBBDBBDBBBBDKKK",
    "KKDBBBBDBBDBBBBBBBBBBBBBDBBDBBBBBDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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
    const t = frame % 52;
    const press = pulse(t, 3, 10, 12, 21) + pulse(t, 23, 30, 32, 44);
    const flex = pulse(t, 8, 12, 13, 19) + pulse(t, 27, 31, 33, 40);
    bend(pipe, (j, y) => 3 + 1.7 * flex * Math.sin(Math.max(0, 44 - y) * .083));
    paint(shaft, 0, Math.round(10 * press));
    paint(base);
    return canvas;
  };
})();
return airpump_16bit;
},
function(){
const clamp_16bit = (() => {
  // クランプ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const clamp = { x: -2, y: -2, rows: [
    ".............KKKKKKKKKKKKKKK.............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "......KKKKKKKKaaaaaaaaaaaaaKKKKKKKKKKKK..",
    ".....KKKaaaaaabbbbbbbbbbbbbaabbbbbbbaKKK.",
    "....KKKaabbbbbcccccccccccccannnndddddaKK.",
    "....KKaabccWWddddddddddddddaccccccccbaKK.",
    "...KKKabcdWWWddddddddddccccaccccccccbaKK.",
    "..KKKabcdWWWddddcccccccccccabccccccbbaKK.",
    ".KKKabbdWWWddccccccccccccccaabbbbbbbaaKK.",
    ".KKabbcWWWdcccbbbbbbbbbbbbbbaaaaaaaaaBKKK",
    ".KKabcdWWddccbbaaaaaaaaaaaaBWWWWCCCCCCBKK",
    ".KKacnndddccbbaaaaaaaaKKKKKBSAAAAAAASSBKK",
    ".KKacnnddccbbaaaKKKKKKKKKKKBBSSSSSSSSBBKK",
    ".KKacnnddcbbaaaKKKKKKKK..KKKBBBBBBBBBBKKK",
    ".KKacnndccbbaaKKK.........KKKKKKKKKKKKKK.",
    ".KKacnndccbbaaKK...........KKKKKKKKKKKK..",
    ".KKacnndccbbaaKK.........................",
    ".KKacnndccbbaaKK.........................",
    ".KKacnndccbbaaKK.........................",
    ".KKacnndccbbaaKK.........................",
    "KKKbcnndccbbaaKK.........................",
    "KKabcnndccbbaaKK.........................",
    "KKabcnndccbbaaKK.........................",
    "KKabcdddccbbaaKK.........................",
    "KKabcdddccbbaaKK.........................",
    "KKabcdddccbbaaKK.........................",
    "KKabcdddccbbaaKK.........................",
    "KKabcdddccbbaaKK...........KKKKKKKKKKKK..",
    "KKabcdddccbbaaKKK.........KKKKKKKKKKKKKK.",
    "KKabcdddccbbaaaKKKKKKKKKKKKKaaaaaaaaaaKK.",
    "KKabccddccbbbaaaKKKKKKKKKKKKabbbbbbbbaKK.",
    "KKaacccccccbbbaaaaaaaaaaaaaabnnnnddddbKKK",
    "KKKaacccccccbbaaaaaaaaaaaaaacccccccccbaKK",
    ".KKaabbccccccbbbbbbbbbbbbbbacccccccccbaKK",
    ".KKKaabbccccccbbbbbbbbbbbbbacccccccccbaKK",
    "..KKaaabbccccccccccccccccccacccccccccbaKK",
    "..KKKaaaabbccccccccccccccccacccccccccbaKK",
    "...KKKaaaaabbbbbbbbbcccccccabcccccccbbaKK",
    "....KKKKaaaaaaaaaaaaaaaaaaaaabbbbbbbbaKKK",
    ".....KKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK.",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const rod = { x: 23, y: 18, rows: [
    "...KKKKKKKKKK...",
    "..KBBBBBBBBBBK..",
    ".KBWWWWWCCCCCBK.",
    "KDBAAAAAAAAABBDK",
    ".KDBBBBBBBBBBDK.",
    "..KDDDDDDDDDDK..",
    "...KKDSSSBDKK...",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KDSSSBDK....",
    "....KCCCCBDK....",
    "....KCCCCBBK....",
    "...KBCCCCBBBK...",
    "....KBBBBBBK....",
    ".....KBBBBK.....",
    "......KKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 64;
    const turn = pulse(t, 3, 25, 32, 57);
    const rise = Math.round(turn * 7);
    paint(rod, 0, -rise);
    for (let y = 24 - rise; y < 46 - rise; y++) {
      const shift = (y + rise) % 3;
      if (shift === 0) stroke(28, y + 1, 33, y - 1, 1, "C");
    }
    paint(clamp);
    const end = 48 - rise, w = Math.round(11 * Math.cos(4 * Math.PI * turn));
    stroke(31 - w, end, 31 + w, end, 4, "D");
    stroke(31 - w, end, 31 + w, end, 2, "A");
    for (const x of [31 - w, 31 + w]) {
      disk(x, end, 3, "K");
      disk(x, end, 2, "S");
      dot(x - 1, end - 1, "W");
    }
    return canvas;
  };
})();
return clamp_16bit;
}
]);
