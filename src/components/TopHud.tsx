import {
  Clock,
  Heart,
  Lightbulb,
  Menu,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameMode, PlayerState } from '../engine/types';

export interface TopHudProps {
  levelId: number;
  levelTitle: string;
  mode: GameMode;
  players: PlayerState[];
  activePlayerIndex: number;
  elapsedSeconds: number;
  hintsRemaining: number;
  muted: boolean;
  onToggleMute: () => void;
  onUseHint: () => void;
  onOpenMenu: () => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function HeartRow({ lives, maxLives = 3 }: { lives: number; maxLives?: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`剩餘 ${lives} 顆愛心`}>
      {Array.from({ length: maxLives }).map((_, i) => (
        <Heart
          key={i}
          className={`h-4 w-4 transition-transform duration-200 ${
            i < lives
              ? 'scale-100 fill-rose-500 text-rose-600 drop-shadow-sm'
              : 'scale-90 fill-stone-700/40 text-stone-600/50'
          }`}
        />
      ))}
    </div>
  );
}

export function TopHud({
  levelId,
  levelTitle,
  mode,
  players,
  activePlayerIndex,
  elapsedSeconds,
  hintsRemaining,
  muted,
  onToggleMute,
  onUseHint,
  onOpenMenu,
}: TopHudProps) {
  return (
    <header className="w-full space-y-2.5">
      {/* Top Action Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenMenu}
            className="flex h-10 w-10 items-center justify-center rounded-xl border-b-4 border-amber-800 bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 shadow-md transition hover:brightness-105 active:translate-y-0.5 active:border-b-2"
            aria-label="開啟關卡與模式選單"
            title="關卡與模式"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border-b-4 shadow-md transition hover:brightness-105 active:translate-y-0.5 active:border-b-2 ${
              muted
                ? 'border-stone-700 bg-gradient-to-b from-stone-400 to-stone-500 text-stone-900'
                : 'border-emerald-800 bg-gradient-to-b from-emerald-300 to-emerald-500 text-emerald-950'
            }`}
            aria-label={muted ? '開啟背景音樂與音效' : '靜音'}
            title={muted ? '開啟音樂' : '關閉音樂'}
          >
            {muted ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Level Ribbon */}
        <div className="flex flex-col items-center rounded-2xl border-2 border-amber-300/95 bg-gradient-to-b from-amber-600 via-amber-700 to-amber-900 px-3.5 py-1 text-center shadow-lg">
          <span className="text-[11px] font-bold tracking-widest text-amber-200 uppercase">
            Level {levelId}
          </span>
          <span className="max-w-[145px] truncate text-sm font-extrabold text-amber-50">
            {levelTitle}
          </span>
        </div>

        {/* Hint Lantern Button */}
        <button
          type="button"
          onClick={onUseHint}
          disabled={hintsRemaining <= 0}
          className="relative flex h-10 items-center gap-1 rounded-xl border-b-4 border-amber-800 bg-gradient-to-b from-yellow-300 to-amber-500 px-2.5 text-amber-950 shadow-md transition hover:brightness-105 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:grayscale"
          aria-label={`使用提示，剩餘 ${hintsRemaining} 次`}
          title="提示（自動填入一個字母）"
        >
          <Lightbulb className="h-5 w-5 fill-amber-100" />
          <span className="text-xs font-extrabold">提示</span>
          <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-[11px] font-bold text-white shadow">
            {hintsRemaining}
          </span>
        </button>
      </div>

      {/* Lives / Score / Timer Bar */}
      {mode === 'single' ? (
        <div className="flex items-center justify-between rounded-2xl border border-amber-200/40 bg-stone-950/60 px-3.5 py-2 text-amber-50 shadow-md backdrop-blur-md">
          <HeartRow lives={players[0]?.lives ?? 0} />

          <div className="flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-100">
            <Clock className="h-3.5 w-3.5 text-amber-300" />
            <span>{formatTime(elapsedSeconds)}</span>
          </div>

          <div className="flex items-center gap-1 text-sm font-extrabold text-amber-300">
            <Trophy className="h-4 w-4" />
            <span>{players[0]?.score ?? 0}</span>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-2">
            {players.map((player, idx) => {
              const isActive = idx === activePlayerIndex;
              return (
                <div
                  key={idx}
                  className={`flex flex-col gap-1 rounded-2xl border-2 px-3 py-1.5 backdrop-blur-md transition-all ${
                    isActive
                      ? 'border-amber-300 bg-teal-900/90 shadow-[0_0_14px_rgba(252,211,77,0.45)]'
                      : 'border-amber-100/20 bg-stone-950/55 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-extrabold text-amber-50">
                      {isActive ? '▸ ' : ''}
                      {player.name}
                    </span>
                    <span className="flex items-center gap-0.5 text-xs font-extrabold text-amber-300">
                      <Trophy className="h-3 w-3" />
                      {player.score}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <HeartRow lives={player.lives} />
                    {isActive && (
                      <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-amber-950">
                        輪到你
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-center">
            <div className="flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-0.5 font-mono text-xs font-semibold text-amber-100 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-amber-300" />
              <span>{formatTime(elapsedSeconds)}</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
