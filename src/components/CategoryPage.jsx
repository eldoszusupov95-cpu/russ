import { useState } from "react";
import { words } from "../data/words";
import { speakWord } from "../utils/speech";
import "./CategoryPage.css";

export default function CategoryPage({ category, onBack, onWordSelect }) {
  const [speaking, setSpeaking] = useState(null);
  const wordList = words[category.id] || [];

  const handleSpeak = (e, word, idx) => {
    e.stopPropagation();
    setSpeaking(idx);
    speakWord(word, () => setSpeaking(idx), () => setSpeaking(null));
  };

  return (
    <div className="cat-page fade-up">
      <div className="cat-header">
        <button className="back-btn" onClick={onBack}>← Артка</button>
        <div className="cat-header-info">
          <span className="cat-header-emoji">{category.emoji}</span>
          <h1 className="cat-header-title">{category.name}</h1>
        </div>
        <div className="badge">{wordList.length} сөз</div>
      </div>
      <div className="word-list">
        {wordList.map((word, idx) => (
          <div key={idx} className="word-item card" onClick={() => onWordSelect(word)}>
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
