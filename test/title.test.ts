import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkTitle, DEFAULT_TYPES, TitleError, type Rules } from '../src/title.ts';

const rules = (over: Partial<Rules> = {}): Rules => ({ types: DEFAULT_TYPES, scopes: [], scopeRequired: false, subjectPattern: '', ...over });
const problems = (title: string, r = rules()): string[] => {
  try {
    checkTitle(title, r);
  } catch (error) {
    assert.ok(error instanceof TitleError);
    return error.problems;
  }
  return [];
};

describe('checkTitle', () => {
  it('parses valid titles', () => {
    assert.deepEqual(checkTitle('feat: add a thing', rules()), { type: 'feat', scope: '', breaking: false, subject: 'add a thing' });
    assert.deepEqual(checkTitle('fix(api)!: drop v1 routes', rules()), { type: 'fix', scope: 'api', breaking: true, subject: 'drop v1 routes' });
    assert.deepEqual(checkTitle('chore(deps): bump the actions group with 2 updates', rules()).scope, 'deps');
    assert.equal(checkTitle('feat(api, ui): x', rules({ scopes: ['api', 'ui'] })).scope, 'api, ui');
  });

  it('rejects malformed titles', () => {
    for (const title of ['add a thing', 'feat:add', 'feat : add', 'Revert "feat: x"', '(api): x', 'feat(a(b)): x']) {
      assert.deepEqual(problems(title), ["must look like 'type(scope): subject' or 'type: subject'"], title);
    }
  });

  it('checks types, scopes and subjects', () => {
    assert.deepEqual(problems('Feat: x'), [`has type 'Feat'; use one of ${DEFAULT_TYPES.join(', ')}`]);
    assert.deepEqual(problems('feat(): x'), ['has an empty scope']);
    assert.deepEqual(problems('feat(a,): x'), ['has an empty scope']);
    assert.deepEqual(problems('feat(db): x', rules({ scopes: ['api', 'ui'] })), ["has scope 'db'; use one of api, ui"]);
    assert.deepEqual(problems('feat: x', rules({ scopeRequired: true })), ['needs a scope']);
    assert.deepEqual(problems('feat: '), ['needs a subject']);
    assert.deepEqual(problems('feat:  x'), ['has a subject with leading or trailing spaces']);
    assert.deepEqual(problems('feat: X', rules({ subjectPattern: '^[a-z]' })), ['has a subject that does not match /^[a-z]/']);
    assert.deepEqual(problems('wip(): ', rules({ scopeRequired: true })), [`has type 'wip'; use one of ${DEFAULT_TYPES.join(', ')}`, 'has an empty scope', 'needs a subject']);
  });

  it('names the title in the error', () => {
    assert.throws(() => checkTitle('nope', rules()), /^TitleError: pull request title 'nope' must look like/);
  });
});
