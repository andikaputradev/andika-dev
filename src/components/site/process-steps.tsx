import { processSteps } from '@/content/process';

export function ProcessSteps() {
  return (
    <ol className="steps">
      {processSteps.map(({ title, detail }) => (
        <li key={title} className="step">
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="mt-1 text-ink-muted">{detail}</p>
        </li>
      ))}
    </ol>
  );
}
