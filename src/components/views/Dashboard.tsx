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
  BookOpen,
} from 'lucide-react';
import { TOPICS, VOCABULARY } from '../../data/vocabulary';
import { getLevelInfo, useLearningStore } from '../../store/useLearningStore';
import { TONE_STYLES } from '../../utils/toneColors';
import type { GameModeId, TopicId } from '../../types/chinese';

interface GameCardConfig {
  id: GameModeId;
  title: string;
  hanzi: string;
  pinyin: string;
  description: string;
  badge: string;
  icon: typeof Layers;
  accentBg: string;
  accentText: string;
}

const GAME_CARDS: GameCardConfig[] = [
  {
    id: 'flashcards',
    title: 'Thẻ Ghi Nhớ 3D',
    hanzi: '闪卡记忆',
    pinyin: 'shǎnkǎ jìyì',
    description: 'Lật thẻ tương tác xem Hán tự, Pinyin, nghĩa Tiếng Việt, âm Hán Việt và ví dụ thực tế.',
    badge: 'Học từ mới',
    icon: Layers,
    accentBg: 'bg-red-50 border-red-200',
    accentText: 'text-red-700',
  },
  {
    id: 'quiz',
    title: 'Trắc Nghiệm Tốc Độ',
    hanzi: '极速测验',
    pinyin: 'jísù cèyàn',
    description: '3 chế độ chơi: Đọc Hán tự, Dịch Tiếng Việt và Nghe phát âm. Tích chuỗi Combo nhận điểm gấp đôi!',
    badge: 'Phản xạ nhanh',
    icon: Zap,
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-700',
  },
  {
    id: 'match',
    title: 'Ghép Đôi Thần Tốc',
    hanzi: '汉字配对',
    pinyin: 'Hànzì pèiduì',
    description: 'Ghép nhanh các cặp Hán tự với nghĩa Tiếng Việt hoặc Pinyin trước khi hết giờ.',
    badge: 'Trò chơi trí nhớ',
    icon: Grid2x2,
    accentBg: 'bg-teal-50 border-teal-200',
    accentText: 'text-teal-700',
  },
  {
    id: 'tones',
    title: 'Luyện 4 Thanh Điệu',
    hanzi: '声调大师',
    pinyin: 'shēngdiào dàshī',
    description: 'Nghe phát âm chuẩn và nhận diện chính xác Thanh 1, 2, 3, 4 với biểu đồ cao độ trực quan.',
    badge: 'Chuẩn phát âm',
    icon: AudioLines,
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
  },
  {
    id: 'sentence',
    title: 'Ghép Câu & Gõ Pinyin',
    hanzi: '趣味造句',
    pinyin: 'qùwèi zàojù',
    description: 'Sắp xếp các mảnh từ Hán tự thành câu hoàn chỉnh theo nghĩa Tiếng Việt hoặc thử thách gõ Pinyin.',
    badge: 'Ngữ pháp & Giao tiếp',
    icon: Puzzle,
    accentBg: 'bg-emerald-50 border-emerald-200',
    accentText: 'text-emerald-700',
  },
  {
    id: 'writing',
    title: 'Tập Viết Hán Tự',
    hanzi: '汉字书写',
    pinyin: 'Hànzì shūxiě',
    description: 'Luyện tô nét chữ Hán trên khung ô chữ Mễ (米字格) truyền thống với bút lông kỹ thuật số.',
    badge: 'Nhớ mặt chữ',
    icon: PenTool,
    accentBg: 'bg-rose-50 border-rose-200',
    accentText: 'text-rose-700',
  },
];

export function Dashboard() {
  const setActiveMode = useLearningStore((s) => s.setActiveMode);
  const setSelectedTopic = useLearningStore((s) => s.setSelectedTopic);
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
    <div className="space-y-10 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-10 shadow-xs">
        <div className="pointer-events-none absolute -right-10 -top-12 select-none font-hanzi-serif text-[180px] sm:text-[240px] font-bold leading-none text-red-700/[0.05]">
          汉语
        </div>

        <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
              <span>Giáo trình Hán ngữ BOYA · Sơ cấp Tập 1 (Bài 1–15)</span>
              <span>·</span>
              <span>{totalWords} từ vựng chuẩn có phát âm</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900 leading-tight">
              Học Tiếng Trung dễ dàng và thú vị qua{' '}
              <span className="text-red-700">6 chế độ trò chơi</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed">
              Mỗi bài học đều tích hợp đầy đủ <strong className="text-stone-900">Hán tự</strong>,{' '}
              <strong className="text-stone-900">Pinyin tô màu thanh điệu</strong>,{' '}
              <strong className="text-stone-900">nghĩa Tiếng Việt</strong>, âm Hán Việt và phát âm chuẩn giúp bạn nhớ lâu tự nhiên.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveMode('quiz')}
                className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-red-800 active:scale-95 cursor-pointer"
              >
                <Zap size={17} strokeWidth={1.5} />
                <span>Chơi Trắc Nghiệm Ngay</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('flashcards')}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition-all hover:bg-stone-50 active:scale-95 cursor-pointer"
              >
                <Layers size={17} strokeWidth={1.5} />
                <span>Học Thẻ Ghi Nhớ</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('dictionary')}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 cursor-pointer"
              >
                <BookOpen size={17} strokeWidth={1.5} />
                <span>Tra cứu từ điển</span>
              </button>
            </div>
          </div>

          {/* Player Progress Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                    Cấp độ hiện tại
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <h2 className="text-xl font-bold text-stone-900">
                      Lv.{levelInfo.level} · {levelInfo.title}
                    </h2>
                    <span className="font-hanzi text-sm font-semibold text-red-700">
                      {levelInfo.hanziTitle}
                    </span>
                  </div>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Trophy size={22} strokeWidth={1.5} />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-600">{xp} XP</span>
                  <span className="text-stone-500">Mục tiêu: {levelInfo.nextLevelXp} XP</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-500"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-xl border border-stone-200/80 bg-white p-3 text-center">
                  <p className="text-lg font-bold text-stone-900">
                    {masteredCount}/{totalWords}
                  </p>
                  <p className="text-[11px] text-stone-500">Từ đã thuộc</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white p-3 text-center">
                  <p className="text-lg font-bold text-amber-700">{bestQuizScore}</p>
                  <p className="text-[11px] text-stone-500">Kỷ lục Quiz</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white p-3 text-center">
                  <p className="text-lg font-bold text-teal-700">
                    {bestMatchTimeSec !== null ? `${bestMatchTimeSec}s` : '--'}
                  </p>
                  <p className="text-[11px] text-stone-500">Ghép đôi nhanh</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Game Modes Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
              Chọn chế độ chơi & luyện tập
            </h2>
            <p className="text-sm text-stone-500">
              Mỗi chế độ rèn luyện một kỹ năng khác nhau: nhớ mặt chữ, nghe thanh điệu, phản xạ nghĩa và viết chữ.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => setActiveMode(card.id)}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-red-300 hover:shadow-md cursor-pointer"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${card.accentBg} ${card.accentText}`}
                    >
                      <Icon size={22} strokeWidth={1.5} />
                    </div>
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
                      {card.badge}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-base font-bold text-stone-900 group-hover:text-red-700 transition-colors">
                        {card.title}
                      </h3>
                      <span className="font-hanzi text-xs font-medium text-stone-400">
                        {card.hanzi}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3 text-xs font-semibold text-red-700">
                  <span className="text-stone-400 font-normal">{card.pinyin}</span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Bắt đầu <ArrowRight size={14} strokeWidth={1.5} />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Tone Color Guide Strip */}
      <section className="rounded-2xl border border-stone-200/80 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-stone-900">
            Quy ước màu 4 thanh điệu tiếng Trung (Pinyin & Hán tự)
          </h3>
          <span className="text-xs text-stone-500">
            Giúp não bộ ghi nhớ thanh điệu bằng màu sắc trực quan
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((tone) => {
            const style = TONE_STYLES[tone];
            return (
              <div
                key={tone}
                className={`flex items-center gap-3 rounded-xl border p-3 ${style.bgClass} ${style.borderClass}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white font-bold text-lg shadow-2xs ${style.textClass}`}
                >
                  {style.mark}
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-bold ${style.textClass}`}>{style.label}</p>
                  <p className="text-[11px] text-stone-600 truncate">{style.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Boya 1 Lesson Decks (Bài 1 - Bài 15) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
            Giáo trình Hán ngữ Boya Sơ cấp 1 (Bài 1 – Bài 15)
          </h2>
          <p className="text-sm text-stone-500">
            博雅汉语·初级起步篇 I (Phiên bản thứ 2) — Chọn một bài học để luyện thẻ nhớ và trò chơi theo đúng tiến trình sách.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((topic) => {
            const topicWords = VOCABULARY.filter((w) => w.category === topic.id);
            const topicMastered = topicWords.filter((w) => masteredIds.includes(w.id)).length;
            const pct = Math.round((topicMastered / topicWords.length) * 100);

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleOpenTopic(topic.id)}
                className="group rounded-2xl border border-stone-200/90 bg-white p-4 text-left transition-all hover:border-red-300 hover:shadow-sm cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-hanzi text-xl font-bold text-stone-900 group-hover:text-red-700 transition-colors">
                    {topic.hanzi}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${topic.badgeClass}`}
                  >
                    {topic.shortName} · {topicWords.length} từ
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-stone-400">{topic.pinyin}</p>
                <h3 className="mt-1 text-sm font-bold text-stone-900">{topic.name}</h3>
                <p className="mt-1 text-xs text-stone-500 line-clamp-2">{topic.description}</p>

                <div className="mt-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 text-stone-500">
                      <CheckCircle2 size={12} strokeWidth={1.5} className="text-teal-600" />
                      Đã thuộc {topicMastered}/{topicWords.length}
                    </span>
                    <span className="font-semibold text-stone-700">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
