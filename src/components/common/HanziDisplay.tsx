import { getToneTextColor } from '../../utils/toneColors';

interface HanziDisplayProps {
  hanzi: string;
  tones: number[];
  colorize: boolean;
  className?: string;
}

export function HanziDisplay({
  hanzi,
  tones,
  colorize,
  className = 'text-5xl',
}: HanziDisplayProps) {
  const chars = Array.from(hanzi);

  return (
    <span className={`font-hanzi font-bold tracking-wide inline-flex items-baseline ${className}`}>
      {chars.map((char, index) => {
        const tone = tones[index] ?? 5;
        return (
          <span key={`${char}-${index}`} className={getToneTextColor(tone, colorize)}>
            {char}
          </span>
        );
      })}
    </span>
  );
}
