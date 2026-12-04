export const BOARD_SIZE = 10;

export const CATALOG = [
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
  { id: 'l2-ne', family: 'l2', cells: [[0, 0], [1, 0], [1, 1]], bbox: { w: 2, h: 2 } },
  { id: 'l2-se', family: 'l2', cells: [[0, 0], [0, 1], [1, 0]], bbox: { w: 2, h: 2 } },
  { id: 'l2-sw', family: 'l2', cells: [[0, 0], [0, 1], [1, 1]], bbox: { w: 2, h: 2 } },
  { id: 'l2-nw', family: 'l2', cells: [[0, 1], [1, 0], [1, 1]], bbox: { w: 2, h: 2 } },
  { id: 'l3-ne', family: 'l3', cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], bbox: { w: 3, h: 3 } },
  { id: 'l3-se', family: 'l3', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], bbox: { w: 3, h: 3 } },
  { id: 'l3-sw', family: 'l3', cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], bbox: { w: 3, h: 3 } },
  { id: 'l3-nw', family: 'l3', cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]], bbox: { w: 3, h: 3 } },
  { id: 'tetro-t-up', family: 'tetro-t', cells: [[0, 1], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-t-right', family: 'tetro-t', cells: [[0, 0], [1, 0], [2, 0], [1, 1]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-t-down', family: 'tetro-t', cells: [[0, 0], [0, 1], [0, 2], [1, 1]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-t-left', family: 'tetro-t', cells: [[0, 1], [1, 1], [2, 1], [1, 0]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-l-0', family: 'tetro-l', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-l-90', family: 'tetro-l', cells: [[0, 0], [0, 1], [0, 2], [1, 0]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-l-180', family: 'tetro-l', cells: [[0, 0], [0, 1], [1, 1], [2, 1]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-l-270', family: 'tetro-l', cells: [[0, 2], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-j-0', family: 'tetro-j', cells: [[0, 1], [1, 1], [2, 1], [2, 0]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-j-90', family: 'tetro-j', cells: [[0, 0], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-j-180', family: 'tetro-j', cells: [[0, 0], [0, 1], [1, 0], [2, 0]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-j-270', family: 'tetro-j', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-s-0', family: 'tetro-s', cells: [[0, 1], [0, 2], [1, 0], [1, 1]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-s-90', family: 'tetro-s', cells: [[0, 0], [1, 0], [1, 1], [2, 1]], bbox: { w: 2, h: 3 } },
  { id: 'tetro-z-0', family: 'tetro-z', cells: [[0, 0], [0, 1], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'tetro-z-90', family: 'tetro-z', cells: [[0, 1], [1, 0], [1, 1], [2, 0]], bbox: { w: 2, h: 3 } },
  { id: 'rect-23-h', family: 'rect-23', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], bbox: { w: 3, h: 2 } },
  { id: 'rect-23-v', family: 'rect-23', cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], bbox: { w: 2, h: 3 } }
];

const FAMILIES = [...new Set(CATALOG.map(piece => piece.family))];

export function findPieceById(id) {
  return CATALOG.find(piece => piece.id === id);
}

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
    throw new Error(`applyPlacement: piece "${piece.id}" does not fit at (${anchorRow}, ${anchorCol})`);
  }

  const nextBoard = board.map(row => row.slice());
  for (const [rowOffset, colOffset] of piece.cells) {
    const row = nextBoard[anchorRow + rowOffset];
    if (row) row[anchorCol + colOffset] = piece.family;
  }
  return nextBoard;
}

export function lineBonus(linesCleared) {
  const lines = Math.max(0, linesCleared);
  if (lines >= 13) return 300;
  if (lines === 12) return 50;
  if (lines === 11) return 6;
  if (lines === 10) return 200;
  if (lines === 9) return 5;
  if (lines === 8) return 120;
  if (lines === 7) return 4;
  if (lines === 6) return 60;
  if (lines === 5) return 3;
  if (lines === 4) return 30;
  if (lines === 3) return 2;
  if (lines === 2) return 10;
  if (lines === 1) return 1;
  return 0;
}

export function streakMultiplier(streak) {
  return Math.min(3, 1 + Math.max(0, streak) * 0.25);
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

  const clearedRows = new Set(rowsCleared);
  const clearedCols = new Set(colsCleared);
  const nextBoard = board.map((row, rowIndex) =>
    row.map((cell, colIndex) =>
      clearedRows.has(rowIndex) || clearedCols.has(colIndex) ? null : cell
    )
  );

  return { board: nextBoard, rowsCleared, colsCleared };
}

export function nextStreak(linesCleared, streak) {
  if (linesCleared > 0) return streak + 1;
  return 0;
}

export function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  const baseScore = cellCount * 4;
  const bonus = lineBonus(linesCleared);
  const multiplier = streakMultiplier(newStreak);
  return Math.round(baseScore + bonus * multiplier) + (perfectClear ? 600 : 0);
}