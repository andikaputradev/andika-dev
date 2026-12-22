export type IssueLevel = 'error' | 'warning' | 'info';

export interface PublishIssue {
  id: string;
  level: IssueLevel;
  field: string;
  message: string;
  suggestion?: string | undefined;
}

export function blockingIssues(issues: readonly PublishIssue[]): PublishIssue[] {
  return issues.filter((issue) => issue.level === 'error');
}

export function requireThat(
  condition: boolean,
  id: string,
  field: string,
  message: string,
): PublishIssue[] {
  return condition ? [] : [{ id, level: 'error', field, message }];
}
