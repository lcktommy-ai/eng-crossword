import { Sparkles, Volume2, X } from 'lucide-react';
import type { WordEntry } from '../engine/types';

export interface WordLearnToastProps {
  word: WordEntry | null;
  onDismiss: () => void;
}

export function speakEnglishWord(text: string): void {
  try {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof window.SpeechSynthesisUtterance === 'undefined'
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore unavailable or blocked speech APIs
  }
}

export function WordLearnToast({ word, onDismiss }: WordLearnToastProps) {
  if (!word) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-tile-pop w-full rounded-2xl border-2 border-emerald-400 bg-gradient-to-r from-emerald-50 via-amber-50 to-emerald-50 p-3 text-stone-800 shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-lg font-black tracking-wide text-emerald-900">
                {word.word}
              </span>
              <span className="font-mono text-xs text-stone-500">
                {word.phonetic}
              </span>
              <span className="rounded-full bg-emerald-200 px-2 py-0.5 text-xs font-bold text-emerald-900">
                {word.meaningZh}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              “{word.exampleEn}”
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => speakEnglishWord(word.word)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow transition hover:bg-amber-300 active:scale-95"
            aria-label={`朗讀單字 ${word.word}`}
            title="朗讀發音"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-200 text-stone-600 transition hover:bg-stone-300 active:scale-95"
            aria-label="關閉學習小卡"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
