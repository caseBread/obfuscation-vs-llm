function line(id, length, orientation) {
  const cells = [];
  if (orientation === 'h') {
    for (let c = 0; c < length; c++) cells.push([0, c]);
  } else {
    for (let r = 0; r < length; r++) cells.push([r, 0]);
  }
  const bbox = orientation === 'h' ? {
    w: length,
    h: 1
  } : {
    w: 1,
    h: length
  };
  return {
    id,
    family: 'line',
    cells,
    bbox
  };
}
function square(id, side, family) {
  const cells = [];
  for (let r = 0; r < side; r++) {
    for (let c = 0; c < side; c++) cells.push([r, c]);
  }
  return {
    id,
    family,
    cells,
    bbox: {
      w: side,
      h: side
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
    if (row < 0 || row >= BOARD_SIZE) return false;
    if (col < 0 || col >= BOARD_SIZE) return false;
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
/* @obfuscate:vm */
/** Per-move line-clear bonus from SPEC §5.2. `L` is `rowsCleared + colsCleared`
 *  in a single placement; negative values are floored to 0 defensively. */
function lineBonus(L) {
  if (L <= 0) return 0;
  if (L === 1) return 10;
  if (L === 2) return 30;
  if (L === 3) return 60;
  if (L === 4) return 120;
  if (L === 5) return 200;
  if (L === 6) return 300;
  return 300 + 50 * (L - 6);
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
/* @obfuscate:vm */
function streakMultiplier(streak) {
  if (streak <= 1) return 1.0;
  return Math.min(1 + 0.25 * (streak - 1), 3.0);
}

/** Game-over predicate (SPEC §6). Returns true iff at least one non-null piece
 *  in `pieces` fits at some anchor on `board`. Short-circuits on the first hit. */
function hasAnyLegalPlacement(board, pieces) {
  for (const piece of pieces) {
    if (!piece) continue;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (canPlace(board, piece, r, c)) return true;
      }
    }
  }
  return false;
}
function resolveClears(board) {
  const rowsCleared = [];
  const colsCleared = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const row = board[r];
    if (!row) continue;
    let full = true;
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = row[c];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) rowsCleared.push(r);
  }
  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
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
/* @obfuscate:vm */
function nextStreak(linesCleared, streak) {
  return linesCleared > 0 ? streak + 1 : 0
}
/* @obfuscate:vm */
function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  const bonus = Math.round(lineBonus(linesCleared) * streakMultiplier(newStreak));
  return cellCount + bonus + (perfectClear ? 300 : 0)
}

export { BOARD_SIZE, CATALOG, applyPlacement, canPlace, createEmptyBoard, findPieceById, hasAnyLegalPlacement, lineBonus, moveScore, nextStreak, resolveClears, streakMultiplier };
