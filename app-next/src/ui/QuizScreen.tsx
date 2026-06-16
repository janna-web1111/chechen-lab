"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { buildQuiz } from "@/domain/quiz/buildQuiz";
import type { Theme } from "@/domain/content/types";
import type { AppState, GoToScreen, SetAppState } from "@/ui/learningAppTypes";
import { formatDuration } from "@/ui/formatDuration";

export function QuizScreen({
  theme,
  state,
  setState,
  completeTheme,
  go,
}: {
  theme: Theme;
  state: AppState;
  setState: SetAppState;
  completeTheme: (theme: Theme, score: number, durationSeconds: number) => void;
  go: GoToScreen;
}) {
  const [now, setNow] = useState(state.quizStartedAt ?? 0);
  const quiz = useMemo(() => buildQuiz(theme, state.quizSeed ?? "default"), [state.quizSeed, theme]);
  const question = quiz[state.quizIndex];
  const answered = Boolean(state.selectedAnswer);
  const startedAt = state.quizStartedAt ?? now;
  const elapsedSeconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  function chooseAnswer(cardId: string) {
    setState((current) => {
      const nextAnswers = [...current.quizAnswers];
      nextAnswers[current.quizIndex] = cardId;
      return { ...current, selectedAnswer: cardId, quizAnswers: nextAnswers };
    });
  }

  const nextQuestion = useCallback(() => {
    if (state.quizIndex === quiz.length - 1) {
      const correctCount = quiz.filter((item, index) => state.quizAnswers[index] === item.correctCardId).length;
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      completeTheme(theme, Math.round((correctCount / quiz.length) * 100), durationSeconds);
      go("result", { quizDurationSeconds: durationSeconds });
      return;
    }

    go("quiz", { quizIndex: state.quizIndex + 1, selectedAnswer: null });
  }, [completeTheme, go, quiz, startedAt, state.quizAnswers, state.quizIndex, theme]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!answered) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter") return;
      event.preventDefault();
      nextQuestion();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [answered, nextQuestion]);

  return (
    <section className="quiz-shell mx-auto max-w-2xl p-4 text-center md:p-6">
      <div className="mb-4 flex justify-between gap-3 text-xs font-bold text-stone-600 md:text-sm">
        <span>Вопрос {state.quizIndex + 1} из {quiz.length}</span>
        <span>Время: {formatDuration(elapsedSeconds)}</span>
        <span>{theme.title}</span>
      </div>
      <p className="activity-icon" aria-hidden="true">🧠</p>
      <h1 className="text-2xl font-black text-[#2f4f4f] md:text-3xl">{question.prompt}</h1>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {question.options.map((option) => {
          const isSelected = state.selectedAnswer === option.cardId;
          const isCorrect = answered && option.cardId === question.correctCardId;
          const stateClass = isCorrect ? "border-[#2f4f4f] bg-[#2f4f4f] text-white shadow-none" : isSelected ? "border-red-700 bg-red-50 shadow-none" : "bg-[#f5f5dc]";

          return (
            <button
              className={`quiz-option min-h-12 px-3 text-left text-base font-bold transition ${stateClass}`}
              disabled={answered}
              key={option.id}
              type="button"
              onClick={() => chooseAnswer(option.cardId)}
            >
              {option.text}
            </button>
          );
        })}
      </div>
      {answered && <p className="soft-pill mt-4 p-3 text-base font-bold">🎉 {question.explanation}</p>}
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <button className="secondary-button" type="button" onClick={() => go("theme", { themeId: theme.id })}>В тему</button>
        <button className="primary-button" type="button" disabled={!answered} onClick={nextQuestion}>
          {state.quizIndex === quiz.length - 1 ? "Показать результат" : "Следующий вопрос"}
        </button>
      </div>
    </section>
  );
}
