import type React from "react";

export type Screen = "home" | "path" | "theme" | "cards" | "quiz" | "result" | "review" | "rules";

export type AppState = {
  screen: Screen;
  themeId: string | null;
  cardIndex: number;
  quizIndex: number;
  quizSeed: string | null;
  quizStartedAt: number | null;
  quizDurationSeconds: number | null;
  quizAnswers: string[];
  selectedAnswer: string | null;
};

export type GoToScreen = (screen: Screen, patch?: Partial<AppState>) => void;

export type SetAppState = React.Dispatch<React.SetStateAction<AppState>>;

export const initialState: AppState = {
  screen: "home",
  themeId: null,
  cardIndex: 0,
  quizIndex: 0,
  quizSeed: null,
  quizStartedAt: null,
  quizDurationSeconds: null,
  quizAnswers: [],
  selectedAnswer: null,
};
