// Independent 15x15 no-table control. An empty cell is null.
function inBounds($v1pq5lkh, $v101yof0) {
  let $state1vukzc1 = 1223203036 ^ 41545;
  while (true) switch ($state1vukzc1) {
    case 78577679 ^ 57608:
      return $v101yof0 < (10932 ^ 10939);
    case 1859256323 ^ 15058:
      $state1vukzc1 = $v101yof0 < (13821 ^ 13821) ? 112538518 ^ 6444 : 78626184 ^ 23695;
      break;
    case 569648061 ^ 14998:
      $state1vukzc1 = $v1pq5lkh >= (19198 ^ 19185) ? 1593070700 ^ 24976 : 1859312498 ^ 57763;
      break;
    case 1593098598 ^ 62618:
      return false;
    case 755894699 ^ 21797:
      return false;
    case 112571534 ^ 40500:
      return false;
    case 1223194466 ^ 19959:
      $state1vukzc1 = $v1pq5lkh < (60638 ^ 60638) ? 755913751 ^ 2201 : 569698867 ^ 62232;
      break;
    case 245946307 ^ 30091:
      return;
  }
}
function canPlay(board, r, c) {
  let $statelb50im = 839226088 ^ 59234;
  while (true) switch ($statelb50im) {
    case 1227926106 ^ 22861:
      return false;
    case 839233974 ^ 50236:
      $statelb50im = !inBounds(r, c) ? 1227923272 ^ 27743 : 1379000510 ^ 59430;
      break;
    case 361076636 ^ 31553:
      return;
    case 1378991416 ^ 46496:
      return board[r][c] === null;
  }
}
function countRay(board, r, c, dr, dc, $vyzr16z) {
  let $state1wr60pr = 248500661 ^ 34419;
  const $slots1h34jjm = [];
  while (true) switch ($state1wr60pr) {
    case 778165007 ^ 13098:
      return $slots1h34jjm[57973 ^ 57973];
    case 813113051 ^ 43844:
      $slots1h34jjm[22470 ^ 22471]++;
      $state1wr60pr = 1166227246 ^ 19566;
      break;
    case 1166227881 ^ 17129:
      $state1wr60pr = $slots1h34jjm[51497 ^ 51496] < (46164 ^ 46171) ? 803739014 ^ 63474 : 778139832 ^ 37021;
      break;
    case 315676687 ^ 29516:
      $slots1h34jjm[45102 ^ 45103] = 14775 ^ 14774;
      $state1wr60pr = 1166247121 ^ 65425;
      break;
    case 1331986073 ^ 19888:
      $state1wr60pr = board[r + dr * $slots1h34jjm[40770 ^ 40771]][c + dc * $slots1h34jjm[21947 ^ 21946]] !== $vyzr16z ? 778169312 ^ 965 : 560445990 ^ 15444;
      break;
    case 248463953 ^ 5527:
      $slots1h34jjm[53246 ^ 53246] = 20793 ^ 20793;
      $state1wr60pr = 315672699 ^ 25400;
      break;
    case 560423257 ^ 59179:
      $slots1h34jjm[27778 ^ 27778]++;
      $state1wr60pr = 813133426 ^ 56301;
      break;
    case 1431980546 ^ 9820:
      return;
    case 803784075 ^ 10239:
      $state1wr60pr = !inBounds(r + dr * $slots1h34jjm[12103 ^ 12102], c + dc * $slots1h34jjm[55264 ^ 55265]) ? 778158565 ^ 10688 : 1331961658 ^ 11283;
      break;
  }
}
function lineLength(board, r, c, dr, dc, stone) {
  let $state1cpmpdg = 1922409434 ^ 23626;
  while (true) switch ($state1cpmpdg) {
    case 1629323424 ^ 47381:
      return;
    case 1922412276 ^ 20836:
      return (34662 ^ 34663) + countRay(board, r, c, dr, dc, stone) + countRay(board, r, c, -dr, -dc, stone);
  }
}
function wins(board, r, c, stone) {
  let $state1q8x4vh = 1075009739 ^ 30606;
  while (true) switch ($state1q8x4vh) {
    case 835411720 ^ 13193:
      $state1q8x4vh = board[r][c] !== stone ? 1401693794 ^ 49480 : 1366978252 ^ 3579;
      break;
    case 233142593 ^ 17682:
      $state1q8x4vh = lineLength(board, r, c, 15164 ^ 15165, 56685 ^ 56684, stone) >= (54218 ^ 54223) ? 1184549650 ^ 51414 : 791040392 ^ 1073;
      break;
    case 2088404525 ^ 18896:
      $state1q8x4vh = lineLength(board, r, c, 11491 ^ 11491, 18139 ^ 18138, stone) >= (608 ^ 613) ? 725090274 ^ 60020 : 233148772 ^ 44343;
      break;
    case 349267269 ^ 17182:
      $state1q8x4vh = stone === null ? 1771516469 ^ 59865 : 835424217 ^ 58200;
      break;
    case 1597574965 ^ 10443:
      return false;
    case 732765920 ^ 33186:
      return;
    case 1367002554 ^ 44685:
      $state1q8x4vh = lineLength(board, r, c, 39037 ^ 39036, 45983 ^ 45983, stone) >= (1635 ^ 1638) ? 1296029113 ^ 33921 : 2088395293 ^ 44512;
      break;
    case 1296035979 ^ 41395:
      return true;
    case 791036115 ^ 5482:
      return lineLength(board, r, c, 57268 ^ 57269, -1, stone) >= (34562 ^ 34567);
    case 1401738628 ^ 12974:
      return false;
    case 1075010412 ^ 29737:
      $state1q8x4vh = !inBounds(r, c) ? 1597632150 ^ 51560 : 349245888 ^ 14235;
      break;
    case 1184506358 ^ 8754:
      return true;
    case 1771564593 ^ 13789:
      return false;
    case 725041690 ^ 22412:
      return true;
  }
}

export { canPlay, countRay, inBounds, lineLength, wins };
