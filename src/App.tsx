import { useEffect, useReducer, useRef, useState } from 'react';
import { Award, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import {
  CrosswordBoard,
  type CelebrationBurst,
} from './components/CrosswordBoard';
import { LetterTray } from './components/LetterTray';
import { ModeSelectModal } from './components/ModeSelectModal';
import { TopHud } from './components/TopHud';
import { WordLearnToast, speakEnglishWord } from './components/WordLearnToast';
import { getLevelById, LEVELS } from './data/levels';
import {
  createInitialGameState,
  gameReducer,
  POINTS_PER_WORD_BONUS,
} from './engine/gameReducer';
import type { GameMode } from './engine/types';

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, LEVELS[0], (level) =>
    createInitialGameState(level),
  );
  const [menuOpen, setMenuOpen] = useState(true);
  const [muted, setMuted] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationBurst>({
    key: 0,
    bonusPoints: 0,
  });

  // Track previous values to fire audio & star-burst rewards cleanly
  const prevRef = useRef({
    levelId: state.level.id,
    completedCount: state.completedWordIds.length,
    errorSeq: state.lastError?.seq ?? 0,
    status: state.status,
    totalLocked: state.grid
      .flat()
      .filter((c) => c.kind === 'blank' && c.locked).length,
  });

  useEffect(() => {
    const prev = prevRef.current;
    const totalLocked = state.grid
      .flat()
      .filter((c) => c.kind === 'blank' && c.locked).length;
    const errorSeq = state.lastError?.seq ?? 0;

    if (prev.levelId !== state.level.id || (prev.status !== 'playing' && state.status === 'playing')) {
      prevRef.current = {
        levelId: state.level.id,
        completedCount: state.completedWordIds.length,
        errorSeq,
        status: state.status,
        totalLocked,
      };
      return;
    }

    const newlyCompletedCount = state.completedWordIds.length - prev.completedCount;

    if (prev.status === 'playing' && state.status === 'won') {
      soundEngine.playLevelWin();
      if (newlyCompletedCount > 0) {
        setCelebration((c) => ({
          key: c.key + 1,
          bonusPoints: newlyCompletedCount * POINTS_PER_WORD_BONUS,
          wordText: state.lastLearnedWord?.word,
        }));
      }
    } else if (newlyCompletedCount > 0) {
      soundEngine.playWordComplete();
      setCelebration((c) => ({
        key: c.key + 1,
        bonusPoints: newlyCompletedCount * POINTS_PER_WORD_BONUS,
        wordText: state.lastLearnedWord?.word,
      }));
    } else if (totalLocked > prev.totalLocked) {
      soundEngine.playCorrect();
    } else if (errorSeq > prev.errorSeq) {
      soundEngine.playWrong();
    }

    prevRef.current = {
      levelId: state.level.id,
      completedCount: state.completedWordIds.length,
      errorSeq,
      status: state.status,
      totalLocked,
    };
  }, [
    state.level.id,
    state.completedWordIds.length,
    state.lastError?.seq,
    state.status,
    state.grid,
    state.lastLearnedWord?.word,
  ]);

  // Cleanup BGM on unmount
  useEffect(() => {
    return () => {
      soundEngine.stopBgm();
    };
  }, []);

  // 1-second timer while playing and menu is closed
  useEffect(() => {
    if (state.status !== 'playing' || menuOpen) return;
    const timer = window.setInterval(() => {
      dispatch({ type: 'TICK' });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.status, menuOpen]);

  // Keyboard shortcut: pressing A-Z picks the first matching unused tray tile
  useEffect(() => {
    if (state.status !== 'playing' || menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      const key = event.key.toUpperCase();
      if (!/^[A-Z]$/.test(key)) return;
      const matchingTile = state.tray.find(
        (tile) => !tile.used && tile.letter === key,
      );
      if (matchingTile) {
        soundEngine.unlockAndStartBgm();
        dispatch({ type: 'PLACE_TILE', tileId: matchingTile.id });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.status, state.tray, menuOpen]);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.unlockAndStartBgm();
    }
  };

  const handleStartLevel = (
    levelId: number,
    mode: GameMode,
    playerNames: [string] | [string, string],
  ) => {
    soundEngine.unlockAndStartBgm();
    const level = getLevelById(levelId) ?? LEVELS[0];
    setCelebration({ key: 0, bonusPoints: 0 });
    dispatch({ type: 'START_LEVEL', level, mode, playerNames });
    setMenuOpen(false);
  };

  const handleNextLevel = () => {
    soundEngine.unlockAndStartBgm();
    const currentIdx = LEVELS.findIndex((l) => l.id === state.level.id);
    const nextLevel = LEVELS[(currentIdx + 1) % LEVELS.length];
    setCelebration({ key: 0, bonusPoints: 0 });
    dispatch({ type: 'START_LEVEL', level: nextLevel });
  };

  const handleReplay = () => {
    soundEngine.unlockAndStartBgm();
    setCelebration({ key: 0, bonusPoints: 0 });
    dispatch({ type: 'START_LEVEL', level: state.level });
  };

  const handlePickTile = (tileId: string) => {
    soundEngine.unlockAndStartBgm();
    dispatch({ type: 'PLACE_TILE', tileId });
  };

  const handleUseHint = () => {
    soundEngine.unlockAndStartBgm();
    dispatch({ type: 'USE_HINT' });
  };

  const isGameOver = state.status !== 'playing';
  const resultHeadline = (() => {
    if (state.mode === 'pass-and-play') {
      if (state.winnerIndex === null) return '平手！勢均力敵！';
      return `${state.players[state.winnerIndex]?.name} 獲勝！`;
    }
    return state.status === 'won' ? '恭喜過關！' : '挑戰失敗，再試一次！';
  })();

  return (
    <div
      className="relative min-h-screen bg-gradient-to-b from-[#0b3b36] via-[#0f514a] to-[#1a2e2b] bg-cover bg-fixed bg-center px-3 py-4 text-amber-50 sm:py-6"
      style={{ backgroundImage: "url('/assets/stage-bg.jpg')" }}
    >
      {/* Subtle warm atmospheric scrim so the board & HUD pop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-stone-950/35 via-teal-950/20 to-stone-950/45"
      />

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-3.5">
        <TopHud
          levelId={state.level.id}
          levelTitle={state.level.title}
          mode={state.mode}
          players={state.players}
          activePlayerIndex={state.activePlayerIndex}
          elapsedSeconds={state.elapsedSeconds}
          hintsRemaining={state.hintsRemaining}
          muted={muted}
          onToggleMute={handleToggleMute}
          onUseHint={handleUseHint}
          onOpenMenu={() => setMenuOpen(true)}
        />

        <CrosswordBoard
          grid={state.grid}
          selectedCell={state.selectedCell}
          completedWordIds={state.completedWordIds}
          lastError={state.lastError}
          celebration={celebration}
          onSelectCell={(coord) => {
            soundEngine.unlockAndStartBgm();
            dispatch({ type: 'SELECT_CELL', coord });
          }}
        />

        <WordLearnToast
          word={state.lastLearnedWord}
          onDismiss={() => dispatch({ type: 'DISMISS_LEARN_TOAST' })}
        />

        <LetterTray
          tray={state.tray}
          disabled={isGameOver}
          onPickTile={handlePickTile}
        />
      </main>

      {/* Start / Mode / Level Modal */}
      <ModeSelectModal
        isOpen={menuOpen}
        currentMode={state.mode}
        currentLevelId={state.level.id}
        currentPlayerNames={state.players.map((p) => p.name)}
        levels={LEVELS}
        onStart={handleStartLevel}
        onClose={
          state.elapsedSeconds > 0 || state.completedWordIds.length > 0
            ? () => setMenuOpen(false)
            : undefined
        }
      />

      {/* End-of-Round Summary Overlay */}
      {isGameOver && !menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="回合結算"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="animate-tile-pop w-full max-w-md overflow-hidden rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-amber-50 to-stone-100 text-stone-800 shadow-2xl">
            <div
              className={`flex flex-col items-center px-5 py-4 text-center text-white ${
                state.status === 'won'
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600'
                  : 'bg-gradient-to-r from-rose-600 to-amber-700'
              }`}
            >
              {state.status === 'won' ? (
                <Trophy className="mb-1 h-10 w-10 text-amber-300 drop-shadow" />
              ) : (
                <Award className="mb-1 h-10 w-10 text-amber-200 drop-shadow" />
              )}
              <h2 className="text-xl font-black">{resultHeadline}</h2>
              <div className="mt-2 flex items-center gap-4 text-xs font-bold text-amber-100">
                {state.players.map((player, idx) => (
                  <span key={idx}>
                    {player.name}：{player.score} 分（剩 {player.lives} ❤）
                  </span>
                ))}
              </div>
            </div>

            {/* Vocabulary Review List */}
            <div className="space-y-3 p-4">
              <p className="text-xs font-extrabold tracking-wider text-stone-500 uppercase">
                本關單字複習
              </p>
              <ul className="max-h-56 space-y-2 overflow-y-auto pr-0.5">
                {state.level.words.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="text-sm font-black text-teal-800">
                          {entry.word}
                        </span>
                        <span className="font-mono text-[11px] text-stone-400">
                          {entry.phonetic}
                        </span>
                        <span className="text-xs font-bold text-emerald-700">
                          {entry.meaningZh}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-stone-500">
                        {entry.exampleEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglishWord(entry.word)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-300 text-amber-950 transition hover:bg-amber-200"
                      aria-label={`朗讀 ${entry.word}`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-stone-400 bg-stone-200 py-2.5 text-sm font-extrabold text-stone-800 transition hover:bg-stone-300 active:translate-y-0.5 active:border-b-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  再玩一次
                </button>
                <button
                  type="button"
                  onClick={handleNextLevel}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-emerald-800 bg-gradient-to-b from-emerald-400 to-emerald-600 py-2.5 text-sm font-extrabold text-white shadow transition hover:brightness-105 active:translate-y-0.5 active:border-b-2"
                >
                  下一關 →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
