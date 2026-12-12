import { TOPICS } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import type { TopicId } from '../../types/chinese';

interface TopicFilterBarProps {
  onTopicChange?: (topic: TopicId | 'all') => void;
}

export function TopicFilterBar({ onTopicChange }: TopicFilterBarProps) {
  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const setSelectedTopic = useLearningStore((s) => s.setSelectedTopic);

  const activeMeta =
    selectedTopic === 'all'
      ? null
      : TOPICS.find((t) => t.id === selectedTopic) ?? null;

  const handleSelect = (topic: TopicId | 'all') => {
    setSelectedTopic(topic);
    onTopicChange?.(topic);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSelect('all')}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
            selectedTopic === 'all'
              ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
              : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900'
          }`}
        >
          Tất cả (Bài 1–15)
        </button>

        {TOPICS.map((topic) => {
          const active = selectedTopic === topic.id;
          return (
            <button
              key={topic.id}
              type="button"
              title={`${topic.name} (${topic.hanzi})`}
              onClick={() => handleSelect(topic.id)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                active
                  ? 'bg-red-700 text-white border-red-700 shadow-2xs'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-red-200 hover:text-red-700'
              }`}
            >
              <span>{topic.shortName}</span>
            </button>
          );
        })}
      </div>

      {activeMeta ? (
        <div className="flex flex-wrap items-baseline gap-2 rounded-xl border border-red-100 bg-red-50/50 px-3.5 py-2 text-xs">
          <span className="font-bold text-red-800">{activeMeta.name}</span>
          <span className="font-hanzi font-semibold text-stone-800">
            {activeMeta.hanzi}
          </span>
          <span className="text-stone-500">({activeMeta.pinyin})</span>
          <span className="hidden sm:inline text-stone-400">·</span>
          <span className="text-stone-600">{activeMeta.description}</span>
        </div>
      ) : null}
    </div>
  );
}
