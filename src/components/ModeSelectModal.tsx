import { useEffect, useState } from 'react';
import { BookOpen, Play, User, Users, X } from 'lucide-react';
import type { Difficulty, GameMode, LevelDefinition } from '../engine/types';

export interface ModeSelectModalProps {
  isOpen: boolean;
  currentMode: GameMode;
  currentLevelId: number;
  currentPlayerNames: string[];
  levels: LevelDefinition[];
  onStart: (
    levelId: number,
    mode: GameMode,
    playerNames: [string] | [string, string],
  ) => void;
  onClose?: () => void;
}

const DIFFICULTY_META: Record<Difficulty, { label: string; badgeClass: string }> = {
  easy: { label: '簡單', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  medium: { label: '中等', badgeClass: 'bg-amber-100 text-amber-800 border-amber-300' },
  hard: { label: '困難', badgeClass: 'bg-rose-100 text-rose-800 border-rose-300' },
};

export function ModeSelectModal({
  isOpen,
  currentMode,
  currentLevelId,
  currentPlayerNames,
  levels,
  onStart,
  onClose,
}: ModeSelectModalProps) {
  const [mode, setMode] = useState<GameMode>(currentMode);
  const [levelId, setLevelId] = useState<number>(currentLevelId);
  const [p1Name, setP1Name] = useState<string>(currentPlayerNames[0] || 'Player 1');
  const [p2Name, setP2Name] = useState<string>(currentPlayerNames[1] || 'Player 2');

  useEffect(() => {
    if (isOpen) {
      setMode(currentMode);
      setLevelId(currentLevelId);
      setP1Name(currentPlayerNames[0] || 'Player 1');
      setP2Name(currentPlayerNames[1] || 'Player 2');
    }
  }, [isOpen, currentMode, currentLevelId, currentPlayerNames]);

  if (!isOpen) return null;

  const handleStart = () => {
    const names: [string] | [string, string] =
      mode === 'pass-and-play'
        ? [p1Name.trim() || 'Player 1', p2Name.trim() || 'Player 2']
        : [p1Name.trim() || 'Player 1'];
    onStart(levelId, mode, names);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="選擇遊戲模式與關卡"
    >
      <div className="animate-tile-pop relative w-full max-w-md overflow-hidden rounded-3xl border-4 border-amber-500 bg-gradient-to-b from-amber-50 to-stone-100 text-stone-800 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-teal-700 to-emerald-700 px-5 py-3.5 text-amber-50">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-amber-300" />
            <h2 className="text-lg font-black tracking-wide">Eng Crossword</h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/15 p-1 text-amber-50 transition hover:bg-white/25"
              aria-label="關閉選單"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="space-y-4 p-5">
          {/* Mode Picker */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold tracking-wider text-stone-500 uppercase">
              遊玩模式
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`flex items-center justify-center gap-2 rounded-2xl border-2 py-2.5 text-sm font-extrabold transition ${
                  mode === 'single'
                    ? 'border-amber-500 bg-amber-100 text-amber-950 shadow-sm'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-amber-300'
                }`}
              >
                <User className="h-4 w-4" />
                單人闖關
              </button>
              <button
                type="button"
                onClick={() => setMode('pass-and-play')}
                className={`flex items-center justify-center gap-2 rounded-2xl border-2 py-2.5 text-sm font-extrabold transition ${
                  mode === 'pass-and-play'
                    ? 'border-amber-500 bg-amber-100 text-amber-950 shadow-sm'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-amber-300'
                }`}
              >
                <Users className="h-4 w-4" />
                雙人輪流對戰
              </button>
            </div>
          </div>

          {/* Player Names */}
          <div className={`grid gap-2.5 ${mode === 'pass-and-play' ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <label className="space-y-1">
              <span className="text-xs font-bold text-stone-600">玩家 1 名稱</span>
              <input
                type="text"
                maxLength={14}
                value={p1Name}
                onChange={(e) => setP1Name(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold focus:border-teal-500 focus:ring-2 focus:ring-teal-200 focus:outline-none"
              />
            </label>
            {mode === 'pass-and-play' && (
              <label className="space-y-1">
                <span className="text-xs font-bold text-stone-600">玩家 2 名稱</span>
                <input
                  type="text"
                  maxLength={14}
                  value={p2Name}
                  onChange={(e) => setP2Name(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold focus:border-teal-500 focus:ring-2 focus:ring-teal-200 focus:outline-none"
                />
              </label>
            )}
          </div>

          {/* Level Picker */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold tracking-wider text-stone-500 uppercase">
              選擇關卡
            </p>
            <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-0.5">
              {levels.map((lvl) => {
                const meta = DIFFICULTY_META[lvl.difficulty];
                const isSelected = lvl.id === levelId;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setLevelId(lvl.id)}
                    className={`flex flex-col items-start rounded-2xl border-2 p-2.5 text-left transition ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50 shadow-sm'
                        : 'border-stone-200 bg-white hover:border-teal-300'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-xs font-black text-teal-800">
                        Level {lvl.id}
                      </span>
                      <span
                        className={`rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <span className="mt-1 line-clamp-1 text-xs font-bold text-stone-700">
                      {lvl.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start Button */}
          <button
            type="button"
            onClick={handleStart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-gradient-to-b from-emerald-400 to-emerald-600 py-3 text-base font-black text-white shadow-lg transition hover:brightness-105 active:translate-y-0.5 active:border-b-2"
          >
            <Play className="h-5 w-5 fill-white" />
            開始遊戲
          </button>
        </div>
      </div>
    </div>
  );
}
