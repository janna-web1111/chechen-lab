export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel-card p-4 md:p-5">
      <h2 className="text-lg font-black text-[#2f4f4f]">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
