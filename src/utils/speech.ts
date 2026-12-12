// Step-by-step plan:
// 1. Track the currently playing HTMLAudioElement so rapid clicks stop previous audio cleanly.
// 2. Primary TTS: Youdao Mandarin MP3 endpoint (works on Brave/Chrome/Windows without local zh-CN voices).
// 3. Fallback 1: Google Translate zh-CN TTS MP3 endpoint.
// 4. Fallback 2: Browser Web Speech API with cached voices and 50ms post-cancel delay for Chromium reliability.

let activeAudio: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

function stopCurrentAudio(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

function playAudioUrl(url: string, slow: boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    audio.playbackRate = slow ? 0.72 : 1.0;
    activeAudio = audio;

    audio.onended = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      resolve();
    };

    audio.onerror = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      reject(new Error('Audio element failed to load'));
    };

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch((err) => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        reject(err);
      });
    }
  });
}

function speakWithWebSpeech(text: string, slow: boolean): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  window.setTimeout(() => {
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = slow ? 0.65 : 0.92;

      const voices =
        cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ??
        voices.find((v) => v.lang.toLowerCase().startsWith('zh'));

      if (zhVoice) {
        utterance.voice = zhVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore restricted environments
    }
  }, 50);
}

export function speakChinese(text: string, slow = false): void {
  const cleaned = text.trim();
  if (!cleaned) return;

  stopCurrentAudio();

  const encoded = encodeURIComponent(cleaned);
  const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encoded}&le=zh`;
  const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=zh-CN&client=tw-ob&q=${encoded}`;

  playAudioUrl(youdaoUrl, slow)
    .catch(() => playAudioUrl(googleUrl, slow))
    .catch(() => speakWithWebSpeech(cleaned, slow));
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined';
}
