import { findNextUnsolvedBlank } from './puzzleEngine';
import type { CellCoord, GridCell, TrayTile } from './types';

export function resolveHint(
  grid: GridCell[][],
  tray: TrayTile[],
  selectedCell: CellCoord | null,
): { coord: CellCoord; tileId: string } | null {
  let targetCoord: CellCoord | null = null;

  if (selectedCell) {
    const selected = grid[selectedCell.row]?.[selectedCell.col];
    if (selected && selected.kind === 'blank' && !selected.locked) {
      targetCoord = selectedCell;
    }
  }

  if (!targetCoord) {
    targetCoord = findNextUnsolvedBlank(grid, null);
  }

  if (!targetCoord) return null;

  const targetCell = grid[targetCoord.row]?.[targetCoord.col];
  if (!targetCell || targetCell.kind !== 'blank' || targetCell.locked) {
    return null;
  }

  const matchingTile = tray.find(
    (tile) => !tile.used && tile.letter === targetCell.solution,
  );
  if (!matchingTile) return null;

  return {
    coord: targetCoord,
    tileId: matchingTile.id,
  };
}
