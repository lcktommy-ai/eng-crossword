import { resolveHint } from './hintEngine';
import {
  applyLetterPlacement,
  buildGrid,
  buildLetterTray,
  findNextUnsolvedBlank,
  getCompletedWordIds,
  isPuzzleSolved,
} from './puzzleEngine';
import type {
  GameAction,
  GameMode,
  GameState,
  LevelDefinition,
  PlayerState,
} from './types';

export const INITIAL_LIVES = 3;
export const INITIAL_HINTS = 3;
export const POINTS_PER_LETTER = 10;
export const POINTS_PER_WORD_BONUS = 30;

function createPlayers(
  mode: GameMode,
  playerNames?: [string] | [string, string],
): PlayerState[] {
  if (mode === 'pass-and-play') {
    const p1Name = playerNames?.[0]?.trim() || 'Player 1';
    const p2Name = playerNames?.[1]?.trim() || 'Player 2';
    return [
      { name: p1Name, score: 0, lives: INITIAL_LIVES, mistakes: 0 },
      { name: p2Name, score: 0, lives: INITIAL_LIVES, mistakes: 0 },
    ];
  }
  const p1Name = playerNames?.[0]?.trim() || 'Player 1';
  return [{ name: p1Name, score: 0, lives: INITIAL_LIVES, mistakes: 0 }];
}

function determineWinnerByScore(players: PlayerState[]): number | null {
  if (players.length === 1) return 0;
  if (players[0].score > players[1].score) return 0;
  if (players[1].score > players[0].score) return 1;
  return null; // draw
}

export function createInitialGameState(
  level: LevelDefinition,
  options?: {
    mode?: GameMode;
    playerNames?: [string] | [string, string];
    rng?: () => number;
  },
): GameState {
  const mode: GameMode = options?.mode ?? 'single';
  const grid = buildGrid(level);
  const tray = buildLetterTray(level, options?.rng);
  const selectedCell = findNextUnsolvedBlank(grid, null);

  return {
    level,
    mode,
    status: 'playing',
    grid,
    tray,
    selectedCell,
    completedWordIds: getCompletedWordIds(level, grid),
    lastLearnedWord: null,
    players: createPlayers(mode, options?.playerNames),
    activePlayerIndex: 0,
    winnerIndex: null,
    hintsRemaining: INITIAL_HINTS,
    elapsedSeconds: 0,
    lastError: null,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'START_LEVEL') {
    const nextMode = action.mode ?? state.mode;
    const defaultNames =
      nextMode === 'pass-and-play'
        ? ([
            action.playerNames?.[0] ?? state.players[0]?.name ?? 'Player 1',
            action.playerNames?.[1] ?? state.players[1]?.name ?? 'Player 2',
          ] as [string, string])
        : ([
            action.playerNames?.[0] ?? state.players[0]?.name ?? 'Player 1',
          ] as [string]);

    return createInitialGameState(action.level, {
      mode: nextMode,
      playerNames: defaultNames,
      rng: action.rng,
    });
  }

  if (action.type === 'DISMISS_LEARN_TOAST') {
    return { ...state, lastLearnedWord: null };
  }

  if (state.status !== 'playing') {
    return state;
  }

  switch (action.type) {
    case 'TICK': {
      return { ...state, elapsedSeconds: state.elapsedSeconds + 1 };
    }

    case 'SELECT_CELL': {
      const target = state.grid[action.coord.row]?.[action.coord.col];
      if (!target || target.kind !== 'blank' || target.locked) {
        return state;
      }
      return { ...state, selectedCell: action.coord };
    }

    case 'PLACE_TILE': {
      const coord = action.coord ?? state.selectedCell;
      if (!coord) return state;

      const target = state.grid[coord.row]?.[coord.col];
      if (!target || target.kind !== 'blank' || target.locked) {
        return state;
      }

      const tile = state.tray.find((t) => t.id === action.tileId);
      if (!tile || tile.used) {
        return state;
      }

      const result = applyLetterPlacement(
        state.level,
        state.grid,
        state.tray,
        coord,
        action.tileId,
      );

      if (result.correct) {
        const gained =
          POINTS_PER_LETTER +
          result.newlyCompletedWords.length * POINTS_PER_WORD_BONUS;
        const players = state.players.map((p, idx) =>
          idx === state.activePlayerIndex
            ? { ...p, score: p.score + gained }
            : p,
        );
        const solved = isPuzzleSolved(result.grid);
        const nextCompletedIds = getCompletedWordIds(state.level, result.grid);
        const nextLearned =
          result.newlyCompletedWords.length > 0
            ? result.newlyCompletedWords[result.newlyCompletedWords.length - 1]
            : state.lastLearnedWord;

        const nextSelected = solved
          ? null
          : findNextUnsolvedBlank(result.grid, coord);

        const nextActive =
          solved || state.mode === 'single'
            ? state.activePlayerIndex
            : state.activePlayerIndex === 0
              ? 1
              : 0;

        return {
          ...state,
          grid: result.grid,
          tray: result.tray,
          players,
          selectedCell: nextSelected,
          completedWordIds: nextCompletedIds,
          lastLearnedWord: nextLearned,
          status: solved ? 'won' : 'playing',
          winnerIndex: solved ? determineWinnerByScore(players) : null,
          activePlayerIndex: nextActive,
          lastError: null,
        };
      }

      // Wrong placement: deduct life from active player
      const players = state.players.map((p, idx) =>
        idx === state.activePlayerIndex
          ? { ...p, lives: Math.max(0, p.lives - 1), mistakes: p.mistakes + 1 }
          : p,
      );
      const nextSeq = (state.lastError?.seq ?? 0) + 1;
      const activeLives = players[state.activePlayerIndex].lives;

      if (activeLives === 0) {
        if (state.mode === 'pass-and-play') {
          const otherIndex = state.activePlayerIndex === 0 ? 1 : 0;
          return {
            ...state,
            players,
            status: 'won',
            winnerIndex: otherIndex,
            selectedCell: null,
            lastError: { coord, tileId: action.tileId, seq: nextSeq },
          };
        }

        return {
          ...state,
          players,
          status: 'lost',
          winnerIndex: null,
          selectedCell: null,
          lastError: { coord, tileId: action.tileId, seq: nextSeq },
        };
      }

      const nextActive =
        state.mode === 'single'
          ? state.activePlayerIndex
          : state.activePlayerIndex === 0
            ? 1
            : 0;

      return {
        ...state,
        players,
        activePlayerIndex: nextActive,
        lastError: { coord, tileId: action.tileId, seq: nextSeq },
      };
    }

    case 'USE_HINT': {
      if (state.hintsRemaining <= 0) {
        return state;
      }

      const hint = resolveHint(state.grid, state.tray, state.selectedCell);
      if (!hint) {
        return state;
      }

      const result = applyLetterPlacement(
        state.level,
        state.grid,
        state.tray,
        hint.coord,
        hint.tileId,
      );
      if (!result.correct) {
        return state;
      }

      const solved = isPuzzleSolved(result.grid);
      const nextCompletedIds = getCompletedWordIds(state.level, result.grid);
      const nextLearned =
        result.newlyCompletedWords.length > 0
          ? result.newlyCompletedWords[result.newlyCompletedWords.length - 1]
          : state.lastLearnedWord;

      return {
        ...state,
        grid: result.grid,
        tray: result.tray,
        hintsRemaining: state.hintsRemaining - 1,
        selectedCell: solved
          ? null
          : findNextUnsolvedBlank(result.grid, hint.coord),
        completedWordIds: nextCompletedIds,
        lastLearnedWord: nextLearned,
        status: solved ? 'won' : 'playing',
        winnerIndex: solved ? determineWinnerByScore(state.players) : null,
        lastError: null,
      };
    }
  }
}
