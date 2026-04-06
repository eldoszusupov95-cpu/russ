import { useState } from "react";
import HomePage from "./components/HomePage";
import CategoryPage from "./components/CategoryPage";
import WordCard from "./components/WordCard";
import QuizPage from "./components/QuizPage";
import SearchPage from "./components/SearchPage";
import BottomNav from "./components/BottomNav";
import AIChat from "./components/AIChat";
import SpeakPractice from "./components/SpeakPractice";
import "./App.css";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedWord, setSelectedWord] = useState(null);

  const handleCategorySelect = (cat) => { setSelectedCategory(cat); setScreen("category"); };
  const handleWordSelect = (word) => setSelectedWord(word);
  const handleBack = () => {
    if (selectedWord) { setSelectedWord(null); }
    else { setScreen("home"); setSelectedCategory(null); }
  };

  return (
    <div className="app-root">
      <div className="app-content">
        {screen === "home" && (
          <HomePage onCategorySelect={handleCategorySelect} onSearch={() => setScreen("search")} onAI={() => setScreen("ai")} onSpeak={() => setScreen("speak")} />
        )}
        {screen === "category" && !selectedWord && (
          <CategoryPage category={selectedCategory} onBack={handleBack} onWordSelect={handleWordSelect} />
        )}
        {screen === "category" && selectedWord && (
          <WordCard word={selectedWord} onBack={handleBack} />
        )}
        {screen === "quiz" && <QuizPage onBack={() => setScreen("home")} />}
        {screen === "search" && (
          <SearchPage onBack={() => setScreen("home")} onWordSelect={(w) => { setSelectedWord(w); setScreen("category"); }} />
        )}
        {screen === "ai" && <AIChat onBack={() => setScreen("home")} />}
        {screen === "speak" && <SpeakPractice onBack={() => setScreen("home")} />}
      </div>
      <BottomNav screen={screen} setScreen={setScreen} />
    </div>
  );
}
