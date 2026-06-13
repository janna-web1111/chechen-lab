"use client";

import { useEffect } from "react";
import type { Theme } from "@/domain/content/types";
import type { AppState, GoToScreen } from "@/ui/learningAppTypes";
import { verificationBadge } from "@/ui/verificationBadge";

export function CardsScreen({
  theme,
  cardIndex,
  markCardStudied,
  go,
  startQuiz,
}: {
  theme: Theme;
  cardIndex: number;
  markCardStudied: (cardId: string) => void;
  go: GoToScreen;
  startQuiz: (themeId: string) => void;
}) {
  const card = theme.cards[cardIndex];
  const badge = verificationBadge(card.verificationStatus);

  useEffect(() => {
    markCardStudied(card.id);
  }, [card.id, markCardStudied]);

  return (
    <section className="study-shell mx-auto max-w-3xl p-6 md:p-9">
      <div className="mb-6 flex justify-between gap-3 text-sm font-bold text-stone-600">
        <span>Карточка {cardIndex + 1} из {theme.cards.length}</span>
        <span>{theme.title}</span>
      </div>
      <div className="study-face grid min-h-80 place-items-center p-6 text-center">
        <span className={`justify-self-end rounded-full border px-3 py-1 text-sm font-black ${badge.className}`}>
          {badge.text}
        </span>
        <strong className="text-6xl font-black leading-none text-[#2f4f4f] md:text-7xl">{card.ce}</strong>
        <p className="mt-4 text-2xl font-black text-[#ff7f50]">{card.ru}</p>
        <small className="text-stone-600">
          {card.ce === "TBD" ? "Чеченское слово будет добавлено после проверки." : card.readingHint}
        </small>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <button className="secondary-button" type="button" disabled={cardIndex === 0} onClick={() => go("cards", { cardIndex: Math.max(0, cardIndex - 1) })}>
          Назад
        </button>
        <button
          className="primary-button"
          type="button"
          onClick={() =>
            cardIndex === theme.cards.length - 1
              ? startQuiz(theme.id)
              : go("cards", { cardIndex: cardIndex + 1 } satisfies Partial<AppState>)
          }
        >
          {cardIndex === theme.cards.length - 1 ? "Перейти к квизу" : "Дальше"}
        </button>
      </div>
    </section>
  );
}
