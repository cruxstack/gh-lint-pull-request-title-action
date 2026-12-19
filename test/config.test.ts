import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Inputs } from '../src/lib/actions.ts';
import { readConfig } from '../src/config.ts';
import { DEFAULT_TYPES } from '../src/title.ts';

const read = (inputs: Record<string, string>) =>
  readConfig(new Inputs(Object.fromEntries(Object.entries(inputs).map(([k, v]) => [`INPUT_${k.toUpperCase()}`, v]))));

describe('readConfig', () => {
  it('applies defaults', () => {
    assert.deepEqual(read({ 'pr-title': 'feat: x' }), {
      title: 'feat: x',
      rules: { types: DEFAULT_TYPES, scopes: [], scopeRequired: false, subjectPattern: '' },
    });
  });

  it('reads lists separated by lines or commas', () => {
    const config = read({
      'pr-title': 'feat: x',
      'title-types': 'feat, fix\nchore',
      'title-scopes': 'api,ui',
      'title-scope-required': 'true',
      'title-subject-pattern': '^[a-z]',
    });
    assert.deepEqual(config.rules, { types: ['feat', 'fix', 'chore'], scopes: ['api', 'ui'], scopeRequired: true, subjectPattern: '^[a-z]' });
  });

  it('rejects bad values', () => {
    assert.throws(() => read({}), /input 'pr-title' is empty; run this action on pull_request events/);
    assert.throws(() => read({ 'pr-title': 'feat: x', 'title-subject-pattern': '(' }), /title-subject-pattern' is not a valid regular expression/);
  });
});
