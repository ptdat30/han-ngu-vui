import { motion } from 'framer-motion';
import { BookOpenCheck, EyeOff, Lightbulb, Volume2 } from 'lucide-react';
import { analyzeWordRadicals } from '../../data/charRadicals';
import { speakChinese } from '../../utils/speech';

interface RadicalBreakdownPanelProps {
  hanzi: string;
  locked?: boolean;
}

export function RadicalBreakdownPanel({
  hanzi,
  locked = false,
}: RadicalBreakdownPanelProps) {
  if (locked) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/70 px-5 py-4 text-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
          <EyeOff size={16} strokeWidth={1.75} className="text-[var(--accent)]" />
          <span>
            Lật thẻ để xem <strong className="text-[var(--text-main)]">Phân tích Bộ thủ</strong> (đang ẩn để không lộ chữ Hán)
          </span>
        </div>
      </div>
    );
  }

  const items = analyzeWordRadicals(hanzi);
  if (items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl rounded-[2rem] kawaii-card p-4 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-card)] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <BookOpenCheck size={18} strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[var(--text-main)]">
              Phân tích Bộ thủ & Mẹo nhớ{' '}
              <span className="font-hanzi font-bold text-[var(--accent)]">部首拆字</span>
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              Chạm vào từng chữ Hán để nghe phát âm riêng
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] border border-[var(--border-strong)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-text)]">
          {items.length} chữ
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item, idx) => (
          <div
            key={`${item.char}-${idx}`}
            className="rounded-2xl kawaii-soft p-3.5 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => speakChinese(item.char, false)}
                title={`Nghe phát âm chữ ${item.char}`}
                className="group relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] font-hanzi-serif text-3xl font-bold text-[var(--text-main)] shadow-2xs transition-all hover:border-[var(--border-strong)] hover:text-[var(--accent)] cursor-pointer"
              >
                {item.char}
                <Volume2
                  size={11}
                  strokeWidth={2}
                  className="absolute bottom-1 right-1 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors"
                />
              </motion.button>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs">
                  <span className="font-hanzi text-sm font-bold text-[var(--accent)]">
                    {item.radical}
                  </span>
                  <span className="font-extrabold text-[var(--accent-text)]">
                    Bộ {item.radicalMeta.name}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Ý nghĩa: <strong className="text-[var(--text-main)]">{item.radicalMeta.meaning}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-[var(--border-card)] pt-2 text-xs">
              <p className="text-[var(--text-muted)]">
                <span className="font-bold">Cấu tạo: </span>
                <span className="font-hanzi font-semibold text-[var(--text-main)]">{item.parts}</span>
              </p>
              <p className="flex items-start gap-1.5 text-[var(--text-muted)] leading-relaxed">
                <Lightbulb
                  size={14}
                  strokeWidth={1.75}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />
                <span>{item.note}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
