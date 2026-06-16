export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-4 text-center md:text-left">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="text-3xl font-black tracking-normal text-[#2f4f4f] md:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-stone-600 md:text-base">{children}</p>
    </section>
  );
}
