import { InputError, type Inputs } from './lib/actions.ts';
import { DEFAULT_TYPES, type Rules } from './title.ts';

export interface Config {
  title: string;
  rules: Rules;
}

export function readConfig(inputs: Inputs): Config {
  const title = inputs.get('pr-title');
  if (!title) throw new InputError('pr-title', 'is empty; run this action on pull_request events or set it');
  const subjectPattern = inputs.get('title-subject-pattern');
  if (subjectPattern) {
    try {
      new RegExp(subjectPattern, 'u');
    } catch {
      throw new InputError('title-subject-pattern', `is not a valid regular expression: ${subjectPattern}`);
    }
  }
  const types = inputs.list('title-types', { commas: true });
  return {
    title,
    rules: {
      types: types.length ? types : DEFAULT_TYPES,
      scopes: inputs.list('title-scopes', { commas: true }),
      scopeRequired: inputs.boolean('title-scope-required', false),
      subjectPattern,
    },
  };
}
