import { useState } from "react";
import { categories, getTotalCount } from "../data/words";
import "./HomePage.css";

export default function HomePage({ onCategorySelect, onSearch, onAI, onSpeak }) {
  const [pressed, setPressed] = useState(null);
  const total = getTotalCount();

  return (
    <div className="home-page">
      <div className="home-header">
        <div className="home-logo">🇷🇺</div>
        <h1 className="home-title"><span>Орусча Үйрөн</span></h1>
        <div className="home-stats">
          <div className="stat-pill"><span className="stat-num">{total}</span><span className="stat-label">сөз</span></div>
          <div className="stat-pill"><span className="stat-num">{categories.length}</span><span className="stat-label">бөлүм</span></div>
        </div>
        <div className="home-actions">
          <button className="action-btn search-btn" onClick={onSearch}>🔍 Издөө</button>
          <button className="action-btn speak-action-btn" onClick={onSpeak}>🎤 Айтуу</button>
          <button className="action-btn ai-btn" onClick={onAI}>🤖 AI Мугалим</button>
        </div>
      </div>
      <div className="home-section">
        <h2 className="section-title">Темалар</h2>
        <div className="categories-grid">
          {categories.map((cat) => (
            <button key={cat.id} className={`cat-card ${pressed === cat.id ? "pressed" : ""}`} style={{ "--cat-color": cat.color }}
              onClick={() => { setPressed(cat.id); setTimeout(() => { setPressed(null); onCategorySelect(cat); }, 120); }}>
              <span className="cat-emoji">{cat.emoji}</span>
              <span className="cat-name">{cat.name}</span>
              <span className="cat-arrow">›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
