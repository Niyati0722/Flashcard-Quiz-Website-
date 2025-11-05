import React, { useEffect, useMemo, useState } from "react";
import { topics } from "./data/topics";

const LOCAL_STORAGE_KEYS = {
  topic: "flashcards.selectedTopic",
  index: "flashcards.currentIndex",
  theme: "flashcards.theme",
  quizMode: "flashcards.quizMode",
  answers: "flashcards.answersByTopic"
};

function readLocalStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // ignore
  }
}

export default function App() {
  const topicKeys = Object.keys(topics);

  const [selectedTopic, setSelectedTopic] = useState(() => readLocalStorage(LOCAL_STORAGE_KEYS.topic, topicKeys[0]));
  const [currentIndex, setCurrentIndex] = useState(() => readLocalStorage(LOCAL_STORAGE_KEYS.index, 0));
  const [isFlipped, setIsFlipped] = useState(false);
  const [theme, setTheme] = useState(() => readLocalStorage(LOCAL_STORAGE_KEYS.theme, "light"));
  const [quizMode, setQuizMode] = useState(() => readLocalStorage(LOCAL_STORAGE_KEYS.quizMode, true));
  const [answersByTopic, setAnswersByTopic] = useState(() => readLocalStorage(LOCAL_STORAGE_KEYS.answers, {}));

  const cards = useMemo(() => topics[selectedTopic] || [], [selectedTopic]);
  const total = cards.length;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    writeLocalStorage(LOCAL_STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    writeLocalStorage(LOCAL_STORAGE_KEYS.topic, selectedTopic);
  }, [selectedTopic]);

  useEffect(() => {
    writeLocalStorage(LOCAL_STORAGE_KEYS.index, currentIndex);
  }, [currentIndex]);

  useEffect(() => {
    writeLocalStorage(LOCAL_STORAGE_KEYS.quizMode, quizMode);
  }, [quizMode]);

  useEffect(() => {
    writeLocalStorage(LOCAL_STORAGE_KEYS.answers, answersByTopic);
  }, [answersByTopic]);

  useEffect(() => {
    // Reset index and answers when switching topics
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedTopic]);

  const answersForCurrentTopic = answersByTopic[selectedTopic] || {};
  const viewedCount = Math.max(currentIndex + 1, Object.keys(answersForCurrentTopic).length);
  const numCorrect = Object.values(answersForCurrentTopic).filter(Boolean).length;
  const accuracy = total > 0 ? Math.round((numCorrect / total) * 100) : 0;

  function goNext() {
    setIsFlipped(false);
    setCurrentIndex((i) => (i + 1 < total ? i + 1 : i));
  }

  function goPrev() {
    setIsFlipped(false);
    setCurrentIndex((i) => (i - 1 >= 0 ? i - 1 : i));
  }

  function recordAnswer(isCorrect) {
    if (!quizMode) return;
    setAnswersByTopic((prev) => {
      const topicMap = { ...(prev[selectedTopic] || {}) };
      topicMap[currentIndex] = !!isCorrect;
      return { ...prev, [selectedTopic]: topicMap };
    });
    goNext();
  }

  function resetProgress() {
    setAnswersByTopic((prev) => ({ ...prev, [selectedTopic]: {} }));
    setCurrentIndex(0);
    setIsFlipped(false);
  }

  return (
    <div className="app">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
      />

      <main className="container">
        <TopicSelector
          topics={topicKeys}
          selected={selectedTopic}
          onSelect={setSelectedTopic}
        />

        <div className="controls-row">
          <label className="toggle">
            <input
              type="checkbox"
              checked={quizMode}
              onChange={(e) => setQuizMode(e.target.checked)}
            />
            <span>Quiz Mode</span>
          </label>

          <button className="ghost" onClick={resetProgress}>
            Reset Progress
          </button>
        </div>

        <Progress
          current={Math.min(viewedCount, total)}
          total={total}
          accuracy={quizMode ? accuracy : null}
        />

        {total > 0 ? (
          <div className="flashcard-area">
            <Flashcard
              question={cards[currentIndex].question}
              answer={cards[currentIndex].answer}
              isFlipped={isFlipped}
              onFlip={() => setIsFlipped((f) => !f)}
            />

            <Navigation
              canPrev={currentIndex > 0}
              canNext={currentIndex + 1 < total}
              onPrev={goPrev}
              onNext={goNext}
            />

            {quizMode && (
              <QuizActions onKnow={() => recordAnswer(true)} onDontKnow={() => recordAnswer(false)} />
            )}
          </div>
        ) : (
          <p className="muted">No cards for this topic.</p>
        )}
      </main>

      <footer className="footer">Flashcard Quiz • React + Local Storage</footer>
    </div>
  );
}

function Header({ theme, onToggleTheme }) {
  return (
    <header className="header">
      <h1 className="title">Flashcard Quiz</h1>
      <button className="ghost" onClick={onToggleTheme} aria-label="Toggle theme">
        {theme === "light" ? "Dark Mode" : "Light Mode"}
      </button>
    </header>
  );
}

function TopicSelector({ topics, selected, onSelect }) {
  return (
    <div className="topic-selector">
      {topics.map((key) => (
        <button
          key={key}
          className={`chip ${selected === key ? "active" : ""}`}
          onClick={() => onSelect(key)}
        >
          {key}
        </button>
      ))}
    </div>
  );
}

function Flashcard({ question, answer, isFlipped, onFlip }) {
  return (
    <div className="card-scene" onClick={onFlip} role="button" tabIndex={0}>
      <div className={`card ${isFlipped ? "is-flipped" : ""}`}>
        <div className="card-face card-front">
          <div className="card-content">
            <span className="label">Question</span>
            <p>{question}</p>
            <span className="hint">Click to flip</span>
          </div>
        </div>
        <div className="card-face card-back">
          <div className="card-content">
            <span className="label">Answer</span>
            <p>{answer}</p>
            <span className="hint">Click to flip back</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Navigation({ canPrev, canNext, onPrev, onNext }) {
  return (
    <div className="nav">
      <button className="primary" onClick={onPrev} disabled={!canPrev}>
        Previous
      </button>
      <button className="primary" onClick={onNext} disabled={!canNext}>
        Next
      </button>
    </div>
  );
}

function QuizActions({ onKnow, onDontKnow }) {
  return (
    <div className="quiz-actions">
      <button className="success" onClick={onKnow}>
        I knew it
      </button>
      <button className="danger" onClick={onDontKnow}>
        I didn't know
      </button>
    </div>
  );
}

function Progress({ current, total, accuracy }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="progress">
      <div className="progress-head">
        <span>
          {current}/{total} Cards Viewed
        </span>
        {typeof accuracy === "number" && <span className="muted">Accuracy: {accuracy}%</span>}
      </div>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}


