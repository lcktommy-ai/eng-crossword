import { Star } from 'lucide-react';

export interface StarBurstOverlayProps {
  burstKey: number;
  bonusPoints: number;
  wordText?: string;
}

const STAR_VECTORS: ReadonlyArray<{ tx: string; ty: string; delay: string; size: string; rot: string }> = [
  { tx: '-88px', ty: '-72px', delay: '0ms', size: 'h-7 w-7', rot: '-35deg' },
  { tx: '-42px', ty: '-104px', delay: '40ms', size: 'h-8 w-8', rot: '25deg' },
  { tx: '12px', ty: '-112px', delay: '20ms', size: 'h-9 w-9', rot: '-18deg' },
  { tx: '66px', ty: '-88px', delay: '60ms', size: 'h-7 w-7', rot: '40deg' },
  { tx: '96px', ty: '-44px', delay: '30ms', size: 'h-6 w-6', rot: '-25deg' },
  { tx: '-102px', ty: '-18px', delay: '50ms', size: 'h-6 w-6', rot: '32deg' },
  { tx: '-56px', ty: '-36px', delay: '70ms', size: 'h-5 w-5', rot: '-40deg' },
  { tx: '58px', ty: '-26px', delay: '80ms', size: 'h-5 w-5', rot: '48deg' },
];

export function StarBurstOverlay({
  burstKey,
  bonusPoints,
  wordText,
}: StarBurstOverlayProps) {
  if (burstKey === 0) return null;

  const isDouble = bonusPoints >= 60;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible"
    >
      {/* Radiating golden stars */}
      {STAR_VECTORS.map((vec, i) => (
        <span
          key={i}
          className="animate-star-burst absolute"
          style={
            {
              '--tx': vec.tx,
              '--ty': vec.ty,
              '--rot': vec.rot,
              animationDelay: vec.delay,
            } as React.CSSProperties
          }
        >
          <Star
            className={`${vec.size} fill-yellow-300 text-amber-500 drop-shadow-[0_0_8px_rgba(253,224,71,0.95)]`}
          />
        </span>
      ))}

      {/* Floating score & praise badge */}
      <div className="animate-score-float flex flex-col items-center">
        <div className="flex items-center gap-1.5 rounded-full border-2 border-yellow-200 bg-gradient-to-b from-amber-400 via-yellow-400 to-amber-500 px-4 py-1 text-amber-950 shadow-[0_6px_22px_rgba(251,191,36,0.75)]">
          <Star className="h-5 w-5 fill-white text-amber-700" />
          <span className="text-xl font-black tracking-wide">
            +{bonusPoints}
          </span>
        </div>
        <span className="mt-1 rounded-full bg-emerald-950/85 px-2.5 py-0.5 text-xs font-black tracking-widest text-yellow-300 uppercase shadow">
          {isDouble ? 'DOUBLE! AWESOME!' : wordText ? `${wordText} · GREAT!` : 'GREAT!'}
        </span>
      </div>
    </div>
  );
}
