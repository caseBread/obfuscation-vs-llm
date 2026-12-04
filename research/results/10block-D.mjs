function __vm0(code, pool, closures, args) {
    const stack = [];
    let pc = 0;
    while (true) {
        const op = code[pc++];
        switch (op) {
            case 0:
                stack.push(pool[code[pc++]]);
                break;
            case 1:
                stack.push(undefined);
                break;
            case 2:
                stack.push(args[code[pc++]]);
                break;
            case 3:
                args[code[pc++]] = stack[stack.length - 1];
                break;
            case 4:
                stack.push(closures[code[pc++]]());
                break;
            case 43: {
                const receiver = stack[stack.length - 1];
                stack.push(receiver[pool[code[pc++]]]);
                break;
            }
            case 44:
            case 42: {
                const count = code[pc++];
                const args = stack.splice(stack.length - count, count);
                const callee = stack.pop();
                stack.push(op === 44 ? Reflect.apply(callee, stack.pop(), args) : callee(...args));
                break;
            }
            case 5: {
                const key = stack.pop();
                stack.push(stack.pop()[key]);
                break;
            }
            case 6:
                stack.pop();
                break;
            case 7:
                pc = code[pc];
                break;
            case 8: {
                const target = code[pc++];
                if (!stack.pop())
                    pc = target;
                break;
            }
            case 9:
                return stack.pop();
            case 30:
                stack.push(-stack.pop());
                break;
            case 31:
                stack.push(+stack.pop());
                break;
            case 32:
                stack.push(!stack.pop());
                break;
            case 33:
                stack.push(~stack.pop());
                break;
            case 34:
                stack.push(typeof stack.pop());
                break;
            case 35:
                stack.pop();
                stack.push(undefined);
                break;
            case 36: {
                let n = stack.pop();
                stack.push(++n);
                break;
            }
            case 37: {
                let n = stack.pop();
                stack.push(--n);
                break;
            }
            case 38:
                stack.push([]);
                break;
            case 39: {
                const value = stack.pop();
                stack[stack.length - 1].push(value);
                break;
            }
            case 40:
                stack.push({});
                break;
            case 41: {
                const value = stack.pop();
                Object.defineProperty(stack[stack.length - 1], pool[code[pc++]], {
                    value,
                    writable: true,
                    enumerable: true,
                    configurable: true
                });
                break;
            }
            default: {
                const b = stack.pop(), a = stack.pop();
                switch (op) {
                    case 10:
                        stack.push(a + b);
                        break;
                    case 11:
                        stack.push(a - b);
                        break;
                    case 12:
                        stack.push(a * b);
                        break;
                    case 13:
                        stack.push(a / b);
                        break;
                    case 14:
                        stack.push(a % b);
                        break;
                    case 15:
                        stack.push(a ** b);
                        break;
                    case 16:
                        stack.push(a < b);
                        break;
                    case 17:
                        stack.push(a <= b);
                        break;
                    case 18:
                        stack.push(a > b);
                        break;
                    case 19:
                        stack.push(a >= b);
                        break;
                    case 20:
                        stack.push(a == b);
                        break;
                    case 21:
                        stack.push(a != b);
                        break;
                    case 22:
                        stack.push(a === b);
                        break;
                    case 23:
                        stack.push(a !== b);
                        break;
                    case 24:
                        stack.push(a & b);
                        break;
                    case 25:
                        stack.push(a | b);
                        break;
                    case 26:
                        stack.push(a ^ b);
                        break;
                    case 27:
                        stack.push(a << b);
                        break;
                    case 28:
                        stack.push(a >> b);
                        break;
                    case 29:
                        stack.push(a >>> b);
                        break;
                    default:
                        throw Error('Invalid bytecode');
                }
            }
        }
    }
}

var $poolp6qp2b;
function $sjsd3b2() {
  return $poolp6qp2b || ($poolp6qp2b = ["line", "h"]);
}
function line($v1ef2tl1, $vrj4rk, $v12exiv3) {
  let $state15wwql8 = 489748333 ^ 41545;
  const $slots16wjvbf = [];
  while (true) switch ($state15wwql8) {
    case 1859312601 ^ 57608:
      $state15wwql8 = $slots16wjvbf[10938 ^ 10939] < $vrj4rk ? 569648121 ^ 15058 : 112533319 ^ 13821;
      break;
    case 1656617102 ^ 6444:
      $slots16wjvbf[23693 ^ 23695] = 14998 ^ 14998;
      $state15wwql8 = 1223192676 ^ 19185;
      break;
    case 78610583 ^ 24976:
      return {
        id: $v1ef2tl1,
        family: $sjsd3b2()[0],
        cells: $slots16wjvbf[57763 ^ 57763],
        bbox: $slots16wjvbf[62617 ^ 62618]
      };
    case 1223192496 ^ 21797:
      $state15wwql8 = $slots16wjvbf[40502 ^ 40500] < $vrj4rk ? 289680504 ^ 19959 : 112576100 ^ 60638;
      break;
    case 1892416512 ^ 2201:
      $state15wwql8 = $v12exiv3 === $sjsd3b2()[1] ? 755937174 ^ 62232 : 1656591401 ^ 30091;
      break;
    case 807316882 ^ 59234:
      $slots16wjvbf[22863 ^ 22861]++;
      $state15wwql8 = 1223229097 ^ 50236;
      break;
    case 569668980 ^ 27743:
      $slots16wjvbf[59430 ^ 59430].push([31553 ^ 31553, $slots16wjvbf[46497 ^ 46496]]);
      $state15wwql8 = 1593095055 ^ 34419;
      break;
    case 112531856 ^ 13098:
      $slots16wjvbf[57974 ^ 57973] = $v12exiv3 === $sjsd3b2()[1] ? {
        w: $vrj4rk,
        h: 43845 ^ 43844
      } : {
        w: 22470 ^ 22471,
        h: $vrj4rk
      };
      $state15wwql8 = 78622057 ^ 19566;
      break;
    case 489691085 ^ 17129:
      $slots16wjvbf[51496 ^ 51496] = [];
      $state15wwql8 = 1892368578 ^ 46171;
      break;
    case 1593098766 ^ 63474:
      $slots16wjvbf[37020 ^ 37021]++;
      $state15wwql8 = 1859275165 ^ 29516;
      break;
    case 289722784 ^ 45103:
      $slots16wjvbf[14774 ^ 14774].push([$slots16wjvbf[65427 ^ 65425], 19888 ^ 19888]);
      $state15wwql8 = 807327155 ^ 40771;
      break;
    case 755894580 ^ 21946:
      $slots16wjvbf[964 ^ 965] = 15444 ^ 15444;
      $state15wwql8 = 1859268422 ^ 5527;
      break;
    case 245919158 ^ 53246:
      return;
  }
}
function square($vwkv4sy, $v1yatp3d, $v11k0ges) {
  let $state1tvb2d1 = 422831459 ^ 20793;
  const $slotslastcg = [];
  while (true) switch ($state1tvb2d1) {
    case 813160103 ^ 25400:
      return;
    case 248492269 ^ 59179:
      $slotslastcg[27776 ^ 27778]++;
      $state1tvb2d1 = 315650222 ^ 56301;
      break;
    case 1801383803 ^ 9820:
      $slotslastcg[10238 ^ 10239] = 12102 ^ 12102;
      $state1tvb2d1 = 1332012232 ^ 55265;
      break;
    case 742745517 ^ 10688:
      $slotslastcg[11283 ^ 11283].push([$slotslastcg[23627 ^ 23626], $slotslastcg[47383 ^ 47381]]);
      $state1tvb2d1 = 248448674 ^ 20836;
      break;
    case 1331999822 ^ 34663:
      $state1tvb2d1 = $slotslastcg[30607 ^ 30606] < $v1yatp3d ? 252473697 ^ 13193 : 560416570 ^ 49480;
      break;
    case 560434057 ^ 3579:
      return {
        id: $vwkv4sy,
        family: $v11k0ges,
        cells: $slotslastcg[17682 ^ 17682],
        bbox: {
          w: $v1yatp3d,
          h: $v1yatp3d
        }
      };
    case 252475861 ^ 15165:
      $slotslastcg[56686 ^ 56684] = 54223 ^ 54223;
      $state1tvb2d1 = 315646869 ^ 51414;
      break;
    case 803792453 ^ 1073:
      $slotslastcg[18897 ^ 18896]++;
      $state1tvb2d1 = 1331961802 ^ 11491;
      break;
    case 315682201 ^ 18138:
      $state1tvb2d1 = $slotslastcg[615 ^ 613] < $v1yatp3d ? 742762009 ^ 60020 : 803753795 ^ 44343;
      break;
    case 422836036 ^ 17182:
      $slotslastcg[59865 ^ 59865] = [];
      $state1tvb2d1 = 1801333375 ^ 58200;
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
    let $state1id4t36 = 1184508687 ^ 10443;
    while (true) switch ($state1id4t36) {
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
    let $stateq0kg2b = 233149150 ^ 44685;
    while (true) switch ($stateq0kg2b) {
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
    let $statehje0xk = 725061911 ^ 33921;
    while (true) switch ($statehje0xk) {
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
function lineBonus(L) {
  return __vm0([7, 91, 1, 9, 0, 0, 0, 1, 2, 0, 0, 2, 11, 12, 10, 9, 0, 0, 9, 2, 0, 0, 2, 22, 8, 4, 7, 16, 0, 3, 9, 2, 0, 0, 4, 22, 8, 19, 7, 28, 0, 5, 9, 2, 0, 0, 6, 22, 8, 31, 7, 40, 0, 7, 9, 2, 0, 0, 8, 22, 8, 43, 7, 52, 0, 9, 9, 2, 0, 0, 10, 22, 8, 55, 7, 64, 0, 11, 9, 2, 0, 0, 12, 22, 8, 67, 7, 76, 0, 13, 9, 2, 0, 0, 13, 17, 8, 79, 7, 88], [300, 50, 6, 200, 5, 120, 4, 60, 3, 30, 2, 10, 1, 0], [], [L]);
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
function streakMultiplier(streak) {
  return __vm0([7, 27, 1, 9, 4, 0, 43, 0, 0, 1, 0, 2, 2, 0, 0, 1, 11, 12, 10, 0, 3, 44, 2, 9, 0, 1, 9, 2, 0, 0, 1, 17, 8, 4, 7, 24], ["min", 1, 0.25, 3], [() => Math], [streak]);
}

/** Game-over predicate (SPEC §6). Returns true iff at least one non-null piece
 *  in `pieces` fits at some anchor on `board`. Short-circuits on the first hit. */
function hasAnyLegalPlacement(board, pieces) {
  for (const piece of pieces) {
    if (!piece) continue;
    for (let r = 41395 ^ 41395; r < BOARD_SIZE; r++) {
      for (let c = 5482 ^ 5482; c < BOARD_SIZE; c++) {
        if (canPlace(board, piece, r, c)) return true;
      }
    }
  }
  return false;
}
function resolveClears(board) {
  const rowsCleared = [];
  const colsCleared = [];
  for (let r = 57269 ^ 57269; r < BOARD_SIZE; r++) {
    const row = board[r];
    if (!row) continue;
    let full = true;
    for (let c = 1924 ^ 1924; c < BOARD_SIZE; c++) {
      const cell = row[c];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) rowsCleared.push(r);
  }
  for (let c = 34567 ^ 34567; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 12974 ^ 12974; r < BOARD_SIZE; r++) {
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
    let $statefwtzsx = 2088418260 ^ 29737;
    while (true) switch ($statefwtzsx) {
      case 2088371861 ^ 51560:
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
function nextStreak(linesCleared, streak) {
  return __vm0([7, 4, 1, 9, 2, 0, 0, 0, 18, 8, 18, 2, 1, 0, 1, 10, 7, 20, 0, 0, 9], [0, 1], [], [linesCleared, streak]);
}
function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  return __vm0([7, 21, 1, 9, 2, 0, 2, 4, 10, 2, 3, 8, 17, 0, 0, 7, 19, 0, 1, 10, 9, 4, 0, 43, 2, 4, 1, 2, 1, 42, 1, 4, 2, 2, 2, 42, 1, 12, 44, 1, 3, 4, 6, 7, 4], [300, 0, "round"], [() => Math, () => lineBonus, () => streakMultiplier], [cellCount, linesCleared, newStreak, perfectClear]);
}

export { BOARD_SIZE, CATALOG, applyPlacement, canPlace, createEmptyBoard, findPieceById, hasAnyLegalPlacement, lineBonus, moveScore, nextStreak, resolveClears, streakMultiplier };
