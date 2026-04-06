import { useState, useRef, useCallback } from "react";
import { speakRussian, createRecognizer, evaluateSpeech } from "../utils/speech";
import { getRandomWords } from "../data/words";
import "./SpeakPractice.css";

const LEVELS = [
  { id: "words", label: "Сөздөр", desc: "Жеке сөздөрдү айт" },
  { id: "sentences", label: "Сүйлөмдөр", desc: "Толук сүйлөмдөрдү айт" },
  { id: "conversation", label: "Сүйлөшүү", desc: "AI менен сүйлөш" },
];

const FEEDBACK = {
  perfect: { emoji: "🏆", text: "Мыкты! Так айттыңыз!", color: "#10b981" },
  good: { emoji: "👍", text: "Жакшы! Дээрлик туура!", color: "#f59e0b" },
  ok: { emoji: "💪", text: "Болот! Дагы машыгыңыз!", color: "#6366f1" },
  bad: { emoji: "🔄", text: "Кайра аракет кылыңыз", color: "#ef4444" },
};

export default function SpeakPractice({ onBack }) {
  const [mode, setMode] = useState("words");
  const [words] = useState(() => getRandomWords(20));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState(null);
  const [spokenText, setSpokenText] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  const [conversationMode, setConversationMode] = useState(false);
  const [convMessages, setConvMessages] = useState([]);
  const [convLoading, setConvLoading] = useState(false);
  const recRef = useRef(null);

  const currentWord = words[currentIdx];

  const playWord = useCallback(() => {
    setSpeaking(true);
    const text = mode === "sentences" ? currentWord.example : currentWord.ru;
    speakRussian(text, () => setSpeaking(true), () => setSpeaking(false));
  }, [currentWord, mode]);

  const startRecording = useCallback(() => {
    setResult(null);
    setSpokenText("");

    const rec = createRecognizer(
      (results) => {
        setRecording(false);
        const best = results[0]?.transcript || "";
        setSpokenText(best);
        const expected = mode === "sentences" ? currentWord.example : currentWord.ru;
        const eval_ = evaluateSpeech(best, expected);
        setResult(eval_);

        // Auto-play correction if bad
        if (eval_.level === "bad" || eval_.level === "ok") {
          setTimeout(() => {
            speakRussian(expected, null, null, 0.65);
          }, 800);
        }
      },
      (err) => {
        setRecording(false);
        if (err === "not-allowed") {
          setSupported(false);
        }
        setResult({ score: 0, level: "bad", error: err });
      }
    );

    if (!rec) {
      setSupported(false);
      return;
    }

    recRef.current = rec;
    try {
      rec.start();
      setRecording(true);
    } catch (e) {
      setSupported(false);
    }
  }, [currentWord, mode]);

  const stopRecording = useCallback(() => {
    recRef.current?.stop();
    setRecording(false);
  }, []);

  const nextWord = () => {
    setResult(null);
    setSpokenText("");
    setCurrentIdx((i) => (i + 1) % words.length);
  };

  // AI Conversation mode
  const startConversation = () => {
    setConversationMode(true);
    setConvMessages([{
      role: "assistant",
      text: "Привет! Давай поговорим по-русски. Скажи мне что-нибудь!",
      kg: "Салам! Орусча сүйлөшөлү. Мага бир нерсе айт!"
    }]);
    setTimeout(() => {
      speakRussian("Привет! Давай поговорим по-русски. Скажи мне что-нибудь!");
    }, 400);
  };

  const recordConversation = () => {
    setResult(null);
    const rec = createRecognizer(
      async (results) => {
        const spoken = results[0]?.transcript || "";
        setConvMessages(prev => [...prev, { role: "user", text: spoken }]);
        setConvLoading(true);

        try {
          const res = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "claude-sonnet-4-20250514",
              max_tokens: 1000,
              system: `Сен орусча тил мугалимисиң. Колдонуучу орусча сүйлөйт. Сен:
1. Алардын орусчасын оңдо (эгер ката болсо)
2. Орусча кыска жооп бер
3. Жооп форматы: JSON
{"corrected": "Оңдолгон версия же null", "reply_ru": "Орусча жооп", "reply_kg": "Кыргызча котормо", "had_error": true/false, "error_explanation": "Кыргызча түшүндүрмө же null"}`,
              messages: [
                ...convMessages.filter(m => m.role !== "system").map(m => ({
                  role: m.role === "assistant" ? "assistant" : "user",
                  content: m.role === "assistant" ? m.text : m.text
                })),
                { role: "user", content: spoken }
              ]
            })
          });
          const data = await res.json();
          let parsed;
          try {
            const raw = data.content?.[0]?.text || "{}";
            parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
          } catch {
            parsed = { reply_ru: "Понятно! Продолжай!", reply_kg: "Түшүнүктүү! Улантчы!" };
          }

          const msg = {
            role: "assistant",
            text: parsed.reply_ru || "Хорошо!",
            kg: parsed.reply_kg || "",
            corrected: parsed.corrected,
            hadError: parsed.had_error,
            errorExplanation: parsed.error_explanation,
          };

          setConvMessages(prev => [...prev, msg]);
          setTimeout(() => speakRussian(parsed.reply_ru || "Хорошо!"), 200);
        } catch (e) {
          setConvMessages(prev => [...prev, {
            role: "assistant",
            text: "Понятно! Продолжай говорить!",
            kg: "Түшүнүктүү! Сүйлөй бер!"
          }]);
        } finally {
          setConvLoading(false);
        }
      },
      () => setConvLoading(false)
    );

    if (!rec) { setSupported(false); return; }
    recRef.current = rec;
    try { rec.start(); setRecording(true); } catch { setSupported(false); }
    rec.onend = () => setRecording(false);
  };

  if (!supported) {
    return (
      <div className="speak-page fade-up">
        <div className="speak-header">
          <button className="back-btn" onClick={onBack}>← Артка</button>
        </div>
        <div className="speak-unsupported">
          <div className="unsupported-icon">🎤</div>
          <h2>Микрофон колдоого алынбайт</h2>
          <p>Браузериңиз микрофонду колдобойт же уруксат берилген жок. Chrome же Safari колдонуңуз.</p>
          <button className="btn btn-primary" onClick={onBack}>Артка кайт</button>
        </div>
      </div>
    );
  }

  if (conversationMode) {
    return (
      <div className="speak-page fade-up">
        <div className="speak-header">
          <button className="back-btn" onClick={() => { setConversationMode(false); setConvMessages([]); }}>← Артка</button>
          <h2 className="speak-title">🗣️ Сүйлөшүү</h2>
        </div>

        <div className="conv-messages">
          {convMessages.map((msg, i) => (
            <div key={i} className={`conv-msg ${msg.role}`}>
              {msg.role === "assistant" && <div className="conv-avatar">🤖</div>}
              <div className="conv-bubble">
                <div className="conv-text">{msg.text}</div>
                {msg.kg && <div className="conv-kg">{msg.kg}</div>}
                {msg.hadError && msg.corrected && (
                  <div className="conv-correction">
                    <span className="correction-label">✏️ Туурасы:</span>
                    <span className="correction-text">{msg.corrected}</span>
                    {msg.errorExplanation && (
                      <div className="correction-explain">{msg.errorExplanation}</div>
                    )}
                  </div>
                )}
                {msg.role === "assistant" && (
                  <button className="msg-play" onClick={() => speakRussian(msg.text)}>🔊</button>
                )}
              </div>
            </div>
          ))}
          {convLoading && (
            <div className="conv-msg assistant">
              <div className="conv-avatar">🤖</div>
              <div className="conv-bubble">
                <div className="loading-dots"><span/><span/><span/></div>
              </div>
            </div>
          )}
        </div>

        <div className="conv-input-area">
          <button
            className={`conv-mic-btn ${recording ? "recording" : ""}`}
            onMouseDown={recordConversation}
            onTouchStart={recordConversation}
            disabled={convLoading}
          >
            {recording ? "🔴" : "🎤"}
          </button>
          <span className="conv-hint">
            {recording ? "Сүйлөп жатасыз..." : "Орусча сүйлөш үчүн басыңыз"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="speak-page fade-up">
      <div className="speak-header">
        <button className="back-btn" onClick={onBack}>← Артка</button>
        <h2 className="speak-title">🎤 Айтуу машыгуу</h2>
      </div>

      {/* Mode tabs */}
      <div className="speak-modes">
        {LEVELS.map((lv) => (
          <button
            key={lv.id}
            className={`mode-tab ${mode === lv.id ? "active" : ""}`}
            onClick={() => { setMode(lv.id); setResult(null); setSpokenText(""); }}
          >
            {lv.label}
          </button>
        ))}
      </div>

      {mode === "conversation" ? (
        <div className="speak-conv-start">
          <div className="conv-start-icon">🗣️</div>
          <h3>AI менен орусча сүйлөшүңүз</h3>
          <p>AI сиздин каталарыңызды оңдоп, орусча жооп берет</p>
          <button className="btn btn-primary" onClick={startConversation}>
            🎤 Сүйлөшүүнү баштоо
          </button>
        </div>
      ) : (
        <div className="speak-body">
          {/* Progress */}
          <div className="speak-progress">
            <span>{currentIdx + 1} / {words.length}</span>
            <div className="progress-bar" style={{ flex: 1, margin: "0 12px" }}>
              <div className="progress-fill" style={{ width: `${((currentIdx + 1) / words.length) * 100}%` }} />
            </div>
          </div>

          {/* Word display */}
          <div className="speak-word-card">
            <div className="speak-ru">{mode === "sentences" ? currentWord.example : currentWord.ru}</div>
            <div className="speak-trans">[{currentWord.transcription}]</div>
            <div className="speak-kg">{currentWord.kg}</div>
            <button
              className={`speak-play-btn ${speaking ? "speaking" : ""}`}
              onClick={playWord}
            >
              {speaking ? "🔊 Угулуп жатат..." : "🔊 Угуу"}
            </button>
          </div>

          {/* Mic button */}
          <div className="speak-mic-area">
            <button
              className={`mic-btn ${recording ? "recording" : ""}`}
              onMouseDown={recording ? stopRecording : startRecording}
              onTouchStart={recording ? stopRecording : startRecording}
            >
              <span className="mic-icon">{recording ? "⏹" : "🎤"}</span>
              <span className="mic-label">
                {recording ? "Басып токтотуңуз..." : "Айтуу үчүн басыңыз"}
              </span>
            </button>
          </div>

          {/* Spoken text */}
          {spokenText && (
            <div className="spoken-text">
              <span className="spoken-label">Сиз айттыңыз:</span>
              <span className="spoken-value">"{spokenText}"</span>
            </div>
          )}

          {/* Result feedback */}
          {result && !result.error && (
            <div className={`speak-result level-${result.level}`}>
              <span className="result-emoji">{FEEDBACK[result.level].emoji}</span>
              <div className="result-info">
                <div className="result-text" style={{ color: FEEDBACK[result.level].color }}>
                  {FEEDBACK[result.level].text}
                </div>
                <div className="result-score">{result.score}%</div>
              </div>
              {(result.level === "bad" || result.level === "ok") && (
                <button
                  className="result-replay"
                  onClick={() => speakRussian(
                    mode === "sentences" ? currentWord.example : currentWord.ru,
                    null, null, 0.65
                  )}
                >
                  🔊 Жайлаак угуу
                </button>
              )}
            </div>
          )}

          {/* Next button */}
          <button className="btn btn-primary speak-next" onClick={nextWord}>
            Кийинки сөз →
          </button>
        </div>
      )}
    </div>
  );
}
