import { TOPICS } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import type { TopicId } from '../../types/chinese';

interface TopicFilterBarProps {
  onTopicChange?: (topic: TopicId | 'all') => void;
}

export function TopicFilterBar({ onTopicChange }: TopicFilterBarProps) {
  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const setSelectedTopic = useLearningStore((s) => s.setSelectedTopic);

  const handleSelect = (topic: TopicId | 'all') => {
    setSelectedTopic(topic);
    onTopicChange?.(topic);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => handleSelect('all')}
        className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
          selectedTopic === 'all'
            ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
            : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900'
        }`}
      >
        Tất cả chủ đề
      </button>

      {TOPICS.map((topic) => {
        const active = selectedTopic === topic.id;
        return (
          <button
            key={topic.id}
            type="button"
            onClick={() => handleSelect(topic.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
              active
                ? 'bg-red-700 text-white border-red-700 shadow-sm'
                : 'bg-white text-stone-600 border-stone-200 hover:border-red-200 hover:text-red-700'
            }`}
          >
            <span className="font-hanzi text-sm">{topic.hanzi}</span>
            <span>{topic.name}</span>
          </button>
        );
      })}
    </div>
  );
}
