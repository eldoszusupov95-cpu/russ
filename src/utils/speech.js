export function getVoices() {
  return window.speechSynthesis?.getVoices() || [];
}

export function findRussianVoice() {
  const voices = getVoices();
  return (
    voices.find((v) => v.lang === "ru-RU") ||
    voices.find((v) => v.lang.startsWith("ru")) ||
    voices.find((v) => v.name.toLowerCase().includes("russian")) ||
    null
  );
}

export function speakRussian(text, onStart, onEnd, rate = 0.82) {
  if (!window.speechSynthesis) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ru-RU";
  utter.rate = rate;
  utter.pitch = 1.05;
  utter.volume = 1;
  const voice = findRussianVoice();
  if (voice) utter.voice = voice;
  if (onStart) utter.onstart = onStart;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  setTimeout(() => window.speechSynthesis.speak(utter), 80);
}

export function speakWord(word, onStart, onEnd) {
  speakRussian(word.ru, onStart, onEnd);
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => { voicesLoaded = true; };
  getVoices();
}

export function createRecognizer(onResult, onError) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  const rec = new SpeechRecognition();
  rec.lang = "ru-RU";
  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 3;
  rec.onresult = (e) => {
    const results = Array.from(e.results[0]).map((r) => ({
      transcript: r.transcript.trim(),
      confidence: r.confidence,
    }));
    onResult(results);
  };
  rec.onerror = (e) => onError?.(e.error);
  rec.onnomatch = () => onError?.("nomatch");
  return rec;
}

export function normalizeRu(text) {
  return text.toLowerCase().trim().replace(/[.,!?;:]/g, "").replace(/ё/g, "е");
}

export function evaluateSpeech(spoken, expected) {
  const s = normalizeRu(spoken);
  const e = normalizeRu(expected);
  if (s === e) return { score: 100, level: "perfect" };
  const spokenWords = s.split(" ");
  const expectedWords = e.split(" ");
  let matched = 0;
  for (const sw of spokenWords) {
    if (expectedWords.some((ew) => ew === sw || levenshtein(sw, ew) <= 1)) matched++;
  }
  const score = Math.round((matched / expectedWords.length) * 100);
  if (score >= 90) return { score, level: "perfect" };
  if (score >= 70) return { score, level: "good" };
  if (score >= 40) return { score, level: "ok" };
  return { score, level: "bad" };
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[a.length][b.length];
}
