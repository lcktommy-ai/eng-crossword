import type {
  CellCoord,
  GridCell,
  LevelDefinition,
  TrayTile,
  WordEntry,
} from './types';

function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function buildGrid(level: LevelDefinition): GridCell[][] {
  const blankKeys = new Set(level.blanks.map((b) => cellKey(b.row, b.col)));
  const cellMeta = new Map<string, { letter: string; wordIds: string[] }>();

  for (const entry of level.words) {
    for (let i = 0; i < entry.word.length; i++) {
      const row = entry.direction === 'across' ? entry.row : entry.row + i;
      const col = entry.direction === 'across' ? entry.col + i : entry.col;
      const key = cellKey(row, col);
      const existing = cellMeta.get(key);
      if (existing) {
        existing.wordIds.push(entry.id);
      } else {
        cellMeta.set(key, { letter: entry.word[i], wordIds: [entry.id] });
      }
    }
  }

  const grid: GridCell[][] = [];
  for (let row = 0; row < level.rows; row++) {
    const rowCells: GridCell[] = [];
    for (let col = 0; col < level.cols; col++) {
      const key = cellKey(row, col);
      const meta = cellMeta.get(key);
      if (!meta) {
        rowCells.push({ kind: 'void' });
      } else if (blankKeys.has(key)) {
        rowCells.push({
          kind: 'blank',
          row,
          col,
          solution: meta.letter,
          value: null,
          locked: false,
          wordIds: [...meta.wordIds],
        });
      } else {
        rowCells.push({
          kind: 'prefilled',
          row,
          col,
          solution: meta.letter,
          value: meta.letter,
          wordIds: [...meta.wordIds],
        });
      }
    }
    grid.push(rowCells);
  }

  return grid;
}

export function buildLetterTray(
  level: LevelDefinition,
  rng: () => number = Math.random,
): TrayTile[] {
  const grid = buildGrid(level);
  const letters: string[] = [];

  for (const blank of level.blanks) {
    const cell = grid[blank.row]?.[blank.col];
    if (cell && cell.kind === 'blank') {
      letters.push(cell.solution);
    }
  }

  for (const distractor of level.distractors ?? []) {
    letters.push(distractor.toUpperCase());
  }

  const tiles: TrayTile[] = letters.map((letter, index) => ({
    id: `l${level.id}-t${index}-${letter}`,
    letter,
    used: false,
  }));

  // Fisher-Yates shuffle using provided rng
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  return tiles;
}

export function findNextUnsolvedBlank(
  grid: GridCell[][],
  after: CellCoord | null = null,
): CellCoord | null {
  const blanks: CellCoord[] = [];
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      const cell = grid[row][col];
      if (cell.kind === 'blank' && !cell.locked) {
        blanks.push({ row, col });
      }
    }
  }

  if (blanks.length === 0) return null;
  if (!after) return blanks[0];

  const afterKey = after.row * 1000 + after.col;
  for (const b of blanks) {
    if (b.row * 1000 + b.col > afterKey) {
      return b;
    }
  }
  return blanks[0];
}

export function isWordCompleted(entry: WordEntry, grid: GridCell[][]): boolean {
  for (let i = 0; i < entry.word.length; i++) {
    const row = entry.direction === 'across' ? entry.row : entry.row + i;
    const col = entry.direction === 'across' ? entry.col + i : entry.col;
    const cell = grid[row]?.[col];
    if (!cell || cell.kind === 'void') return false;
    if (cell.kind === 'blank' && !cell.locked) return false;
  }
  return true;
}

export function getCompletedWordIds(
  level: LevelDefinition,
  grid: GridCell[][],
): string[] {
  return level.words
    .filter((entry) => isWordCompleted(entry, grid))
    .map((entry) => entry.id);
}

export function isPuzzleSolved(grid: GridCell[][]): boolean {
  for (const row of grid) {
    for (const cell of row) {
      if (cell.kind === 'blank' && !cell.locked) {
        return false;
      }
    }
  }
  return true;
}

export function applyLetterPlacement(
  level: LevelDefinition,
  grid: GridCell[][],
  tray: TrayTile[],
  coord: CellCoord,
  tileId: string,
): {
  correct: boolean;
  grid: GridCell[][];
  tray: TrayTile[];
  newlyCompletedWords: WordEntry[];
} {
  const cell = grid[coord.row]?.[coord.col];
  const tile = tray.find((t) => t.id === tileId);

  if (
    !cell ||
    cell.kind !== 'blank' ||
    cell.locked ||
    !tile ||
    tile.used ||
    tile.letter !== cell.solution
  ) {
    return { correct: false, grid, tray, newlyCompletedWords: [] };
  }

  const prevCompleted = new Set(getCompletedWordIds(level, grid));

  const nextGrid: GridCell[][] = grid.map((row, r) =>
    r === coord.row
      ? row.map((c, colIdx) =>
          colIdx === coord.col && c.kind === 'blank'
            ? { ...c, value: tile.letter, locked: true }
            : c,
        )
      : row,
  );

  const nextTray: TrayTile[] = tray.map((t) =>
    t.id === tileId ? { ...t, used: true } : t,
  );

  const newlyCompletedWords = level.words.filter(
    (entry) => !prevCompleted.has(entry.id) && isWordCompleted(entry, nextGrid),
  );

  return {
    correct: true,
    grid: nextGrid,
    tray: nextTray,
    newlyCompletedWords,
  };
}
