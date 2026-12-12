import { motion } from 'framer-motion';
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
        ? 'h-11 px-4.5 text-sm gap-2'
        : 'h-9 px-3.5 text-xs gap-1.5';

  const iconSize = size === 'lg' ? 18 : 15;

  return (
    <div className="inline-flex items-center gap-1.5">
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={(e) => {
          e.stopPropagation();
          speakChinese(text, false);
        }}
        title="Nghe phát âm chuẩn"
        className={`inline-flex items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] font-bold text-[var(--accent-text)] transition-all hover:brightness-95 cursor-pointer ${sizeClass}`}
      >
        <Volume2 size={iconSize} strokeWidth={1.75} />
        {label ? <span>{label}</span> : null}
      </motion.button>

      {showSlowOption ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={(e) => {
            e.stopPropagation();
            speakChinese(text, true);
          }}
          title="Nghe phát âm chậm"
          className={`inline-flex items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] font-semibold text-[var(--text-muted)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-main)] cursor-pointer ${sizeClass}`}
        >
          <Turtle size={iconSize} strokeWidth={1.5} />
          <span className="hidden sm:inline">Chậm</span>
        </motion.button>
      ) : null}
    </div>
  );
}
