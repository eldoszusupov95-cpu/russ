import { useState } from "react";
import { speakRussian } from "../utils/speech";
import "./WordCard.css";

export default function WordCard({ word, onBack }) {
  const [speaking, setSpeaking] = useState(false);
  const [exSpeaking, setExSpeaking] = useState(false);

  const speak = (text, setSp) => {
    setSp(true);
    speakRussian(text, () => setSp(true), () => setSp(false));
  };

  return (
    <div className="word-card-page fade-up">
      <div className="wc-header"><button className="back-btn" onClick={onBack}>← Артка</button></div>
      <div className="wc-main">
        <div className="wc-word-block">
          <div className="wc-ru">{word.ru}</div>
          <button className={`speak-btn wc-speak ${speaking ? "speaking" : ""}`} onClick={() => speak(word.ru, setSpeaking)}>
            {speaking ? "🔊" : "▶"}
          </button>
        </div>
        <div className="wc-trans">[{word.transcription}]</div>
        <div className="wc-card"><div className="wc-label">Кыргызча</div><div className="wc-kg">{word.kg}</div></div>
        <div className="wc-card">
          <div className="wc-ex-top">
            <div className="wc-label">Мисал</div>
            <button className={`speak-btn small-speak ${exSpeaking ? "speaking" : ""}`} onClick={() => speak(word.example, setExSpeaking)}>
              {exSpeaking ? "🔊" : "▶"}
            </button>
          </div>
          <div className="wc-example">{word.example}</div>
        </div>
        <div className="wc-tips">
          <div className="wc-tip-item"><span>💡</span><span>Сөздү жаттоо үчүн бир нече жолу угуңуз</span></div>
          <div className="wc-tip-item"><span>✍️</span><span>Мисалдагы сүйлөмдү кайталап жазып үйрөнүңүз</span></div>
        </div>
      </div>
    </div>
  );
}
