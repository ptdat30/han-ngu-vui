import { Volume2, Turtle } from 'lucide-react';
import { speakChinese } from '../../utils/speech';

interface AudioButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  showSlowOption?: boolean;
  label?: string;
}

export function AudioButton({
  text,
  size = 'md',
  showSlowOption = false,
  label,
}: AudioButtonProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-8 px-2.5 text-xs gap-1'
      : size === 'lg'
        ? 'h-11 px-4 text-sm gap-2'
        : 'h-9 px-3 text-xs gap-1.5';

  const iconSize = size === 'lg' ? 18 : 15;

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          speakChinese(text, false);
        }}
        title="Nghe phát âm chuẩn"
        className={`inline-flex items-center justify-center rounded-full border border-red-200 bg-red-50/80 font-medium text-red-700 transition-all hover:bg-red-100 hover:border-red-300 active:scale-95 cursor-pointer ${sizeClass}`}
      >
        <Volume2 size={iconSize} strokeWidth={1.5} />
        {label ? <span>{label}</span> : null}
      </button>

      {showSlowOption ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            speakChinese(text, true);
          }}
          title="Nghe phát âm chậm"
          className={`inline-flex items-center justify-center rounded-full border border-stone-200 bg-white font-medium text-stone-600 transition-all hover:bg-stone-100 hover:text-stone-900 active:scale-95 cursor-pointer ${sizeClass}`}
        >
          <Turtle size={iconSize} strokeWidth={1.5} />
          <span className="hidden sm:inline">Chậm</span>
        </button>
      ) : null}
    </div>
  );
}
