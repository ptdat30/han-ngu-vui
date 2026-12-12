import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/layout/Navbar';
import { CaUnlockModal } from './components/common/CaUnlockModal';
import { Dashboard } from './components/views/Dashboard';
import { DictionaryView } from './components/views/DictionaryView';
import { FlashcardsGame } from './components/games/FlashcardsGame';
import { SpeedQuizGame } from './components/games/SpeedQuizGame';
import { MemoryMatchGame } from './components/games/MemoryMatchGame';
import { ToneMasterGame } from './components/games/ToneMasterGame';
import { SentenceBuilderGame } from './components/games/SentenceBuilderGame';
import { HanziWritingGame } from './components/games/HanziWritingGame';
import { useLearningStore } from './store/useLearningStore';

export function App() {
  const activeMode = useLearningStore((s) => s.activeMode);
  const theme = useLearningStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const renderActiveView = () => {
    switch (activeMode) {
      case 'flashcards':
        return <FlashcardsGame />;
      case 'quiz':
        return <SpeedQuizGame />;
      case 'match':
        return <MemoryMatchGame />;
      case 'tones':
        return <ToneMasterGame />;
      case 'sentence':
        return <SentenceBuilderGame />;
      case 'writing':
        return <HanziWritingGame />;
      case 'dictionary':
        return <DictionaryView />;
      case 'dashboard':
      default:
        return <Dashboard />;
    }
  };

  return (
    <div
      data-theme={theme}
      className="min-h-screen kawaii-bg text-[var(--text-main)] flex flex-col transition-colors duration-300"
    >
      <Navbar />
      <CaUnlockModal />
      <main className="mx-auto w-full max-w-6xl flex-1 px-3.5 pt-4 pb-24 sm:px-6 sm:pt-7 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {renderActiveView()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
