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
      <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-stone-300 bg-white/70 px-5 py-4 text-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-stone-500">
          <EyeOff size={16} strokeWidth={1.5} className="text-stone-400" />
          <span>
            Lật thẻ để xem <strong>Phân tích Bộ thủ</strong> (đang ẩn để không lộ chữ Hán)
          </span>
        </div>
      </div>
    );
  }

  const items = analyzeWordRadicals(hanzi);
  if (items.length === 0) return null;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-amber-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <BookOpenCheck size={17} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-900">
              Phân tích Bộ thủ & Mẹo nhớ chữ{' '}
              <span className="font-hanzi font-semibold text-amber-700">部首拆字</span>
            </h3>
            <p className="text-[11px] text-stone-500">
              Nhấn vào từng chữ Hán để nghe phát âm riêng của chữ đó
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
          {items.length} chữ
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item, idx) => (
          <div
            key={`${item.char}-${idx}`}
            className="rounded-2xl border border-stone-200/80 bg-[#FAF7F2] p-3.5 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2.5">
              <button
                type="button"
                onClick={() => speakChinese(item.char, false)}
                title={`Nghe phát âm chữ ${item.char}`}
                className="group relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-stone-200 bg-white font-hanzi-serif text-3xl font-bold text-stone-900 shadow-2xs transition-all hover:border-red-300 hover:text-red-700 cursor-pointer"
              >
                {item.char}
                <Volume2
                  size={11}
                  strokeWidth={1.75}
                  className="absolute bottom-1 right-1 text-stone-300 group-hover:text-red-600 transition-colors"
                />
              </button>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-red-200/80 bg-red-50 px-2 py-0.5 text-xs">
                  <span className="font-hanzi text-sm font-bold text-red-700">
                    {item.radical}
                  </span>
                  <span className="font-bold text-red-800">
                    Bộ {item.radicalMeta.name}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">
                  Ý nghĩa bộ thủ: <strong className="text-stone-700">{item.radicalMeta.meaning}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-stone-200/70 pt-2 text-xs">
              <p className="text-stone-700">
                <span className="font-semibold text-stone-500">Cấu tạo: </span>
                <span className="font-hanzi font-medium text-stone-900">{item.parts}</span>
              </p>
              <p className="flex items-start gap-1.5 text-stone-600 leading-relaxed">
                <Lightbulb
                  size={14}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-amber-600"
                />
                <span>{item.note}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
