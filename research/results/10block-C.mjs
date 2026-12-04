var $pool1neziwj;
function $s5iochz() {
  return $pool1neziwj || ($pool1neziwj = ["line", "h"]);
}
function line($vvprsvu, $v19itwcx, $vpla14s) {
  let $state1opnu9d = 489748333 ^ 41545;
  const $slots15wwql8 = [];
  while (true) switch ($state1opnu9d) {
    case 1859312601 ^ 57608:
      $state1opnu9d = $slots15wwql8[10938 ^ 10939] < $v19itwcx ? 569648121 ^ 15058 : 112533319 ^ 13821;
      break;
    case 1656617102 ^ 6444:
      $slots15wwql8[23693 ^ 23695] = 14998 ^ 14998;
      $state1opnu9d = 1223192676 ^ 19185;
      break;
    case 78610583 ^ 24976:
      return {
        id: $vvprsvu,
        family: $s5iochz()[0],
        cells: $slots15wwql8[57763 ^ 57763],
        bbox: $slots15wwql8[62617 ^ 62618]
      };
    case 1223192496 ^ 21797:
      $state1opnu9d = $slots15wwql8[40502 ^ 40500] < $v19itwcx ? 289680504 ^ 19959 : 112576100 ^ 60638;
      break;
    case 1892416512 ^ 2201:
      $state1opnu9d = $vpla14s === $s5iochz()[1] ? 755937174 ^ 62232 : 1656591401 ^ 30091;
      break;
    case 807316882 ^ 59234:
      $slots15wwql8[22863 ^ 22861]++;
      $state1opnu9d = 1223229097 ^ 50236;
      break;
    case 569668980 ^ 27743:
      $slots15wwql8[59430 ^ 59430].push([31553 ^ 31553, $slots15wwql8[46497 ^ 46496]]);
      $state1opnu9d = 1593095055 ^ 34419;
      break;
    case 112531856 ^ 13098:
      $slots15wwql8[57974 ^ 57973] = $vpla14s === $s5iochz()[1] ? {
        w: $v19itwcx,
        h: 43845 ^ 43844
      } : {
        w: 22470 ^ 22471,
        h: $v19itwcx
      };
      $state1opnu9d = 78622057 ^ 19566;
      break;
    case 489691085 ^ 17129:
      $slots15wwql8[51496 ^ 51496] = [];
      $state1opnu9d = 1892368578 ^ 46171;
      break;
    case 1593098766 ^ 63474:
      $slots15wwql8[37020 ^ 37021]++;
      $state1opnu9d = 1859275165 ^ 29516;
      break;
    case 289722784 ^ 45103:
      $slots15wwql8[14774 ^ 14774].push([$slots15wwql8[65427 ^ 65425], 19888 ^ 19888]);
      $state1opnu9d = 807327155 ^ 40771;
      break;
    case 755894580 ^ 21946:
      $slots15wwql8[964 ^ 965] = 15444 ^ 15444;
      $state1opnu9d = 1859268422 ^ 5527;
      break;
    case 245919158 ^ 53246:
      return;
  }
}
function square($v1c4lizv, $vkaii1a, $vtzth3p) {
  let $state1fvs1m6 = 422831459 ^ 20793;
  const $slots1tvb2d1 = [];
  while (true) switch ($state1fvs1m6) {
    case 813160103 ^ 25400:
      return;
    case 248492269 ^ 59179:
      $slots1tvb2d1[27776 ^ 27778]++;
      $state1fvs1m6 = 315650222 ^ 56301;
      break;
    case 1801383803 ^ 9820:
      $slots1tvb2d1[10238 ^ 10239] = 12102 ^ 12102;
      $state1fvs1m6 = 1332012232 ^ 55265;
      break;
    case 742745517 ^ 10688:
      $slots1tvb2d1[11283 ^ 11283].push([$slots1tvb2d1[23627 ^ 23626], $slots1tvb2d1[47383 ^ 47381]]);
      $state1fvs1m6 = 248448674 ^ 20836;
      break;
    case 1331999822 ^ 34663:
      $state1fvs1m6 = $slots1tvb2d1[30607 ^ 30606] < $vkaii1a ? 252473697 ^ 13193 : 560416570 ^ 49480;
      break;
    case 560434057 ^ 3579:
      return {
        id: $v1c4lizv,
        family: $vtzth3p,
        cells: $slots1tvb2d1[17682 ^ 17682],
        bbox: {
          w: $vkaii1a,
          h: $vkaii1a
        }
      };
    case 252475861 ^ 15165:
      $slots1tvb2d1[56686 ^ 56684] = 54223 ^ 54223;
      $state1fvs1m6 = 315646869 ^ 51414;
      break;
    case 803792453 ^ 1073:
      $slots1tvb2d1[18897 ^ 18896]++;
      $state1fvs1m6 = 1331961802 ^ 11491;
      break;
    case 315682201 ^ 18138:
      $state1fvs1m6 = $slots1tvb2d1[615 ^ 613] < $vkaii1a ? 742762009 ^ 60020 : 803753795 ^ 44343;
      break;
    case 422836036 ^ 17182:
      $slots1tvb2d1[59865 ^ 59865] = [];
      $state1fvs1m6 = 1801333375 ^ 58200;
      break;
  }
}
const CATALOG = [{
  id: 'single',
  family: 'single',
  cells: [[0, 0]],
  bbox: {
    w: 1,
    h: 1
  }
}, line('domino-h', 2, 'h'), line('domino-v', 2, 'v'), line('tromino-h', 3, 'h'), line('tromino-v', 3, 'v'), line('tetra-h', 4, 'h'), line('tetra-v', 4, 'v'), line('penta-h', 5, 'h'), line('penta-v', 5, 'v'), square('square-2', 2, 'sq2'), square('square-3', 3, 'sq3'),
// L2 — suffix names the corner the L opens toward (missing bbox corner)
{
  id: 'l2-ne',
  family: 'l2',
  cells: [[0, 0], [1, 0], [1, 1]],
  bbox: {
    w: 2,
    h: 2
  }
}, {
  id: 'l2-se',
  family: 'l2',
  cells: [[0, 0], [0, 1], [1, 0]],
  bbox: {
    w: 2,
    h: 2
  }
}, {
  id: 'l2-sw',
  family: 'l2',
  cells: [[0, 0], [0, 1], [1, 1]],
  bbox: {
    w: 2,
    h: 2
  }
}, {
  id: 'l2-nw',
  family: 'l2',
  cells: [[0, 1], [1, 0], [1, 1]],
  bbox: {
    w: 2,
    h: 2
  }
},
// L3 — suffix names the corner the L opens toward
{
  id: 'l3-ne',
  family: 'l3',
  cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
  bbox: {
    w: 3,
    h: 3
  }
}, {
  id: 'l3-se',
  family: 'l3',
  cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
  bbox: {
    w: 3,
    h: 3
  }
}, {
  id: 'l3-sw',
  family: 'l3',
  cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
  bbox: {
    w: 3,
    h: 3
  }
}, {
  id: 'l3-nw',
  family: 'l3',
  cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]],
  bbox: {
    w: 3,
    h: 3
  }
},
// T-tetromino — suffix names the direction the stem points.
{
  id: 'tetro-t-up',
  family: 'tetro-t',
  cells: [[0, 1], [1, 0], [1, 1], [1, 2]],
  bbox: {
    w: 3,
    h: 2
  }
}, {
  id: 'tetro-t-right',
  family: 'tetro-t',
  cells: [[0, 0], [1, 0], [2, 0], [1, 1]],
  bbox: {
    w: 2,
    h: 3
  }
}, {
  id: 'tetro-t-down',
  family: 'tetro-t',
  cells: [[0, 0], [0, 1], [0, 2], [1, 1]],
  bbox: {
    w: 3,
    h: 2
  }
}, {
  id: 'tetro-t-left',
  family: 'tetro-t',
  cells: [[0, 1], [1, 1], [2, 1], [1, 0]],
  bbox: {
    w: 2,
    h: 3
  }
},
// L-tetromino — the shape drawn top-left; suffix is the clockwise angle.
{
  id: 'tetro-l-0',
  family: 'tetro-l',
  cells: [[0, 0], [1, 0], [2, 0], [2, 1]],
  bbox: {
    w: 2,
    h: 3
  }
}, {
  id: 'tetro-l-90',
  family: 'tetro-l',
  cells: [[0, 0], [0, 1], [0, 2], [1, 0]],
  bbox: {
    w: 3,
    h: 2
  }
}, {
  id: 'tetro-l-180',
  family: 'tetro-l',
  cells: [[0, 0], [0, 1], [1, 1], [2, 1]],
  bbox: {
    w: 2,
    h: 3
  }
}, {
  id: 'tetro-l-270',
  family: 'tetro-l',
  cells: [[0, 2], [1, 0], [1, 1], [1, 2]],
  bbox: {
    w: 3,
    h: 2
  }
},
// J-tetromino — mirror image of L (a reflection, not a rotation).
{
  id: 'tetro-j-0',
  family: 'tetro-j',
  cells: [[0, 1], [1, 1], [2, 1], [2, 0]],
  bbox: {
    w: 2,
    h: 3
  }
}, {
  id: 'tetro-j-90',
  family: 'tetro-j',
  cells: [[0, 0], [1, 0], [1, 1], [1, 2]],
  bbox: {
    w: 3,
    h: 2
  }
}, {
  id: 'tetro-j-180',
  family: 'tetro-j',
  cells: [[0, 0], [0, 1], [1, 0], [2, 0]],
  bbox: {
    w: 2,
    h: 3
  }
}, {
  id: 'tetro-j-270',
  family: 'tetro-j',
  cells: [[0, 0], [0, 1], [0, 2], [1, 2]],
  bbox: {
    w: 3,
    h: 2
  }
},
// S-tetromino — two distinct rotations.
{
  id: 'tetro-s-0',
  family: 'tetro-s',
  cells: [[0, 1], [0, 2], [1, 0], [1, 1]],
  bbox: {
    w: 3,
    h: 2
  }
}, {
  id: 'tetro-s-90',
  family: 'tetro-s',
  cells: [[0, 0], [1, 0], [1, 1], [2, 1]],
  bbox: {
    w: 2,
    h: 3
  }
},
// Z-tetromino — mirror image of S.
{
  id: 'tetro-z-0',
  family: 'tetro-z',
  cells: [[0, 0], [0, 1], [1, 1], [1, 2]],
  bbox: {
    w: 3,
    h: 2
  }
}, {
  id: 'tetro-z-90',
  family: 'tetro-z',
  cells: [[0, 1], [1, 0], [1, 1], [2, 0]],
  bbox: {
    w: 2,
    h: 3
  }
},
// 2×3 rectangle (Block Blast) — two orientations.
{
  id: 'rect-23-h',
  family: 'rect-23',
  cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
  bbox: {
    w: 3,
    h: 2
  }
}, {
  id: 'rect-23-v',
  family: 'rect-23',
  cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
  bbox: {
    w: 2,
    h: 3
  }
}];

/** Every family present in the catalogue — the single source of truth.
 *  Consumers (e.g. snapshot validation) must derive from this, not duplicate it. */

function findPieceById(id) {
  return CATALOG.find(p => {
    let $state1g1qab3 = 1184508687 ^ 10443;
    while (true) switch ($state1g1qab3) {
      case 1184531046 ^ 33186:
        return p.id === id;
    }
  });
}
const BOARD_SIZE = 10;
function createEmptyBoard() {
  return Array.from({
    length: BOARD_SIZE
  }, () => Array.from({
    length: BOARD_SIZE
  }, () => {
    let $statekmqc3o = 233149150 ^ 44685;
    while (true) switch ($statekmqc3o) {
      case 233153583 ^ 39036:
        return null;
    }
  }));
}
function canPlace(board, piece, anchorRow, anchorCol) {
  for (const [r, c] of piece.cells) {
    const row = anchorRow + r;
    const col = anchorCol + c;
    if (row < (45983 ^ 45983) || row >= BOARD_SIZE) return false;
    if (col < (1638 ^ 1638) || col >= BOARD_SIZE) return false;
    const boardRow = board[row];
    if (!boardRow) return false;
    if (boardRow[col] !== null) return false;
  }
  return true;
}
function applyPlacement(board, piece, anchorRow, anchorCol) {
  if (!canPlace(board, piece, anchorRow, anchorCol)) {
    throw new Error(`applyPlacement: piece "${piece.id}" does not fit at (${anchorRow}, ${anchorCol})`);
  }
  const next = board.map(row => {
    let $state1boosfx = 725061911 ^ 33921;
    while (true) switch ($state1boosfx) {
      case 725071990 ^ 44512:
        return row.slice();
    }
  });
  for (const [r, c] of piece.cells) {
    const row = next[anchorRow + r];
    if (row) row[anchorCol + c] = piece.family;
  }
  return next;
}
/** Per-move line-clear bonus from SPEC §5.2. `L` is `rowsCleared + colsCleared`
 *  in a single placement; negative values are floored to 0 defensively. */
function lineBonus($v1aczh9s) {
  let $state15mc3ze = 2099586773 ^ 41395;
  while (true) switch ($state15mc3ze) {
    case 835418603 ^ 5482:
      return 57213 ^ 57269;
    case 1366975667 ^ 1924:
      return 34347 ^ 34567;
    case 1401738628 ^ 12974:
      $state15mc3ze = $v1aczh9s === (29743 ^ 29737) ? 1366993503 ^ 51560 : 1296000675 ^ 14235;
      break;
    case 1296003850 ^ 8754:
      return (13553 ^ 13789) + (22462 ^ 22412) * ($v1aczh9s - (51049 ^ 51055));
    case 2088380427 ^ 59382:
      return;
    case 125962674 ^ 22737:
      return 22000 ^ 22000;
    case 1075029446 ^ 35459:
      return 51142 ^ 51194;
    case 2099631715 ^ 20741:
      $state15mc3ze = $v1aczh9s <= (43156 ^ 43156) ? 125978036 ^ 5335 : 699989802 ^ 17982;
      break;
    case 51379142 ^ 53881:
      return 29542 ^ 29560;
    case 1597578645 ^ 14955:
      $state15mc3ze = $v1aczh9s === (9926 ^ 9922) ? 349304694 ^ 53549 : 1771553136 ^ 6812;
      break;
    case 41755437 ^ 3903:
      $state15mc3ze = $v1aczh9s === (28036 ^ 28038) ? 51357854 ^ 33057 : 1073386976 ^ 16896;
      break;
    case 1073361075 ^ 59219:
      $state15mc3ze = $v1aczh9s === (24201 ^ 24202) ? 1075018000 ^ 22101 : 1597631066 ^ 52644;
      break;
    case 349270268 ^ 22183:
      return 32182 ^ 32206;
    case 1771560741 ^ 1225:
      $state15mc3ze = $v1aczh9s === (57741 ^ 57736) ? 835411386 ^ 12603 : 1401710712 ^ 36690;
      break;
    case 169598004 ^ 32893:
      return 57766 ^ 57772;
    case 699937307 ^ 35599:
      $state15mc3ze = $v1aczh9s === (38679 ^ 38678) ? 169582904 ^ 64881 : 41770498 ^ 29200;
      break;
  }
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
function streakMultiplier(streak) {
  let $state1bae0kb = 2008963956 ^ 47139;
  while (true) switch ($state1bae0kb) {
    case 736926215 ^ 55578:
      return Math.min((61348 ^ 61349) + 0.25 * (streak - (30389 ^ 30388)), 19572 ^ 19575);
    case 2008955401 ^ 55646:
      $state1bae0kb = streak <= (2840 ^ 2841) ? 671152704 ^ 5016 : 736911126 ^ 7179;
      break;
    case 689436372 ^ 23522:
      return;
    case 671132181 ^ 17357:
      return 44221 ^ 44220;
  }
}

/** Game-over predicate (SPEC §6). Returns true iff at least one non-null piece
 *  in `pieces` fits at some anchor on `board`. Short-circuits on the first hit. */
function hasAnyLegalPlacement(board, pieces) {
  for (const piece of pieces) {
    if (!piece) continue;
    for (let r = 15071 ^ 15071; r < BOARD_SIZE; r++) {
      for (let c = 25766 ^ 25766; c < BOARD_SIZE; c++) {
        if (canPlace(board, piece, r, c)) return true;
      }
    }
  }
  return false;
}
function resolveClears(board) {
  const rowsCleared = [];
  const colsCleared = [];
  for (let r = 52673 ^ 52673; r < BOARD_SIZE; r++) {
    const row = board[r];
    if (!row) continue;
    let full = true;
    for (let c = 58912 ^ 58912; c < BOARD_SIZE; c++) {
      const cell = row[c];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) rowsCleared.push(r);
  }
  for (let c = 64755 ^ 64755; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 14250 ^ 14250; r < BOARD_SIZE; r++) {
      const cell = board[r]?.[c];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) colsCleared.push(c);
  }
  const rowSet = new Set(rowsCleared);
  const colSet = new Set(colsCleared);
  const next = board.map((row, r) => row.map((cell, c) => {
    let $staterj4rk = 1079673998 ^ 7413;
    while (true) switch ($staterj4rk) {
      case 1079655359 ^ 41924:
        return rowSet.has(r) || colSet.has(c) ? null : cell;
    }
  }));
  return {
    board: next,
    rowsCleared,
    colsCleared
  };
}
// Scoring expressions extracted from viliceq/10block src/game.ts place().
// Argument boundaries are defined by this replication. See LICENSE.
function nextStreak($vvyvglr, $vhyojj6) {
  let $state1yatp3d = 970190882 ^ 63047;
  while (true) switch ($state1yatp3d) {
    case 970153611 ^ 22766:
      return $vvyvglr > (58729 ^ 58729) ? $vhyojj6 + (2473 ^ 2472) : 64219 ^ 64219;
    case 2110537708 ^ 35954:
      return;
  }
}
function moveScore($v1ifq7rt, linesCleared, newStreak, $vj1c2g4) {
  let $state1szovom = 1761742452 ^ 6941;
  const $slots2avij1 = [];
  while (true) switch ($state1szovom) {
    case 1124324883 ^ 31692:
      return;
    case 1761741766 ^ 7855:
      $slots2avij1[54838 ^ 54838] = Math.round(lineBonus(linesCleared) * streakMultiplier(newStreak));
      $state1szovom = 363615139 ^ 61969;
      break;
    case 363609986 ^ 40496:
      return $v1ifq7rt + $slots2avij1[46531 ^ 46531] + ($vj1c2g4 ? 31510 ^ 31290 : 56901 ^ 56901);
  }
}

export { BOARD_SIZE, CATALOG, applyPlacement, canPlace, createEmptyBoard, findPieceById, hasAnyLegalPlacement, lineBonus, moveScore, nextStreak, resolveClears, streakMultiplier };
