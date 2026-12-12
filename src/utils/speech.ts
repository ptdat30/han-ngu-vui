// Step-by-step plan:
// 1. Provide safe Web Speech API wrapper for Mandarin Chinese (zh-CN) pronunciation.
// 2. Support normal (0.95) and slow (0.62) playback rates for learners.
// 3. Cancel overlapping utterances so rapid clicks feel responsive.

export function speakChinese(text: string, slow = false): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = slow ? 0.62 : 0.92;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang === 'zh-CN' && v.localService) ??
      voices.find((v) => v.lang.startsWith('zh'));

    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis errors in restricted environments
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}
