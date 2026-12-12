import { motion } from 'framer-motion';
import {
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
  Lock,
} from 'lucide-react';
import { getLevelInfo, useLearningStore } from '../../store/useLearningStore';
import { ThemeMascot } from '../common/ThemeMascot';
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

const MOBILE_DOCK_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Trang chủ', hanzi: '主页', icon: LayoutGrid },
  { id: 'flashcards', label: 'Thẻ nhớ', hanzi: '卡片', icon: Layers },
  { id: 'quiz', label: 'Quiz', hanzi: '测验', icon: Zap },
  { id: 'match', label: 'Ghép đôi', hanzi: '配对', icon: Grid2x2 },
  { id: 'dictionary', label: 'Từ điển', hanzi: '词典', icon: BookOpen },
];

export function Navbar() {
  const activeMode = useLearningStore((s) => s.activeMode);
  const setActiveMode = useLearningStore((s) => s.setActiveMode);
  const theme = useLearningStore((s) => s.theme);
  const caUnlocked = useLearningStore((s) => s.caUnlocked);
  const requestTheme = useLearningStore((s) => s.requestTheme);
  const xp = useLearningStore((s) => s.xp);
  const colorizeTones = useLearningStore((s) => s.colorizeTones);
  const toggleColorizeTones = useLearningStore((s) => s.toggleColorizeTones);

  const levelInfo = getLevelInfo(xp);

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-[var(--border-card)] backdrop-blur-xl transition-colors duration-300"
        style={{ backgroundColor: 'var(--header-bg)' }}
      >
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
          <div className="flex h-15 sm:h-16 items-center justify-between gap-2">
            {/* Brand Logo with Mascot */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveMode('dashboard')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-xs">
                <ThemeMascot theme={theme} size={34} />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-sm sm:text-base font-extrabold tracking-tight text-[var(--text-main)]">
                    Hán Ngữ Vui
                  </span>
                  <span className="hidden sm:inline font-hanzi text-xs font-bold text-[var(--accent)]">
                    汉语乐学
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] font-medium text-[var(--text-muted)]">
                  Boya 1 · {theme === 'kitty' ? 'Hello Kitty' : theme === 'kuromi' ? 'Kuromi' : 'Em Mèo Cá 🐟'}
                </p>
              </div>
            </motion.button>

            {/* Right Controls: Theme Switcher + XP */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              {/* Hello Kitty / Kuromi / Cá Switcher */}
              <div className="inline-flex items-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => requestTheme('kitty')}
                  className={`inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                    theme === 'kitty'
                      ? 'bg-pink-500 text-white shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span>🎀</span>
                  <span className="hidden sm:inline">Kitty</span>
                </button>
                <button
                  type="button"
                  onClick={() => requestTheme('kuromi')}
                  className={`inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                    theme === 'kuromi'
                      ? 'bg-fuchsia-600 text-white shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span>😈</span>
                  <span className="hidden sm:inline">Kuromi</span>
                </button>
                <button
                  type="button"
                  onClick={() => requestTheme('ca')}
                  title={caUnlocked ? 'Giao diện Em Mèo Cá' : 'Mở khóa bằng ngày sinh nhật của Cá'}
                  className={`inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                    theme === 'ca'
                      ? 'bg-sky-500 text-white shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span>🐟</span>
                  <span className="hidden sm:inline">Cá</span>
                  {!caUnlocked ? <Lock size={10} strokeWidth={2.2} /> : null}
                </button>
              </div>

              <button
                type="button"
                onClick={toggleColorizeTones}
                title="Bật/Tắt tô màu 4 thanh điệu"
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  colorizeTones
                    ? 'border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                <Palette size={14} strokeWidth={1.5} />
                <span>Màu thanh: {colorizeTones ? 'Bật' : 'Tắt'}</span>
              </button>

              <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] sm:text-xs font-bold text-[var(--text-main)] shadow-2xs">
                <Sparkles size={13} strokeWidth={1.75} className="text-[var(--accent)]" />
                <span>{xp}</span>
                <span className="hidden sm:inline text-[var(--text-muted)]">XP</span>
                <span className="text-[var(--accent)]">· Lv.{levelInfo.level}</span>
              </div>
            </div>
          </div>

          {/* Desktop & Tablet Horizontal Pill Nav */}
          <nav className="hidden md:flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeMode === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveMode(item.id)}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Icon size={15} strokeWidth={1.75} />
                  <span>{item.label}</span>
                  <span
                    className={`hidden lg:inline font-hanzi text-[11px] font-medium ${
                      active ? 'text-white/85' : 'opacity-65'
                    }`}
                  >
                    {item.hanzi}
                  </span>
                </motion.button>
              );
            })}
          </nav>

          {/* Mobile Quick Pill Bar for extra games (Thanh điệu, Ghép câu, Tập viết) */}
          <nav className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-2 pt-0.5 no-scrollbar">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveMode(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all cursor-pointer border ${
                    active
                      ? 'bg-[var(--accent)] text-white border-transparent shadow-xs'
                      : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-card)]'
                  }`}
                >
                  <Icon size={13} strokeWidth={1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Native-Style Bottom Navigation Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-50 md:hidden border-t border-[var(--border-card)] backdrop-blur-xl px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        style={{ backgroundColor: 'var(--header-bg)' }}
      >
        <div className="mx-auto flex max-w-md items-center justify-around">
          {MOBILE_DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeMode === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setActiveMode(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 transition-colors cursor-pointer ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <div
                  className={`flex h-8 w-12 items-center justify-center rounded-full transition-all ${
                    active ? 'bg-[var(--accent-soft)]' : 'bg-transparent'
                  }`}
                >
                  <Icon size={19} strokeWidth={active ? 2 : 1.5} />
                </div>
                <span className="text-[10px] font-bold">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
