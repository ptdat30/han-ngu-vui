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
    TOPICS.find((t) => t.id === id)?.shortName ?? id;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-main)]">
            Sổ Tay Từ Vựng <span className="font-hanzi text-[var(--accent)]">词典</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Tra cứu 383 từ Boya 1 theo Hán tự, Pinyin, Tiếng Việt hoặc âm Hán Việt.
          </p>
        </div>
        <div className="text-xs sm:text-sm font-bold text-[var(--text-muted)]">
          Hiển thị <span className="text-[var(--accent)]">{filteredWords.length}</span> /{' '}
          {VOCABULARY.length} từ
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-3xl kawaii-card p-4 space-y-3.5">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm: 你好, ni hao, xin chào, sinh nhật..."
              className="w-full rounded-2xl border border-[var(--border-card)] bg-[var(--bg-soft)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-soft)] p-1">
              <Filter size={13} strokeWidth={1.75} className="ml-1.5 text-[var(--text-muted)]" />
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 1, label: '1–5' },
                  { id: 2, label: '6–10' },
                  { id: 3, label: '11–15' },
                ] as const
              ).map((unit) => (
                <button
                  key={String(unit.id)}
                  type="button"
                  onClick={() => setUnitFilter(unit.id)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    unitFilter === unit.id
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {unit.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyMastered((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                onlyMastered
                  ? 'border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)]'
              }`}
            >
              <CheckCircle2 size={14} strokeWidth={1.75} />
              <span>Đã thuộc</span>
            </button>
          </div>
        </div>

        <TopicFilterBar />
      </div>

      {/* Results */}
      {filteredWords.length === 0 ? (
        <div className="rounded-3xl kawaii-card py-14 text-center">
          <p className="font-hanzi text-3xl text-[var(--text-muted)]">没有找到</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Không tìm thấy từ phù hợp. Hãy thử từ khóa khác nhé!
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredWords.map((word) => {
            const isMastered = masteredIds.includes(word.id);
            return (
              <div
                key={word.id}
                className="flex flex-col justify-between rounded-3xl kawaii-card p-4"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <HanziDisplay
                        hanzi={word.hanzi}
                        tones={word.tones}
                        colorize={colorizeTones}
                        className="text-3xl"
                      />
                      <span className="text-sm sm:text-base font-bold text-[var(--accent)]">
                        {word.pinyin}
                      </span>
                      <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-text)]">
                        {getTopicName(word.category)}
                      </span>
                    </div>
                    <p className="text-base font-extrabold text-[var(--text-main)]">{word.vietnamese}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Hán Việt: <strong className="text-[var(--text-main)]">{word.hanViet}</strong>
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <AudioButton text={word.hanzi} size="sm" showSlowOption />
                    <button
                      type="button"
                      onClick={() => toggleMastered(word.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer border ${
                        isMastered
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--border-strong)]'
                          : 'bg-[var(--bg-soft)] text-[var(--text-muted)] border-[var(--border-card)]'
                      }`}
                    >
                      {isMastered ? (
                        <>
                          <CheckCircle2 size={12} strokeWidth={1.75} />
                          <span>Đã thuộc</span>
                        </>
                      ) : (
                        <>
                          <Circle size={12} strokeWidth={1.75} />
                          <span>Đánh dấu</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-3 rounded-2xl kawaii-soft px-3.5 py-2.5 flex items-start justify-between gap-2">
                  <div className="space-y-0.5 text-xs">
                    <p className="font-hanzi text-sm font-semibold text-[var(--text-main)]">
                      {word.example.hanzi}
                    </p>
                    <p className="text-[var(--accent)] font-medium">{word.example.pinyin}</p>
                    <p className="text-[var(--text-muted)]">{word.example.vietnamese}</p>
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
