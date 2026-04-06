import { useState, useEffect, useCallback } from "react";
import { getAllWords } from "../data/words";
import { speakRussian } from "../utils/speech";
import "./QuizPage.css";

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function getQuiz(allWords) {
  const w = shuffle(allWords).slice(0, 10);
  return w.map((word) => {
    const wrong = shuffle(allWords.filter(x => x.ru !== word.ru)).slice(0, 3).map(x => x.kg);
    return { word, options: shuffle([word.kg, ...wrong]) };
  });
}

export default function QuizPage({ onBack }) {
  const allWords = getAllWords();
  const [quiz, setQuiz] = useState(() => getQuiz(allWords));
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const q = quiz[current];
  const speakCurrent = useCallback(() => {
    if (!q) return;
    setSpeaking(true);
    speakRussian(q.word.ru, () => setSpeaking(true), () => setSpeaking(false));
  }, [q]);

  useEffect(() => { const t = setTimeout(speakCurrent, 300); return () => clearTimeout(t); }, [current, speakCurrent]);

  const handleSelect = (opt) => {
    if (selected) return;
    setSelected(opt);
    if (opt === q.word.kg) setScore(s => s + 1);
    setTimeout(() => {
      if (current + 1 >= quiz.length) setFinished(true);
      else { setCurrent(c => c + 1); setSelected(null); }
    }, 1100);
  };

  const restart = () => { setQuiz(getQuiz(allWords)); setCurrent(0); setSelected(null); setScore(0); setFinished(false); };

  if (finished) {
    const pct = Math.round((score / quiz.length) * 100);
    return (
      <div className="quiz-page fade-up">
        <div className="quiz-header"><button className="back-btn" onClick={onBack}>← Артка</button></div>
        <div className="quiz-result">
          <div className="result-emoji">{pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "💪"}</div>
          <div className="result-title">{pct >= 80 ? "Мыкты!" : pct >= 50 ? "Жакшы!" : "Дагы аракет!"}</div>
          <div className="result-score">{score} / {quiz.length}</div>
          <div className="result-pct">{pct}%</div>
          <div className="progress-bar result-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
          <button className="btn btn-primary result-btn" onClick={restart}>🔄 Кайра</button>
          <button className="btn btn-ghost result-btn" onClick={onBack}>🏠 Башкы бет</button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-page fade-up">
      <div className="quiz-header">
        <button className="back-btn" onClick={onBack}>← Артка</button>
        <div className="quiz-progress-info"><span>{current + 1}/{quiz.length}</span><span className="quiz-score">⭐ {score}</span></div>
      </div>
      <div className="progress-bar quiz-bar"><div className="progress-fill" style={{ width: `${(current / quiz.length) * 100}%` }} /></div>
      <div className="quiz-body">
        <div className="quiz-word-block">
          <div className="quiz-word">{q.word.ru}</div>
          <button className={`speak-btn quiz-speak ${speaking ? "speaking" : ""}`} onClick={speakCurrent}>{speaking ? "🔊" : "▶"}</button>
        </div>
        <div className="quiz-trans">[{q.word.transcription}]</div>
        <div className="quiz-question">Кыргызча котормосу кайсы?</div>
        <div className="quiz-options">
          {q.options.map((opt, i) => {
            let cls = "quiz-opt";
            if (selected) { if (opt === q.word.kg) cls += " correct"; else if (opt === selected) cls += " wrong"; }
            return <button key={i} className={cls} onClick={() => handleSelect(opt)} disabled={!!selected}>{opt}</button>;
          })}
        </div>
      </div>
    </div>
  );
}
