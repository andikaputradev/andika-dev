import { FileText, Mail, MessageCircle, Video } from 'lucide-react';
import { SiteLink } from '@/components/site/site-link';
import { sourceNotes } from '@/content/testimonials';
import type { TestimonialDto } from '@/features/content/dto';

const sourceIcons = {
  chat_screenshot: MessageCircle,
  form: FileText,
  video: Video,
  email: Mail,
} as const;

export function TestimonialCard({ item }: Readonly<{ item: TestimonialDto }>) {
  const Icon = sourceIcons[item.sourceKind];
  const role = [item.authorRole, item.authorOrganization].filter((part) => part !== null);
  return (
    <li className="break-inside-avoid border-t-2 border-line py-6">
      <figure className="grid gap-4">
        <blockquote className="type-body grid gap-3 text-lg">
          {item.quote
            .split(/\n+/)
            .filter((part) => part.trim() !== '')
            .map((part) => (
              <p key={part}>{part}</p>
            ))}
        </blockquote>
        <figcaption className="grid gap-1">
          <span className="font-bold">{item.authorName}</span>
          {role.length === 0 ? null : <span>{role.join(', ')}</span>}
          <span className="flex items-center gap-2 text-sm text-ink-muted">
            <Icon aria-hidden="true" className="icon-sharp size-4 shrink-0" />
            {sourceNotes[item.sourceKind]}
          </span>
          {item.project === null ? null : (
            <SiteLink
              href={item.project.path}
              className="inline-flex min-h-11 items-center text-link underline"
            >
              {item.project.name}
            </SiteLink>
          )}
        </figcaption>
      </figure>
    </li>
  );
}
