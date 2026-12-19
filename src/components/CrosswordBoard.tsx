import type { CellCoord, GridCell, PlacementError } from '../engine/types';

export interface CrosswordBoardProps {
  grid: GridCell[][];
  selectedCell: CellCoord | null;
  completedWordIds: string[];
  lastError: PlacementError | null;
  onSelectCell: (coord: CellCoord) => void;
}

export function CrosswordBoard({
  grid,
  selectedCell,
  completedWordIds,
  lastError,
  onSelectCell,
}: CrosswordBoardProps) {
  const cols = grid[0]?.length ?? 1;
  const completedSet = new Set(completedWordIds);

  return (
    <div className="wood-frame relative w-full rounded-3xl p-2.5 sm:p-3">
      {/* Decorative wooden corner pins */}
      <span className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 rounded-full bg-amber-300/60" />
      <span className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-300/60" />
      <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 rounded-full bg-amber-300/60" />
      <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-300/60" />

      {/* Scenic pond canvas */}
      <div className="pond-canvas relative overflow-hidden rounded-2xl border-2 border-teal-950/50 p-2.5 sm:p-3">
        {/* Subtle decorative lily pads */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-4 h-7 w-7 rounded-full bg-emerald-400/20 blur-[1px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-3 h-9 w-9 rounded-full bg-emerald-300/15 blur-[1px]"
        />

        <div
          className="relative grid gap-1 sm:gap-1.5"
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
                    className={`flex aspect-square select-none items-center justify-center rounded-lg border border-stone-400/70 text-sm font-black sm:text-base transition-colors ${
                      isSolvedWordCell
                        ? 'game-tile-solved border-emerald-400 bg-gradient-to-b from-emerald-100 to-emerald-200 text-emerald-900'
                        : 'game-tile-3d bg-gradient-to-b from-stone-100 to-stone-200 text-stone-800'
                    }`}
                  >
                    {cell.value}
                  </div>
                );
              }

              // Blank cell (either still open or filled & locked)
              if (cell.locked) {
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`animate-tile-pop flex aspect-square select-none items-center justify-center rounded-lg border text-sm font-black sm:text-base ${
                      isSolvedWordCell
                        ? 'game-tile-solved border-emerald-400 bg-gradient-to-b from-emerald-200 to-emerald-300 text-emerald-950'
                        : 'game-tile-3d border-amber-400 bg-gradient-to-b from-amber-100 to-amber-200 text-amber-950'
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
                  className={`flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 transition-all ${
                    isErrorTarget
                      ? 'animate-tile-shake border-rose-500 bg-rose-100 ring-2 ring-rose-400'
                      : isSelected
                        ? 'scale-105 border-orange-500 bg-amber-50 shadow-[0_0_12px_rgba(249,115,22,0.75)] ring-2 ring-orange-300'
                        : 'game-tile-3d border-stone-300 bg-white/95 hover:border-amber-400 hover:bg-amber-50/90'
                  }`}
                >
                  {isSelected && (
                    <span className="h-2 w-2 animate-pulse rounded-full bg-orange-400" />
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
