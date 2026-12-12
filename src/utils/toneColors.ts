export interface ToneStyle {
  label: string;
  shortLabel: string;
  mark: string;
  description: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  contourPath: string;
}

export const TONE_STYLES: Record<number, ToneStyle> = {
  1: {
    label: 'Thanh 1 (Âm bình)',
    shortLabel: 'Thanh 1',
    mark: 'ā',
    description: 'Cao và bằng phẳng (5-5)',
    textClass: 'text-rose-500',
    bgClass: 'bg-rose-500/12',
    borderClass: 'border-rose-400/35',
    contourPath: 'M 8 12 L 52 12',
  },
  2: {
    label: 'Thanh 2 (Dương bình)',
    shortLabel: 'Thanh 2',
    mark: 'á',
    description: 'Đi lên rõ ràng như dấu sắc (3-5)',
    textClass: 'text-amber-500',
    bgClass: 'bg-amber-500/12',
    borderClass: 'border-amber-400/35',
    contourPath: 'M 8 30 L 52 10',
  },
  3: {
    label: 'Thanh 3 (Thượng thanh)',
    shortLabel: 'Thanh 3',
    mark: 'ǎ',
    description: 'Xuống thấp rồi vút lên (2-1-4)',
    textClass: 'text-emerald-500',
    bgClass: 'bg-emerald-500/12',
    borderClass: 'border-emerald-400/35',
    contourPath: 'M 8 24 Q 26 42 52 16',
  },
  4: {
    label: 'Thanh 4 (Khứ thanh)',
    shortLabel: 'Thanh 4',
    mark: 'à',
    description: 'Xuống dứt khoát và mạnh (5-1)',
    textClass: 'text-sky-500',
    bgClass: 'bg-sky-500/12',
    borderClass: 'border-sky-400/35',
    contourPath: 'M 8 10 L 52 38',
  },
  5: {
    label: 'Khinh thanh (Thanh nhẹ)',
    shortLabel: 'Thanh nhẹ',
    mark: 'a',
    description: 'Đọc nhẹ và ngắn',
    textClass: 'text-[var(--text-muted)]',
    bgClass: 'bg-[var(--bg-soft)]',
    borderClass: 'border-[var(--border-card)]',
    contourPath: 'M 22 24 L 38 24',
  },
};

export function getToneTextColor(tone: number, enabled: boolean): string {
  if (!enabled) return 'text-[var(--text-main)]';
  return TONE_STYLES[tone]?.textClass ?? 'text-[var(--text-main)]';
}
