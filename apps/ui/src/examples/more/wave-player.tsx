import { WavePlayer } from "@/components/ui/wave-player";

/** Moments: `marks` puts a dot under the bars, and a button that jumps there. Useful for podcasts, lessons and interviews. */
export function Moments() {
  return (
    <WavePlayer
      src="/sounds/harbour-morning.mp3"
      title="Harbour Morning"
      detail="With its four parts"
      className="max-w-lg"
      marks={[
        { at: 0, label: "Alone" },
        { at: 6.3, label: "Together" },
        { at: 12.3, label: "Quiet again" },
        { at: 15.3, label: "Ending" },
      ]}
    />
  );
}

const PEAKS = [
  0.18, 0.16, 0.13, 0.15, 0.11, 0.28, 0.21, 0.18, 0.24, 0.16, 0.65, 0.38, 0.37, 0.42, 0.42, 0.9,
  0.66, 0.54, 0.7, 0.54, 0.31, 0.16, 0.16, 0.19, 0.15, 0.82, 0.58, 0.45, 0.48, 0.52, 0.92, 0.61,
  0.6, 0.71, 0.6, 0.81, 0.58, 0.31, 0.13, 0.07,
];

/** Bars you already know: Run `readPeaks(src)` once, save the numbers, and pass them as `peaks`. The bars show at once, and nothing big loads until someone presses play. */
export function KnownBars() {
  return (
    <WavePlayer
      src="/sounds/harbour-morning.mp3"
      title="Voice note"
      detail="From Ada, 09:14"
      peaks={PEAKS}
      className="max-w-xs"
    />
  );
}
