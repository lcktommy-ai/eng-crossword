import { describe, expect, it } from 'vitest';
import { getLevelById, LEVELS } from '../../data/levels';
import type { LevelDefinition } from '../types';

function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

function getWordCells(level: LevelDefinition) {
  return level.words.map((entry) => {
    const cells: Array<{ row: number; col: number; letter: string }> = [];
    for (let i = 0; i < entry.word.length; i++) {
      const row = entry.direction === 'across' ? entry.row : entry.row + i;
      const col = entry.direction === 'across' ? entry.col + i : entry.col;
      cells.push({ row, col, letter: entry.word[i] });
    }
    return { entry, cells };
  });
}

describe('LEVELS data integrity', () => {
  it('defines at least 6 levels with sequential unique ids covering easy, medium, and hard', () => {
    expect(LEVELS.length).toBeGreaterThanOrEqual(6);
    LEVELS.forEach((level, index) => {
      expect(level.id).toBe(index + 1);
    });

    const difficulties = new Set(LEVELS.map((l) => l.difficulty));
    expect(difficulties.has('easy')).toBe(true);
    expect(difficulties.has('medium')).toBe(true);
    expect(difficulties.has('hard')).toBe(true);
  });

  it('validates every word format, bounds, and learning metadata', () => {
    for (const level of LEVELS) {
      expect(level.words.length).toBeGreaterThanOrEqual(2);
      const ids = new Set<string>();
      for (const word of level.words) {
        expect(ids.has(word.id), `level ${level.id} duplicate word id ${word.id}`).toBe(false);
        ids.add(word.id);
        expect(word.word, `level ${level.id} word ${word.id}`).toMatch(/^[A-Z]+$/);
        expect(word.meaningZh.trim().length, `level ${level.id} ${word.id} meaningZh`).toBeGreaterThan(0);
        expect(word.phonetic.trim().length, `level ${level.id} ${word.id} phonetic`).toBeGreaterThan(0);
        expect(word.exampleEn.trim().length, `level ${level.id} ${word.id} exampleEn`).toBeGreaterThan(0);

        const endRow = word.direction === 'across' ? word.row : word.row + word.word.length - 1;
        const endCol = word.direction === 'across' ? word.col + word.word.length - 1 : word.col;
        expect(word.row).toBeGreaterThanOrEqual(0);
        expect(word.col).toBeGreaterThanOrEqual(0);
        expect(endRow, `level ${level.id} ${word.id} endRow`).toBeLessThan(level.rows);
        expect(endCol, `level ${level.id} ${word.id} endCol`).toBeLessThan(level.cols);
      }
    }
  });

  it('ensures all intersecting words share the exact same letter', () => {
    for (const level of LEVELS) {
      const occupied = new Map<string, string>();
      for (const { entry, cells } of getWordCells(level)) {
        for (const { row, col, letter } of cells) {
          const key = cellKey(row, col);
          const existing = occupied.get(key);
          if (existing !== undefined) {
            expect(existing, `level ${level.id} conflict at ${key} for ${entry.word}`).toBe(letter);
          } else {
            occupied.set(key, letter);
          }
        }
      }
    }
  });

  it('ensures blanks are unique, sit on words, and every word has at least one blank', () => {
    for (const level of LEVELS) {
      const occupied = new Set<string>();
      const expanded = getWordCells(level);
      for (const { cells } of expanded) {
        for (const { row, col } of cells) {
          occupied.add(cellKey(row, col));
        }
      }

      const blankSet = new Set<string>();
      for (const blank of level.blanks) {
        const key = cellKey(blank.row, blank.col);
        expect(blankSet.has(key), `level ${level.id} duplicate blank ${key}`).toBe(false);
        expect(occupied.has(key), `level ${level.id} orphan blank ${key}`).toBe(true);
        blankSet.add(key);
      }

      for (const { entry, cells } of expanded) {
        const hasBlank = cells.some(({ row, col }) => blankSet.has(cellKey(row, col)));
        expect(hasBlank, `level ${level.id} word ${entry.word} has no blanks`).toBe(true);
      }
    }
  });

  it('validates distractors are uppercase single ASCII letters', () => {
    for (const level of LEVELS) {
      for (const d of level.distractors ?? []) {
        expect(d, `level ${level.id} distractor ${d}`).toMatch(/^[A-Z]$/);
      }
    }
  });

  it('looks up levels by id via getLevelById', () => {
    expect(getLevelById(1)?.id).toBe(1);
    expect(getLevelById(999)).toBeUndefined();
  });
});
