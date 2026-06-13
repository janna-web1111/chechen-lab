export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel-card p-6">
      <h2 className="text-xl font-black text-[#2f4f4f]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
