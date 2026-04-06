import { useState, useCallback } from "react";
import { getAllWords } from "../data/words";
import { speakWord } from "../utils/speech";
import "./SearchPage.css";

const allWords = getAllWords();

export default function SearchPage({ onBack, onWordSelect }) {
  const [query, setQuery] = useState("");
  const [speaking, setSpeaking] = useState(null);

  const results = useCallback(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return allWords.filter(w => w.ru.toLowerCase().includes(q) || w.kg.toLowerCase().includes(q) || w.transcription.toLowerCase().includes(q)).slice(0, 40);
  }, [query]);

  const handleSpeak = (e, word, idx) => {
    e.stopPropagation();
    setSpeaking(idx);
    speakWord(word, () => setSpeaking(idx), () => setSpeaking(null));
  };

  const res = results();
  return (
    <div className="search-page fade-up">
      <div className="search-header">
        <button className="back-btn" onClick={onBack}>← Артка</button>
        <h1 className="search-title">🔍 Издөө</h1>
        <input className="input-field search-input" type="text" placeholder="Орусча же кыргызча жаз..." value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
      </div>
      <div className="search-results">
        {query && res.length === 0 && <div className="no-results">😕 Эч нерсе табылган жок</div>}
        {!query && <div className="search-hint"><div className="hint-icon">✨</div><div>Орусча же кыргызча сөздү жазыңыз</div></div>}
        {res.map((word, idx) => (
          <div key={idx} className="word-item card" onClick={() => onWordSelect({ ...word })}>
            <div className="word-item-main">
              <div className="word-item-ru">{word.ru}</div>
              <div className="word-item-kg">{word.kg}</div>
              <div className="word-item-trans">[{word.transcription}]</div>
            </div>
            <button className={`speak-btn ${speaking === idx ? "speaking" : ""}`} onClick={(e) => handleSpeak(e, word, idx)}>
              {speaking === idx ? "🔊" : "▶"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
