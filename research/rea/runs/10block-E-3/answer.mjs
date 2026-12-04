const CATALOG = [
  {
    id: "single",
    family: "single",
    cells: [[0, 0]],
    bbox: { w: 1, h: 1 }
  },
  {
    id: "domino-h",
    family: "domino-h",
    cells: [[0, 0], [0, 1]],
    bbox: { w: 2, h: 1 }
  },
  {
    id: "domino-v",
    family: "domino-v",
    cells: [[0, 0], [1, 0]],
    bbox: { w: 1, h: 2 }
  },
  {
    id: "tromino-h",
    family: "tromino-h",
    cells: [[0, 0], [0, 1], [0, 2]],
    bbox: { w: 3, h: 1 }
  },
  {
    id: "tromino-v",
    family: "tromino-v",
    cells: [[0, 0], [1, 0], [2, 0]],
    bbox: { w: 1, h: 3 }
  },
  {
    id: "tetra-h",
    family: "tetra-h",
    cells: [[0, 0], [0, 1], [0, 2], [0, 3]],
    bbox: { w: 4, h: 1 }
  },
  {
    id: "tetra-v",
    family: "tetra-v",
    cells: [[0, 0], [1, 0], [2, 0], [3, 0]],
    bbox: { w: 1, h: 4 }
  },
  {
    id: "penta-h",
    family: "penta-h",
    cells: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
    bbox: { w: 5, h: 1 }
  },
  {
    id: "penta-v",
    family: "penta-v",
    cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    bbox: { w: 1, h: 5 }
  },
  {
    id: "square-2",
    family: "square-2",
    cells: [[0, 0], [0, 1], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "square-3",
    family: "square-3",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: "l2-ne",
    family: "l2-ne",
    cells: [[0, 0], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l2-se",
    family: "l2-se",
    cells: [[0, 0], [0, 1], [1, 0]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l2-sw",
    family: "l2-sw",
    cells: [[0, 1], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l2-nw",
    family: "l2-nw",
    cells: [[0, 0], [0, 1], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l3-ne",
    family: "l3-ne",
    cells: [[0, 0], [1, 0], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "l3-se",
    family: "l3-se",
    cells: [[0, 0], [0, 1], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "l3-sw",
    family: "l3-sw",
    cells: [[0, 0], [1, 0], [2, 0], [0, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "l3-nw",
    family: "l3-nw",
    cells: [[0, 0], [0, 1], [1, 0], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-t-up",
    family: "tetro-t-up",
    cells: [[0, 0], [0, 1], [0, 2], [1, 1]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-t-right",
    family: "tetro-t-right",
    cells: [[0, 1], [1, 0], [1, 1], [2, 1]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-t-down",
    family: "tetro-t-down",
    cells: [[0, 1], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-t-left",
    family: "tetro-t-left",
    cells: [[0, 0], [1, 0], [1, 1], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-l-0",
    family: "tetro-l-0",
    cells: [[0, 0], [1, 0], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-l-90",
    family: "tetro-l-90",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-l-180",
    family: "tetro-l-180",
    cells: [[0, 0], [0, 1], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-l-270",
    family: "tetro-l-270",
    cells: [[0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-j-0",
    family: "tetro-j-0",
    cells: [[0, 1], [1, 1], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-j-90",
    family: "tetro-j-90",
    cells: [[0, 0], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-j-180",
    family: "tetro-j-180",
    cells: [[0, 0], [0, 1], [1, 0], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-j-270",
    family: "tetro-j-270",
    cells: [[0, 0], [0, 1], [0, 2], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-s-0",
    family: "tetro-s-0",
    cells: [[0, 1], [0, 2], [1, 0], [1, 1]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-s-90",
    family: "tetro-s-90",
    cells: [[0, 0], [1, 0], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-z-0",
    family: "tetro-z-0",
    cells: [[0, 0], [0, 1], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-z-90",
    family: "tetro-z-90",
    cells: [[0, 1], [1, 0], [1, 1], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "rect-23-h",
    family: "rect-23-h",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "rect-23-v",
    family: "rect-23-v",
    cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  }
];

/** Every family present in the catalogue — the single source of truth.
 *  Consumers (e.g. snapshot validation) must derive from this, not duplicate it. */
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

/** Per-move line-clear bonus from SPEC §5.2. `L` is `rowsCleared + colsCleared`
 *  in a single placement; negative values are floored to 0 defensively. */
function lineBonus(L) {
  if (L >= 13) return 300;
  if (L === 12) return 50;
  if (L === 11) return 6;
  if (L === 10) return 200;
  if (L === 9) return 5;
  if (L === 8) return 120;
  if (L === 7) return 4;
  if (L === 6) return 60;
  if (L === 5) return 3;
  if (L === 4) return 30;
  if (L === 3) return 2;
  if (L === 2) return 10;
  if (L === 1) return 1;
  return 0;
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
function streakMultiplier(streak) {
  return Math.max(1, Math.min(3, 1 + Math.max(0, streak - 1) * 0.25));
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
  const next = board.map((row, r) =>
    row.map((cell, c) => rowSet.has(r) || colSet.has(c) ? null : cell)
  );

  return { board: next, rowsCleared, colsCleared };
}

function nextStreak(linesCleared, streak) {
  return linesCleared > 0 ? streak + 1 : 0;
}

function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  let score = cellCount;
  if (linesCleared > 0) {
    score += lineBonus(linesCleared) * streakMultiplier(newStreak);
  }
  if (perfectClear) {
    score += 300;
  }
  return Math.round(score);
}

export {
  BOARD_SIZE,
  CATALOG,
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