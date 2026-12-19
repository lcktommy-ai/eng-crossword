import { describe, expect, it } from 'vitest';
import {
  createInitialGameState,
  gameReducer,
  INITIAL_HINTS,
  INITIAL_LIVES,
  POINTS_PER_LETTER,
  POINTS_PER_WORD_BONUS,
} from '../gameReducer';
import type { LevelDefinition } from '../types';

const INTERSECT_LEVEL: LevelDefinition = {
  id: 1,
  title: 'Intersect',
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
    { row: 1, col: 4 }, // E (double completion)
  ],
  distractors: ['Z'],
};

const TWO_BLANK_LEVEL: LevelDefinition = {
  id: 2,
  title: 'Tie Check',
  difficulty: 'easy',
  rows: 3,
  cols: 5,
  words: [
    {
      id: 'w-cat',
      word: 'CAT',
      direction: 'across',
      row: 1,
      col: 0,
      meaningZh: '貓',
      phonetic: '/kæt/',
      exampleEn: 'The cat sleeps.',
    },
    {
      id: 'w-dog',
      word: 'DOG',
      direction: 'across',
      row: 2,
      col: 0,
      meaningZh: '狗',
      phonetic: '/dɒɡ/',
      exampleEn: 'The dog runs.',
    },
  ],
  blanks: [
    { row: 1, col: 2 }, // T (completes CAT)
    { row: 2, col: 2 }, // G (completes DOG)
  ],
  distractors: ['X'],
};

describe('gameReducer', () => {
  it('initializes single and pass-and-play states with default lives, hints, and first blank selected', () => {
    const single = createInitialGameState(INTERSECT_LEVEL, { rng: () => 0.5 });
    expect(single.mode).toBe('single');
    expect(single.players).toHaveLength(1);
    expect(single.players[0]).toEqual({
      name: 'Player 1',
      score: 0,
      lives: INITIAL_LIVES,
      mistakes: 0,
    });
    expect(single.hintsRemaining).toBe(INITIAL_HINTS);
    expect(single.selectedCell).toEqual({ row: 1, col: 1 });
    expect(single.status).toBe('playing');

    const duo = createInitialGameState(INTERSECT_LEVEL, {
      mode: 'pass-and-play',
      playerNames: ['Alice', 'Bob'],
      rng: () => 0.5,
    });
    expect(duo.mode).toBe('pass-and-play');
    expect(duo.players.map((p) => p.name)).toEqual(['Alice', 'Bob']);
    expect(duo.activePlayerIndex).toBe(0);
    expect(duo.players.every((p) => p.lives === 3 && p.score === 0)).toBe(true);
  });

  it('awards +10 per letter and +30 per completed word (+70 on double intersection) and marks win', () => {
    let state = createInitialGameState(INTERSECT_LEVEL, { rng: () => 0.5 });
    const pTile = state.tray.find((t) => t.letter === 'P')!;
    const eTile = state.tray.find((t) => t.letter === 'E')!;

    state = gameReducer(state, { type: 'PLACE_TILE', tileId: pTile.id });
    expect(state.players[0].score).toBe(POINTS_PER_LETTER);
    expect(state.selectedCell).toEqual({ row: 1, col: 4 });
    expect(state.completedWordIds).toEqual([]);
    expect(state.status).toBe('playing');

    state = gameReducer(state, { type: 'PLACE_TILE', tileId: eTile.id });
    expect(state.players[0].score).toBe(
      POINTS_PER_LETTER + POINTS_PER_LETTER + POINTS_PER_WORD_BONUS * 2,
    );
    expect(state.completedWordIds.sort()).toEqual(['w-apple', 'w-pear']);
    expect(state.lastLearnedWord).not.toBeNull();
    expect(state.status).toBe('won');
    expect(state.winnerIndex).toBe(0);
    expect(state.selectedCell).toBeNull();
  });

  it('deducts a life and increments error seq on wrong placement, losing at 0 lives in single mode', () => {
    let state = createInitialGameState(INTERSECT_LEVEL, { rng: () => 0.5 });
    const zTile = state.tray.find((t) => t.letter === 'Z')!;

    state = gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id });
    expect(state.players[0].lives).toBe(2);
    expect(state.players[0].mistakes).toBe(1);
    expect(state.lastError?.seq).toBe(1);
    expect(state.status).toBe('playing');

    state = gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id });
    expect(state.players[0].lives).toBe(1);
    expect(state.lastError?.seq).toBe(2);

    state = gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id });
    expect(state.players[0].lives).toBe(0);
    expect(state.status).toBe('lost');
    expect(state.winnerIndex).toBeNull();
  });

  it('alternates turns in pass-and-play and handles knockout win when one player hits 0 lives', () => {
    let state = createInitialGameState(INTERSECT_LEVEL, {
      mode: 'pass-and-play',
      playerNames: ['P1', 'P2'],
      rng: () => 0.5,
    });
    const zTile = state.tray.find((t) => t.letter === 'Z')!;
    const pTile = state.tray.find((t) => t.letter === 'P')!;

    // P1 wrong -> P2's turn
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id });
    expect(state.players[0].lives).toBe(2);
    expect(state.activePlayerIndex).toBe(1);

    // P2 wrong -> P1's turn
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id });
    expect(state.players[1].lives).toBe(2);
    expect(state.activePlayerIndex).toBe(0);

    // P1 wrong -> P2's turn
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id });
    expect(state.players[0].lives).toBe(1);
    expect(state.activePlayerIndex).toBe(1);

    // P2 correct -> P1's turn
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: pTile.id });
    expect(state.players[1].score).toBe(10);
    expect(state.activePlayerIndex).toBe(0);

    // P1 loses last life -> P2 wins immediately
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id });
    expect(state.players[0].lives).toBe(0);
    expect(state.status).toBe('won');
    expect(state.winnerIndex).toBe(1);
  });

  it('declares a draw (winnerIndex: null) in pass-and-play when all blanks are filled with equal scores', () => {
    let state = createInitialGameState(TWO_BLANK_LEVEL, {
      mode: 'pass-and-play',
      playerNames: ['P1', 'P2'],
      rng: () => 0.5,
    });
    const tTile = state.tray.find((t) => t.letter === 'T')!;
    const gTile = state.tray.find((t) => t.letter === 'G')!;

    // P1 finishes CAT (+40)
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: tTile.id });
    expect(state.players[0].score).toBe(40);
    expect(state.activePlayerIndex).toBe(1);

    // P2 finishes DOG (+40) -> tie!
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: gTile.id });
    expect(state.players[1].score).toBe(40);
    expect(state.status).toBe('won');
    expect(state.winnerIndex).toBeNull();
  });

  it('handles USE_HINT without awarding score and becomes a no-op when hintsRemaining is 0', () => {
    let state = createInitialGameState(INTERSECT_LEVEL, { rng: () => 0.5 });

    state = gameReducer(state, { type: 'USE_HINT' });
    expect(state.hintsRemaining).toBe(2);
    expect(state.players[0].score).toBe(0);
    expect(state.grid[1][1].kind === 'blank' && state.grid[1][1].locked).toBe(true);

    // Exhaust remaining hints manually
    const emptyHintState = { ...state, hintsRemaining: 0 };
    expect(gameReducer(emptyHintState, { type: 'USE_HINT' })).toBe(emptyHintState);

    // Using hint on last blank finishes game with win
    state = gameReducer(state, { type: 'USE_HINT' });
    expect(state.hintsRemaining).toBe(1);
    expect(state.status).toBe('won');
    expect(state.players[0].score).toBe(0);
    expect(state.completedWordIds.sort()).toEqual(['w-apple', 'w-pear']);
  });

  it('treats gameplay and TICK actions as strict no-ops after game ends', () => {
    let state = createInitialGameState(INTERSECT_LEVEL, { rng: () => 0.5 });
    state = gameReducer(state, { type: 'USE_HINT' });
    state = gameReducer(state, { type: 'USE_HINT' });
    expect(state.status).toBe('won');

    const zTile = state.tray.find((t) => t.letter === 'Z')!;
    expect(gameReducer(state, { type: 'PLACE_TILE', tileId: zTile.id })).toBe(state);
    expect(gameReducer(state, { type: 'USE_HINT' })).toBe(state);
    expect(gameReducer(state, { type: 'SELECT_CELL', coord: { row: 1, col: 1 } })).toBe(state);
    expect(gameReducer(state, { type: 'TICK' })).toBe(state);
  });

  it('handles TICK, DISMISS_LEARN_TOAST, and START_LEVEL', () => {
    let state = createInitialGameState(TWO_BLANK_LEVEL, { rng: () => 0.5 });
    state = gameReducer(state, { type: 'TICK' });
    expect(state.elapsedSeconds).toBe(1);

    const tTile = state.tray.find((t) => t.letter === 'T')!;
    state = gameReducer(state, { type: 'PLACE_TILE', tileId: tTile.id });
    expect(state.lastLearnedWord?.id).toBe('w-cat');

    state = gameReducer(state, { type: 'DISMISS_LEARN_TOAST' });
    expect(state.lastLearnedWord).toBeNull();

    state = gameReducer(state, {
      type: 'START_LEVEL',
      level: INTERSECT_LEVEL,
      mode: 'pass-and-play',
      playerNames: ['Ann', 'Ben'],
      rng: () => 0.25,
    });
    expect(state.level.id).toBe(INTERSECT_LEVEL.id);
    expect(state.mode).toBe('pass-and-play');
    expect(state.elapsedSeconds).toBe(0);
    expect(state.players.map((p) => p.name)).toEqual(['Ann', 'Ben']);
  });
});
