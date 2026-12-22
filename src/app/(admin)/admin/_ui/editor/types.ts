import type { MediaDto } from '@/features/media/model';
import type { ContentInputs } from '@/features/content/inputs';
import type { PublishIssue } from '@/features/content/issues';
import type { ContentRecord } from '@/features/content/record';
import type { FormApi } from '@/lib/form';
import type { ContentEntity } from '@/lib/routes';
import type { CtaPreset } from '../rich-text/presets';

interface Choice {
  id: string;
  title: string;
}

export interface EditorChoices {
  services: readonly Choice[];
  projects: readonly Choice[];
  relatedFaqs: readonly Choice[];
  categories: readonly Choice[];
  tags: readonly string[];
  faqGroups: readonly string[];
  technologies: readonly string[];
}

export interface SiteFacts {
  origin: string;
  name: string;
  titleSuffix: string | null;
  description: string | null;
  indexing: boolean;
}

export interface EditorPageProps<Entity extends ContentEntity> {
  record: ContentRecord<Entity> | null;
  initial: ContentInputs[Entity];
  issues: readonly PublishIssue[];
  choices: EditorChoices;
  site: SiteFacts;
  presets: readonly CtaPreset[];
  media: readonly MediaDto[];
  videoEnabled: boolean;
}

export interface FieldsProps<Entity extends ContentEntity> {
  form: FormApi<ContentInputs[Entity]>;
  record: ContentRecord<Entity> | null;
  choices: EditorChoices;
}
