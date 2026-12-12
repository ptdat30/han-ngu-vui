import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, X, Cake, Sparkles } from 'lucide-react';
import { useLearningStore } from '../../store/useLearningStore';

// Step-by-step plan:
// 1. Validate password against Cá's birthday (13/12, accepting 13/12, 13-12, 1312).
// 2. Show playful shake feedback on wrong entry; unlock & activate 'ca' theme on match.

const VALID_PASSWORDS = new Set(['13/12', '13-12', '1312']);

export function CaUnlockModal() {
  const showCaUnlockModal = useLearningStore((s) => s.showCaUnlockModal);
  const closeCaUnlockModal = useLearningStore((s) => s.closeCaUnlockModal);
  const unlockCa = useLearningStore((s) => s.unlockCa);

  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = password.trim().replace(/\s+/g, '');
    if (VALID_PASSWORDS.has(cleaned)) {
      setPassword('');
      setError(false);
      unlockCa();
      return;
    }
    setError(true);
  };

  const handleClose = () => {
    setPassword('');
    setError(false);
    closeCaUnlockModal();
  };

  return (
    <AnimatePresence>
      {showCaUnlockModal ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={
              error
                ? { opacity: 1, scale: 1, y: 0, x: [0, -8, 8, -6, 6, 0] }
                : { opacity: 1, scale: 1, y: 0, x: 0 }
            }
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[2rem] kawaii-card p-6 text-center space-y-5"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              <X size={16} strokeWidth={2} />
            </button>

            {/* Blurred teaser photo of Cá with lock badge */}
            <div className="relative mx-auto h-24 w-24">
              <img
                src="./ca/ca-1.jpg"
                alt="Em Mèo Cá bí mật"
                className="h-full w-full rounded-3xl object-cover blur-[5px] border-2 border-sky-300 shadow-sm"
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-sky-900/25">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/95 text-sky-600 shadow-md">
                  <Lock size={20} strokeWidth={2} />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-bold text-sky-700">
                <Cake size={12} strokeWidth={2} />
                <span>Giao diện bí mật</span>
              </div>
              <h2 className="text-xl font-extrabold text-[var(--text-main)]">
                Em Mèo Cá 🐟🐾
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Nhập mật khẩu là <strong>ngày sinh nhật của em Cá</strong> (DD/MM) để mở khóa nha!
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                inputMode="text"
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                placeholder="VD: DD/MM"
                className="w-full rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-soft)] px-4 py-3 text-center text-lg font-extrabold tracking-widest text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-sky-400 focus:outline-none"
              />

              {error ? (
                <p className="text-xs font-bold text-rose-500">
                  Meow~ Sai mật khẩu rồi! Gợi ý: Ngày sinh nhật của em Cá (DD/MM) 🎂
                </p>
              ) : null}

              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-pink-500 px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-sky-500/25 cursor-pointer"
              >
                <Sparkles size={16} strokeWidth={2} />
                <span>Mở khóa giao diện Cá</span>
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
