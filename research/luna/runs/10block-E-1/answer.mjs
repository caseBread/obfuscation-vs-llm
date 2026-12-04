const line = (id, length, orientation = "h") => {
  const cells = Array.from({ length }, (_, index) =>
    orientation === "h" ? [0, index] : [index, 0]
  );

  return {
    id,
    family: "line",
    cells,
    bbox:
      orientation === "h"
        ? { w: length, h: 1 }
        : { w: 1, h: length },
  };
};

const square = (id, size, family) => {
  const cells = [];

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      cells.push([row, col]);
    }
  }

  return {
    id,
    family,
    cells,
    bbox: { w: size, h: size },
  };
};

export const CATALOG = [
  {
    id: "single",
    family: "single",
    cells: [[0, 0]],
    bbox: { w: 1, h: 1 },
  },
  line("domino-h", 2),
  line("domino-v", 2, "v"),
  line("tromino-h", 3),
  line("tromino-v", 3, "v"),
  line("tetra-h", 4),
  line("tetra-v", 4, "v"),
  line("penta-h", 5),
  line("penta-v", 5, "v"),
  {
    id: "square-2",
    family: "sq2",
    cells: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    bbox: { w: 2, h: 2 },
  },
  {
    id: "square-3",
    family: "sq3",
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    bbox: { w: 3, h: 3 },
  },
  square("l2-ne", 2, "l2"),
  square("l2-se", 2, "l2"),
  square("l2-sw", 2, "l2"),
  square("l2-nw", 2, "l2"),
  square("l3-ne", 3, "l3"),
  square("l3-se", 3, "l3"),
  square("l3-sw", 3, "l3"),
  square("l3-nw", 3, "l3"),
  square("tetro-t-up", 3, "tetro-t"),
  square("tetro-t-right", 3, "tetro-t"),
  square("tetro-t-down", 3, "tetro-t"),
  square("tetro-t-left", 3, "tetro-t"),
  square("tetro-l-0", 3, "tetro-l"),
  square("tetro-l-90", 3, "tetro-l"),
  square("tetro-l-180", 3, "tetro-l"),
  square("tetro-l-270", 3, "tetro-l"),
  square("tetro-j-0", 3, "tetro-j"),
  square("tetro-j-90", 3, "tetro-j"),
  square("tetro-j-180", 3, "tetro-j"),
  square("tetro-j-270", 3, "tetro-j"),
  square("tetro-s-0", 3, "tetro-s"),
  square("tetro-s-90", 3, "tetro-s"),
  square("tetro-z-0", 3, "tetro-z"),
  square("tetro-z-90", 3, "tetro-z"),
  {
    id: "rect-23-h",
    family: "rect-23",
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    bbox: { w: 3, h: 2 },
  },
  {
    id: "rect-23-v",
    family: "rect-23",
    cells: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 0],
      [2, 1],
    ],
    bbox: { w: 2, h: 3 },
  },
];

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
    if (!boardRow || boardRow[col] !== null) return false;
  }

  return true;
}

export function applyPlacement(board, piece, anchorRow, anchorCol) {
  if (!canPlace(board, piece, anchorRow, anchorCol)) {
    throw new Error(
      `applyPlacement: piece "${piece.id}" does not fit at (${anchorRow}, ${anchorCol})`
    );
  }

  const nextBoard = board.map((row) => row.slice());

  for (const [rowOffset, colOffset] of piece.cells) {
    const row = nextBoard[anchorRow + rowOffset];
    if (row) row[anchorCol + colOffset] = piece.family;
  }

  return nextBoard;
}

/** Per-move line-clear bonus. L is rowsCleared + colsCleared. */
export function lineBonus(linesCleared) {
  const bonuses = [0, 0, 10, 30, 60, 120, 200, 300, 300, 300, 300, 300, 300];
  return bonuses[Math.min(Math.max(linesCleared, 0), 12)];
}

/** Streak multiplier applied to the line bonus only. */
export function streakMultiplier(streak) {
  return Math.min(1 + streak * 0.25, 3);
}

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
  const nextBoard = board.map((row, rowIndex) =>
    row.map((cell, colIndex) =>
      rowSet.has(rowIndex) || colSet.has(colIndex) ? null : cell
    )
  );

  return { board: nextBoard, rowsCleared, colsCleared };
}

export function nextStreak(linesCleared, streak) {
  return linesCleared === 0 ? 0 : streak + 1;
}

export function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  const baseScore = cellCount * 10;
  const clearBonus = lineBonus(linesCleared) * streakMultiplier(newStreak);
  const perfectClearBonus = perfectClear ? 300 : 0;

  return Math.round(baseScore + clearBonus + perfectClearBonus);
}