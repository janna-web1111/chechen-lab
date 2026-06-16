import { themes } from "@/data/content";
import type { StudyCard } from "@/domain/content/types";
import type { UserProgress } from "@/domain/progress/types";
import type { GoToScreen } from "@/ui/learningAppTypes";
import { SectionHead } from "@/ui/SectionHead";
import { verificationBadge } from "@/ui/verificationBadge";

export function ReviewScreen({ progress, go }: { progress: UserProgress; go: GoToScreen }) {
  const studiedCards = themes.flatMap((theme) =>
    theme.cards
      .filter((card) => progress.studiedCards.includes(card.id))
      .map((card) => ({ ...card, themeTitle: theme.title })),
  );

  if (!studiedCards.length) {
    return (
      <section className="empty-card mx-auto max-w-xl p-5 text-center md:p-6">
        <p className="activity-icon" aria-hidden="true">⭐</p>
        <h1 className="text-3xl font-black text-[#2f4f4f]">Пока нечего повторять</h1>
        <p className="mt-3 text-sm text-stone-600 md:text-base">Пройдите карточки первой темы, и они появятся здесь.</p>
        <button className="primary-button mt-4" type="button" onClick={() => go("path")}>К пути</button>
      </section>
    );
  }

  return (
    <>
      <SectionHead eyebrow="Повторение" title="Изученные карточки">
        {studiedCards.length} карточек сохранено локально.
      </SectionHead>
      <section className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {studiedCards.map((card) => (
          <ReviewCard card={card} key={card.id} />
        ))}
      </section>
    </>
  );
}

function ReviewCard({
  card,
}: {
  card: StudyCard & { themeTitle: string };
}) {
  const badge = verificationBadge(card.verificationStatus);

  return (
    <article className="review-card min-h-32 p-4">
      <span className="text-xs font-bold text-stone-600">{card.themeTitle}</span>
      <span className={`mt-2 inline-flex rounded-full border px-2 py-1 text-[11px] font-black ${badge.className}`}>
        {badge.text}
      </span>
      <strong className="mt-3 block text-3xl font-black text-[#2f4f4f]">{card.ce}</strong>
      <p className="mt-1.5 font-bold text-[#ff7f50]">{card.ru}</p>
      <small className="text-stone-600">
        {card.ce === "TBD" ? "Чеченское слово будет добавлено после проверки." : card.readingHint}
      </small>
    </article>
  );
}
