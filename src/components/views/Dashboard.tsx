import { motion } from 'framer-motion';
import {
  Layers,
  Zap,
  Grid2x2,
  AudioLines,
  Puzzle,
  PenTool,
  ArrowRight,
  Trophy,
  CheckCircle2,
  Heart,
  Sparkles,
  Lock,
} from 'lucide-react';
import { TOPICS, VOCABULARY } from '../../data/vocabulary';
import { getLevelInfo, useLearningStore } from '../../store/useLearningStore';
import { TONE_STYLES } from '../../utils/toneColors';
import { ThemeMascot } from '../common/ThemeMascot';
import { CaSecretGallery } from './CaSecretGallery';
import type { GameModeId, TopicId } from '../../types/chinese';

interface GameCardConfig {
  id: GameModeId;
  title: string;
  hanzi: string;
  pinyin: string;
  description: string;
  badge: string;
  icon: typeof Layers;
  gradient: string;
}

const GAME_CARDS: GameCardConfig[] = [
  {
    id: 'flashcards',
    title: 'Thẻ Ghi Nhớ 3D',
    hanzi: '闪卡记忆',
    pinyin: 'shǎnkǎ jìyì',
    description: 'Lật thẻ 2 chiều Trung↔Việt, kèm phân tích Bộ thủ 410 chữ & phát âm chuẩn.',
    badge: 'Có Bộ Thủ',
    icon: Layers,
    gradient: 'from-pink-500 to-rose-500',
  },
  {
    id: 'quiz',
    title: 'Trắc Nghiệm Tốc Độ',
    hanzi: '极速测验',
    pinyin: 'jísù cèyàn',
    description: '3 chế độ Hán→Việt, Việt→Hán & Nghe chọn từ. Tích chuỗi Combo x3 điểm!',
    badge: 'Phản xạ nhanh',
    icon: Zap,
    gradient: 'from-fuchsia-500 to-pink-500',
  },
  {
    id: 'match',
    title: 'Ghép Đôi Thần Tốc',
    hanzi: '汉字配对',
    pinyin: 'Hànzì pèiduì',
    description: 'Ghép nhanh cặp Hán tự với Tiếng Việt hoặc Pinyin và phá kỷ lục thời gian.',
    badge: 'Trò chơi trí nhớ',
    icon: Grid2x2,
    gradient: 'from-rose-400 to-pink-600',
  },
  {
    id: 'tones',
    title: 'Luyện 4 Thanh Điệu',
    hanzi: '声调大师',
    pinyin: 'shēngdiào dàshī',
    description: 'Nghe phát âm chuẩn và chọn đúng Thanh 1, 2, 3, 4 cùng biểu đồ cao độ.',
    badge: 'Chuẩn phát âm',
    icon: AudioLines,
    gradient: 'from-purple-500 to-fuchsia-500',
  },
  {
    id: 'sentence',
    title: 'Ghép Câu & Gõ Pinyin',
    hanzi: '趣味造句',
    pinyin: 'qùwèi zàojù',
    description: 'Sắp xếp câu giao tiếp chuẩn từng bài Boya 1 hoặc thử thách gõ Pinyin.',
    badge: 'Ngữ pháp Boya',
    icon: Puzzle,
    gradient: 'from-pink-500 to-purple-500',
  },
  {
    id: 'writing',
    title: 'Tập Viết Hán Tự',
    hanzi: '汉字书写',
    pinyin: 'Hànzì shūxiě',
    description: 'Tô chữ Hán mượt bằng ngón tay hoặc chuột trên khung ô chữ Mễ (米字格).',
    badge: 'Nhớ mặt chữ',
    icon: PenTool,
    gradient: 'from-rose-500 to-fuchsia-500',
  },
];

export function Dashboard() {
  const setActiveMode = useLearningStore((s) => s.setActiveMode);
  const setSelectedTopic = useLearningStore((s) => s.setSelectedTopic);
  const theme = useLearningStore((s) => s.theme);
  const caUnlocked = useLearningStore((s) => s.caUnlocked);
  const requestTheme = useLearningStore((s) => s.requestTheme);
  const xp = useLearningStore((s) => s.xp);
  const masteredIds = useLearningStore((s) => s.masteredIds);
  const bestQuizScore = useLearningStore((s) => s.bestQuizScore);
  const bestMatchTimeSec = useLearningStore((s) => s.bestMatchTimeSec);

  const levelInfo = getLevelInfo(xp);
  const totalWords = VOCABULARY.length;
  const masteredCount = masteredIds.length;

  const handleOpenTopic = (topicId: TopicId) => {
    setSelectedTopic(topicId);
    setActiveMode('flashcards');
  };

  return (
    <div className="space-y-7 sm:space-y-9">
      {/* Kawaii Hero Card */}
      <section className="relative overflow-hidden rounded-[2rem] kawaii-card p-5 sm:p-8">
        {/* Decorative soft blobs */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-pink-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-10 -bottom-12 h-44 w-44 rounded-full bg-fuchsia-400/15 blur-3xl" />

        <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1 text-[11px] sm:text-xs font-bold text-[var(--accent-text)]">
                <Sparkles size={13} strokeWidth={1.75} />
                Boya Sơ cấp 1 · Bài 1–15 ({totalWords} từ)
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <motion.div
                key={theme}
                initial={{ rotate: -10, scale: 0.85 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-soft)] shadow-sm"
              >
                <ThemeMascot theme={theme} size={62} />
              </motion.div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-main)] leading-tight">
                  Học Tiếng Trung thật vui cùng{' '}
                  <span
                    className={`bg-clip-text text-transparent ${
                      theme === 'ca'
                        ? 'bg-gradient-to-r from-sky-500 to-pink-500'
                        : 'bg-gradient-to-r from-pink-500 to-fuchsia-500'
                    }`}
                  >
                    {theme === 'kitty'
                      ? 'Hello Kitty'
                      : theme === 'kuromi'
                        ? 'Kuromi'
                        : 'Em Mèo Cá 🐟'}
                  </span>
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">
                  Đầy đủ Hán tự · Pinyin · Tiếng Việt · Bộ thủ · Phát âm chuẩn
                </p>
              </div>
            </div>

            {/* Theme Selector Cards (Hello Kitty vs Kuromi vs Em Mèo Cá) */}
            <div className="grid grid-cols-3 gap-2 pt-1 max-w-lg">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => requestTheme('kitty')}
                className={`flex items-center gap-2 rounded-2xl border-2 p-2 text-left transition-all cursor-pointer ${
                  theme === 'kitty'
                    ? 'border-pink-500 bg-pink-50/90 shadow-sm'
                    : 'border-[var(--border-card)] bg-[var(--bg-soft)] opacity-85 hover:opacity-100'
                }`}
              >
                <ThemeMascot theme="kitty" size={30} className="shrink-0" />
                <div className="min-w-0">
                  <p className={`text-[11px] sm:text-xs font-extrabold truncate ${theme === 'kitty' ? 'text-pink-700' : 'text-[var(--text-main)]'}`}>
                    Kitty
                  </p>
                  <p className={`text-[9px] sm:text-[10px] truncate ${theme === 'kitty' ? 'text-pink-500' : 'text-[var(--text-muted)]'}`}>
                    Hồng dâu
                  </p>
                </div>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => requestTheme('kuromi')}
                className={`flex items-center gap-2 rounded-2xl border-2 p-2 text-left transition-all cursor-pointer ${
                  theme === 'kuromi'
                    ? 'border-fuchsia-400 bg-fuchsia-950/60 shadow-sm'
                    : 'border-[var(--border-card)] bg-[var(--bg-soft)] opacity-85 hover:opacity-100'
                }`}
              >
                <ThemeMascot theme="kuromi" size={30} className="shrink-0" />
                <div className="min-w-0">
                  <p className={`text-[11px] sm:text-xs font-extrabold truncate ${theme === 'kuromi' ? 'text-pink-300' : 'text-[var(--text-main)]'}`}>
                    Kuromi
                  </p>
                  <p className={`text-[9px] sm:text-[10px] truncate ${theme === 'kuromi' ? 'text-fuchsia-300' : 'text-[var(--text-muted)]'}`}>
                    Hồng tím
                  </p>
                </div>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => requestTheme('ca')}
                className={`relative flex items-center gap-2 rounded-2xl border-2 p-2 text-left transition-all cursor-pointer ${
                  theme === 'ca'
                    ? 'border-sky-400 bg-sky-50 shadow-sm'
                    : 'border-[var(--border-card)] bg-[var(--bg-soft)] opacity-85 hover:opacity-100'
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src="./ca/ca-1.jpg"
                    alt="Em Mèo Cá"
                    className={`h-[30px] w-[30px] rounded-xl object-cover border border-sky-300 ${
                      !caUnlocked ? 'blur-[2px] brightness-75' : ''
                    }`}
                  />
                  {!caUnlocked ? (
                    <Lock
                      size={12}
                      strokeWidth={2.5}
                      className="absolute inset-0 m-auto text-white drop-shadow"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className={`text-[11px] sm:text-xs font-extrabold truncate ${theme === 'ca' ? 'text-sky-700' : 'text-[var(--text-main)]'}`}>
                    Mèo Cá
                  </p>
                  <p className={`text-[9px] sm:text-[10px] truncate ${theme === 'ca' ? 'text-sky-500' : 'text-[var(--text-muted)]'}`}>
                    {caUnlocked ? 'Bí mật 🐟' : 'Có mật khẩu'}
                  </p>
                </div>
              </motion.button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveMode('flashcards')}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-pink-500/25 transition-all hover:brightness-105 cursor-pointer"
              >
                <Layers size={17} strokeWidth={1.75} />
                <span>Học Thẻ Ghi Nhớ</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveMode('quiz')}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-card)] px-5 py-2.5 text-xs sm:text-sm font-bold text-[var(--accent-text)] transition-all hover:bg-[var(--accent-soft)] cursor-pointer"
              >
                <Zap size={17} strokeWidth={1.75} />
                <span>Chơi Trắc Nghiệm</span>
              </motion.button>
            </div>
          </div>

          {/* Player Progress Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl kawaii-soft p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Hành trình học tập
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-[var(--text-main)]">
                      Lv.{levelInfo.level} · {levelInfo.title}
                    </h2>
                    <span className="font-hanzi text-sm font-bold text-[var(--accent)]">
                      {levelInfo.hanziTitle}
                    </span>
                  </div>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-fuchsia-500 text-white shadow-sm">
                  <Trophy size={21} strokeWidth={1.75} />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--accent-text)]">{xp} XP</span>
                  <span className="text-[var(--text-muted)]">Mục tiêu: {levelInfo.nextLevelXp} XP</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] p-0.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-pink-500 via-rose-400 to-fuchsia-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 text-center">
                  <p className="text-base sm:text-lg font-extrabold text-[var(--text-main)]">
                    {masteredCount}/{totalWords}
                  </p>
                  <p className="text-[10px] font-semibold text-[var(--text-muted)]">Từ đã thuộc</p>
                </div>
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 text-center">
                  <p className="text-base sm:text-lg font-extrabold text-pink-500">{bestQuizScore}</p>
                  <p className="text-[10px] font-semibold text-[var(--text-muted)]">Kỷ lục Quiz</p>
                </div>
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 text-center">
                  <p className="text-base sm:text-lg font-extrabold text-fuchsia-500">
                    {bestMatchTimeSec !== null ? `${bestMatchTimeSec}s` : '--'}
                  </p>
                  <p className="text-[10px] font-semibold text-[var(--text-muted)]">Ghép nhanh</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exclusive Secret Gallery when Em Mèo Cá theme is active */}
      {theme === 'ca' ? <CaSecretGallery /> : null}

      {/* 6 Game Modes Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-[var(--text-main)] flex items-center gap-2">
              <Heart size={20} strokeWidth={1.75} className="text-pink-500 fill-pink-500/20" />
              6 Chế độ trò chơi siêu cuốn
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Chạm để bắt đầu luyện nhớ mặt chữ, nghe thanh điệu và phản xạ ngay!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveMode(card.id)}
                className="group flex flex-col justify-between rounded-3xl kawaii-card p-4 sm:p-5 text-left cursor-pointer hover:border-[var(--border-strong)]"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-sm`}
                    >
                      <Icon size={21} strokeWidth={1.75} />
                    </div>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent-text)]">
                      {card.badge}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-base font-extrabold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                        {card.title}
                      </h3>
                      <span className="font-hanzi text-xs font-semibold text-[var(--text-muted)]">
                        {card.hanzi}
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-card)] pt-3 text-xs font-bold text-[var(--accent)]">
                  <span className="text-[var(--text-muted)] font-medium">{card.pinyin}</span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Chơi ngay <ArrowRight size={14} strokeWidth={2} />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Tone Color Guide */}
      <section className="rounded-3xl kawaii-card p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-1">
          <h3 className="text-sm font-extrabold text-[var(--text-main)]">
            Bảng màu 4 thanh điệu tiếng Trung
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">
            Màu sắc giúp nhớ thanh điệu siêu nhanh
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[1, 2, 3, 4].map((tone) => {
            const style = TONE_STYLES[tone];
            return (
              <div
                key={tone}
                className={`flex items-center gap-2.5 rounded-2xl border p-2.5 ${style.bgClass} ${style.borderClass}`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-card)] font-extrabold text-lg shadow-2xs ${style.textClass}`}
                >
                  {style.mark}
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-extrabold ${style.textClass}`}>{style.shortLabel}</p>
                  <p className="text-[10px] text-[var(--text-muted)] truncate">{style.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 15 Boya Lessons */}
      <section className="space-y-3.5">
        <div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-[var(--text-main)]">
            Giáo trình Boya Sơ cấp 1 (Bài 1 – Bài 15)
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            博雅汉语·初级起步篇 I — Chạm vào từng bài để học thẻ nhớ & bộ thủ.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((topic) => {
            const topicWords = VOCABULARY.filter((w) => w.category === topic.id);
            const topicMastered = topicWords.filter((w) => masteredIds.includes(w.id)).length;
            const pct = Math.round((topicMastered / topicWords.length) * 100);

            return (
              <motion.button
                key={topic.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => handleOpenTopic(topic.id)}
                className="group rounded-3xl kawaii-card p-4 text-left hover:border-[var(--border-strong)] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-hanzi text-xl font-bold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                    {topic.hanzi}
                  </span>
                  <span className="shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-text)]">
                    {topic.shortName} · {topicWords.length} từ
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[var(--accent)]">{topic.pinyin}</p>
                <h3 className="mt-0.5 text-sm font-extrabold text-[var(--text-main)]">{topic.name}</h3>
                <p className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2">{topic.description}</p>

                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                      <CheckCircle2 size={12} strokeWidth={1.75} className="text-pink-500" />
                      Đã thuộc {topicMastered}/{topicWords.length}
                    </span>
                    <span className="font-bold text-[var(--text-main)]">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
