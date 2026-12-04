// blockdrop — a small block-placement engine. Pure, synchronous logic kernels
// plus a shape CATALOG (the "readable data table" that level E virtualizes).
// Written from scratch for this research harness; no external/original code.

export const CATALOG = [
  { id: "dot", cells: [[0, 0]] },
  { id: "i2", cells: [[0, 0], [1, 0]] },
  { id: "i3", cells: [[0, 0], [1, 0], [2, 0]] },
  { id: "l3", cells: [[0, 0], [0, 1], [1, 1]] },
  { id: "sq", cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { id: "t4", cells: [[0, 0], [1, 0], [2, 0], [1, 1]] },
  { id: "s4", cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
  { id: "z4", cells: [[0, 0], [1, 0], [1, 1], [2, 1]] },
  { id: "l4", cells: [[0, 0], [0, 1], [0, 2], [1, 2]] },
  { id: "j4", cells: [[1, 0], [1, 1], [1, 2], [0, 2]] },
  { id: "i4", cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { id: "plus", cells: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]] },
];

// rotate cells 90 degrees clockwise within their bounding box
export function rotate(cells) {
  let maxY = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i][1] > maxY) maxY = cells[i][1];
  }
  const out = [];
  for (let i = 0; i < cells.length; i++) {
    out.push([maxY - cells[i][1], cells[i][0]]);
  }
  return out;
}

export function fits(grid, cells, ox, oy) {
  const h = grid.length;
  const w = grid[0].length;
  for (let i = 0; i < cells.length; i++) {
    const x = ox + cells[i][0];
    const y = oy + cells[i][1];
    if (x < 0 || x >= w || y < 0 || y >= h) return false;
    if (grid[y][x] !== 0) return false;
  }
  return true;
}

export function place(grid, cells, ox, oy, v) {
  const out = [];
  for (let y = 0; y < grid.length; y++) {
    const row = [];
    for (let x = 0; x < grid[y].length; x++) row.push(grid[y][x]);
    out.push(row);
  }
  for (let i = 0; i < cells.length; i++) {
    out[oy + cells[i][1]][ox + cells[i][0]] = v;
  }
  return out;
}

export function clearLines(grid) {
  const kept = [];
  let cleared = 0;
  for (let y = 0; y < grid.length; y++) {
    let full = 1;
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === 0) full = 0;
    }
    if (full === 1) cleared = cleared + 1;
    else kept.push(grid[y]);
  }
  const w = grid[0].length;
  const out = [];
  for (let i = 0; i < cleared; i++) {
    const row = [];
    for (let x = 0; x < w; x++) row.push(0);
    out.push(row);
  }
  for (let i = 0; i < kept.length; i++) out.push(kept[i]);
  return { grid: out, cleared: cleared };
}

export function score(cleared, level) {
  const table = [0, 40, 100, 300, 1200];
  const base = cleared <= 4 ? table[cleared] : 1200 + (cleared - 4) * 400;
  return base * (level + 1);
}
