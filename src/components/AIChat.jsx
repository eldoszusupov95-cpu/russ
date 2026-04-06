import { useState, useRef, useEffect } from "react";
import { speakRussian } from "../utils/speech";
import "./AIChat.css";

const SYSTEM = `Сен орусча үйрөтүүчү AI мугалимсиң. Колдонуучу кыргызча жазат, сен ага орусча үйрөтөсүң.

Эрежелер:
1. Ар дайым кыргызча жооп бер
2. Орусча сөздөрдү жазганда аларды квадрат кашаага [ ] алып транскрипцияны да жаз
3. Мисал: [Привет] (privet) = Салам
4. Кыска, түшүнүктүү, жеңил тилде жаз
5. Колдонуучу сурагандай теманы түшүндүр
6. Орусча мисалдарды дайыма кошуп жаз
7. Ынтымактуу жана жылуу сүйлөш`;

export default function AIChat({ onBack }) {
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "Салам! 👋 Мен сенин орусча мугалимиңмин. Мага каалаган суроону бер:\n\n• «Орусча канча деп айтам?»\n• «Привет деген эмне?»\n• «Орусча саламдашуу үйрөт»\n\nБашталайлы! 🚀",
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const extractRussianPhrases = (text) => {
    const matches = text.match(/\[([^\]]+)\]/g);
    if (matches && matches.length > 0) return matches.map(m => m.slice(1,-1)).join(". ");
    const cyrillic = text.match(/[А-Яа-яЁё][А-Яа-яЁё\s,!?.]{2,}/g);
    return cyrillic ? cyrillic[0] : null;
  };

  const handleSpeak = (msg, idx) => {
    const phrase = extractRussianPhrases(msg.content);
    if (!phrase) return;
    setSpeakingIdx(idx);
    speakRussian(phrase, () => setSpeakingIdx(idx), () => setSpeakingIdx(null));
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM,
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Кечирим, жооп бере албадым.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "❌ Туташуу катасы. Интернетти текшериңиз." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  const quickPrompts = ["Орусча саламдашуу үйрөт","Санды орусча кантип айтам?","Жалпы сүйлөмдөрдү айт","Тамак атын орусча айт"];

  return (
    <div className="ai-page fade-up">
      <div className="ai-header">
        <button className="back-btn" onClick={onBack}>← Артка</button>
        <div className="ai-header-info">
          <div className="ai-avatar">🤖</div>
          <div>
            <div className="ai-name">AI Орусча Мугалим</div>
            <div className="ai-status"><span className="ai-dot" />Дайыма жардам берүүгө даяр</div>
          </div>
        </div>
      </div>
      <div className="ai-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`ai-msg ${msg.role}`}>
            {msg.role === "assistant" && <div className="msg-avatar">🤖</div>}
            <div className="msg-bubble">
              <div className="msg-text">{msg.content}</div>
              {msg.role === "assistant" && extractRussianPhrases(msg.content) && (
                <button className={`msg-speak-btn ${speakingIdx === i ? "speaking" : ""}`} onClick={() => handleSpeak(msg, i)}>
                  {speakingIdx === i ? "🔊 Угулуп жатат..." : "🔊 Орусчасын угуу"}
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="ai-msg assistant">
            <div className="msg-avatar">🤖</div>
            <div className="msg-bubble"><div className="loading-dots"><span /><span /><span /></div></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      {messages.length <= 1 && (
        <div className="quick-prompts">
          {quickPrompts.map((p, i) => (
            <button key={i} className="quick-btn" onClick={() => { setInput(p); inputRef.current?.focus(); }}>{p}</button>
          ))}
        </div>
      )}
      <div className="ai-input-area">
        <textarea ref={inputRef} className="input-field ai-input" placeholder="Сурооңузду жазыңыз..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey} rows={1} />
        <button className={`send-btn ${loading ? "loading" : ""}`} onClick={send} disabled={loading || !input.trim()}>
          {loading ? "⏳" : "➤"}
        </button>
      </div>
    </div>
  );
}
