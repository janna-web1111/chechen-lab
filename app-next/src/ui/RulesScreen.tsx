import { themes } from "@/data/content";
import type { GoToScreen } from "@/ui/learningAppTypes";
import { SectionHead } from "@/ui/SectionHead";

export function RulesScreen({ go }: { go: GoToScreen }) {
  const ruleThemes = themes.filter((theme) => theme.learningNote);

  return (
    <>
      <SectionHead eyebrow="A0 -> A1" title="Правила грамматики">
        Короткие объяснения вынесены отдельно, чтобы они не мешали проходить карточки.
      </SectionHead>
      <section className="grid gap-4 md:grid-cols-2">
        {ruleThemes.map((theme) => (
          <article className="panel-card p-6" key={theme.id}>
            <span className="eyebrow">Тема {theme.order}</span>
            <h2 className="mt-2 text-2xl font-black text-[#2f4f4f]">{theme.title}</h2>
            <p className="mt-4 font-semibold leading-7 text-stone-700">{theme.learningNote}</p>
            <button className="secondary-button mt-6" type="button" onClick={() => go("theme", { themeId: theme.id })}>
              К теме
            </button>
          </article>
        ))}
      </section>
    </>
  );
}
