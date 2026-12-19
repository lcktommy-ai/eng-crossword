import { describe, expect, it } from 'vitest';
import {
  applyLetterPlacement,
  buildGrid,
  buildLetterTray,
  findNextUnsolvedBlank,
  getCompletedWordIds,
  isPuzzleSolved,
} from '../puzzleEngine';
import type { LevelDefinition } from '../types';

const SAMPLE_LEVEL: LevelDefinition = {
  id: 1,
  title: 'Test Cross',
  difficulty: 'easy',
  rows: 5,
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
      exampleEn: 'An apple a day.',
    },
    {
      id: 'w-pear',
      word: 'PEAR',
      direction: 'down',
      row: 0,
      col: 4,
      meaningZh: '梨子',
      phonetic: '/peər/',
      exampleEn: 'A sweet pear.',
    },
  ],
  blanks: [
    { row: 1, col: 1 }, // P
    { row: 1, col: 2 }, // P (duplicate)
    { row: 1, col: 4 }, // E (intersection APPLE x PEAR)
  ],
  distractors: ['Z'],
};

describe('puzzleEngine', () => {
  it('buildGrid marks void, prefilled, blank, and attaches both wordIds on intersections', () => {
    const grid = buildGrid(SAMPLE_LEVEL);

    expect(grid).toHaveLength(5);
    expect(grid[0][0].kind).toBe('void');

    const prefilled = grid[1][0];
    expect(prefilled.kind).toBe('prefilled');
    if (prefilled.kind === 'prefilled') {
      expect(prefilled.solution).toBe('A');
      expect(prefilled.value).toBe('A');
      expect(prefilled.wordIds).toEqual(['w-apple']);
    }

    const intersectionBlank = grid[1][4];
    expect(intersectionBlank.kind).toBe('blank');
    if (intersectionBlank.kind === 'blank') {
      expect(intersectionBlank.solution).toBe('E');
      expect(intersectionBlank.value).toBeNull();
      expect(intersectionBlank.locked).toBe(false);
      expect(intersectionBlank.wordIds).toEqual(['w-apple', 'w-pear']);
    }
  });

  it('buildLetterTray includes exact blank letters plus distractors deterministically', () => {
    const trayA = buildLetterTray(SAMPLE_LEVEL, () => 0);
    const trayB = buildLetterTray(SAMPLE_LEVEL, () => 0);

    expect(trayA).toEqual(trayB);
    expect(trayA.map((t) => t.letter).sort()).toEqual(['E', 'P', 'P', 'Z']);
    expect(new Set(trayA.map((t) => t.id)).size).toBe(4);
    expect(trayA.every((t) => t.used === false)).toBe(true);
  });

  it('findNextUnsolvedBlank scans row-major, wraps around, and returns null when solved', () => {
    const grid = buildGrid(SAMPLE_LEVEL);

    expect(findNextUnsolvedBlank(grid, null)).toEqual({ row: 1, col: 1 });
    expect(findNextUnsolvedBlank(grid, { row: 1, col: 1 })).toEqual({ row: 1, col: 2 });
    expect(findNextUnsolvedBlank(grid, { row: 1, col: 4 })).toEqual({ row: 1, col: 1 });

    // Lock all blanks
    const tray = buildLetterTray(SAMPLE_LEVEL, () => 0.5);
    const pTiles = tray.filter((t) => t.letter === 'P');
    const eTile = tray.find((t) => t.letter === 'E')!;
    let current = grid;
    let currentTray = tray;
    ({ grid: current, tray: currentTray } = applyLetterPlacement(SAMPLE_LEVEL, current, currentTray, { row: 1, col: 1 }, pTiles[0].id));
    ({ grid: current, tray: currentTray } = applyLetterPlacement(SAMPLE_LEVEL, current, currentTray, { row: 1, col: 2 }, pTiles[1].id));
    ({ grid: current, tray: currentTray } = applyLetterPlacement(SAMPLE_LEVEL, current, currentTray, { row: 1, col: 4 }, eTile.id));

    expect(findNextUnsolvedBlank(current, null)).toBeNull();
    expect(isPuzzleSolved(current)).toBe(true);
  });

  it('applyLetterPlacement handles duplicate letters without mutating inputs', () => {
    const grid = buildGrid(SAMPLE_LEVEL);
    const tray = buildLetterTray(SAMPLE_LEVEL, () => 0.5);
    const pTiles = tray.filter((t) => t.letter === 'P');
    expect(pTiles).toHaveLength(2);

    const result = applyLetterPlacement(SAMPLE_LEVEL, grid, tray, { row: 1, col: 1 }, pTiles[0].id);

    expect(result.correct).toBe(true);
    expect(result.newlyCompletedWords).toEqual([]);
    // Original inputs unchanged
    expect(grid[1][1].kind === 'blank' && grid[1][1].locked).toBe(false);
    expect(tray.find((t) => t.id === pTiles[0].id)?.used).toBe(false);
    // Only the chosen P tile is marked used
    expect(result.tray.find((t) => t.id === pTiles[0].id)?.used).toBe(true);
    expect(result.tray.find((t) => t.id === pTiles[1].id)?.used).toBe(false);
    expect(result.grid[1][1].kind === 'blank' && result.grid[1][1].locked).toBe(true);
  });

  it('applyLetterPlacement returns both newly completed words on intersecting double-completion', () => {
    let grid = buildGrid(SAMPLE_LEVEL);
    let tray = buildLetterTray(SAMPLE_LEVEL, () => 0.5);
    const pTiles = tray.filter((t) => t.letter === 'P');
    const eTile = tray.find((t) => t.letter === 'E')!;

    ({ grid, tray } = applyLetterPlacement(SAMPLE_LEVEL, grid, tray, { row: 1, col: 1 }, pTiles[0].id));
    ({ grid, tray } = applyLetterPlacement(SAMPLE_LEVEL, grid, tray, { row: 1, col: 2 }, pTiles[1].id));

    expect(getCompletedWordIds(SAMPLE_LEVEL, grid)).toEqual([]);

    const finalResult = applyLetterPlacement(SAMPLE_LEVEL, grid, tray, { row: 1, col: 4 }, eTile.id);

    expect(finalResult.correct).toBe(true);
    expect(finalResult.newlyCompletedWords.map((w) => w.id).sort()).toEqual(['w-apple', 'w-pear']);
    expect(getCompletedWordIds(SAMPLE_LEVEL, finalResult.grid).sort()).toEqual(['w-apple', 'w-pear']);
  });

  it('applyLetterPlacement returns correct: false and leaves state unchanged on wrong letter', () => {
    const grid = buildGrid(SAMPLE_LEVEL);
    const tray = buildLetterTray(SAMPLE_LEVEL, () => 0.5);
    const zTile = tray.find((t) => t.letter === 'Z')!;

    const result = applyLetterPlacement(SAMPLE_LEVEL, grid, tray, { row: 1, col: 1 }, zTile.id);

    expect(result.correct).toBe(false);
    expect(result.grid).toBe(grid);
    expect(result.tray).toBe(tray);
    expect(result.newlyCompletedWords).toEqual([]);
  });
});
