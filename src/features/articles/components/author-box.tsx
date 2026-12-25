import { SiteLink } from '@/components/site/site-link';
import { articlesCopy } from '@/content/articles';
import type { SettingValues } from '@/features/settings/registry';

export function AuthorBox({
  name,
  settings: { brand, contact },
  about,
}: Readonly<{
  name: string;
  settings: Pick<SettingValues, 'brand' | 'contact'>;
  about: string | null;
}>) {
  const owner = name === brand.owner;
  return (
    <section
      aria-labelledby="penulis"
      className="cut-plate outlined cut-sm grid justify-self-start gap-1 p-5 md:p-6"
    >
      <h2 id="penulis" className="text-sm text-ink-muted">
        {articlesCopy.author}
      </h2>
      <p className="font-bold">{name}</p>
      {owner ? (
        <p>
          Pemilik {brand.name}, {contact.domicile}.
        </p>
      ) : null}
      {owner && about !== null ? (
        <p>
          <SiteLink href={about} className="inline-flex min-h-11 items-center text-link underline">
            Kenali cara kerjanya
          </SiteLink>
        </p>
      ) : null}
    </section>
  );
}
