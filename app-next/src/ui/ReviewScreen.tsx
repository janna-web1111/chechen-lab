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
      <section className="empty-card mx-auto max-w-2xl p-8 text-center">
        <h1 className="text-4xl font-black text-[#2f4f4f]">Пока нечего повторять</h1>
        <p className="mt-4 text-stone-600">Пройдите карточки первой темы, и они появятся здесь.</p>
        <button className="primary-button mt-6" type="button" onClick={() => go("path")}>К пути</button>
      </section>
    );
  }

  return (
    <>
      <SectionHead eyebrow="Повторение" title="Изученные карточки">
        {studiedCards.length} карточек сохранено локально.
      </SectionHead>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
    <article className="review-card min-h-40 p-5">
      <span className="text-sm font-bold text-stone-600">{card.themeTitle}</span>
      <span className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-black ${badge.className}`}>
        {badge.text}
      </span>
      <strong className="mt-4 block text-4xl font-black text-[#2f4f4f]">{card.ce}</strong>
      <p className="mt-2 font-bold text-[#ff7f50]">{card.ru}</p>
      <small className="text-stone-600">
        {card.ce === "TBD" ? "Чеченское слово будет добавлено после проверки." : card.readingHint}
      </small>
    </article>
  );
}
