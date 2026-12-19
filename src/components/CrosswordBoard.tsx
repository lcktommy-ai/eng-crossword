import { StarBurstOverlay } from './StarBurstOverlay';
import type { CellCoord, GridCell, PlacementError } from '../engine/types';

export interface CelebrationBurst {
  key: number;
  bonusPoints: number;
  wordText?: string;
}

export interface CrosswordBoardProps {
  grid: GridCell[][];
  selectedCell: CellCoord | null;
  completedWordIds: string[];
  lastError: PlacementError | null;
  celebration?: CelebrationBurst;
  onSelectCell: (coord: CellCoord) => void;
}

export function CrosswordBoard({
  grid,
  selectedCell,
  completedWordIds,
  lastError,
  celebration,
  onSelectCell,
}: CrosswordBoardProps) {
  const cols = grid[0]?.length ?? 1;
  const completedSet = new Set(completedWordIds);
  const letterSizeClass =
    cols <= 7 ? 'text-2xl sm:text-[1.75rem]' : 'text-xl sm:text-2xl';

  return (
    <div className="wood-frame relative w-full rounded-3xl p-2.5 sm:p-3">
      {/* Carved wooden corner brass studs */}
      <span className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 rounded-full border border-amber-900/50 bg-gradient-to-br from-yellow-200 to-amber-500 shadow" />
      <span className="pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full border border-amber-900/50 bg-gradient-to-br from-yellow-200 to-amber-500 shadow" />
      <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 rounded-full border border-amber-900/50 bg-gradient-to-br from-yellow-200 to-amber-500 shadow" />
      <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-full border border-amber-900/50 bg-gradient-to-br from-yellow-200 to-amber-500 shadow" />

      {/* 3D Koi Pond Canvas */}
      <div
        className="pond-fallback relative overflow-hidden rounded-2xl border-2 border-amber-950/70 bg-cover bg-center p-2.5 shadow-inner sm:p-3"
        style={{ backgroundImage: "url('/assets/board-pond-bg.jpg')" }}
      >
        {/* Subtle readability scrim over the artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-teal-950/12"
        />

        {/* Celebratory star burst & score bump overlay */}
        {celebration && (
          <StarBurstOverlay
            burstKey={celebration.key}
            bonusPoints={celebration.bonusPoints}
            wordText={celebration.wordText}
          />
        )}

        <div
          className="relative z-10 grid gap-1.5 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          role="grid"
          aria-label="英文填字棋盤"
        >
          {grid.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              if (cell.kind === 'void') {
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className="aspect-square"
                    aria-hidden="true"
                  />
                );
              }

              const isSelected =
                selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
              const isSolvedWordCell = cell.wordIds.some((id) =>
                completedSet.has(id),
              );
              const isErrorTarget =
                lastError?.coord.row === rowIndex &&
                lastError?.coord.col === colIndex;

              if (cell.kind === 'prefilled') {
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`flex aspect-square select-none items-center justify-center rounded-xl border border-white/70 font-black leading-none tracking-tight transition-all ${letterSizeClass} ${
                      isSolvedWordCell
                        ? 'game-tile-solved bg-gradient-to-b from-emerald-100 via-emerald-200 to-emerald-300 text-emerald-950'
                        : 'game-tile-3d bg-gradient-to-b from-white via-stone-100 to-stone-200 text-stone-900'
                    }`}
                  >
                    {cell.value}
                  </div>
                );
              }

              // Blank cell (filled & locked)
              if (cell.locked) {
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`animate-tile-pop flex aspect-square select-none items-center justify-center rounded-xl border border-white/80 font-black leading-none tracking-tight ${letterSizeClass} ${
                      isSolvedWordCell
                        ? 'game-tile-solved bg-gradient-to-b from-emerald-200 via-emerald-300 to-emerald-400 text-emerald-950'
                        : 'game-tile-locked-amber bg-gradient-to-b from-amber-100 via-amber-200 to-amber-300 text-amber-950'
                    }`}
                  >
                    {cell.value}
                  </div>
                );
              }

              return (
                <button
                  key={`${rowIndex}-${colIndex}-${isErrorTarget ? lastError?.seq : 'ok'}`}
                  type="button"
                  onClick={() => onSelectCell({ row: rowIndex, col: colIndex })}
                  aria-label={`空格 第 ${rowIndex + 1} 列 第 ${colIndex + 1} 行`}
                  aria-pressed={isSelected}
                  className={`flex aspect-square cursor-pointer items-center justify-center rounded-xl border-2 transition-all ${
                    isErrorTarget
                      ? 'animate-tile-shake border-rose-500 bg-rose-100 ring-2 ring-rose-400'
                      : isSelected
                        ? 'scale-105 border-orange-500 bg-amber-50 shadow-[0_0_16px_rgba(249,115,22,0.85)] ring-2 ring-orange-300'
                        : 'game-tile-3d border-stone-200 bg-white/95 hover:border-amber-400 hover:bg-amber-50'
                  }`}
                >
                  {isSelected && (
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}
