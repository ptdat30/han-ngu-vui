import { useMemo, useState } from 'react';
import { Search, CheckCircle2, Circle, Filter } from 'lucide-react';
import { TOPICS, VOCABULARY } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import { AudioButton } from '../common/AudioButton';
import { HanziDisplay } from '../common/HanziDisplay';
import { TopicFilterBar } from '../common/TopicFilterBar';

export function DictionaryView() {
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [onlyMastered, setOnlyMastered] = useState(false);

  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const masteredIds = useLearningStore((s) => s.masteredIds);
  const toggleMastered = useLearningStore((s) => s.toggleMastered);
  const colorizeTones = useLearningStore((s) => s.colorizeTones);

  const filteredWords = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return VOCABULARY.filter((word) => {
      if (selectedTopic !== 'all' && word.category !== selectedTopic) return false;
      if (unitFilter === 1 && word.lessonNumber > 5) return false;
      if (unitFilter === 2 && (word.lessonNumber < 6 || word.lessonNumber > 10)) return false;
      if (unitFilter === 3 && word.lessonNumber < 11) return false;
      if (onlyMastered && !masteredIds.includes(word.id)) return false;

      if (!normalized) return true;
      return (
        word.hanzi.includes(normalized) ||
        word.pinyin.toLowerCase().includes(normalized) ||
        word.pinyinPlain.toLowerCase().includes(normalized) ||
        word.vietnamese.toLowerCase().includes(normalized) ||
        word.hanViet.toLowerCase().includes(normalized)
      );
    });
  }, [query, selectedTopic, unitFilter, onlyMastered, masteredIds]);

  const getTopicName = (id: string) =>
    TOPICS.find((t) => t.id === id)?.name ?? id;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Sổ Tay Từ Vựng <span className="font-hanzi text-red-700">词典</span>
          </h1>
          <p className="text-sm text-stone-500">
            Tra cứu theo Hán tự, Pinyin (có dấu hoặc không dấu), Tiếng Việt hoặc âm Hán Việt.
          </p>
        </div>
        <div className="text-sm font-medium text-stone-600">
          Hiển thị <span className="font-bold text-stone-900">{filteredWords.length}</span> /{' '}
          {VOCABULARY.length} từ
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-4 shadow-2xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm: 你好, ni hao, xin chào, cà phê..."
              className="w-full rounded-xl border border-stone-200 bg-[#FAF7F2] py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1">
              <Filter size={14} strokeWidth={1.5} className="ml-2 text-stone-400" />
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 1, label: 'Bài 1–5' },
                  { id: 2, label: 'Bài 6–10' },
                  { id: 3, label: 'Bài 11–15' },
                ] as const
              ).map((unit) => (
                <button
                  key={String(unit.id)}
                  type="button"
                  onClick={() => setUnitFilter(unit.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    unitFilter === unit.id
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {unit.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyMastered((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                onlyMastered
                  ? 'border-teal-300 bg-teal-50 text-teal-800'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              <CheckCircle2 size={15} strokeWidth={1.5} />
              <span>Chỉ từ đã thuộc</span>
            </button>
          </div>
        </div>

        <TopicFilterBar />
      </div>

      {/* Vocabulary Cards Grid */}
      {filteredWords.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-14 text-center">
          <p className="font-hanzi text-3xl text-stone-300">没有找到</p>
          <p className="mt-2 text-sm text-stone-500">
            Không tìm thấy từ vựng phù hợp. Hãy thử từ khóa hoặc bộ lọc khác!
          </p>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filteredWords.map((word) => {
            const isMastered = masteredIds.includes(word.id);
            return (
              <div
                key={word.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-4 transition-all hover:border-stone-300 hover:shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <HanziDisplay
                        hanzi={word.hanzi}
                        tones={word.tones}
                        colorize={colorizeTones}
                        className="text-3xl"
                      />
                      <span className="text-base font-semibold text-red-700">
                        {word.pinyin}
                      </span>
                      <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-stone-600">
                        Bài {word.lessonNumber}
                      </span>
                    </div>
                    <p className="text-base font-bold text-stone-900">{word.vietnamese}</p>
                    <p className="text-xs text-stone-500">
                      Âm Hán Việt: <span className="font-medium text-stone-700">{word.hanViet}</span> ·{' '}
                      <span>{getTopicName(word.category)}</span>
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <AudioButton text={word.hanzi} size="sm" showSlowOption />
                    <button
                      type="button"
                      onClick={() => toggleMastered(word.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        isMastered
                          ? 'bg-teal-50 text-teal-700 border border-teal-200'
                          : 'bg-stone-50 text-stone-500 border border-stone-200 hover:text-stone-800'
                      }`}
                    >
                      {isMastered ? (
                        <>
                          <CheckCircle2 size={13} strokeWidth={1.5} />
                          <span>Đã thuộc</span>
                        </>
                      ) : (
                        <>
                          <Circle size={13} strokeWidth={1.5} />
                          <span>Đánh dấu thuộc</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Example Sentence */}
                <div className="mt-3.5 rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 flex items-start justify-between gap-2">
                  <div className="space-y-0.5 text-xs">
                    <p className="font-hanzi text-sm font-medium text-stone-900">
                      {word.example.hanzi}
                    </p>
                    <p className="text-stone-500">{word.example.pinyin}</p>
                    <p className="text-stone-700">{word.example.vietnamese}</p>
                  </div>
                  <AudioButton text={word.example.hanzi} size="sm" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
