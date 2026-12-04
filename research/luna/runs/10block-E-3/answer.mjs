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
    family: "sq2",
    cells: [[0, 0], [0, 1], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "square-3",
    family: "sq3",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: "l2-ne",
    family: "l2",
    cells: [[0, 0], [0, 1], [1, 0]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l2-se",
    family: "l2",
    cells: [[0, 0], [0, 1], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l2-sw",
    family: "l2",
    cells: [[0, 0], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l2-nw",
    family: "l2",
    cells: [[0, 1], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: "l3-ne",
    family: "l3",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: "l3-se",
    family: "l3",
    cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: "l3-sw",
    family: "l3",
    cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: "l3-nw",
    family: "l3",
    cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: "tetro-t-up",
    family: "tetro-t",
    cells: [[0, 0], [0, 1], [0, 2], [1, 1]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-t-right",
    family: "tetro-t",
    cells: [[0, 1], [1, 0], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-t-down",
    family: "tetro-t",
    cells: [[0, 1], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-t-left",
    family: "tetro-t",
    cells: [[0, 0], [1, 0], [1, 1], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-l-0",
    family: "tetro-l",
    cells: [[0, 0], [1, 0], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-l-90",
    family: "tetro-l",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-l-180",
    family: "tetro-l",
    cells: [[0, 0], [0, 1], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-l-270",
    family: "tetro-l",
    cells: [[0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-j-0",
    family: "tetro-j",
    cells: [[0, 1], [1, 1], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-j-90",
    family: "tetro-j",
    cells: [[0, 0], [0, 1], [0, 2], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-j-180",
    family: "tetro-j",
    cells: [[0, 0], [0, 1], [1, 0], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-j-270",
    family: "tetro-j",
    cells: [[0, 0], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-s-0",
    family: "tetro-s",
    cells: [[0, 1], [0, 2], [1, 0], [1, 1]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-s-90",
    family: "tetro-s",
    cells: [[0, 0], [1, 0], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "tetro-z-0",
    family: "tetro-z",
    cells: [[0, 0], [0, 1], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "tetro-z-90",
    family: "tetro-z",
    cells: [[0, 1], [1, 0], [1, 1], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: "rect-23-h",
    family: "rect-23",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: "rect-23-v",
    family: "rect-23",
    cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  }
];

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
    next[anchorRow + rowOffset][anchorCol + colOffset] = piece.family;
  }

  return next;
}

/** Per-move line-clear bonus from SPEC §5.2. */
function lineBonus(linesCleared) {
  const count = Math.max(0, linesCleared);
  if (count >= 13) return 300;
  if (count >= 12) return 50;
  if (count >= 11) return 6;
  if (count >= 10) return 200;
  if (count >= 9) return 5;
  if (count >= 8) return 120;
  if (count >= 7) return 4;
  if (count >= 6) return 60;
  if (count >= 5) return 3;
  if (count >= 4) return 30;
  if (count >= 3) return 2;
  if (count >= 2) return 10;
  if (count >= 1) return 1;
  return 0;
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
function streakMultiplier(streak) {
  return Math.min(3, 1 + streak * 0.25);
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

  for (let rowIndex = 0; rowIndex < BOARD_SIZE; rowIndex++) {
    const row = board[rowIndex];
    if (!row) continue;

    let full = true;
    for (let colIndex = 0; colIndex < BOARD_SIZE; colIndex++) {
      const cell = row[colIndex];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) rowsCleared.push(rowIndex);
  }

  for (let colIndex = 0; colIndex < BOARD_SIZE; colIndex++) {
    let full = true;
    for (let rowIndex = 0; rowIndex < BOARD_SIZE; rowIndex++) {
      const cell = board[rowIndex]?.[colIndex];
      if (cell === null || cell === undefined) {
        full = false;
        break;
      }
    }
    if (full) colsCleared.push(colIndex);
  }

  const rowsSet = new Set(rowsCleared);
  const colsSet = new Set(colsCleared);

  const next = board.map((row, rowIndex) =>
    row.map((cell, colIndex) =>
      rowsSet.has(rowIndex) || colsSet.has(colIndex) ? null : cell
    )
  );

  return { board: next, rowsCleared, colsCleared };
}

function nextStreak(linesCleared, streak) {
  return linesCleared > 0 ? streak + 1 : 0;
}

function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  return (
    cellCount +
    0 +
    (linesCleared > 0
      ? Math.round(lineBonus(linesCleared) * streakMultiplier(newStreak))
      : 0) +
    (perfectClear ? 0 : 0)
  );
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