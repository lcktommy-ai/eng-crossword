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
      className="wood-frame w-full rounded-3xl p-3"
    >
      <div className="rounded-2xl bg-gradient-to-b from-amber-950/80 to-stone-900/90 p-2.5 shadow-inner">
        <p className="mb-2 text-center text-xs font-bold tracking-wide text-amber-200">
          {disabled ? '本回合已結束' : '點選下方字母填入空格（也可按鍵盤 A–Z）'}
        </p>
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-7 sm:gap-2.5">
          {tray.map((tile) =>
            tile.used ? (
              <div
                key={tile.id}
                aria-hidden="true"
                className="aspect-square rounded-xl border border-dashed border-amber-200/20 bg-black/25"
              />
            ) : (
              <button
                key={tile.id}
                type="button"
                disabled={disabled}
                onClick={() => onPickTile(tile.id)}
                aria-label={`填入字母 ${tile.letter}`}
                className="game-keycap-3d flex aspect-square cursor-pointer items-center justify-center rounded-xl border border-white/90 bg-gradient-to-b from-white via-amber-50 to-stone-200 text-2xl font-black leading-none text-stone-900 transition-transform hover:-translate-y-0.5 hover:from-amber-50 hover:to-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tile.letter}
              </button>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
