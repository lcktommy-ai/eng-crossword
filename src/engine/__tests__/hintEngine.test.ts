import { describe, expect, it } from 'vitest';
import { resolveHint } from '../hintEngine';
import { applyLetterPlacement, buildGrid, buildLetterTray } from '../puzzleEngine';
import type { LevelDefinition } from '../types';

const LEVEL: LevelDefinition = {
  id: 1,
  title: 'Hint Test',
  difficulty: 'easy',
  rows: 3,
  cols: 5,
  words: [
    {
      id: 'w-apple',
      word: 'APPLE',
      direction: 'across',
      row: 1,
      col: 0,
      meaningZh: '蘋果',
      phonetic: '/ˈæp.əl/',
      exampleEn: 'Fresh apple.',
    },
  ],
  blanks: [
    { row: 1, col: 1 }, // P
    { row: 1, col: 2 }, // P (duplicate)
    { row: 1, col: 4 }, // E
  ],
};

describe('hintEngine', () => {
  it('uses selectedCell when it is an unsolved blank and matches an unused tray tile', () => {
    const grid = buildGrid(LEVEL);
    const tray = buildLetterTray(LEVEL, () => 0.5);

    const hint = resolveHint(grid, tray, { row: 1, col: 4 });
    expect(hint).not.toBeNull();
    expect(hint!.coord).toEqual({ row: 1, col: 4 });
    expect(tray.find((t) => t.id === hint!.tileId)?.letter).toBe('E');
  });

  it('falls back to first unsolved blank when selectedCell is null, prefilled, or locked', () => {
    let grid = buildGrid(LEVEL);
    let tray = buildLetterTray(LEVEL, () => 0.5);

    // null selection
    expect(resolveHint(grid, tray, null)?.coord).toEqual({ row: 1, col: 1 });
    // prefilled cell (row 1, col 0 = 'A')
    expect(resolveHint(grid, tray, { row: 1, col: 0 })?.coord).toEqual({ row: 1, col: 1 });

    // Lock first blank (1,1)
    const pTile = tray.find((t) => t.letter === 'P')!;
    ({ grid, tray } = applyLetterPlacement(LEVEL, grid, tray, { row: 1, col: 1 }, pTile.id));

    // Locked cell selected -> falls back to (1,2)
    const hint = resolveHint(grid, tray, { row: 1, col: 1 });
    expect(hint?.coord).toEqual({ row: 1, col: 2 });
    // Picks the remaining unused 'P' tile
    expect(hint?.tileId).not.toBe(pTile.id);
    expect(tray.find((t) => t.id === hint?.tileId)?.used).toBe(false);
    expect(tray.find((t) => t.id === hint?.tileId)?.letter).toBe('P');
  });

  it('returns null when all blanks are already solved', () => {
    let grid = buildGrid(LEVEL);
    let tray = buildLetterTray(LEVEL, () => 0.5);
    const pTiles = tray.filter((t) => t.letter === 'P');
    const eTile = tray.find((t) => t.letter === 'E')!;

    ({ grid, tray } = applyLetterPlacement(LEVEL, grid, tray, { row: 1, col: 1 }, pTiles[0].id));
    ({ grid, tray } = applyLetterPlacement(LEVEL, grid, tray, { row: 1, col: 2 }, pTiles[1].id));
    ({ grid, tray } = applyLetterPlacement(LEVEL, grid, tray, { row: 1, col: 4 }, eTile.id));

    expect(resolveHint(grid, tray, { row: 1, col: 1 })).toBeNull();
  });
});
