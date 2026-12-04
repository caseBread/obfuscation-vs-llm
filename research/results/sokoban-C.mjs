var $poole1bhfr;
function $sgjsle5() {
  return $poole1bhfr || ($poole1bhfr = [".", "$", "#"]);
}
// Independent one-row Sokoban movement kernel used as a no-table control.
function move(row, $v8w7vig, delta) {
  let $stateeuuggk = 1186066367 ^ 41545;
  const $slots10nylur = [];
  while (true) switch ($stateeuuggk) {
    case 1859312601 ^ 57608:
      $stateeuuggk = row[$slots10nylur[10939 ^ 10939] + delta] !== $sgjsle5()[0] ? 112529512 ^ 15058 : 78632186 ^ 13821;
      break;
    case 569638919 ^ 6444:
      return $v8w7vig;
    case 489687467 ^ 23695:
      $stateeuuggk = delta !== -1 ? 1892400744 ^ 19185 : 1656586290 ^ 24976;
      break;
    case 1593103455 ^ 57763:
      $stateeuuggk = row[$slots10nylur[62618 ^ 62618]] === $sgjsle5()[1] ? 1859284980 ^ 21797 : 78610227 ^ 40500;
      break;
    case 1247007684 ^ 19959:
      $stateeuuggk = delta !== (60639 ^ 60638) ? 489708989 ^ 2201 : 1656558266 ^ 62232;
      break;
    case 245946307 ^ 30091:
      return;
    case 1186048660 ^ 59234:
      $slots10nylur[22861 ^ 22861] = $v8w7vig + delta;
      $stateeuuggk = 1246976527 ^ 50236;
      break;
    case 755904721 ^ 27743:
      $stateeuuggk = row[$slots10nylur[59430 ^ 59430]] === $sgjsle5()[2] ? 569664106 ^ 31553 : 1593081948 ^ 46496;
      break;
    case 1223212262 ^ 34419:
      return $v8w7vig;
    case 807303642 ^ 13098:
      $stateeuuggk = $slots10nylur[57973 ^ 57973] >= row.length ? 1223201233 ^ 43844 : 755895113 ^ 22471;
      break;
    case 78622057 ^ 19566:
      return $slots10nylur[17129 ^ 17129];
    case 1656563850 ^ 51496:
      $stateeuuggk = $slots10nylur[46171 ^ 46171] < (63474 ^ 63474) ? 289730834 ^ 37021 : 807287228 ^ 29516;
      break;
    case 289722784 ^ 45103:
      return $v8w7vig;
    case 112530188 ^ 14774:
      return $v8w7vig;
    case 1892354824 ^ 65425:
      return $v8w7vig;
  }
}

export { move };
