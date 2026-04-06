import "./BottomNav.css";

const tabs = [
  { id: "home", icon: "🏠", label: "Башкы" },
  { id: "search", icon: "🔍", label: "Издөө" },
  { id: "speak", icon: "🎤", label: "Айтуу" },
  { id: "quiz", icon: "🎯", label: "Тест" },
  { id: "ai", icon: "🤖", label: "AI" },
];

export default function BottomNav({ screen, setScreen }) {
  return (
    <nav className="bottom-nav">
      {tabs.map((tab) => (
        <button key={tab.id} className={`nav-tab ${screen === tab.id ? "active" : ""}`} onClick={() => setScreen(tab.id)}>
          <span className="nav-icon">{tab.icon}</span>
          <span className="nav-label">{tab.label}</span>
          {screen === tab.id && <span className="nav-dot" />}
        </button>
      ))}
    </nav>
  );
}
