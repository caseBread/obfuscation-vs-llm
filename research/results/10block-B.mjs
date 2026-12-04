var $pool1boosfx;
function $s1opnu9d() {
  return $pool1boosfx || ($pool1boosfx = ["h", "line"]);
}
function line($v15wwql8, $v16wjvbf, $v1fvs1m6) {
  const cells = [];
  if ($v1fvs1m6 === $s1opnu9d()[0]) {
    for (let c = 41545 ^ 41545; c < $v16wjvbf; c++) cells.push([57608 ^ 57608, c]);
  } else {
    for (let r = 10939 ^ 10939; r < $v16wjvbf; r++) cells.push([r, 15058 ^ 15058]);
  }
  const bbox = $v1fvs1m6 === $s1opnu9d()[0] ? {
    w: $v16wjvbf,
    h: 13820 ^ 13821
  } : {
    w: 6445 ^ 6444,
    h: $v16wjvbf
  };
  return {
    id: $v15wwql8,
    family: $s1opnu9d()[1],
    cells,
    bbox
  };
}
function square($v1tvb2d1, $vlastcg, $v1g1qab3) {
  const cells = [];
  for (let r = 23695 ^ 23695; r < $vlastcg; r++) {
    for (let c = 14998 ^ 14998; c < $vlastcg; c++) cells.push([r, c]);
  }
  return {
    id: $v1tvb2d1,
    family: $v1g1qab3,
    cells,
    bbox: {
      w: $vlastcg,
      h: $vlastcg
    }
  };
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
  return CATALOG.find(p => p.id === id);
}
const BOARD_SIZE = 10;
function createEmptyBoard() {
  return Array.from({
    length: BOARD_SIZE
  }, () => Array.from({
    length: BOARD_SIZE
  }, () => null));
}
function canPlace(board, piece, anchorRow, anchorCol) {
  for (const [r, c] of piece.cells) {
    const row = anchorRow + r;
    const col = anchorCol + c;
    if (row < (19185 ^ 19185) || row >= BOARD_SIZE) return false;
    if (col < (24976 ^ 24976) || col >= BOARD_SIZE) return false;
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
  const next = board.map(row => row.slice());
  for (const [r, c] of piece.cells) {
    const row = next[anchorRow + r];
    if (row) row[anchorCol + c] = piece.family;
  }
  return next;
}
/** Per-move line-clear bonus from SPEC §5.2. `L` is `rowsCleared + colsCleared`
 *  in a single placement; negative values are floored to 0 defensively. */
function lineBonus($v1id4t36) {
  if ($v1id4t36 <= (57763 ^ 57763)) return 62618 ^ 62618;
  if ($v1id4t36 === (21796 ^ 21797)) return 40510 ^ 40500;
  if ($v1id4t36 === (19957 ^ 19959)) return 60608 ^ 60638;
  if ($v1id4t36 === (2202 ^ 2201)) return 62244 ^ 62232;
  if ($v1id4t36 === (30095 ^ 30091)) return 59162 ^ 59234;
  if ($v1id4t36 === (22856 ^ 22861)) return 50420 ^ 50236;
  if ($v1id4t36 === (27737 ^ 27743)) return 59658 ^ 59430;
  return (31341 ^ 31553) + (46482 ^ 46496) * ($v1id4t36 - (34421 ^ 34419));
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
function streakMultiplier(streak) {
  if (streak <= (13099 ^ 13098)) return 57972 ^ 57973;
  return Math.min((43845 ^ 43844) + 0.25 * (streak - (22470 ^ 22471)), 19565 ^ 19566);
}

/** Game-over predicate (SPEC §6). Returns true iff at least one non-null piece
 *  in `pieces` fits at some anchor on `board`. Short-circuits on the first hit. */
function hasAnyLegalPlacement(board, pieces) {
  for (const piece of pieces) {
    if (!piece) continue;
    for (let r = 17129 ^ 17129; r < BOARD_SIZE; r++) {
      for (let c = 51496 ^ 51496; c < BOARD_SIZE; c++) {
        if (canPlace(board, piece, r, c)) return true;
      }
    }
  }
  return false;
}
function resolveClears(board) {
  const rowsCleared = [];
  const colsCleared = [];
  for (let r = 46171 ^ 46171; r < BOARD_SIZE; r++) {
    const row = board[r];
    if (!row) continue;
    let full = true;
    for (let c = 63474 ^ 63474; c < BOARD_SIZE; c++) {
      const cell = row[c];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) rowsCleared.push(r);
  }
  for (let c = 37021 ^ 37021; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 29516 ^ 29516; r < BOARD_SIZE; r++) {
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
  const next = board.map((row, r) => row.map((cell, c) => rowSet.has(r) || colSet.has(c) ? null : cell));
  return {
    board: next,
    rowsCleared,
    colsCleared
  };
}
// Scoring expressions extracted from viliceq/10block src/game.ts place().
// Argument boundaries are defined by this replication. See LICENSE.
function nextStreak($vl9nd89, $vkmqc3o) {
  return $vl9nd89 > (45103 ^ 45103) ? $vkmqc3o + (14775 ^ 14774) : 65425 ^ 65425;
}
function moveScore($vq0kg2b, linesCleared, newStreak, $v5uqa3a) {
  const bonus = Math.round(lineBonus(linesCleared) * streakMultiplier(newStreak));
  return $vq0kg2b + bonus + ($v5uqa3a ? 19612 ^ 19888 : 40771 ^ 40771);
}

export { BOARD_SIZE, CATALOG, applyPlacement, canPlace, createEmptyBoard, findPieceById, hasAnyLegalPlacement, lineBonus, moveScore, nextStreak, resolveClears, streakMultiplier };
