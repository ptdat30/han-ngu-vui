import { motion } from 'framer-motion';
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
    <div className="space-y-2.5">
      {/* Horizontal scroll on mobile, clean wrap on desktop */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible no-scrollbar">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => handleSelect('all')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
            selectedTopic === 'all'
              ? 'bg-[var(--accent)] text-white border-transparent shadow-sm'
              : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-card)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
          }`}
        >
          Tất cả (1–15)
        </motion.button>

        {TOPICS.map((topic) => {
          const active = selectedTopic === topic.id;
          return (
            <motion.button
              key={topic.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              title={`${topic.name} (${topic.hanzi})`}
              onClick={() => handleSelect(topic.id)}
              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
                active
                  ? 'bg-[var(--accent)] text-white border-transparent shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-card)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
              }`}
            >
              <span>{topic.shortName}</span>
            </motion.button>
          );
        })}
      </div>

      {activeMeta ? (
        <div className="flex flex-wrap items-baseline gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs">
          <span className="font-extrabold text-[var(--accent-text)]">{activeMeta.name}</span>
          <span className="font-hanzi font-bold text-[var(--text-main)]">
            {activeMeta.hanzi}
          </span>
          <span className="text-[var(--text-muted)]">({activeMeta.pinyin})</span>
          <span className="hidden sm:inline text-[var(--text-muted)]">·</span>
          <span className="text-[var(--text-muted)]">{activeMeta.description}</span>
        </div>
      ) : null}
    </div>
  );
}
