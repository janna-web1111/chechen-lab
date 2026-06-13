export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="text-4xl font-black tracking-normal text-[#2f4f4f] md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl font-semibold leading-7 text-stone-600">{children}</p>
    </section>
  );
}
