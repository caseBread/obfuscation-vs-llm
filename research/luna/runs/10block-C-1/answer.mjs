const horizontalLinePiece = (id, length) => ({
  id,
  family: "line",
  cells: Array.from({ length }, (_, col) => [0, col]),
  bbox: { w: length, h: 1 },
});

const verticalLinePiece = (id, length) => ({
  id,
  family: "line",
  cells: Array.from({ length }, (_, row) => [row, 0]),
  bbox: { w: 1, h: length },
});

const squarePiece = (id, size, family) => ({
  id,
  family,
  cells: Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => [row, col])
  ).flat(),
  bbox: { w: size, h: size },
});

export const CATALOG = [
  {
    id: "single",
    family: "single",
    cells: [[0, 0]],
    bbox: { w: 1, h: 1 },
  },
  horizontalLinePiece("domino-h", 2),
  verticalLinePiece("domino-v", 2),
  horizontalLinePiece("tromino-h", 3),
  verticalLinePiece("tromino-v", 3),
  horizontalLinePiece("tetra-h", 4),
  verticalLinePiece("tetra-v", 4),
  horizontalLinePiece("penta-h", 5),
  verticalLinePiece("penta-v", 5),
  squarePiece("square-2", 2, "sq2"),
  squarePiece("square-3", 3, "sq3"),

  // L2 variants; each suffix names the corner the L opens toward.
  {
    id: "l2-ne",
    family: "l2",
    cells: [[0, 0], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 },
  },
  {
    id: "l2-se",
    family: "l2",
    cells: [[0, 0], [0, 1], [1, 0]],
    bbox: { w: 2, h: 2 },
  },
  {
    id: "l2-sw",
    family: "l2",
    cells: [[0, 0], [0, 1], [1, 1]],
    bbox: { w: 2, h: 2 },
  },
  {
    id: "l2-nw",
    family: "l2",
    cells: [[0, 1], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 },
  },

  // L3 variants; each suffix names the corner the L opens toward.
  {
    id: "l3-ne",
    family: "l3",
    cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 },
  },
  {
    id: "l3-se",
    family: "l3",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
    bbox: { w: 3, h: 3 },
  },
  {
    id: "l3-sw",
    family: "l3",
    cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    bbox: { w: 3, h: 3 },
  },
  {
    id: "l3-nw",
    family: "l3",
    cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 },
  },

  // T tetromino variants; the suffix names the stem direction.
  {
    id: "tetro-t-up",
    family: "tetro-t",
    cells: [[0, 1], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "tetro-t-right",
    family: "tetro-t",
    cells: [[0, 0], [1, 0], [2, 0], [1, 1]],
    bbox: { w: 2, h: 3 },
  },
  {
    id: "tetro-t-down",
    family: "tetro-t",
    cells: [[0, 0], [0, 1], [0, 2], [1, 1]],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "tetro-t-left",
    family: "tetro-t",
    cells: [[0, 1], [1, 1], [2, 1], [1, 0]],
    bbox: { w: 2, h: 3 },
  },

  // L tetromino rotations.
  {
    id: "tetro-l-0",
    family: "tetro-l",
    cells: [[0, 0], [1, 0], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 },
  },
  {
    id: "tetro-l-90",
    family: "tetro-l",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0]],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "tetro-l-180",
    family: "tetro-l",
    cells: [[0, 0], [0, 1], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 },
  },
  {
    id: "tetro-l-270",
    family: "tetro-l",
    cells: [[0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 },
  },

  // J tetromino variants, reflected from L.
  {
    id: "tetro-j-0",
    family: "tetro-j",
    cells: [[0, 1], [1, 1], [2, 1], [2, 0]],
    bbox: { w: 2, h: 3 },
  },
  {
    id: "tetro-j-90",
    family: "tetro-j",
    cells: [[0, 0], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "tetro-j-180",
    family: "tetro-j",
    cells: [[0, 0], [0, 1], [1, 0], [2, 0]],
    bbox: { w: 2, h: 3 },
  },
  {
    id: "tetro-j-270",
    family: "tetro-j",
    cells: [[0, 0], [0, 1], [0, 2], [1, 2]],
    bbox: { w: 3, h: 2 },
  },

  // S tetromino rotations.
  {
    id: "tetro-s-0",
    family: "tetro-s",
    cells: [[0, 1], [0, 2], [1, 0], [1, 1]],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "tetro-s-90",
    family: "tetro-s",
    cells: [[0, 0], [1, 0], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 },
  },

  // Z tetromino rotations, reflected from S.
  {
    id: "tetro-z-0",
    family: "tetro-z",
    cells: [[0, 0], [0, 1], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "tetro-z-90",
    family: "tetro-z",
    cells: [[0, 1], [1, 0], [1, 1], [2, 0]],
    bbox: { w: 2, h: 3 },
  },

  // 2 × 3 rectangle variants.
  {
    id: "rect-23-h",
    family: "rect-23",
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "rect-23-v",
    family: "rect-23",
    cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 },
  },
];

/** Every family present in the catalogue, in first appearance order. */
export const PIECE_FAMILIES = [...new Set(CATALOG.map((piece) => piece.family))];

export function findPieceById(id) {
  return CATALOG.find((piece) => piece.id === id);
}

export const BOARD_SIZE = 10;

export function createEmptyBoard() {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null)
  );
}

export function canPlace(board, piece, anchorRow, anchorCol) {
  for (const [rowOffset, colOffset] of piece.cells) {
    const row = anchorRow + rowOffset;
    const col = anchorCol + colOffset;

    if (row < 0 || row >= BOARD_SIZE) return false;
    if (col < 0 || col >= BOARD_SIZE) return false;

    const boardRow = board[row];
    if (!boardRow) return false;
    if (boardRow[col] !== null) return false;
  }

  return true;
}

export function applyPlacement(board, piece, anchorRow, anchorCol) {
  if (!canPlace(board, piece, anchorRow, anchorCol)) {
    throw new Error(
      `applyPlacement: piece "${piece.id}" does not fit at (${anchorRow}, ${anchorCol})`
    );
  }

  const next = board.map((row) => row.slice());
  for (const [rowOffset, colOffset] of piece.cells) {
    const row = next[anchorRow + rowOffset];
    if (row) row[anchorCol + colOffset] = piece.family;
  }
  return next;
}

export function lineBonus(linesCleared) {
  if (linesCleared <= 0) return 0;
  if (linesCleared === 1) return 50;
  if (linesCleared === 2) return 100;
  if (linesCleared === 3) return 200;
  if (linesCleared === 4) return 400;
  if (linesCleared === 5) return 800;
  return 200 + 50 * (linesCleared - 2);
}

export function streakMultiplier(streak) {
  if (streak <= 1) return 1;
  return Math.min(1 + 0.25 * (streak - 2), 3);
}

/** Returns true when any non-null piece has a legal placement. */
export function hasAnyLegalPlacement(board, pieces) {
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

export function resolveClears(board) {
  const rowsCleared = [];
  const colsCleared = [];

  for (let row = 0; row < BOARD_SIZE; row++) {
    const boardRow = board[row];
    if (!boardRow) continue;

    let full = true;
    for (let col = 0; col < BOARD_SIZE; col++) {
      const cell = boardRow[col];
      if (cell === null || cell === undefined) {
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

export function nextStreak(linesCleared, currentStreak) {
  return linesCleared > 0 ? currentStreak + 1 : 0;
}

export function moveScore(currentScore, linesCleared, newStreak, comboBonus) {
  const lineClearPoints = Math.round(
    lineBonus(linesCleared) * streakMultiplier(newStreak)
  );
  return currentScore + lineClearPoints + (comboBonus ? 220 : 0);
}