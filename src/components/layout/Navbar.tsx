import {
  Flame,
  Sparkles,
  BookOpen,
  Layers,
  Zap,
  Grid2x2,
  AudioLines,
  Puzzle,
  PenTool,
  LayoutGrid,
  Palette,
} from 'lucide-react';
import { getLevelInfo, useLearningStore } from '../../store/useLearningStore';
import type { GameModeId } from '../../types/chinese';

interface NavItem {
  id: GameModeId;
  label: string;
  hanzi: string;
  icon: typeof LayoutGrid;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Trang chủ', hanzi: '主页', icon: LayoutGrid },
  { id: 'flashcards', label: 'Thẻ nhớ', hanzi: '卡片', icon: Layers },
  { id: 'quiz', label: 'Trắc nghiệm', hanzi: '测验', icon: Zap },
  { id: 'match', label: 'Ghép đôi', hanzi: '配对', icon: Grid2x2 },
  { id: 'tones', label: 'Thanh điệu', hanzi: '声调', icon: AudioLines },
  { id: 'sentence', label: 'Ghép câu', hanzi: '造句', icon: Puzzle },
  { id: 'writing', label: 'Tập viết', hanzi: '写字', icon: PenTool },
  { id: 'dictionary', label: 'Từ điển', hanzi: '词典', icon: BookOpen },
];

export function Navbar() {
  const activeMode = useLearningStore((s) => s.activeMode);
  const setActiveMode = useLearningStore((s) => s.setActiveMode);
  const xp = useLearningStore((s) => s.xp);
  const streak = useLearningStore((s) => s.streak);
  const colorizeTones = useLearningStore((s) => s.colorizeTones);
  const toggleColorizeTones = useLearningStore((s) => s.toggleColorizeTones);

  const levelInfo = getLevelInfo(xp);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF7F2]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand Logo with Chinese Seal aesthetic */}
          <button
            type="button"
            onClick={() => setActiveMode('dashboard')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-700 text-white shadow-sm transition-transform group-hover:scale-105">
              <span className="font-hanzi-serif text-xl font-bold leading-none">汉</span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-stone-900">
                  Hán Ngữ Vui
                </span>
                <span className="hidden sm:inline font-hanzi text-xs font-medium text-red-700">
                  汉语乐学
                </span>
              </div>
              <p className="text-[11px] text-stone-500">
                Hán tự · Pinyin · Tiếng Việt
              </p>
            </div>
          </button>

          {/* Right Status Badges */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleColorizeTones}
              title="Bật/Tắt tô màu theo 4 thanh điệu"
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                colorizeTones
                  ? 'border-teal-200 bg-teal-50 text-teal-800'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              <Palette size={14} strokeWidth={1.5} />
              <span>Màu thanh điệu: {colorizeTones ? 'Bật' : 'Tắt'}</span>
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
              <Flame size={15} strokeWidth={1.5} className="text-amber-600" />
              <span>{streak} ngày</span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 shadow-2xs">
              <Sparkles size={15} strokeWidth={1.5} className="text-red-600" />
              <span>{xp} XP</span>
              <span className="hidden sm:inline text-stone-400">·</span>
              <span className="hidden sm:inline text-red-700">
                Lv.{levelInfo.level}
              </span>
            </div>
          </div>
        </div>

        {/* Mode Navigation Tabs */}
        <nav className="-mb-px flex items-center gap-1 overflow-x-auto pb-2 pt-1 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveMode(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900'
                }`}
              >
                <Icon size={16} strokeWidth={1.5} />
                <span>{item.label}</span>
                <span
                  className={`hidden lg:inline font-hanzi text-xs ${
                    active ? 'text-stone-300' : 'text-stone-400'
                  }`}
                >
                  {item.hanzi}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
