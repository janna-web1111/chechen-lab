"use client";

import { useEffect, useMemo, useState } from "react";
import { themes, uiStrings } from "@/data/content";
import type { Theme } from "@/domain/content/types";
import type { UserProgress } from "@/domain/progress/types";
import { createEmptyProgress, readProgress, resetProgress, writeProgress } from "@/storage/progressStorage";
import { CardsScreen } from "@/ui/CardsScreen";
import { ContentStatusNote } from "@/ui/ContentStatusNote";
import { createQuizSeed } from "@/ui/createQuizSeed";
import { formatDuration } from "@/ui/formatDuration";
import { initialState, type AppState, type Screen } from "@/ui/learningAppTypes";
import { Panel } from "@/ui/Panel";
import { ProgressBar } from "@/ui/ProgressBar";
import { QuizScreen } from "@/ui/QuizScreen";
import { ReviewScreen } from "@/ui/ReviewScreen";
import { RulesScreen } from "@/ui/RulesScreen";
import { SectionHead } from "@/ui/SectionHead";
import { ThemeProgress } from "@/ui/ThemeProgress";

const themeIcons = ["🌱", "👋", "🏠", "🍞", "🔢"];

export function LearningApp() {
  const [appState, setAppState] = useState<AppState>(initialState);
  const [progress, setProgress] = useState<UserProgress>(createEmptyProgress);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setProgress(readProgress()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const activeTheme = useMemo(
    () => themes.find((theme) => theme.id === appState.themeId) ?? themes[0],
    [appState.themeId],
  );

  function updateProgress(nextProgress: UserProgress) {
    writeProgress(nextProgress);
    setProgress(nextProgress);
  }

  function go(screen: Screen, patch: Partial<AppState> = {}) {
    setAppState((current) => ({ ...current, screen, ...patch }));
  }

  function markCardStudied(cardId: string) {
    if (!progress || progress.studiedCards.includes(cardId)) return;
    updateProgress({ ...progress, studiedCards: [...progress.studiedCards, cardId] });
  }

  function completeTheme(theme: Theme, score: number, durationSeconds: number) {
    if (!progress) return;
    const allCardsStudied = theme.cards.every((card) => progress.studiedCards.includes(card.id));
    const shouldCompleteTheme = score >= uiStrings.passPercent && allCardsStudied;

    updateProgress({
      ...progress,
      completedThemes: shouldCompleteTheme && !progress.completedThemes.includes(theme.id)
        ? [...progress.completedThemes, theme.id]
        : progress.completedThemes,
      quizResults: {
        ...progress.quizResults,
        [theme.id]: { score, completedAt: new Date().toISOString(), durationSeconds },
      },
    });
  }

  function handleReset() {
    resetProgress();
    setProgress(readProgress());
    setAppState(initialState);
  }

  function startQuiz(themeId: string) {
    go("quiz", {
      themeId,
      quizIndex: 0,
      quizSeed: createQuizSeed(themeId),
      quizStartedAt: Date.now(),
      quizDurationSeconds: null,
      quizAnswers: [],
      selectedAnswer: null,
    });
  }

  function goBack() {
    if (appState.screen === "path") {
      go("home");
      return;
    }

    if (appState.screen === "theme") {
      go("path");
      return;
    }

    if (appState.screen === "cards" || appState.screen === "quiz" || appState.screen === "result") {
      go("theme", { themeId: activeTheme.id });
      return;
    }

    if (appState.screen === "rules" && appState.themeId) {
      go("theme", { themeId: appState.themeId });
      return;
    }

    go("home");
  }

  const overallProgress = Math.round((progress.completedThemes.length / themes.length) * 100);
  const activeThemeStudiedCount = activeTheme.cards.filter((card) => progress.studiedCards.includes(card.id)).length;
  const activeThemeCardsStudied = activeTheme.cards.every((card) => progress.studiedCards.includes(card.id));
  const activeThemeCompleted = progress.completedThemes.includes(activeTheme.id);
  const activeThemeStatusText = activeThemeCompleted
    ? "Тема завершена: карточки пройдены, квиз сдан."
    : progress.quizResults[activeTheme.id]
      ? `Последний квиз: ${progress.quizResults[activeTheme.id].score}%`
      : "Квиз еще не пройден.";
  const quizDuration = appState.quizDurationSeconds ?? progress.quizResults[activeTheme.id]?.durationSeconds;

  return (
    <div className="app-shell min-h-screen">
      <header className="site-header sticky top-0 z-10 px-4 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <button className="flex items-center gap-3 text-left" type="button" onClick={() => go("home")}>
            <span className="brand-badge grid size-12 place-items-center text-sm font-black">CL</span>
            <span>
              <span className="block text-lg font-black">{uiStrings.appName}</span>
              <span className="block text-sm font-semibold text-white/85">{uiStrings.levelLabel}</span>
            </span>
          </button>
          <nav className="flex flex-wrap gap-2">
            <button className="nav-button" type="button" onClick={() => go("path")}>Путь</button>
            <button className="nav-button" type="button" onClick={() => go("rules")}>Правила</button>
            <button className="nav-button" type="button" onClick={() => go("review")}>Повторение</button>
            <button className="nav-button" type="button" onClick={handleReset}>Сброс</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        {appState.screen !== "home" && (
          <div className="mb-5">
            <button className="secondary-button compact-button" type="button" onClick={goBack}>
              &lt; Назад
            </button>
          </div>
        )}

        {appState.screen === "home" && (
          <section className="grid gap-5 md:grid-cols-[1fr_300px]">
            <div className="hero-panel flex flex-col justify-center p-6 md:p-10">
              <p className="eyebrow">{uiStrings.levelLabel}</p>
              <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-normal text-[#2f4f4f] md:text-5xl">
                Первый путь изучения чеченского
              </h1>
              <p className="mt-4 max-w-2xl text-base font-semibold leading-7 text-stone-700">
                Короткие темы, карточки, квиз и локальный прогресс без регистрации.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button className="primary-button" type="button" onClick={() => go("path")}>Начать обучение</button>
                <button className="secondary-button" type="button" onClick={() => go("review")}>Повторить слова</button>
              </div>
            </div>
            <aside className="progress-card flex flex-col justify-center p-5">
              <span className="text-sm font-bold text-stone-600">Общий прогресс</span>
              <strong className="my-3 text-4xl font-black text-[#2f4f4f]">{overallProgress}%</strong>
              <ProgressBar value={overallProgress} />
              <p className="mt-4 text-stone-600">{progress.completedThemes.length} из {themes.length} тем завершено</p>
              <div className="soft-pill mt-6 p-4 text-sm font-semibold">
                5 тем, карточки, квиз и повторение без регистрации.
              </div>
            </aside>
          </section>
        )}

        {appState.screen === "path" && (
          <>
            <SectionHead eyebrow={uiStrings.levelLabel} title="Путь обучения">
              Начните с первой незавершенной темы или вернитесь к уже открытой.
            </SectionHead>
            <section className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-5">
              {themes.map((theme) => {
                const studiedCount = theme.cards.filter((card) => progress.studiedCards.includes(card.id)).length;
                const isCompleted = progress.completedThemes.includes(theme.id);
                const isCurrent = !isCompleted && studiedCount === 0 && theme.order === 1;
                const status = isCompleted ? "Завершена" : studiedCount > 0 ? `В процессе: ${studiedCount}/${theme.cards.length}` : "Не начата";
                const icon = themeIcons[theme.order - 1] ?? "⭐";

                return (
                  <article
                    className={`topic-card flex min-h-44 flex-col justify-between p-3 ${
                      isCurrent ? "topic-card-current" : ""
                    }`}
                    key={theme.id}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="theme-number grid size-8 place-items-center text-sm font-black">{icon}</span>
                        {isCurrent && (
                          <span className="soft-pill px-2 py-1 text-[11px] font-black">
                            Начните здесь
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 text-base font-black text-[#2f4f4f]">{theme.title}</h2>
                      <p className="mt-1.5 text-xs leading-4 text-stone-600">{theme.description}</p>
                    </div>
                    <div className="mt-2.5 grid gap-2">
                      <div className="soft-pill flex justify-between gap-2 p-2 text-[11px] font-semibold">
                        <span>{theme.cards.length} карточек</span>
                        <span>{status}</span>
                      </div>
                      <button className="secondary-button compact-button" type="button" onClick={() => go("theme", { themeId: theme.id })}>
                        Открыть
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {appState.screen === "theme" && (
          <>
            <SectionHead eyebrow={`Тема ${activeTheme.order}`} title={activeTheme.title}>
              {activeTheme.description}
            </SectionHead>
            <section className="grid gap-4 md:grid-cols-2">
              <Panel title="Карточки">
                <ThemeProgress theme={activeTheme} progress={progress} />
                <p className="mt-4 rounded-lg bg-stone-100 p-3 text-sm font-semibold text-stone-700">
                  {activeThemeCardsStudied
                    ? "Карточки пройдены. Теперь можно открыть квиз."
                    : `Сначала пройдите все карточки: сейчас ${activeThemeStudiedCount}/${activeTheme.cards.length}.`}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button className="primary-button" type="button" onClick={() => go("cards", { themeId: activeTheme.id, cardIndex: 0 })}>
                    Учить карточки
                  </button>
                  <button
                    className="secondary-button"
                    disabled={!activeThemeCardsStudied}
                    title={activeThemeCardsStudied ? undefined : "Сначала пройдите карточки темы"}
                    type="button"
                    onClick={() => startQuiz(activeTheme.id)}
                  >
                    Квиз
                  </button>
                </div>
              </Panel>
              <Panel title="Статус">
                <p className="text-stone-600">{activeThemeStatusText}</p>
                <p className="mt-3 text-sm font-semibold text-stone-700">
                  Для завершения темы нужны все карточки и результат квиза не ниже {uiStrings.passPercent}%.
                </p>
                <ContentStatusNote status={activeTheme.status} />
                {activeTheme.learningNote && (
                  <button className="secondary-button mt-5" type="button" onClick={() => go("rules", { themeId: activeTheme.id })}>
                    Правила грамматики
                  </button>
                )}
              </Panel>
            </section>
          </>
        )}

        {appState.screen === "cards" && (
          <CardsScreen
            theme={activeTheme}
            cardIndex={appState.cardIndex}
            markCardStudied={markCardStudied}
            go={go}
            startQuiz={startQuiz}
          />
        )}

        {appState.screen === "quiz" && (
          <QuizScreen
            theme={activeTheme}
            state={appState}
            setState={setAppState}
            completeTheme={completeTheme}
            go={go}
          />
        )}

        {appState.screen === "result" && (
          <section className="result-card mx-auto max-w-3xl p-8 text-center">
            <p className="eyebrow">{activeTheme.title}</p>
            <h1 className="text-7xl font-black text-[#2f4f4f]">{progress.quizResults[activeTheme.id]?.score ?? 0}%</h1>
            {typeof quizDuration === "number" && (
              <p className="soft-pill mx-auto mt-4 max-w-sm p-3 text-lg font-black">
                Время квиза: {formatDuration(quizDuration)}
              </p>
            )}
            <p className="mt-4 font-semibold text-stone-600">
              {activeThemeCompleted
                ? "Тема завершена. Можно идти дальше."
                : (progress.quizResults[activeTheme.id]?.score ?? 0) >= uiStrings.passPercent
                  ? "Результат достаточный. Пройдите все карточки темы, чтобы завершить ее."
                  : "Лучше повторить карточки и пройти квиз еще раз."}
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <button className="primary-button" type="button" onClick={() => go("path")}>К пути</button>
              <button className="secondary-button" type="button" onClick={() => go("cards", { themeId: activeTheme.id, cardIndex: 0 })}>
                Повторить тему
              </button>
            </div>
          </section>
        )}

        {appState.screen === "review" && <ReviewScreen progress={progress} go={go} />}

        {appState.screen === "rules" && <RulesScreen go={go} />}
      </main>
    </div>
  );
}
