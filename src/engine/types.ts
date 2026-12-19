export type GameMode = 'single' | 'pass-and-play';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Direction = 'across' | 'down';

export interface CellCoord {
  row: number;
  col: number;
}

export interface WordEntry {
  id: string;
  word: string;
  direction: Direction;
  row: number;
  col: number;
  meaningZh: string;
  phonetic: string;
  exampleEn: string;
}

export interface LevelDefinition {
  id: number;
  title: string;
  difficulty: Difficulty;
  rows: number;
  cols: number;
  words: WordEntry[];
  blanks: CellCoord[];
  distractors?: string[];
}

export interface VoidCell {
  kind: 'void';
}

export interface PrefilledCell {
  kind: 'prefilled';
  row: number;
  col: number;
  solution: string;
  value: string;
  wordIds: string[];
}

export interface BlankCell {
  kind: 'blank';
  row: number;
  col: number;
  solution: string;
  value: string | null;
  locked: boolean;
  wordIds: string[];
}

export type GridCell = VoidCell | PrefilledCell | BlankCell;

export interface TrayTile {
  id: string;
  letter: string;
  used: boolean;
}

export interface PlayerState {
  name: string;
  score: number;
  lives: number;
  mistakes: number;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface PlacementError {
  coord: CellCoord;
  tileId: string;
  seq: number;
}

export interface GameState {
  level: LevelDefinition;
  mode: GameMode;
  status: GameStatus;
  grid: GridCell[][];
  tray: TrayTile[];
  selectedCell: CellCoord | null;
  completedWordIds: string[];
  lastLearnedWord: WordEntry | null;
  players: PlayerState[];
  activePlayerIndex: number;
  winnerIndex: number | null;
  hintsRemaining: number;
  elapsedSeconds: number;
  lastError: PlacementError | null;
}

export type GameAction =
  | {
      type: 'START_LEVEL';
      level: LevelDefinition;
      mode?: GameMode;
      playerNames?: [string] | [string, string];
      rng?: () => number;
    }
  | { type: 'SELECT_CELL'; coord: CellCoord }
  | { type: 'PLACE_TILE'; tileId: string; coord?: CellCoord }
  | { type: 'USE_HINT' }
  | { type: 'DISMISS_LEARN_TOAST' }
  | { type: 'TICK' };
