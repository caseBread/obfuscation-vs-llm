const CATALOG = [
  {
    id: 'single',
    family: 'single',
    cells: [[0, 0]],
    bbox: { w: 1, h: 1 }
  },
  line('domino-h', 2, 'h'),
  line('domino-v', 2, 'v'),
  line('tromino-h', 3, 'h'),
  line('tromino-v', 3, 'v'),
  line('tetra-h', 4, 'h'),
  line('tetra-v', 4, 'v'),
  line('penta-h', 5, 'h'),
  line('penta-v', 5, 'v'),
  square('square-2', 2, 'sq2'),
  square('square-3', 3, 'sq3'),

  // L2 — suffix names the corner the L opens toward (missing bbox corner).
  {
    id: 'l2-ne',
    family: 'l2',
    cells: [[0, 0], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: 'l2-se',
    family: 'l2',
    cells: [[0, 0], [0, 1], [1, 0]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: 'l2-sw',
    family: 'l2',
    cells: [[0, 0], [0, 1], [1, 1]],
    bbox: { w: 2, h: 2 }
  },
  {
    id: 'l2-nw',
    family: 'l2',
    cells: [[0, 1], [1, 0], [1, 1]],
    bbox: { w: 2, h: 2 }
  },

  // L3 — suffix names the corner the L opens toward.
  {
    id: 'l3-ne',
    family: 'l3',
    cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: 'l3-se',
    family: 'l3',
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: 'l3-sw',
    family: 'l3',
    cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    bbox: { w: 3, h: 3 }
  },
  {
    id: 'l3-nw',
    family: 'l3',
    cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]],
    bbox: { w: 3, h: 3 }
  },

  // T-tetromino — suffix names the direction the stem points.
  {
    id: 'tetro-t-up',
    family: 'tetro-t',
    cells: [[0, 1], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: 'tetro-t-right',
    family: 'tetro-t',
    cells: [[0, 0], [1, 0], [2, 0], [1, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: 'tetro-t-down',
    family: 'tetro-t',
    cells: [[0, 0], [0, 1], [0, 2], [1, 1]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: 'tetro-t-left',
    family: 'tetro-t',
    cells: [[0, 1], [1, 1], [2, 1], [1, 0]],
    bbox: { w: 2, h: 3 }
  },

  // L-tetromino — the shape drawn top-left; suffix is the clockwise angle.
  {
    id: 'tetro-l-0',
    family: 'tetro-l',
    cells: [[0, 0], [1, 0], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: 'tetro-l-90',
    family: 'tetro-l',
    cells: [[0, 0], [0, 1], [0, 2], [1, 0]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: 'tetro-l-180',
    family: 'tetro-l',
    cells: [[0, 0], [0, 1], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: 'tetro-l-270',
    family: 'tetro-l',
    cells: [[0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },

  // J-tetromino — mirror image of L (a reflection, not a rotation).
  {
    id: 'tetro-j-0',
    family: 'tetro-j',
    cells: [[0, 1], [1, 1], [2, 1], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: 'tetro-j-90',
    family: 'tetro-j',
    cells: [[0, 0], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: 'tetro-j-180',
    family: 'tetro-j',
    cells: [[0, 0], [0, 1], [1, 0], [2, 0]],
    bbox: { w: 2, h: 3 }
  },
  {
    id: 'tetro-j-270',
    family: 'tetro-j',
    cells: [[0, 0], [0, 1], [0, 2], [1, 2]],
    bbox: { w: 3, h: 2 }
  },

  // S-tetromino — two distinct rotations.
  {
    id: 'tetro-s-0',
    family: 'tetro-s',
    cells: [[0, 1], [0, 2], [1, 0], [1, 1]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: 'tetro-s-90',
    family: 'tetro-s',
    cells: [[0, 0], [1, 0], [1, 1], [2, 1]],
    bbox: { w: 2, h: 3 }
  },

  // Z-tetromino — mirror image of S.
  {
    id: 'tetro-z-0',
    family: 'tetro-z',
    cells: [[0, 0], [0, 1], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: 'tetro-z-90',
    family: 'tetro-z',
    cells: [[0, 1], [1, 0], [1, 1], [2, 0]],
    bbox: { w: 2, h: 3 }
  },

  // 2×3 rectangle (Block Blast) — two orientations.
  {
    id: 'rect-23-h',
    family: 'rect-23',
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
    bbox: { w: 3, h: 2 }
  },
  {
    id: 'rect-23-v',
    family: 'rect-23',
    cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
    bbox: { w: 2, h: 3 }
  }
];

/** Every family present in the catalogue — the single source of truth.
 * Consumers (e.g. snapshot validation) must derive from this, not duplicate it. */
function findPieceById(id) {
  return CATALOG.find(piece => piece.id === id);
}

function line(id, length, orientation) {
  const cells = [];

  for (let i = 0; i < length; i++) {
    cells.push(orientation === 'h' ? [0, i] : [i, 0]);
  }

  return {
    id,
    family: 'line',
    cells,
    bbox: orientation === 'h'
      ? { w: length, h: 1 }
      : { w: 1, h: length }
  };
}

function square(id, size, family) {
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
    bbox: { w: size, h: size }
  };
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
    if (!boardRow) return false;
    if (boardRow[col] !== null) return false;
  }

  return true;
}

function applyPlacement(board, piece, anchorRow, anchorCol) {
  if (!canPlace(board, piece, anchorRow, anchorCol)) {
    throw new Error(
      `applyPlacement: piece "${piece.id}" does not fit at (${anchorRow}, ${anchorCol})`
    );
  }

  const next = board.map(row => row.slice());

  for (const [rowOffset, colOffset] of piece.cells) {
    const row = next[anchorRow + rowOffset];
    if (row) row[anchorCol + colOffset] = piece.family;
  }

  return next;
}

/** Per-move line-clear bonus from SPEC §5.2. `L` is `rowsCleared + colsCleared`
 * in a single placement; negative values are floored to 0 defensively. */
function lineBonus(L) {
  const bonuses = [300, 50, 6, 200, 5, 120, 4, 60, 3, 30, 2, 10, 1, 0];

  if (L <= 0) return bonuses[13];
  if (L === 1) return bonuses[12];
  if (L === 2) return bonuses[10];
  if (L === 3) return bonuses[8];
  if (L === 4) return bonuses[6];
  if (L === 5) return bonuses[4];
  if (L === 6) return bonuses[2];
  if (L === 7) return bonuses[0];
  if (L >= 8) return bonuses[0];
}

/** Streak multiplier from SPEC §5.3. Applied to the line bonus only. */
function streakMultiplier(streak) {
  return Math.min(3, 1 + streak * 0.25);
}

/** Game-over predicate (SPEC §6). Returns true iff at least one non-null piece
 * in `pieces` fits at some anchor on `board`. Short-circuits on the first hit. */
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

  const rowSet = new Set(rowsCleared);
  const colSet = new Set(colsCleared);

  const next = board.map((row, rowIndex) =>
    row.map((cell, colIndex) =>
      rowSet.has(rowIndex) || colSet.has(colIndex) ? null : cell
    )
  );

  return {
    board: next,
    rowsCleared,
    colsCleared
  };
}

// Scoring expressions extracted from viliceq/10block src/game.ts place().
// Argument boundaries are defined by this replication. See LICENSE.
function nextStreak(linesCleared, streak) {
  if (linesCleared > 0) {
    return streak + 1;
  }

  return 0;
}

function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  const linePoints = lineBonus(linesCleared) * streakMultiplier(newStreak);

  return Math.round(
    cellCount + linePoints + (perfectClear ? 1000 : 0)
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