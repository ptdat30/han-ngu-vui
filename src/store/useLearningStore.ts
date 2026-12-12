import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameModeId, TopicId } from '../types/chinese';

export type ThemeId = 'kitty' | 'kuromi' | 'ca';

interface LearningState {
  activeMode: GameModeId;
  selectedTopic: TopicId | 'all';
  theme: ThemeId;
  caUnlocked: boolean;
  showCaUnlockModal: boolean;
  xp: number;
  streak: number;
  bestQuizScore: number;
  bestMatchTimeSec: number | null;
  masteredIds: string[];
  colorizeTones: boolean;

  setActiveMode: (mode: GameModeId) => void;
  setSelectedTopic: (topic: TopicId | 'all') => void;
  setTheme: (theme: ThemeId) => void;
  requestTheme: (theme: ThemeId) => void;
  unlockCa: () => void;
  lockCa: () => void;
  closeCaUnlockModal: () => void;
  toggleTheme: () => void;
  addXp: (amount: number) => void;
  toggleMastered: (wordId: string) => void;
  markMastered: (wordId: string) => void;
  updateBestQuizScore: (score: number) => void;
  updateBestMatchTime: (seconds: number) => void;
  toggleColorizeTones: () => void;
  resetProgress: () => void;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      activeMode: 'dashboard',
      selectedTopic: 'all',
      theme: 'kitty',
      caUnlocked: false,
      showCaUnlockModal: false,
      xp: 0,
      streak: 1,
      bestQuizScore: 0,
      bestMatchTimeSec: null,
      masteredIds: [],
      colorizeTones: true,

      setActiveMode: (mode) => set({ activeMode: mode }),
      setSelectedTopic: (topic) => set({ selectedTopic: topic }),
      setTheme: (theme) => set({ theme }),
      requestTheme: (theme) =>
        set((state) => {
          if (theme === 'ca' && !state.caUnlocked) {
            return { showCaUnlockModal: true };
          }
          return { theme };
        }),
      unlockCa: () =>
        set({
          caUnlocked: true,
          showCaUnlockModal: false,
          theme: 'ca',
        }),
      lockCa: () =>
        set((state) => ({
          caUnlocked: false,
          theme: state.theme === 'ca' ? 'kitty' : state.theme,
        })),
      closeCaUnlockModal: () => set({ showCaUnlockModal: false }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'kitty' ? 'kuromi' : 'kitty',
        })),
      addXp: (amount) =>
        set((state) => ({
          xp: state.xp + Math.max(0, amount),
        })),
      toggleMastered: (wordId) =>
        set((state) => {
          const exists = state.masteredIds.includes(wordId);
          return {
            masteredIds: exists
              ? state.masteredIds.filter((id) => id !== wordId)
              : [...state.masteredIds, wordId],
          };
        }),
      markMastered: (wordId) =>
        set((state) =>
          state.masteredIds.includes(wordId)
            ? state
            : { masteredIds: [...state.masteredIds, wordId] }
        ),
      updateBestQuizScore: (score) =>
        set((state) => ({
          bestQuizScore: Math.max(state.bestQuizScore, score),
        })),
      updateBestMatchTime: (seconds) =>
        set((state) => ({
          bestMatchTimeSec:
            state.bestMatchTimeSec === null
              ? seconds
              : Math.min(state.bestMatchTimeSec, seconds),
        })),
      toggleColorizeTones: () =>
        set((state) => ({ colorizeTones: !state.colorizeTones })),
      resetProgress: () =>
        set({
          xp: 0,
          streak: 1,
          bestQuizScore: 0,
          bestMatchTimeSec: null,
          masteredIds: [],
        }),
    }),
    {
      name: 'han-ngu-vui-boya1-v2',
      partialize: (state) => ({
        activeMode: state.activeMode,
        selectedTopic: state.selectedTopic,
        theme: state.theme,
        caUnlocked: state.caUnlocked,
        xp: state.xp,
        streak: state.streak,
        bestQuizScore: state.bestQuizScore,
        bestMatchTimeSec: state.bestMatchTimeSec,
        masteredIds: state.masteredIds,
        colorizeTones: state.colorizeTones,
      }),
    }
  )
);

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  hanziTitle: string;
  nextLevelXp: number;
  progressPercent: number;
} {
  const tiers = [
    { min: 0, title: 'Khởi đầu', hanziTitle: '入门' },
    { min: 150, title: 'Sơ cấp', hanziTitle: '初级' },
    { min: 400, title: 'Thành thạo', hanziTitle: '熟练' },
    { min: 800, title: 'Tinh thông', hanziTitle: '精通' },
    { min: 1400, title: 'Cao thủ', hanziTitle: '高手' },
    { min: 2200, title: 'Đại sư Boya', hanziTitle: '大师' },
  ];

  let currentIdx = 0;
  for (let i = 0; i < tiers.length; i += 1) {
    if (xp >= tiers[i].min) {
      currentIdx = i;
    }
  }

  const current = tiers[currentIdx];
  const next = tiers[currentIdx + 1];
  if (!next) {
    return {
      level: currentIdx + 1,
      title: current.title,
      hanziTitle: current.hanziTitle,
      nextLevelXp: xp,
      progressPercent: 100,
    };
  }

  const span = next.min - current.min;
  const gained = xp - current.min;
  return {
    level: currentIdx + 1,
    title: current.title,
    hanziTitle: current.hanziTitle,
    nextLevelXp: next.min,
    progressPercent: Math.min(100, Math.round((gained / span) * 100)),
  };
}
