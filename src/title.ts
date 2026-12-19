// Conventional Commits header parsing and policy checks for pull request titles.

export const DEFAULT_TYPES = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'] as const;

const HEADER = /^(?<type>[A-Za-z][\w-]*)(?:\((?<scope>[^()\r\n]*)\))?(?<breaking>!)?: (?<subject>.*)$/;

export interface Title {
  type: string;
  scope: string;
  breaking: boolean;
  subject: string;
}

export interface Rules {
  types: readonly string[];
  /** Allowed scopes; empty allows any. */
  scopes: readonly string[];
  scopeRequired: boolean;
  /** Pattern the subject must match; empty allows any. */
  subjectPattern: string;
}

export class TitleError extends Error {
  readonly problems: string[];

  constructor(title: string, problems: string[]) {
    super(`pull request title '${title}' ${problems.join('; ')}`);
    this.name = 'TitleError';
    this.problems = problems;
  }
}

export function checkTitle(title: string, rules: Rules): Title {
  const m = HEADER.exec(title);
  if (!m?.groups) throw new TitleError(title, ["must look like 'type(scope): subject' or 'type: subject'"]);
  const { type = '', scope, breaking, subject = '' } = m.groups;
  const scopes = scope === undefined ? [] : scope.split(',').map((s) => s.trim());
  const problems: string[] = [];

  if (!rules.types.includes(type)) problems.push(`has type '${type}'; use one of ${rules.types.join(', ')}`);
  if (scope !== undefined && scopes.some((s) => !s)) problems.push('has an empty scope');
  else if (rules.scopes.length) {
    const unknown = scopes.filter((s) => !rules.scopes.includes(s));
    if (unknown.length) problems.push(`has scope '${unknown.join(', ')}'; use one of ${rules.scopes.join(', ')}`);
  }
  if (rules.scopeRequired && scope === undefined) problems.push('needs a scope');
  if (!subject.trim()) problems.push('needs a subject');
  else if (subject !== subject.trim()) problems.push('has a subject with leading or trailing spaces');
  else if (rules.subjectPattern && !new RegExp(rules.subjectPattern, 'u').test(subject)) {
    problems.push(`has a subject that does not match /${rules.subjectPattern}/`);
  }

  if (problems.length) throw new TitleError(title, problems);
  return { type, scope: scope ?? '', breaking: breaking === '!', subject };
}
