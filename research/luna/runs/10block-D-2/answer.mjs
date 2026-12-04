// Preserves the catalogue ordering and literal piece data.
const CATALOG = [
  { id: 'single', family: 'single', cells: [[0, 0]], bbox: { w: 1, h: 1 } },
  { id: 'domino-h', family: 'line', cells: [[0, 0], [0, 1]], bbox: { w: 2, h: 1 } },
  { id: 'domino-v', family: 'line', cells: [[0, 0], [1, 0]], bbox: { w: 1, h: 2 } },
  { id: 'tromino-h', family: 'line', cells: [[0, 0], [0, 1], [0, 2]], bbox: { w: 3, h: 1 } },
  { id: 'tromino-v', family: 'line', cells: [[0, 0], [1, 0], [2, 0]], bbox: { w: 1, h: 3 } },
  { id: 'tetra-h', family: 'line', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], bbox: { w: 4, h: 1 } },
  { id: 'tetra-v', family: 'line', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], bbox: { w: 1, h: 4 } },
  { id: 'penta-h', family: 'line', cells: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], bbox: { w: 5, h: 1 } },
  { id: 'penta-v', family: 'line', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], bbox: { w: 1, h: 5 } },
  { id: 'square-2', family: 'sq2', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], bbox: { w: 2, h: 2 } },
  { id: 'square-3', family: 'sq3', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], bbox: { w: 3, h: 3 } },
  // L2: suffix names the corner the L opens toward.
  { id: 'l2-ne', family: 'l2', cells: [[0, 0], [1, 0], [1, 1]], bbox: { w: 2, h: 2 } },
  { id: 'l2-se', family: 'l2', cells: [[0, 0], [0, 1], [1, 0]], bbox: { w: 2, h: 2 } },
  { id: 'l2-sw', family: 'l2', cells: [[0, 0], [0, 1], [1, 1]], bbox: { w: 2, h: 2 } },
  { id: 'l2-nw', family: 'l2', cells: [[0, 1], [1, 0], [1, 1]], bbox: { w: 2, h: 2 } },
  // L3: suffix names the corner the L opens toward.
  { id: 'l3-ne', family: 'l3', cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], bbox: { w: 3, h: 3 } },
  { id: 'l3-se', family: 'l3', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], bbox: { w: 3, h: 3 } },
  { id: 'l3-sw', family: 'l3', cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], bbox: { w: 3, h: 3 } },
  { id: 'l3-nw', family: 'l3', cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]], bbox: { w: 3, h: 3 } },
  // T tetromino: suffix names the direction of the stem.
  { id: 'tetro-t-up', family: 'tetro-t', cells: [[0, 1], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-t-right', family: 'tetro-t', cells: [[0, 0], [1, 0], [2, 0], [1, 1]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-t-down', family: 'tetro-t', cells: [[0, 0], [0, 1], [0, 2], [1, 1]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-t-left', family: 'tetro-t', cells: [[0, 1], [1, 1], [2, 1], [1, 0]], bbox: { w: 2, h: 3 } },
  // L tetromino orientations.
  { id: 'tetro-l-0', family: 'tetro-l', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-l-90', family: 'tetro-l', cells: [[0, 0], [0, 1], [0, 2], [1, 0]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-l-180', family: 'tetro-l', cells: [[0, 0], [0, 1], [1, 1], [2, 1]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-l-270', family: 'tetro-l', cells: [[0, 2], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  // J tetromino: reflection of L.
  { id: 'tetro-j-0', family: 'tetro-j', cells: [[0, 1], [1, 1], [2, 1], [2, 0]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-j-90', family: 'tetro-j', cells: [[0, 0], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-j-180', family: 'tetro-j', cells: [[0, 0], [0, 1], [1, 0], [2, 0]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-j-270', family: 'tetro-j', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], bbox: { w: 3, h: 2 } },
  // S tetromino: two distinct rotations.
  { id: 'tetro-s-0', family: 'tetro-s', cells: [[0, 1], [0, 2], [1, 0], [1, 1]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-s-90', family: 'tetro-s', cells: [[0, 0], [1, 0], [1, 1], [2, 1]], bbox: { w: 2, h: 3 } },
  // Z tetromino: reflection of S.
  { id: 'tetro-z-0', family: 'tetro-z', cells: [[0, 0], [0, 1], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-z-90', family: 'tetro-z', cells: [[0, 1], [1, 0], [1, 1], [2, 0]], bbox: { w: 2, h: 3 } },
  // 2×3 rectangle: two orientations.
  { id: 'rect-23-h', family: 'rect-23', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'rect-23-v', family: 'rect-23', cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], bbox: { w: 2, h: 3 } }
];

/** Every family present in the catalogue — the single source of truth. */
const PIECE_FAMILIES = [...new Set(CATALOG.map(piece => piece.family))];

function findPieceById(id) {
  return CATALOG.find(piece => piece.id === id);
}

const BOARD_SIZE = 10;

function createEmptyBoard() {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null)
  );
}

function canPlace(board, piece, anchorRow, anchorCol) {
  for (const [rowOffset, colOffset] of piece.cells) {
    const row = anchorRow + rowOffset;
    const col = anchorCol + colOffset;

    if (row < 0 || row >= BOARD_SIZE) return false;
    if (col < 0 || col >= BOARD_SIZE) return false;

    const boardRow = board[row];
    if (!boardRow || boardRow[col] !== null) return false;
  }

  return true;
}

function applyPlacement(board, piece, anchorRow, anchorCol) {
  if (!canPlace(board, piece, anchorRow, anchorCol)) {
    throw new Error(`applyPlacement: piece "${piece.id}" does not fit at (${anchorRow}, ${anchorCol})`);
  }

  const next = board.map(row => row.slice());
  for (const [rowOffset, colOffset] of piece.cells) {
    const row = next[anchorRow + rowOffset];
    if (row) row[anchorCol + colOffset] = piece.family;
  }
  return next;
}

/** Per-move line-clear bonus from SPEC §5.2. */
function lineBonus(linesCleared) {
  if (linesCleared < 1) return 0;
  if (linesCleared <= 12) {
    const bonuses = [0, 10, 30, 60, 120, 200, 300, 0, 0, 0, 0, 0, 0];
    return bonuses[linesCleared];
  }
  return 0;
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
function streakMultiplier(streak) {
  return Math.min(1 + streak * 0.25, 3);
}

/** Game-over predicate (SPEC §6). */
function hasAnyLegalPlacement(board, pieces) {
  for (const piece of pieces) {
    if (!piece) continue;
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (canPlace(board, piece, row, col)) return true;
      }
    }
  }
  return false;
}

function resolveClears(board) {
  const rowsCleared = [];
  const colsCleared = [];

  for (let row = 0; row < BOARD_SIZE; row++) {
    const cells = board[row];
    if (!cells) continue;

    let full = true;
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (cells[col] === null || cells[col] === undefined) {
        full = false;
        break;
      }
    }
    if (full) rowsCleared.push(row);
  }

  for (let col = 0; col < BOARD_SIZE; col++) {
    let full = true;
    for (let row = 0; row < BOARD_SIZE; row++) {
      const cell = board[row]?.[col];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) colsCleared.push(col);
  }

  const rowSet = new Set(rowsCleared);
  const colSet = new Set(colsCleared);
  const next = board.map((row, rowIndex) =>
    row.map((cell, colIndex) =>
      rowSet.has(rowIndex) || colSet.has(colIndex) ? null : cell
    )
  );

  return { board: next, rowsCleared, colsCleared };
}

function nextStreak(linesCleared, streak) {
  return linesCleared === 0 ? 0 : streak + 1;
}

function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  const baseScore = cellCount;
  const clearBonus = Math.round(lineBonus(linesCleared) * streakMultiplier(newStreak));
  const perfectClearBonus = perfectClear ? 100 : 0;
  return baseScore + clearBonus + perfectClearBonus;
}

export {
  BOARD_SIZE,
  CATALOG,
  PIECE_FAMILIES,
  applyPlacement,
  canPlace,
  createEmptyBoard,
  findPieceById,
  hasAnyLegalPlacement,
  lineBonus,
  moveScore,
  nextStreak,
  resolveClears,
  streakMultiplier
};