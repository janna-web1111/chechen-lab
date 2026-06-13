import type { Theme } from "@/domain/content/types";
import type { UserProgress } from "@/domain/progress/types";
import { ProgressBar } from "@/ui/ProgressBar";

export function ThemeProgress({ theme, progress }: { theme: Theme; progress: UserProgress }) {
  const studiedCount = theme.cards.filter((card) => progress.studiedCards.includes(card.id)).length;

  return (
    <>
      <p className="text-stone-600">{studiedCount} из {theme.cards.length} карточек изучено.</p>
      <div className="mt-4">
        <ProgressBar value={(studiedCount / theme.cards.length) * 100} />
      </div>
    </>
  );
}
