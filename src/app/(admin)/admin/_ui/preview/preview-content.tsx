import type { ReactNode } from 'react';
import { CloudinaryImage } from '@/components/media/cloudinary-image';
import { serviceCategoryLabels } from '@/features/content/entities';
import type { ContentInputs } from '@/features/content/inputs';
import { RichText, type RichTextContext } from '@/features/content/render/rich-text';
import { deriveContent } from '@/features/content/rich-text/derive';
import type { MediaDto } from '@/features/media/model';
import { publicClientName } from '@/features/projects/schemas';
import { formatPriceLabel } from '@/lib/format';
import type { ContentEntity } from '@/lib/routes';

export interface PreviewContext extends RichTextContext {
  media: ReadonlyMap<string, MediaDto>;
  image: NonNullable<RichTextContext['image']>;
}

interface PreviewProps<Entity extends ContentEntity> {
  input: ContentInputs[Entity];
  context: PreviewContext;
}

function Section({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className="grid gap-3">
      <h2 className="type-h2">{title}</h2>
      {children}
    </section>
  );
}

function Picture({
  id,
  context,
  eager = false,
}: Readonly<{ id: string | null; context: PreviewContext; eager?: boolean }>) {
  const asset = id === null ? undefined : context.media.get(id);
  return asset?.kind === 'image' ? (
    <CloudinaryImage
      asset={asset}
      sizes="(min-width: 48rem) 42rem, 100vw"
      className="h-auto max-w-full"
      eager={eager}
    />
  ) : null;
}

function Prose({ children }: Readonly<{ children: ReactNode }>) {
  return <div className="type-body grid gap-4">{children}</div>;
}

function Paragraphs({ text }: Readonly<{ text: string }>) {
  return <p className="type-body whitespace-pre-wrap">{text}</p>;
}

function ServicePreview({ input, context }: PreviewProps<'service'>) {
  return (
    <>
      <p className="text-ink-muted">{serviceCategoryLabels[input.category]}</p>
      <h1 className="type-display">{input.headline ?? input.name}</h1>
      <Paragraphs text={input.summary} />
      <Prose>
        <RichText doc={input.body} context={context} />
      </Prose>
      <Section title="Paket">
        <ul className="grid gap-4">
          {input.packages
            .filter((item) => item.active)
            .map((item) => (
              <li key={item.slug} className="grid gap-2 border-2 border-line bg-surface p-4">
                <h3 className="type-h3">
                  {item.name}
                  {item.isFeatured ? ' (unggulan)' : ''}
                </h3>
                <p className="font-bold">
                  {formatPriceLabel({
                    minIdr: item.priceMinIdr,
                    maxIdr: item.priceMaxIdr,
                    onRequest: item.priceOnRequest,
                  })}
                </p>
                <p>{item.outcome}</p>
                <ul className="list-disc ps-5">
                  {item.features.map((feature) => (
                    <li key={feature.text}>
                      {feature.included ? '' : 'Tidak termasuk: '}
                      {feature.text}
                    </li>
                  ))}
                </ul>
                {item.durationText === null ? null : <p>Estimasi: {item.durationText}</p>}
                {item.revisionCount === null ? null : <p>Revisi: {item.revisionCount} kali</p>}
              </li>
            ))}
        </ul>
      </Section>
    </>
  );
}

function ProductPreview({ input, context }: PreviewProps<'product'>) {
  return (
    <>
      <h1 className="type-display">{input.name}</h1>
      <Paragraphs text={input.summary} />
      <p className="font-bold">
        {formatPriceLabel({
          minIdr: input.priceIdr,
          maxIdr: input.priceIdr,
          onRequest: input.priceIdr === null,
        })}
      </p>
      <Prose>
        <RichText doc={input.body} context={context} />
      </Prose>
      {input.deliveryNote === null ? null : <Paragraphs text={input.deliveryNote} />}
    </>
  );
}

function ProjectPreview({ input, context }: PreviewProps<'project'>) {
  return (
    <>
      <p className="text-ink-muted">
        {input.categoryLabel}, {publicClientName(input)}
      </p>
      <h1 className="type-display">{input.title}</h1>
      <Picture id={input.coverMediaId} context={context} eager />
      <Paragraphs text={input.summary} />
      <Section title="Masalah">
        <Paragraphs text={input.problem} />
      </Section>
      <Section title="Solusi">
        <Paragraphs text={input.solution} />
      </Section>
      {input.results.length === 0 ? null : (
        <Section title="Hasil">
          <dl className="grid gap-3">
            {input.results.map((result) => (
              <div key={result.label}>
                <dt className="text-ink-muted">{result.label}</dt>
                <dd className="text-2xl font-bold">{result.value}</dd>
                <dd className="text-sm text-ink-muted">{result.sourceNote}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {input.techStack.length === 0 ? null : (
        <Section title="Teknologi">
          <p>{input.techStack.join(', ')}</p>
        </Section>
      )}
      <div className="grid gap-4">
        {input.gallery.map((id) => (
          <Picture key={id} id={id} context={context} />
        ))}
      </div>
    </>
  );
}

function ArticlePreview({ input, context }: PreviewProps<'article'>) {
  const { headings, readingMinutes } = deriveContent(input.body);
  const contents = headings.filter((heading) => heading.level < 4);
  return (
    <>
      <h1 className="type-display">{input.title}</h1>
      <p className="text-ink-muted">
        {input.authorName}, {readingMinutes} menit baca
      </p>
      <Picture id={input.coverMediaId} context={context} eager />
      {contents.length < 2 ? null : (
        <nav aria-label="Daftar isi">
          <ol className="grid gap-1">
            {contents.map((heading) => (
              <li key={heading.id} className={heading.level === 3 ? 'ps-4' : undefined}>
                <a href={`#${heading.id}`} className="inline-block min-h-6 text-link underline">
                  {heading.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <Prose>
        <RichText doc={input.body} context={context} />
      </Prose>
      {input.tags.length === 0 ? null : <p>Tag: {input.tags.join(', ')}</p>}
    </>
  );
}

function TestimonialPreview({ input, context }: PreviewProps<'testimonial'>) {
  const role = [input.authorRole, input.authorOrganization].filter(Boolean).join(', ');
  return (
    <>
      <h1 className="type-h2">Testimoni</h1>
      <figure className="grid gap-3">
        <blockquote className="type-body border-s-4 border-line ps-4 whitespace-pre-wrap">
          {input.quote}
        </blockquote>
        <figcaption>
          <span className="font-bold">{input.authorName}</span>
          {role === '' ? null : <span className="block text-ink-muted">{role}</span>}
          {input.rating === null ? null : <span className="block">{input.rating} dari 5</span>}
        </figcaption>
      </figure>
      <Picture id={input.evidenceMediaId} context={context} />
    </>
  );
}

function FaqPreview({ input, context }: PreviewProps<'faq'>) {
  return (
    <>
      <h1 className="type-h2">{input.question}</h1>
      <Prose>
        <RichText doc={input.answer} context={context} />
      </Prose>
    </>
  );
}

function PagePreview({ input, context }: PreviewProps<'page'>) {
  return (
    <>
      <h1 className="type-display">{input.title}</h1>
      <Prose>
        <RichText doc={input.body} context={context} />
      </Prose>
    </>
  );
}

export type PreviewItem = {
  [Entity in ContentEntity]: { entity: Entity; input: ContentInputs[Entity] };
}[ContentEntity];

export function PreviewContent({
  item,
  context,
}: Readonly<{ item: PreviewItem; context: PreviewContext }>) {
  switch (item.entity) {
    case 'service':
      return <ServicePreview input={item.input} context={context} />;
    case 'product':
      return <ProductPreview input={item.input} context={context} />;
    case 'project':
      return <ProjectPreview input={item.input} context={context} />;
    case 'article':
      return <ArticlePreview input={item.input} context={context} />;
    case 'testimonial':
      return <TestimonialPreview input={item.input} context={context} />;
    case 'faq':
      return <FaqPreview input={item.input} context={context} />;
    case 'page':
      return <PagePreview input={item.input} context={context} />;
  }
}
