export function CaseSection({ title, text }: Readonly<{ title: string; text: string }>) {
  const paragraphs = text.split(/\n+/).filter((part) => part.trim() !== '');
  if (paragraphs.length === 0) return null;
  return (
    <section className="grid gap-4 lg:grid-cols-12">
      <h2 className="type-h2 lg:col-span-4">{title}</h2>
      <div className="prose-flow lg:col-span-8">
        {paragraphs.map((part) => (
          <p key={part}>{part}</p>
        ))}
      </div>
    </section>
  );
}
