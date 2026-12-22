import { WavePlayer } from "@/components/ui/wave-player";

export default function Example() {
  return (
    <WavePlayer
      src="/sounds/harbour-morning.mp3"
      title="Harbour Morning"
      detail="A short tune for plucked strings"
      className="max-w-lg"
    />
  );
}
