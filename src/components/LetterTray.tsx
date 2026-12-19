import type { TrayTile } from '../engine/types';

export interface LetterTrayProps {
  tray: TrayTile[];
  disabled: boolean;
  onPickTile: (tileId: string) => void;
}

export function LetterTray({ tray, disabled, onPickTile }: LetterTrayProps) {
  return (
    <section
      aria-label="候選字母區"
      className="w-full rounded-2xl border-2 border-amber-700/70 bg-gradient-to-b from-amber-950/75 to-stone-900/85 p-3 shadow-inner"
    >
      <p className="mb-2 text-center text-xs font-semibold tracking-wide text-amber-200/90">
        {disabled ? '本回合已結束' : '點選下方字母填入選中空格（也可直接按鍵盤 A–Z）'}
      </p>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-7">
        {tray.map((tile) =>
          tile.used ? (
            <div
              key={tile.id}
              aria-hidden="true"
              className="aspect-square rounded-xl border border-dashed border-amber-200/15 bg-black/20"
            />
          ) : (
            <button
              key={tile.id}
              type="button"
              disabled={disabled}
              onClick={() => onPickTile(tile.id)}
              aria-label={`填入字母 ${tile.letter}`}
              className="game-tile-3d flex aspect-square cursor-pointer items-center justify-center rounded-xl border-b-4 border-stone-400 bg-gradient-to-b from-amber-50 via-white to-stone-100 text-lg font-black text-stone-800 transition-transform hover:-translate-y-0.5 hover:from-amber-100 hover:to-amber-50 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {tile.letter}
            </button>
          ),
        )}
      </div>
    </section>
  );
}
