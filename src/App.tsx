import { Navbar } from './components/layout/Navbar';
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
    <div className="min-h-screen bg-[#FAF7F2] text-stone-900 flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {renderActiveView()}
      </main>
    </div>
  );
}

export default App;
